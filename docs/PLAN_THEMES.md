# Plan: themes (step T1)

Goal: the player picks how the companion looks. Five themes are built in and available straight away, with no
download. The reference picture is [themes/reference.png](themes/reference.png). It shows a mock-up of a handheld; the
theme covers the companion page (and the library), not a drawn device.

| # | Theme | Mood | Colours (from the picture) | Headings | Frame and details |
|---|---|---|---|---|---|
| 1 | **Gothic Classic** | dark, atmospheric | blood red `#5a0a0e`, near black `#151417`, pale gold `#f0d58a`, slate `#6a7088`, plum `#4b2a6b` | a gothic or engraved serif | red panel borders with small corner ornaments, a thin gold rule under headings |
| 2 | **Retro Pixel** | 8/16-bit, nostalgic | royal blue `#1f4fe0`, navy `#0b1640`, pale yellow `#f7df7a`, green `#1aa34a`, orange `#e0603a` | a pixel face | stepped (pixel) corners, hard 2px borders, no blur or glow |
| 3 | **Arcade Neon** | vibrant, retro-futuristic | cyan `#00e5ff`, magenta `#ff2bd6`, deep purple `#1a0a2e`, yellow `#ffe14d`, violet `#9b30ff` | a geometric, futuristic sans | glowing borders (box-shadow), neon meter fills |
| 4 | **Arcane Grimoire** | fantasy, book-like | wine `#5a1020`, parchment `#f3e2bf`, gold `#d9a441`, forest `#0e3b2a`, teal `#1d5b63` | a book serif | parchment page (CSS gradients, no image files needed), leather-brown frame, a ribbon bookmark on the header; dark text on light |
| 5 | **Modern Slate** | sleek, minimal | teal `#0f9e9e`, charcoal `#1b232b`, slate `#5b6b7c`, steel `#aebfd0`, aqua `#19d3c5` | a clean sans | thin borders, soft radius; closest to today's look |

## Rules

- **Readability comes first.** You found pixel fonts and dark blue hard to read before (the change in 1.2). So:
  - body text, numbers and lists stay in a plain readable face in every theme;
  - the theme's character font is for headings and tab labels only;
  - every text colour must pass WCAG AA contrast (4.5:1, or 3:1 for large text) on its background. The session checks
    this with a script and lists the ratios.
- **Pick in settings.** The companion page's ⚙ gets a THEME row: five swatches with the theme names, applied at once,
  saved for the app. The library gets the same choice.
  - A franchise file may name a default theme (suggested: Castlevania → Gothic Classic; Zelda, Final Fantasy →
    Arcane Grimoire; Mega Man, Metroid → Arcade Neon; Kirby → Retro Pixel; the all-in-one app → Modern Slate). The
    player's choice always wins.
- **Packs don't change.** Themes are CSS variables and classes on the page (`assets/index.html`, the library), so every
  pack using the shared classes (`.card`, `.pill`, `.meter`, `.wrow`, `h3`, tab bar) is themed for free.
  - A pack with its own `style.css` should use the variables. The session lists any pack that hard-codes colours and
    fixes it.
  - Packs can't pick or override the theme (they stay untrusted: no new bridge calls).
- **Tab icons** (book, chest, star, question mark, gear in the picture) are optional: a small built-in icon set, drawn
  in each theme's style, that a pack may name per page (`"icon": "status"` and so on). No icon, no change.
- **Fonts.** Only fonts under the SIL Open Font License, embedded in the page as today (`assets/fonts.css`; the page's
  Content-Security-Policy allows only its own files and data: fonts). Each new font gets a line and licence file in
  `licenses/`. Keep the APK growth small: subset the fonts to Latin.
- **No images from the web.** Ornaments, the parchment and the glow are CSS or small SVGs made in the repo.
- **Both screen layouts.** Check the second screen (620x540 CSS px on the Duo's lower screen) and the one-screen
  drawer on the RP5. The drawer's scrim and edge follow the theme.

## Checks before it's done

- Every theme on every built-in pack's pages (`tests/pack_preview.js`), with no errors and nothing cut off.
- The contrast ratios, listed per theme.
- One dual-screen picture per theme (as `packs/mmx/tests` makes them; a Castlevania game like the reference picture),
  sent to the owner, not committed unless asked.
- A release draft for the all-in-one app with themes.

## Status

T1 is done in Retro Companions 0.9 (pull request from `claude/dreamy-cannon-05ilqr`; not released yet).

- The five themes are in `assets/themes.css`, used by the companion page and the library. The choice is kept by the
  app (`Themes.java`) for both. The edge tab and shade of the sliding page follow it.
- Headings: Gothic Classic uses Cinzel, Arcade Neon Oxanium (both OFL, cut to Latin at weight 600, about 21 KB
  together). Retro Pixel reuses Pixelify Sans and Arcane Grimoire reuses Lora, both already in the app. Modern Slate
  uses Roboto. Orbitron was not used because its OFL has a Reserved Font Name, which a cut-down copy may not carry.
- Franchise defaults are as suggested above, through the franchise file's `"theme"`; the all-in-one app starts in
  Modern Slate.
- Tab icons: status, items, guide, help, map and list (and the gear), drawn in `tools/theme_icons.py`, smooth and
  pixel versions. The Castlevania pack (0.4) uses them.
- The packs that wrote their colours out (crash, digimon, gs, mmbn, re, spyro, zelda) now use the variables.
- Checks: `tests/theme_contrast.py` (every text colour passes AA, lowest 4.63) and `tests/theme_matrix.sh` (every
  built-in pack in every theme at 620x540 and 403x540: no errors, nothing cut off).
- `themes/reference.png` was not in the session, so the themes follow the colours, fonts and details in the table, not
  the picture itself.
