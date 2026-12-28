# Writes the icons at the end of packs/ff/style.css: simple pictures drawn here by hand (24x24), used as CSS masks.
# usage: python3 tools/ff_icons.py OUT.css   (then put OUT.css in place of the icon block of packs/ff/style.css). GPL-3.0-or-later.
import sys
S = 'fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
I = {
 'party': f'<circle cx="12" cy="8" r="3.2" {S}/><path d="M6 20c0-3.6 2.7-6 6-6s6 2.4 6 6" {S}/><circle cx="5" cy="9.5" r="2.3" {S}/><circle cx="19" cy="9.5" r="2.3" {S}/><path d="M1.5 18.5c.3-2.4 1.6-3.8 3.6-4.2M22.5 18.5c-.3-2.4-1.6-3.8-3.6-4.2" {S}/>',
 'esper': '<path d="M12 1.5l2.2 8.3 8.3 2.2-8.3 2.2L12 22.5l-2.2-8.3L1.5 12l8.3-2.2z"/>',
 'sparkle': '<path d="M10 3l1.7 6.3L18 11l-6.3 1.7L10 19l-1.7-6.3L2 11l6.3-1.7z"/><path d="M19 2l.8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8z"/>',
 'flask': f'<path d="M9 2.5h6M10 2.5v6.5L4.8 18.6A2 2 0 0 0 6.6 21.5h10.8a2 2 0 0 0 1.8-2.9L14 9V2.5M7.5 15h9" {S}/>',
 'book': '<path d="M2 5.5c3.2-1.3 6.2-1 9 1.2v13.6c-2.8-2-5.8-2.4-9-1.2zM22 5.5c-3.2-1.3-6.2-1-9 1.2v13.6c2.8-2 5.8-2.4 9-1.2z"/>',
 'route': f'<circle cx="4.5" cy="17" r="2.5" {S}/><circle cx="12" cy="10" r="2.5" {S}/><circle cx="19.5" cy="6" r="2.5" {S}/><path d="M6.4 15.3l3.8-3.6M14.2 8.8l3.1-1.6" {S}/>',
 'key': f'<circle cx="8" cy="8" r="5" {S}/><path d="M11.5 11.5L21 21M17 17l2.5-2.5M19.5 19.5l2-2" {S}/>',
 'notes': f'<path d="M6 2.5h9l4 4v15H6z" {S}/><path d="M9 10h7M9 14h7M9 18h5" {S}/>',
 'anvil': '<path d="M3 6h14c0 3-2 5-5 5h-1v3h3l2 4H6l2-4h3v-3H9C5.5 11 3 9 3 6zM18 6h3v2.5h-3z"/>',
 'shield': f'<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" {S}/><path d="M12 6v12" {S}/>',
 'hat': '<path d="M13 1.5c-2 2.5-3.6 6.2-4.6 11h7.8l-1-3.4 2.4-1.5-3.4-.4zM2 16.5c2.4-1.8 6-2.6 10-2.6s7.6.8 10 2.6c-2.4 1.6-6 2.5-10 2.5s-7.6-.9-10-2.5z"/>',
 'wand': f'<circle cx="16.5" cy="7.5" r="4" {S}/><path d="M13.6 10.4L3 21" {S}/>',
 'fist': '<path d="M6 9.5a2 2 0 0 1 2-2h1V6a2 2 0 0 1 4 0v1.5h.5V6a2 2 0 0 1 4 0v2a2 2 0 0 1 2.5 1.9V14c0 4-3 7-7 7H11c-3 0-5-2-5-5z"/>',
 'dagger': f'<path d="M19.5 4.5l-9 9M21 3l-2.5 5-3.5-3.5zM8 11l5 5M9 15l-5 5" {S}/>',
 'spear': f'<path d="M3 21L17 7M15 3h6v6l-3 1-4-4z" {S}/>',
 'bow': f'<path d="M5 3c8 2 14 8 16 16M5 3l16 16M3 9l4-4M15 21l4-4" {S}/>',
 'gear': '<g transform="translate(12 12)">' + ''.join(f'<rect x="-1.8" y="-10.5" width="3.6" height="4.6" rx=".6" transform="rotate({a})"/>' for a in range(0, 360, 45)) + f'<circle r="6.2" {S.replace("2", "3", 1)}/><circle r="2"/></g>',
 'note': '<path d="M9 18.5V5l11-2.5v13" fill="none" stroke="#000" stroke-width="2.2"/><circle cx="6.5" cy="18.5" r="3"/><circle cx="17.5" cy="15.5" r="3"/>',
 'crystal': f'<path d="M12 1.5l6 7-6 14-6-14z" {S}/><path d="M6 8.5h12M12 1.5v21" {S}/>',
 'star': '<path d="M12 2.5l2.9 6.2 6.6.7-5 4.6 1.4 6.6L12 17.3l-5.9 3.3 1.4-6.6-5-4.6 6.6-.7z"/>',
 'pin': '<path fill-rule="evenodd" d="M12 1.5a7 7 0 0 1 7 7c0 5-7 13.5-7 13.5S5 13.5 5 8.5a7 7 0 0 1 7-7zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
 'coin': f'<circle cx="12" cy="12" r="9" {S}/><path d="M12 7v10M9 9.5h4.5a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5H15" {S}/>',
 'check': f'<rect x="3" y="3" width="18" height="18" rx="3" {S}/><path d="M7.5 12.5l3 3 6-7" {S}/>',
 'tick': f'<path d="M4.5 12.5l5 5 10-11" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
}
def url(svg):
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + svg + '</svg>'
    return 'url("data:image/svg+xml,' + s.replace('"', '%22').replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")'
out = ['/* icons: drawn by hand for this pack (no character art or logos), used as masks so they take the text colour */']
for k, v in I.items(): out.append('.ffi-%s{--ffi:%s}' % (k, url(v)))
open(sys.argv[1], 'w').write('\n'.join(out) + '\n')
