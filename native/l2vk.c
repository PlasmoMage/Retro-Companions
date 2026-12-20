/* l2vk.c - Vulkan for cores that draw with the GPU (libretro's hardware rendering): Mupen64Plus-Next's paraLLEl-RDP
 * (Nintendo 64) and PPSSPP (PSP). The app gives the core a Vulkan device of its own, with no window: each frame the core
 * hands over the image it drew (set_image), the app copies it into memory it can read, and l2core.c turns it into the
 * same RGB565 picture every other core makes. So the game view, its filters, screenshots and the second screen work as
 * they do for 2D cores, and nothing in Java changes.
 * Vulkan is loaded at run time (libvulkan.so on Android, libvulkan.so.1 on the desktop), so the frontend needs no Vulkan
 * library to link and a phone without Vulkan still runs every other system.
 * GPL-3.0-or-later. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <dlfcn.h>
#include <pthread.h>
#define VK_NO_PROTOTYPES
#include <libretro.h>
#include <libretro_vulkan.h>
#include "l2vk.h"

void l2_log(const char *msg);
static void vlog(const char *f, const char *a, int n) { char b[300]; snprintf(b, sizeof b, f, a, n); l2_log(b); }

static struct retro_hw_render_callback hw;              /* what the core asked for (SET_HW_RENDER) */
static int hw_asked;
static const struct retro_hw_render_context_negotiation_interface_vulkan *neg;
static struct retro_hw_render_interface_vulkan vi;     /* what the core gets (GET_HW_RENDER_INTERFACE) */
static int started;

static void *vk_lib;
static PFN_vkGetInstanceProcAddr gipa;
static VkInstance inst; static VkPhysicalDevice gpu; static VkDevice dev; static VkQueue queue; static uint32_t qfam;
static int own_device;                                  /* the app made the device (no negotiation), so it destroys it */
static pthread_mutex_t qlock = PTHREAD_MUTEX_INITIALIZER;
/* the frame the core handed over */
static struct retro_vulkan_image img; static int have_img;
static VkSemaphore wait_sem[8]; static uint32_t nwait;
static VkCommandBuffer core_cmd[16]; static uint32_t ncmd;
static VkSemaphore signal_sem;
/* the copy */
static VkCommandPool pool; static VkCommandBuffer cmd; static VkFence fence;
static VkBuffer stage; static VkDeviceMemory stage_mem; static void *stage_ptr; static VkDeviceSize stage_size;

#define F(name) static PFN_##name p_##name
F(vkCreateInstance); F(vkDestroyInstance); F(vkEnumeratePhysicalDevices); F(vkGetPhysicalDeviceQueueFamilyProperties);
F(vkGetPhysicalDeviceMemoryProperties); F(vkGetPhysicalDeviceProperties); F(vkCreateDevice); F(vkGetDeviceProcAddr);
F(vkDestroyDevice); F(vkGetDeviceQueue); F(vkDeviceWaitIdle); F(vkQueueSubmit); F(vkQueueWaitIdle);
F(vkCreateCommandPool); F(vkDestroyCommandPool); F(vkAllocateCommandBuffers); F(vkBeginCommandBuffer); F(vkEndCommandBuffer);
F(vkResetCommandBuffer); F(vkCmdPipelineBarrier); F(vkCmdCopyImageToBuffer); F(vkCreateFence); F(vkDestroyFence);
F(vkWaitForFences); F(vkResetFences); F(vkCreateBuffer); F(vkDestroyBuffer); F(vkGetBufferMemoryRequirements);
F(vkAllocateMemory); F(vkFreeMemory); F(vkBindBufferMemory); F(vkMapMemory); F(vkUnmapMemory);
#undef F

/* ---------------------------------------------------------------- the interface the core calls */
static void set_image(void *h, const struct retro_vulkan_image *image, uint32_t n, const VkSemaphore *s, uint32_t src_family) {
  (void)h; (void)src_family;
  if (image) { img = *image; have_img = 1; } else have_img = 0;
  nwait = n < 8 ? n : 8;
  if (nwait) memcpy(wait_sem, s, nwait * sizeof *s);
}
static uint32_t sync_index(void *h) { (void)h; return 0; }
static uint32_t sync_mask(void *h) { (void)h; return 1; }        /* one frame in flight: the copy waits for each frame */
static void set_cmds(void *h, uint32_t n, const VkCommandBuffer *c) { (void)h; ncmd = n < 16 ? n : 16; if (ncmd) memcpy(core_cmd, c, ncmd * sizeof *c); }
static void wait_sync(void *h) { (void)h; }                     /* the copy already waited for the last frame */
static void lock_q(void *h) { (void)h; pthread_mutex_lock(&qlock); }
static void unlock_q(void *h) { (void)h; pthread_mutex_unlock(&qlock); }
static void set_signal(void *h, VkSemaphore s) { (void)h; signal_sem = s; }

/* ---------------------------------------------------------------- environment calls (from l2core.c) */
int l2vk_env(unsigned cmd, void *d) {
  switch (cmd) {
  case RETRO_ENVIRONMENT_SET_HW_RENDER: {
    struct retro_hw_render_callback *c = d;
    if (c->context_type != RETRO_HW_CONTEXT_VULKAN) return 0;   /* OpenGL cores ask again for Vulkan (PPSSPP) or fail */
    hw = *c; hw_asked = 1;
    return 1;
  }
  case RETRO_ENVIRONMENT_GET_PREFERRED_HW_RENDER: *(unsigned *)d = RETRO_HW_CONTEXT_VULKAN; return 1;
  case RETRO_ENVIRONMENT_SET_HW_RENDER_CONTEXT_NEGOTIATION_INTERFACE: {
    const struct retro_hw_render_context_negotiation_interface *n = d;
    if (n->interface_type != RETRO_HW_RENDER_CONTEXT_NEGOTIATION_INTERFACE_VULKAN) return 0;
    neg = d;
    return 1;
  }
  case RETRO_ENVIRONMENT_GET_HW_RENDER_CONTEXT_NEGOTIATION_INTERFACE_SUPPORT: {
    struct retro_hw_render_context_negotiation_interface *n = d;
    if (n->interface_type != RETRO_HW_RENDER_CONTEXT_NEGOTIATION_INTERFACE_VULKAN) { n->interface_version = 0; return 1; }
    n->interface_version = RETRO_HW_RENDER_CONTEXT_NEGOTIATION_INTERFACE_VULKAN_VERSION;
    return 1;
  }
  case RETRO_ENVIRONMENT_GET_HW_RENDER_INTERFACE:
    if (!started) return 0;
    *(const struct retro_hw_render_interface **)d = (const struct retro_hw_render_interface *)&vi;
    return 1;
  default: return 0;
  }
}
int l2vk_asked(void) { return hw_asked; }

/* ---------------------------------------------------------------- starting and stopping */
static int load_vulkan(void) {
  if (gipa) return 0;
  const char *names[] = { "libvulkan.so", "libvulkan.so.1" };
  for (int i = 0; i < 2 && !vk_lib; i++) vk_lib = dlopen(names[i], RTLD_NOW | RTLD_LOCAL);
  if (!vk_lib) { l2_log("Vulkan: no libvulkan on this device\n"); return -1; }
  gipa = (PFN_vkGetInstanceProcAddr)dlsym(vk_lib, "vkGetInstanceProcAddr");
  if (!gipa) { l2_log("Vulkan: libvulkan lacks vkGetInstanceProcAddr\n"); return -1; }
  p_vkCreateInstance = (PFN_vkCreateInstance)gipa(NULL, "vkCreateInstance");
  return p_vkCreateInstance ? 0 : -1;
}
static void instance_fns(void) {
#define I(name) p_##name = (PFN_##name)gipa(inst, #name)
  I(vkDestroyInstance); I(vkEnumeratePhysicalDevices); I(vkGetPhysicalDeviceQueueFamilyProperties);
  I(vkGetPhysicalDeviceMemoryProperties); I(vkGetPhysicalDeviceProperties); I(vkCreateDevice); I(vkGetDeviceProcAddr);
#undef I
}
static void device_fns(void) {
#define D(name) p_##name = (PFN_##name)p_vkGetDeviceProcAddr(dev, #name)
  D(vkDestroyDevice); D(vkGetDeviceQueue); D(vkDeviceWaitIdle); D(vkQueueSubmit); D(vkQueueWaitIdle);
  D(vkCreateCommandPool); D(vkDestroyCommandPool); D(vkAllocateCommandBuffers); D(vkBeginCommandBuffer); D(vkEndCommandBuffer);
  D(vkResetCommandBuffer); D(vkCmdPipelineBarrier); D(vkCmdCopyImageToBuffer); D(vkCreateFence); D(vkDestroyFence);
  D(vkWaitForFences); D(vkResetFences); D(vkCreateBuffer); D(vkDestroyBuffer); D(vkGetBufferMemoryRequirements);
  D(vkAllocateMemory); D(vkFreeMemory); D(vkBindBufferMemory); D(vkMapMemory); D(vkUnmapMemory);
#undef D
}
static VkInstance create_instance_wrapper(void *opaque, const VkInstanceCreateInfo *ci) {
  (void)opaque; VkInstance i = VK_NULL_HANDLE;
  return p_vkCreateInstance(ci, NULL, &i) == VK_SUCCESS ? i : VK_NULL_HANDLE;
}
static VkDevice create_device_wrapper(VkPhysicalDevice g, void *opaque, const VkDeviceCreateInfo *ci) {
  (void)opaque; VkDevice d = VK_NULL_HANDLE;
  return p_vkCreateDevice(g, ci, NULL, &d) == VK_SUCCESS ? d : VK_NULL_HANDLE;
}
static int find_queue_family(VkPhysicalDevice g, uint32_t *fam) {
  uint32_t n = 0; p_vkGetPhysicalDeviceQueueFamilyProperties(g, &n, NULL);
  VkQueueFamilyProperties q[16]; if (n > 16) n = 16;
  p_vkGetPhysicalDeviceQueueFamilyProperties(g, &n, q);
  for (uint32_t i = 0; i < n; i++) if ((q[i].queueFlags & VK_QUEUE_GRAPHICS_BIT) && (q[i].queueFlags & VK_QUEUE_COMPUTE_BIT)) { *fam = i; return 0; }
  return -1;
}
static int make_instance(void) {
  const VkApplicationInfo *app = neg && neg->get_application_info ? neg->get_application_info() : NULL;
  VkApplicationInfo def = { VK_STRUCTURE_TYPE_APPLICATION_INFO, NULL, "Retro Companions", 0, "l2core", 0, VK_API_VERSION_1_1 };
  if (!app) app = &def;
  if (neg && neg->interface_version >= 2 && neg->create_instance) {
    inst = neg->create_instance(gipa, app, create_instance_wrapper, NULL);
  } else {
    VkApplicationInfo a = *app; if (a.apiVersion < VK_API_VERSION_1_1) a.apiVersion = VK_API_VERSION_1_1;
    VkInstanceCreateInfo ci = { VK_STRUCTURE_TYPE_INSTANCE_CREATE_INFO }; ci.pApplicationInfo = &a;
    /* paraLLEl-RDP takes VK_EXT_debug_utils as on whenever the loader offers it (and calls it), so it is on then */
    PFN_vkEnumerateInstanceExtensionProperties en = (PFN_vkEnumerateInstanceExtensionProperties)gipa(NULL, "vkEnumerateInstanceExtensionProperties");
    uint32_t n = 0; VkExtensionProperties ext[64]; const char *on[1]; ci.ppEnabledExtensionNames = on;
    if (en && en(NULL, &n, NULL) == VK_SUCCESS) {
      if (n > 64) n = 64;
      if (en(NULL, &n, ext) >= 0)
        for (uint32_t i = 0; i < n; i++) if (!strcmp(ext[i].extensionName, VK_EXT_DEBUG_UTILS_EXTENSION_NAME)) { on[0] = VK_EXT_DEBUG_UTILS_EXTENSION_NAME; ci.enabledExtensionCount = 1; }
    }
    inst = create_instance_wrapper(NULL, &ci);
  }
  if (!inst) { l2_log("Vulkan: no instance\n"); return -1; }
  instance_fns();
  uint32_t n = 0; p_vkEnumeratePhysicalDevices(inst, &n, NULL);
  VkPhysicalDevice g[8]; if (n > 8) n = 8;
  if (!n || p_vkEnumeratePhysicalDevices(inst, &n, g) < 0) { l2_log("Vulkan: no GPU\n"); return -1; }
  gpu = g[0];
  for (uint32_t i = 0; i < n; i++) {                       /* a real GPU before a software one */
    VkPhysicalDeviceProperties p; p_vkGetPhysicalDeviceProperties(g[i], &p);
    if (p.deviceType == VK_PHYSICAL_DEVICE_TYPE_INTEGRATED_GPU || p.deviceType == VK_PHYSICAL_DEVICE_TYPE_DISCRETE_GPU) { gpu = g[i]; break; }
  }
  VkPhysicalDeviceProperties p; p_vkGetPhysicalDeviceProperties(gpu, &p);
  vlog("Vulkan: %s, API %d\n", p.deviceName, (int)p.apiVersion);
  return 0;
}
static int make_device(void) {
  struct retro_vulkan_context ctx; memset(&ctx, 0, sizeof ctx);
  if (neg && neg->interface_version >= 2 && neg->create_device2) {
    if (!neg->create_device2(&ctx, inst, gpu, VK_NULL_HANDLE, gipa, create_device_wrapper, NULL)) { l2_log("Vulkan: the core's device failed\n"); return -1; }
  } else if (neg && neg->create_device) {
    static const VkPhysicalDeviceFeatures none;            /* nothing beyond what the core asks for itself (paraLLEl reads it) */
    if (!neg->create_device(&ctx, inst, gpu, VK_NULL_HANDLE, gipa, NULL, 0, NULL, 0, &none)) { l2_log("Vulkan: the core's device failed\n"); return -1; }
  } else {
    if (find_queue_family(gpu, &ctx.queue_family_index)) { l2_log("Vulkan: no graphics queue\n"); return -1; }
    float prio = 1.0f;
    VkDeviceQueueCreateInfo q = { VK_STRUCTURE_TYPE_DEVICE_QUEUE_CREATE_INFO }; q.queueFamilyIndex = ctx.queue_family_index; q.queueCount = 1; q.pQueuePriorities = &prio;
    VkDeviceCreateInfo ci = { VK_STRUCTURE_TYPE_DEVICE_CREATE_INFO }; ci.queueCreateInfoCount = 1; ci.pQueueCreateInfos = &q;
    ctx.device = create_device_wrapper(gpu, NULL, &ci); ctx.gpu = gpu;
    if (!ctx.device) { l2_log("Vulkan: no device\n"); return -1; }
    own_device = 1;
  }
  if (ctx.gpu) gpu = ctx.gpu;
  dev = ctx.device; qfam = ctx.queue_family_index;
  device_fns();
  queue = ctx.queue;
  if (!queue) p_vkGetDeviceQueue(dev, qfam, 0, &queue);
  return 0;
}
static int make_copy(void) {
  VkCommandPoolCreateInfo pc = { VK_STRUCTURE_TYPE_COMMAND_POOL_CREATE_INFO }; pc.flags = VK_COMMAND_POOL_CREATE_RESET_COMMAND_BUFFER_BIT; pc.queueFamilyIndex = qfam;
  if (p_vkCreateCommandPool(dev, &pc, NULL, &pool)) return -1;
  VkCommandBufferAllocateInfo ai = { VK_STRUCTURE_TYPE_COMMAND_BUFFER_ALLOCATE_INFO }; ai.commandPool = pool; ai.level = VK_COMMAND_BUFFER_LEVEL_PRIMARY; ai.commandBufferCount = 1;
  if (p_vkAllocateCommandBuffers(dev, &ai, &cmd)) return -1;
  VkFenceCreateInfo fc = { VK_STRUCTURE_TYPE_FENCE_CREATE_INFO };
  if (p_vkCreateFence(dev, &fc, NULL, &fence)) return -1;
  return 0;
}
/* a buffer the CPU can read, for a w x h picture of 4 bytes a pixel */
static int ensure_stage(VkDeviceSize size) {
  if (stage && stage_size >= size) return 0;
  if (stage) { p_vkUnmapMemory(dev, stage_mem); p_vkDestroyBuffer(dev, stage, NULL); p_vkFreeMemory(dev, stage_mem, NULL); stage = VK_NULL_HANDLE; }
  VkBufferCreateInfo bc = { VK_STRUCTURE_TYPE_BUFFER_CREATE_INFO }; bc.size = size; bc.usage = VK_BUFFER_USAGE_TRANSFER_DST_BIT; bc.sharingMode = VK_SHARING_MODE_EXCLUSIVE;
  if (p_vkCreateBuffer(dev, &bc, NULL, &stage)) return -1;
  VkMemoryRequirements mr; p_vkGetBufferMemoryRequirements(dev, stage, &mr);
  VkPhysicalDeviceMemoryProperties mp; p_vkGetPhysicalDeviceMemoryProperties(gpu, &mp);
  uint32_t type = UINT32_MAX;
  const VkMemoryPropertyFlags want[2] = { VK_MEMORY_PROPERTY_HOST_VISIBLE_BIT | VK_MEMORY_PROPERTY_HOST_COHERENT_BIT | VK_MEMORY_PROPERTY_HOST_CACHED_BIT,
                                          VK_MEMORY_PROPERTY_HOST_VISIBLE_BIT | VK_MEMORY_PROPERTY_HOST_COHERENT_BIT };
  for (int k = 0; k < 2 && type == UINT32_MAX; k++)
    for (uint32_t i = 0; i < mp.memoryTypeCount; i++)
      if ((mr.memoryTypeBits & (1u << i)) && (mp.memoryTypes[i].propertyFlags & want[k]) == want[k]) { type = i; break; }
  if (type == UINT32_MAX) return -1;
  VkMemoryAllocateInfo ma = { VK_STRUCTURE_TYPE_MEMORY_ALLOCATE_INFO }; ma.allocationSize = mr.size; ma.memoryTypeIndex = type;
  if (p_vkAllocateMemory(dev, &ma, NULL, &stage_mem)) return -1;
  if (p_vkBindBufferMemory(dev, stage, stage_mem, 0) || p_vkMapMemory(dev, stage_mem, 0, VK_WHOLE_SIZE, 0, &stage_ptr)) return -1;
  stage_size = size;
  return 0;
}

int l2vk_start(void) {
  if (!hw_asked) return 0;
  if (started) return 0;
  if (load_vulkan() || make_instance() || make_device() || make_copy()) { l2vk_stop(); return -1; }
  memset(&vi, 0, sizeof vi);
  vi.interface_type = RETRO_HW_RENDER_INTERFACE_VULKAN; vi.interface_version = RETRO_HW_RENDER_INTERFACE_VULKAN_VERSION;
  vi.handle = NULL; vi.instance = inst; vi.gpu = gpu; vi.device = dev;
  vi.get_device_proc_addr = p_vkGetDeviceProcAddr; vi.get_instance_proc_addr = gipa;
  vi.queue = queue; vi.queue_index = qfam;
  vi.set_image = set_image; vi.get_sync_index = sync_index; vi.get_sync_index_mask = sync_mask;
  vi.set_command_buffers = set_cmds; vi.wait_sync_index = wait_sync; vi.lock_queue = lock_q; vi.unlock_queue = unlock_q;
  vi.set_signal_semaphore = set_signal;
  started = 1;
  if (hw.context_reset) hw.context_reset();
  return 0;
}
/* Before the core's unload_game (the core lets go of its Vulkan objects in context_destroy) */
void l2vk_destroy_context(void) {
  if (started && dev) { pthread_mutex_lock(&qlock); p_vkDeviceWaitIdle(dev); pthread_mutex_unlock(&qlock); }
  if (started && hw.context_destroy) hw.context_destroy();
}
/* After the core's unload_game: the device and instance go, and the next game asks afresh. */
void l2vk_stop(void) {
  if (dev) {
    p_vkDeviceWaitIdle(dev);
    if (stage) { p_vkUnmapMemory(dev, stage_mem); p_vkDestroyBuffer(dev, stage, NULL); p_vkFreeMemory(dev, stage_mem, NULL); }
    if (fence) p_vkDestroyFence(dev, fence, NULL);
    if (pool) p_vkDestroyCommandPool(dev, pool, NULL);
    if (neg && neg->destroy_device) neg->destroy_device();
    if (own_device || !(neg && neg->destroy_device)) p_vkDestroyDevice(dev, NULL);
  }
  if (inst && p_vkDestroyInstance) p_vkDestroyInstance(inst, NULL);
  stage = VK_NULL_HANDLE; stage_mem = VK_NULL_HANDLE; stage_ptr = NULL; stage_size = 0; fence = VK_NULL_HANDLE; pool = VK_NULL_HANDLE; cmd = VK_NULL_HANDLE;
  dev = VK_NULL_HANDLE; inst = VK_NULL_HANDLE; gpu = VK_NULL_HANDLE; queue = VK_NULL_HANDLE; own_device = 0;
  have_img = 0; nwait = 0; ncmd = 0; signal_sem = VK_NULL_HANDLE;
  started = 0; hw_asked = 0; neg = NULL; memset(&hw, 0, sizeof hw);
}

/* The frame the core drew (video_refresh got RETRO_HW_FRAME_BUFFER_VALID): its top-left w x h, as RGB565 into out
 * (out_w pixels a row). 0 done, -1 nothing to copy. */
int l2vk_read(unsigned w, unsigned h, uint16_t *out, unsigned out_w) {
  if (!started || !have_img || !w || !h) return -1;
  if (ensure_stage((VkDeviceSize)w * h * 4)) return -1;
  VkImage image = img.create_info.image;
  VkImageSubresourceRange range = img.create_info.subresourceRange; range.levelCount = 1; range.layerCount = 1;
  VkCommandBufferBeginInfo bi = { VK_STRUCTURE_TYPE_COMMAND_BUFFER_BEGIN_INFO }; bi.flags = VK_COMMAND_BUFFER_USAGE_ONE_TIME_SUBMIT_BIT;
  p_vkResetCommandBuffer(cmd, 0);
  p_vkBeginCommandBuffer(cmd, &bi);
  VkImageMemoryBarrier b = { VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER };
  b.srcAccessMask = VK_ACCESS_MEMORY_WRITE_BIT; b.dstAccessMask = VK_ACCESS_TRANSFER_READ_BIT;
  b.oldLayout = img.image_layout; b.newLayout = VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL;
  b.srcQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED; b.dstQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED;
  b.image = image; b.subresourceRange = range;
  p_vkCmdPipelineBarrier(cmd, VK_PIPELINE_STAGE_ALL_COMMANDS_BIT, VK_PIPELINE_STAGE_TRANSFER_BIT, 0, 0, NULL, 0, NULL, 1, &b);
  VkBufferImageCopy r; memset(&r, 0, sizeof r);
  r.imageSubresource.aspectMask = VK_IMAGE_ASPECT_COLOR_BIT; r.imageSubresource.mipLevel = range.baseMipLevel;
  r.imageSubresource.baseArrayLayer = range.baseArrayLayer; r.imageSubresource.layerCount = 1;
  r.imageExtent.width = w; r.imageExtent.height = h; r.imageExtent.depth = 1;
  p_vkCmdCopyImageToBuffer(cmd, image, VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL, stage, 1, &r);
  b.srcAccessMask = VK_ACCESS_TRANSFER_READ_BIT; b.dstAccessMask = VK_ACCESS_MEMORY_READ_BIT | VK_ACCESS_MEMORY_WRITE_BIT;
  b.oldLayout = VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL; b.newLayout = img.image_layout;
  p_vkCmdPipelineBarrier(cmd, VK_PIPELINE_STAGE_TRANSFER_BIT, VK_PIPELINE_STAGE_ALL_COMMANDS_BIT, 0, 0, NULL, 0, NULL, 1, &b);
  p_vkEndCommandBuffer(cmd);
  VkCommandBuffer all[17]; uint32_t n = 0;
  for (uint32_t i = 0; i < ncmd; i++) all[n++] = core_cmd[i];
  all[n++] = cmd;
  VkPipelineStageFlags stages[8]; for (uint32_t i = 0; i < nwait; i++) stages[i] = VK_PIPELINE_STAGE_ALL_COMMANDS_BIT;
  VkSubmitInfo si = { VK_STRUCTURE_TYPE_SUBMIT_INFO };
  si.waitSemaphoreCount = nwait; si.pWaitSemaphores = wait_sem; si.pWaitDstStageMask = stages;
  si.commandBufferCount = n; si.pCommandBuffers = all;
  if (signal_sem) { si.signalSemaphoreCount = 1; si.pSignalSemaphores = &signal_sem; }
  pthread_mutex_lock(&qlock);
  p_vkResetFences(dev, 1, &fence);
  VkResult res = p_vkQueueSubmit(queue, 1, &si, fence);
  pthread_mutex_unlock(&qlock);
  ncmd = 0; nwait = 0; signal_sem = VK_NULL_HANDLE;
  if (res != VK_SUCCESS) return -1;
  p_vkWaitForFences(dev, 1, &fence, VK_TRUE, 2000000000ull);
  int bgra = img.create_info.format == VK_FORMAT_B8G8R8A8_UNORM || img.create_info.format == VK_FORMAT_B8G8R8A8_SRGB;
  const uint8_t *s = stage_ptr;
  for (unsigned y = 0; y < h; y++) {
    uint16_t *o = out + (size_t)y * out_w;
    const uint8_t *p = s + (size_t)y * w * 4;
    for (unsigned x = 0; x < w; x++, p += 4) {
      unsigned R = bgra ? p[2] : p[0], G = p[1], B = bgra ? p[0] : p[2];
      o[x] = (uint16_t)(((R & 0xF8) << 8) | ((G & 0xFC) << 3) | (B >> 3));
    }
  }
  return 0;
}
