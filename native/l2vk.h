#pragma once
#include <stdint.h>
/* l2vk.c - Vulkan for cores that draw with the GPU (Nintendo 64, PSP). See l2vk.c. */
int l2vk_env(unsigned cmd, void *data);      /* environment calls about hardware rendering: 1 handled, 0 not */
int l2vk_asked(void);                         /* the loaded game's core asked for Vulkan */
int l2vk_start(void);                         /* after load_game: makes the device and calls the core's context_reset */
void l2vk_destroy_context(void);              /* before unload_game: the core's context_destroy */
void l2vk_stop(void);                         /* after unload_game */
int l2vk_read(unsigned w, unsigned h, uint16_t *out, unsigned out_w);   /* the frame into RGB565; 0 done */
