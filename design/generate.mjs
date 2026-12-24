/**
 * Builds the Solarized Eye-care DSH plugin client bundle.
 *
 * 1. Defines the Solarized palette (original hues) with the higher-contrast
 *    corrections verified on the original Solarized canvases.
 * 2. Verifies key readability pairs with WCAG 2.x contrast math.
 * 3. Emits dsh-plugin-solarized-eyecare/client.js with the token override map.
 *
 * Run: node design/generate.mjs   (from the package root)
 * Outputs: client.js, design/tokens.json, design/palette.json.
 */import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pluginDir = dirname(here);

// ---------------------------------------------------------------------------
// Color utilities
// ---------------------------------------------------------------------------
function parse(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map(c => c + c).join('') : value;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
}
function toHex(rgb) {
  return '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
const channel = v => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
function luminance(hex) {
  const [r, g, b] = parse(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}
function alpha(hex, a) {
  const [r, g, b] = parse(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// ---------------------------------------------------------------------------
// Solarized core (official palette, verified against altercation/solarized)
// ---------------------------------------------------------------------------
const SOLARIZED = {
  base03: '#002b36', base02: '#073642', base01: '#586e75', base00: '#657b83',
  base0: '#839496', base1: '#93a1a1', base2: '#eee8d5', base3: '#fdf6e3',
  yellow: '#b58900', orange: '#cb4b16', red: '#dc322f', magenta: '#d33682',
  violet: '#6c71c4', blue: '#268bd2', cyan: '#2aa198', green: '#859900',
};

// Light-mode canvas stays the canonical Solarized base3. Text accents use the
// "Solarized High Contrast" light set (bbatsov/solarized-emacs palettes, *-d
// accents) so text on base3 passes AA while keeping the Solarized hue wheel.
const L = {
  bg: '#fdf6e3', bgRaised: '#f8f1df', bgSunken: '#f4edd9', overlay: '#f1ead5',
  ink: '#3b555d', inkSecondary: '#526f76', inkTertiary: '#58757b', inkCaption: '#617e84',
  link: '#005ca3',
  brandFill: '#073642', brandFillHover: '#0d4551',
  accentBlue: '#1a6ea0', accentBlueBright: '#2481b6', indicatorBlue: '#268bd2',
  accentGreen: '#567000', indicatorGreen: '#768a10',
  accentTeal: '#007972', accentOrange: '#a04a10', accentRed: '#a20006',
  accentViolet: '#2e3795', accentMagenta: '#9b0055', accentYellow: '#816000', accentYellowDeep: '#715300',
  cream: '#fdf6e3', paper: '#fdf9ee',
  darkSurface: '#123c46', darkSurface2: '#17424c',
  toastSurface: '#f8f2e1', toastKey: '#fdf9ec',
  mutedOnDark1: '#b8cac5', mutedOnDark2: '#a5b3ad',
};
// Dark-mode canvas stays canonical base03. Ink uses base1-family values with
// the lightness separation Selenized showed is comfortable (≈7:1 primary),
// and accent text uses the lightened "-l" Solarized High Contrast values.
const D = {
  bg: '#002b36', bgRaised: '#073642', bgRaised2: '#0b3a47', bgRaised3: '#10414e',
  overlay: '#1b5460', sidebar: '#03303a',
  ink: '#aeb9b1', inkSecondary: '#9badaa', inkTertiary: '#93a6a0', inkCaption: '#839c96',
  link: '#62b3fa',
  brandFill: '#eee8d5', brandFillHover: '#f3edda',
  accentBlue: '#2f8ab8', accentBlueBright: '#3a9dcb', indicatorBlue: '#62b3fa',
  accentGreen: '#a3b74e', indicatorGreen: '#a3b74e',
  accentTeal: '#6fd0c2', accentOrange: '#ed8b5c', accentRed: '#f27462',
  accentViolet: '#949ae8', accentMagenta: '#e58fc0', accentYellow: '#d8b04e', accentYellowDeep: '#e2b95a',
  cream: '#f2ecd9',
  darkInk: '#002b36',
  toastSurface: '#1b4652', toastKey: '#12303a',
  mutedOnDark1: '#b8cac5', mutedOnDark2: '#a5b3ad',
};

// ---------------------------------------------------------------------------
// Semantic token map: --dsw-* / --shiki-* -> { light, dark }
// Only tokens whose value must change are listed; the rest of the palette is
// inherited from the token sheets that reference these (color-mix, var()).
// ---------------------------------------------------------------------------
const T = {
  // Surfaces
  '--dsw-alias-bg-base': [L.bg, D.bg],
  '--dsw-alias-bg-layer-1': [L.bg, D.bgRaised],
  '--dsw-alias-bg-layer-2': [L.bgRaised, D.bgRaised2],
  '--dsw-alias-bg-layer-3': [L.bgSunken, D.bgRaised3],
  '--dsw-alias-bg-overlay': [L.overlay, D.overlay],
  '--dsw-alias-bg-module-platform': ['#f2ebd6', D.bgRaised3],
  '--dsw-alias-bg-multi-select': ['#f2ebd6', D.bgRaised2],
  // DSH 0.4 appearance cards use these two tokens for the selected cube.
  '--dsw-alias-appearance-selected-fill': [SOLARIZED.base2, '#1b4652'],
  '--dsw-alias-appearance-selected-border': [L.accentBlue, D.link],
  '--dsw-alias-bg-skeleton': ['rgba(0, 43, 54, 0.05)', 'rgba(253, 246, 227, 0.08)'],
  '--dsw-alias-bg-mask-drop': ['rgba(253, 246, 227, 0.72)', 'rgba(0, 30, 38, 0.72)'],
  '--dsw-alias-bg-document-preview': ['#f2ebd6', '#001f28'],
  '--dsw-alias-label-document-preview': [L.inkSecondary, SOLARIZED.base1],
  '--dsw-alias-bg-document-selection': ['rgba(38, 139, 210, 0.28)', 'rgba(98, 179, 250, 0.32)'],
  '--dsw-alias-card-fill': ['#faf4e4', D.bgRaised2],
  '--dsw-alias-card-fill-hover': ['#f5eedb', D.bgRaised3],
  '--dsw-alias-card-tile-fill': ['rgba(253, 246, 227, 0.55)', 'rgba(242, 236, 217, 0.05)'],
  '--dsw-alias-bg-mask-1': ['rgba(0, 43, 54, 0.28)', 'rgba(0, 15, 19, 0.5)'],
  '--dsw-alias-bg-mask-2': ['rgba(0, 43, 54, 0.14)', 'rgba(0, 15, 19, 0.24)'],
  '--dsw-alias-bg-mask-3': ['rgba(0, 43, 54, 0.48)', 'rgba(0, 15, 19, 0.52)'],
  '--dsw-alias-bg-mask-photo': ['rgba(0, 43, 54, 0.90)', 'rgba(0, 15, 19, 0.90)'],

  // Text
  '--dsw-alias-label-primary': [L.ink, D.ink],
  '--dsw-alias-label-secondary': [L.inkSecondary, D.inkSecondary],
  '--dsw-alias-label-tertiary': [L.inkTertiary, D.inkTertiary],
  '--dsw-alias-label-caption': [L.inkCaption, D.inkCaption],
  '--dsw-alias-label-primary-bluish': ['#1f5a70', '#cfd9d4'],
  '--dsw-alias-label-primary-dimmed': ['#3a5860', '#a5b3ad'],
  '--dsw-alias-label-primary-inverted': [L.cream, D.darkInk],
  '--dsw-alias-label-primary-foreground': [L.paper, D.darkInk],
  '--dsw-alias-label-on-color': [L.cream, D.darkInk],
  '--dsw-alias-label-dimmed': ['#e9e2cb', '#1b4652'],
  '--dsw-alias-link': [L.link, D.link],
  '--dsw-alias-label-deep-diving': ['#1a6f78', '#7fcabf'],
  '--dsw-alias-label-deep-diving-shimmer': ['rgba(38, 139, 210, 0.42)', '#8fd0ea'],
  // Shared text-shimmer overlay (0.4); tuned to Solarized ink instead of pure black/white.
  '--dsw-alias-label-shimmer': ['rgba(0, 43, 54, 0.28)', 'rgba(253, 246, 227, 0.40)'],
  '--dsw-alias-menu-icon': ['#3f5c63', '#a5b3ad'],

  // Borders
  '--dsw-alias-border-l1': ['rgba(0, 43, 54, 0.06)', 'rgba(253, 246, 227, 0.07)'],
  '--dsw-alias-border-l2': ['rgba(0, 43, 54, 0.10)', 'rgba(253, 246, 227, 0.11)'],
  '--dsw-alias-border-l2-darkmode-thin': ['rgba(0, 43, 54, 0.06)', 'rgba(253, 246, 227, 0.06)'],
  '--dsw-alias-border-l3': ['rgba(0, 43, 54, 0.14)', 'rgba(253, 246, 227, 0.15)'],
  '--dsw-alias-border-l4': ['rgba(0, 43, 54, 0.18)', 'rgba(253, 246, 227, 0.19)'],
  '--dsw-alias-border-inverted': ['rgba(0, 0, 0, 0)', 'rgba(0, 43, 54, 0.10)'],
  '--dsw-alias-border-inverted2': ['rgba(0, 0, 0, 0)', 'rgba(0, 43, 54, 0.14)'],
  '--dsw-alias-border-selected': ['#7d9a96', '#7d9a96'],

  // Brand and buttons
  '--dsw-alias-brand-primary': [L.brandFill, D.brandFill],
  '--dsw-alias-brand-primary-invert': [SOLARIZED.base03, D.cream],
  '--dsw-alias-brand-primary-new-colorprimary-new-color': [L.accentBlue, D.link],
  '--dsw-alias-brand-text': [L.darkSurface, '#e6e0cc'],
  '--dsw-alias-button-primary-fill': [L.brandFill, D.brandFill],
  '--dsw-alias-button-primary-hover': [L.brandFillHover, D.brandFillHover],
  '--dsw-alias-button-primary-dimmed': ['#ece5cf', '#23505c'],
  '--dsw-alias-button-contrast-fill': [L.darkSurface, D.brandFill],
  '--dsw-alias-button-elevated-fill': [L.bg, '#0d3d49'],
  '--dsw-alias-button-floating-fill': [L.bg, D.bgRaised3],
  '--dsw-alias-button-floating-hover': ['#f2ebd5', '#154a56'],
  '--dsw-alias-button-ghost-active-border': ['#8fa5a0', '#6d8b8c'],
  '--dsw-alias-button-ghost-active-fill': ['#eee8d5', '#1b4652'],
  '--dsw-alias-button-ghost-active-hover': ['#e8e1c9', '#23505c'],
  '--dsw-alias-button-info-fill': [L.accentBlue, D.accentBlue],
  '--dsw-alias-button-info-hover': [L.accentBlueBright, D.accentBlueBright],
  '--dsw-alias-button-tool-bar-fill-invisible': ['rgba(18, 60, 70, 0.55)', 'rgba(0, 30, 38, 0.5)'],
  '--dsw-alias-button-tool-bar-fill': ['rgba(18, 60, 70, 0.62)', 'rgba(0, 30, 38, 0.58)'],
  '--dsw-alias-button-tool-bar-hover': ['rgba(18, 60, 70, 0.72)', 'rgba(0, 30, 38, 0.68)'],
  '--dsw-alias-switch-thumb': [L.cream, '#93a5a0'],

  // Interaction tints
  '--dsw-alias-interactive-bg-hover': ['rgba(0, 43, 54, 0.05)', 'rgba(253, 246, 227, 0.07)'],
  '--dsw-alias-interactive-bg-active': ['rgba(0, 43, 54, 0.09)', 'rgba(253, 246, 227, 0.12)'],
  '--dsw-alias-interactive-bg-hover-accent': ['rgba(26, 110, 160, 0.12)', 'rgba(98, 179, 250, 0.20)'],
  '--dsw-alias-interactive-bg-hover-danger': ['rgba(162, 0, 6, 0.06)', 'rgba(242, 116, 98, 0.14)'],
  '--dsw-alias-interactive-bg-hover-solid': ['#ece5cf', '#154a56'],

  // States
  '--dsw-alias-state-business-primary': [L.accentBlue, '#5eb4df'],
  '--dsw-alias-state-business-tertiary': ['#dfe9e6', D.bgRaised3],
  '--dsw-alias-state-success-primary': [L.accentGreen, D.accentGreen],
  '--dsw-alias-state-success-secondary': ['#768a10', '#b7c76a'],
  '--dsw-alias-state-success-tertiary': ['#e9eed3', '#173a30'],
  '--dsw-alias-state-error-primary': [L.accentRed, D.accentRed],
  '--dsw-alias-state-error-secondary': ['#b8332c', '#f0a097'],
  '--dsw-alias-state-warn-primary': [L.accentYellow, D.accentYellow],
  '--dsw-alias-state-warn-label': [L.accentYellowDeep, D.accentYellowDeep],
  '--dsw-alias-state-warn-secondary': ['#a07a10', '#e6c46e'],
  '--dsw-alias-state-warn-tertiary': ['#f3ead2', '#2c2a1c'],
  '--dsw-alias-state-done-primary': [L.accentViolet, D.accentViolet],
  '--dsw-alias-state-idle-primary': ['#bdb8a3', '#4c6a70'],
  // Turn-trigger notice surfaces (0.4): readable tertiary text in both modes.
  '--dsw-alias-turn-trigger-bg': [L.bgRaised, D.bgRaised2],
  '--dsw-alias-turn-trigger-bg-hover': [L.bgSunken, D.bgRaised3],
  '--dsw-alias-code-diff-added': ['rgba(86, 112, 0, 0.12)', 'rgba(163, 183, 78, 0.15)'],
  '--dsw-alias-code-diff-deleted': ['rgba(162, 0, 6, 0.10)', 'rgba(242, 116, 98, 0.15)'],
  '--dsw-alias-file-diff-added-bg': ['#e9f0dd', '#10332c'],
  '--dsw-alias-file-diff-added-gutter': ['#f0f5e8', '#0a2823'],
  '--dsw-alias-file-diff-added-marker': [L.accentGreen, D.accentGreen],
  '--dsw-alias-file-diff-deleted-bg': ['#f4e0dc', '#3a1f1e'],
  '--dsw-alias-file-diff-deleted-gutter': ['#f8ebe8', '#2a1615'],
  '--dsw-alias-file-diff-deleted-marker': [L.accentRed, D.accentRed],

  // Charts and structured data
  '--dsw-alias-chart-messages': [L.indicatorBlue, D.link],
  '--dsw-alias-chart-system': ['#8a9a96', '#93a5a0'],
  '--dsw-alias-chart-tools': ['#5e68b8', D.accentViolet],
  '--dsw-alias-json-tree-hover': ['rgba(0, 43, 54, 0.05)', 'rgba(253, 246, 227, 0.06)'],
  '--dsw-alias-json-tree-icon': [L.inkTertiary, L.mutedOnDark2],
  '--dsw-alias-json-tree-keyword': [L.link, D.link],
  '--dsw-alias-json-tree-number': ['#00706a', D.accentTeal],
  '--dsw-alias-json-tree-property': [L.accentMagenta, D.accentMagenta],
  '--dsw-alias-json-tree-punctuation': [L.inkSecondary, '#b0c0bc'],
  '--dsw-alias-json-tree-string': [L.accentRed, D.accentRed],

  // Markdown / code
  '--dsw-alias-markdown-code-block': [SOLARIZED.base2, D.bgRaised],
  '--dsw-alias-markdown-code-block-banner': ['#f2ebd6', D.bgRaised],
  '--dsw-alias-markdown-code-segment-selected': [L.bg, D.bgRaised2],
  '--dsw-alias-markdown-code-segment-unselected': ['#e8e1c9', D.bg],
  '--dsw-alias-markdown-inline-code': ['#ece5cf', D.bgRaised2],
  '--dsw-alias-markdown-citation': ['#efe8d2', D.bgRaised2],
  '--dsw-alias-markdown-placeholder': ['#f4edd8', '#0f3f4b'],
  '--dsw-alias-markdown-tag': ['#e8e1c9', D.bgRaised],

  // Overlays: toasts and tooltips follow the palette instead of staying dark in
  // light mode, because their status icons and keycap hints are painted with
  // surface-scoped ink tokens that cannot serve a dark surface in a light theme.
  '--dsw-alias-hovercard-bg': [L.darkSurface, '#1b4652'],
  '--dsw-alias-hovercard-label-primary': [L.cream, D.cream],
  '--dsw-alias-hovercard-label-secondary': [L.mutedOnDark1, '#b0c0bc'],
  '--dsw-alias-hovercard-label-tertiary': [L.mutedOnDark2, D.mutedOnDark2],
  '--dsw-alias-hovercard-state-done': ['#a9a2e0', '#b8b2ee'],
  '--dsw-alias-hovercard-state-error': ['#dd8b83', '#f0a49c'],
  '--dsw-alias-toast-bg': [L.toastSurface, D.toastSurface],
  '--dsw-alias-toast-label': [L.ink, D.cream],
  '--dsw-alias-toast-action': [L.link, '#7cc0e0'],
  '--dsw-alias-tooltip-bg': ['#f2ebd6', '#1d4a55'],
  '--dsw-alias-tooltip-label': [L.ink, D.cream],
  '--dsw-alias-tooltip-key-bg': [L.toastKey, D.toastKey],

  // Illustration artwork tokens
  '--dsw-alias-illustration-background': ['#f6efdb', D.bgRaised],
  '--dsw-alias-illustration-backing': ['#c9c4ae', '#0f3f4b'],
  '--dsw-alias-illustration-detail': ['#c9c4ae', '#6d8b8c'],
  // 0.4 illustration layers: the inset and shadow follow the back layer.
  '--dsw-alias-illustration-inset': ['#e7e0c9', '#0f3f4b'],
  '--dsw-alias-illustration-shadow': ['#e7e0c9', '#0f3f4b'],
  '--dsw-alias-illustration-surface': ['#e7e0c9', '#134551'],

  // Scrollbar
  '--dsw-alias-scrollbar-bg-l1': ['#d9d3ba', '#2b4a51'],
  '--dsw-alias-scrollbar-bg-l2': ['#d9d3ba', '#2b4a51'],
  '--dsw-alias-scrollbar-hover-l1': ['#c6c0a7', '#3a5c63'],
  '--dsw-alias-scrollbar-hover-l2': ['#c6c0a7', '#3a5c63'],

  // Trajectory / turn notices
  '--dsw-alias-trajectory-accent': [L.accentBlue, D.link],

  // Menus (translucent surfaces)
  '--dsw-menu-surface-fill': ['rgba(253, 247, 232, 0.72)', 'rgba(13, 54, 66, 0.68)'],
  '--dsw-alias-menu-group-header-fill': ['rgba(250, 244, 229, 0.94)', 'rgba(13, 54, 66, 0.94)'],

  // macOS vibrancy sidebar (unused on Windows, kept coherent for macOS users)
  '--dsw-specific-sidebar-glass-fill': ['rgba(253, 246, 227, 0.55)', 'rgba(253, 246, 227, 0.15)'],
  '--dsw-specific-sidebar-glass-hover': ['rgba(253, 246, 227, 0.32)', 'rgba(253, 246, 227, 0.20)'],
  '--dsw-specific-sidebar-glass-collapsed-fill': ['transparent', 'rgba(253, 246, 227, 0.15)'],
  '--dsw-specific-sidebar-glass-collapsed-hover': ['rgba(0, 43, 54, 0.05)', 'rgba(253, 246, 227, 0.20)'],
  '--dsw-specific-sidebar-tint': ['rgba(246, 239, 219, 0.42)', 'rgba(0, 43, 54, 0.50)'],
  '--dsw-specific-sidebar-wash-top': ['rgba(38, 139, 210, 0.10)', 'rgba(98, 179, 250, 0.08)'],
  '--dsw-specific-sidebar-wash-top-clear': ['rgba(38, 139, 210, 0)', 'rgba(98, 179, 250, 0)'],
  '--dsw-specific-sidebar-wash-bottom': ['rgba(108, 113, 196, 0.09)', 'rgba(148, 154, 232, 0.07)'],
  '--dsw-specific-sidebar-wash-bottom-clear': ['rgba(108, 113, 196, 0)', 'rgba(148, 154, 232, 0)'],

  // Feature-specific surfaces
  '--dsw-specific-bubble': [SOLARIZED.base2, D.bgRaised3],
  '--dsw-specific-bubble-highlight': ['#ddd7bf', '#1b4652'],
  '--dsw-specific-guide-hero': ['#e8e2ca', '#1b4652'],
  '--dsw-specific-sidebar-fill': ['#f6efdb', D.sidebar],
  '--dsw-specific-sidebar-nav-item-active': ['#e8e1c9', '#1b4652'],
  '--dsw-specific-sidebar-nav-item-active-accent': ['#dfe9e4', D.bgRaised2],
  '--dsw-specific-sidebar-right-flash': [L.accentBlue, D.cream],
  '--dsw-specific-input-major': [L.paper, '#0d3d49'],
  '--dsw-specific-file-upload-track': ['rgba(0, 43, 54, 0.08)', 'rgba(253, 246, 227, 0.08)'],
  '--dsw-specific-login-input': ['#f6efdb', '#00252e'],
  '--dsw-specific-selector': ['#f0e9d2', '#0d3d49'],
  '--dsw-specific-tip': ['#f0e9d2', D.bgRaised3],

  // Deliberately not overridden:
  // - --dsw-alias-bg-presentation-stage stays black: it is the slideshow
  //   backdrop, not a themed application surface (also fixed by DSH 0.4).
  // - --dsw-specific-menu stays inherited: on Windows/Web it already follows
  //   our --dsw-menu-surface-fill; on macOS the built-in near-opaque fallback
  //   must remain for vibrancy. Overriding it here would erase that distinction.
  // - Elevation, shadow, blur, font and layout tokens are not colors and stay
  //   with the application's design system.

  // Onboarding / login accent
  '--dsw-alias-onboarding-accent': [L.accentBlue, D.link],
  '--dsw-alias-onboarding-card-fill': ['rgba(253, 246, 227, 0.82)', 'rgba(7, 54, 66, 0.82)'],
  '--dsw-alias-onboarding-secondary-fill': ['#f6efdb', '#0d3d49'],
  '--dsw-alias-onboarding-checkbox-border': ['rgba(0, 43, 54, 0.22)', 'rgba(253, 246, 227, 0.12)'],

  // Frozen-background fades of the reasoning block
  '--dsw-linear-gradient-think': [
    `linear-gradient(180deg, ${L.bg} 20.19%, ${alpha(L.bg, 0)} 100%)`,
    `linear-gradient(180deg, ${D.bg} 20.19%, ${alpha(D.bg, 0)} 100%)`,
  ],
  '--dsw-linear-think-select': [
    `linear-gradient(180deg, #f1ead5 20.19%, rgba(241, 234, 213, 0) 100%)`,
    `linear-gradient(180deg, ${D.bgRaised} 20.19%, rgba(7, 54, 66, 0) 100%)`,
  ],

  // Syntax highlighting (shiki css-variables theme)
  '--shiki-token-constant': [L.link, D.link],
  '--shiki-token-string': ['#00706a', D.accentTeal],
  '--shiki-token-comment': ['#5d787e', '#7d958f'],
  '--shiki-token-keyword': [L.accentGreen, D.accentGreen],
  '--shiki-token-parameter': [L.accentOrange, D.accentOrange],
  '--shiki-token-function': [L.link, D.link],
  '--shiki-token-string-expression': ['#4f6a00', '#a9c34f'],
  '--shiki-token-punctuation': [L.inkSecondary, '#8fa4a0'],
  '--shiki-token-link': [L.link, D.link],
  '--shiki-foreground': [L.ink, D.ink],
  '--shiki-background': [SOLARIZED.base2, D.bgRaised],

  // The shell's file-type glyphs are the only direct consumers of the static
  // palette; retint exactly those steps so attachment and file icons join the
  // palette (every alias token is overridden above, so no alias is affected).
  '--dsw-static-deepseek-500': ['#1f7ab0', '#62b3fa'],
  '--dsw-static-deepseek-450': ['#268bd2', '#7cc0e0'],
  '--dsw-static-green-500': ['#6b7d00', '#a3b74e'],
  '--dsw-static-amber-400': ['#b58900', '#d8b04e'],
  '--dsw-static-amber-500': ['#a57800', '#d8a93a'],
  '--dsw-static-red-600': ['#b32a22', '#f27462'],
  '--dsw-static-neutral-bluish-300': ['#a9a58f', '#5a7a79'],
};

// ---------------------------------------------------------------------------
// Verification
// ---------------------------------------------------------------------------
const checks = [
  // Light mode text
  [L.ink, L.bg, 6.5, 'light primary text'],
  [L.inkSecondary, L.bg, 4.8, 'light secondary text'],
  [L.inkTertiary, L.bg, 4.5, 'light tertiary text'],
  [L.inkCaption, L.bg, 3.9, 'light caption text'],
  [L.link, L.bg, 4.5, 'light link text'],
  [L.ink, L.bgRaised, 6.0, 'light primary text on raised layer'],
  [L.ink, L.bgSunken, 5.8, 'light primary text on sunken layer'],
  [L.ink, '#f6efdb', 6.2, 'light primary text on sidebar'],
  [L.inkSecondary, '#f6efdb', 4.5, 'light secondary text on sidebar'],
  [L.ink, SOLARIZED.base2, 5.8, 'light primary text on code/bubble'],
  [L.inkSecondary, SOLARIZED.base2, 4.2, 'light secondary text on code'],
  [L.cream, L.brandFill, 7.0, 'light primary-button ink'],
  [L.cream, L.accentBlue, 4.5, 'light info-button ink'],
  [L.accentGreen, L.bg, 4.5, 'light success text'],
  [L.accentRed, L.bg, 4.5, 'light error text'],
  [L.accentYellow, L.bg, 4.5, 'light warn text'],
  [L.accentYellowDeep, L.bg, 4.5, 'light warn label'],
  [L.accentViolet, L.bg, 4.5, 'light done text'],
  [L.indicatorBlue, L.bg, 3.0, 'light focus ring / caret (non-text)'],
  [L.accentBlue, L.bg, 4.5, 'light business accent as text (reference chips, cordis titles)'],
  [L.cream, L.darkSurface, 7.0, 'light hovercard/toast ink'],
  [L.mutedOnDark2, L.darkSurface, 4.5, 'light hovercard tertiary ink'],
  [L.link, SOLARIZED.base2, 4.8, 'light syntax keyword-link on code'],
  [L.accentGreen, SOLARIZED.base2, 4.0, 'light syntax keyword on code'],
  [L.inkSecondary, SOLARIZED.base2, 4.2, 'light syntax punctuation on code'],
  // Dark mode text
  [D.ink, D.bg, 6.5, 'dark primary text'],
  [D.inkSecondary, D.bg, 4.8, 'dark secondary text'],
  [D.inkTertiary, D.bg, 4.5, 'dark tertiary text'],
  [D.inkCaption, D.bg, 3.9, 'dark caption text'],
  [D.link, D.bg, 4.5, 'dark link text'],
  [D.ink, D.bgRaised, 5.8, 'dark primary text on layer1'],
  [D.inkSecondary, D.bgRaised, 4.5, 'dark secondary text on layer1'],
  [D.ink, D.bgRaised2, 5.0, 'dark primary text on layer2'],
  [D.ink, D.bgRaised3, 4.8, 'dark primary text on layer3'],
  [D.ink, D.sidebar, 6.0, 'dark primary text on sidebar'],
  [D.ink, D.bgRaised, 4.5, 'dark text on code block'],
  [D.darkInk, D.brandFill, 7.0, 'dark primary-button ink'],
  [D.cream, D.accentBlue, 3.0, 'dark info-button ink'],
  [D.accentGreen, D.bg, 4.5, 'dark success text'],
  [D.accentRed, D.bg, 4.5, 'dark error text'],
  [D.accentYellow, D.bg, 4.5, 'dark warn text'],
  [D.accentYellowDeep, D.bg, 4.5, 'dark warn label'],
  [D.accentViolet, D.bg, 4.5, 'dark done text'],
  [D.link, D.bg, 3.0, 'dark focus ring / caret (non-text)'],
  [D.accentBlueBright, D.bg, 4.5, 'dark business accent as text'],
  [D.accentBlueBright, D.bgRaised, 4.0, 'dark business accent on layer1'],
  [D.cream, '#1b4652', 7.0, 'dark hovercard/toast ink'],
  [D.mutedOnDark2, '#1b4652', 3.5, 'dark hovercard tertiary ink'],
  [D.link, D.bgRaised, 5.5, 'dark syntax keyword-link on code'],
  [D.accentGreen, D.bgRaised, 5.0, 'dark syntax keyword on code'],
  // Overlay surfaces whose ink comes from surface-scoped tokens
  [L.accentYellowDeep, L.toastSurface, 4.5, 'light toast warn icon'],
  [L.accentGreen, L.toastSurface, 4.5, 'light toast success icon'],
  [L.ink, L.toastSurface, 5.0, 'light toast label'],
  [L.link, L.toastSurface, 4.5, 'light toast action'],
  [D.accentYellowDeep, D.toastSurface, 3.0, 'dark toast warn icon'],
  [D.accentGreen, D.toastSurface, 3.0, 'dark toast success icon'],
  [L.inkTertiary, L.toastKey, 4.0, 'light tooltip keycap ink'],
  [D.inkTertiary, D.toastKey, 4.0, 'dark tooltip keycap ink'],
  [L.ink, '#f2ebd6', 5.0, 'light tooltip label'],
  [D.cream, '#1d4a55', 6.0, 'dark tooltip label'],
  [D.darkInk, D.accentRed, 4.5, 'dark on-color ink on error fill'],
  [D.darkInk, D.accentBlue, 3.0, 'dark on-color ink on info fill'],
  [D.mutedOnDark2, '#1b4652', 4.5, 'dark hovercard tertiary ink'],
  [L.mutedOnDark2, L.darkSurface, 5.0, 'light hovercard tertiary ink'],
  ['#b8b2ee', '#1b4652', 4.5, 'dark hovercard done state'],
  ['#f0a49c', '#1b4652', 4.5, 'dark hovercard error state'],
  ['#5eb4df', '#0d3d49', 4.5, 'dark business accent on input surface'],
  ['#5eb4df', '#10414e', 4.2, 'dark business accent on module surface'],
  [D.inkSecondary, '#10414e', 4.5, 'dark secondary ink on module surface'],
  [D.inkTertiary, D.bgRaised, 4.2, 'dark tertiary ink on code block'],
  [L.inkTertiary, SOLARIZED.base2, 4.0, 'light tertiary ink on code block'],
  // DSH 0.4 surfaces: appearance cards, turn-trigger notices and upload track.
  [L.accentBlue, SOLARIZED.base2, 3.0, 'light appearance selected border (non-text)'],
  [D.link, '#1b4652', 3.0, 'dark appearance selected border (non-text)'],
  [D.ink, '#1b4652', 5.0, 'dark primary text on appearance selected fill'],
  [L.ink, L.bgRaised, 6.5, 'light primary text on turn-trigger surface'],
  [L.inkSecondary, L.bgRaised, 4.5, 'light secondary text on turn-trigger surface'],
  [L.inkTertiary, L.bgRaised, 4.2, 'light tertiary text on turn-trigger surface'],
  [L.ink, L.bgSunken, 6.0, 'light primary text on hovered turn-trigger surface'],
  [L.inkSecondary, L.bgSunken, 4.5, 'light secondary text on hovered turn-trigger surface'],
  [L.inkTertiary, L.bgSunken, 4.2, 'light tertiary text on hovered turn-trigger surface'],
  [D.ink, D.bgRaised2, 5.5, 'dark primary text on turn-trigger surface'],
  [D.inkSecondary, D.bgRaised2, 5.0, 'dark secondary text on turn-trigger surface'],
  [D.inkTertiary, D.bgRaised2, 4.5, 'dark tertiary text on turn-trigger surface'],
  [D.ink, D.bgRaised3, 5.0, 'dark primary text on hovered turn-trigger surface'],
  [D.inkSecondary, D.bgRaised3, 4.5, 'dark secondary text on hovered turn-trigger surface'],
  [D.inkTertiary, D.bgRaised3, 4.3, 'dark tertiary text on hovered turn-trigger surface'],
  [SOLARIZED.base2 === '' ? '' : '#1f7ab0', L.bg, 2.5, 'light code file glyph'],
  ['#62b3fa', D.bg, 2.5, 'dark code file glyph'],
];
const failures = [];
for (const [fg, bg, target, label] of checks) {
  const ratio = contrast(fg, bg);
  const ok = ratio >= target;
  if (!ok) failures.push(`FAIL ${ratio.toFixed(2)} < ${target}  ${label}  (${fg} on ${bg})`);
}
console.log(`${checks.length - failures.length}/${checks.length} contrast checks pass`);
if (failures.length > 0) console.log(failures.join('\n'));

// Informational: effective border colors after alpha compositing.
function composite(fgHex, a, bgHex) {
  const F = parse(fgHex), B = parse(bgHex);
  return toHex(F.map((v, i) => v * a + B[i] * (1 - a)));
}
for (const [name, fg, a, bg] of [
  ['light border-l2', SOLARIZED.base03, 0.10, L.bg],
  ['light border-l4', SOLARIZED.base03, 0.18, L.bg],
  ['dark border-l2', '#fdf6e3', 0.11, D.bg],
  ['dark border-l4', '#fdf6e3', 0.19, D.bg],
]) console.log(`  border ${name}: ${composite(fg, a, bg)} (${contrast(composite(fg, a, bg), bg).toFixed(2)}:1 vs bg)`);

// ---------------------------------------------------------------------------
// Emit client.js
// ---------------------------------------------------------------------------
const tokenLines = Object.entries(T).map(([name, [light, dark]]) =>
  `  ${JSON.stringify(name)}: { light: ${JSON.stringify(light)}, dark: ${JSON.stringify(dark)} },`).join('\n');

const clientSource = `/**
 * Solarized Eye-care — whole-application palette override for DeepSeek Harness.
 * The same client is rendered by the Desktop app and the Web GUI.
 *
 * The module registers one theme token override layer through ctx.theme. The
 * layer carries a { light, dark } value for every semantic token the token
 * sheets expose, so the application's own Appearance setting (light / dark /
 * system) decides which half is painted, and switching it repaints every
 * surface without touching the user's saved preference.
 *
 * Layer removal (disabling the plugin or unloading the client row) restores the
 * built-in palette exactly; the override never writes settings or DOM.
 */
window.__ModuleLoader__.load({
  id: '@lijiawei255/dsh-plugin-solarized-eyecare',
  factory() {
    // ${Object.keys(T).length} semantic tokens, each with one value per palette mode.
    const TOKENS = {
${tokenLines}
    };

    return {
      inject: ['theme'],
      apply(ctx) {
        // The dynamic-package theme seat pins the layer identity to this package
        // and owns the disposer, so unloading restores the built-in palette.
        ctx.theme.overrideTokens('solarized-eyecare', TOKENS);
      },
    };
  },
});
`;

mkdirSync(pluginDir, { recursive: true });
writeFileSync(join(pluginDir, 'client.js'), clientSource);
writeFileSync(join(here, 'tokens.json'), JSON.stringify(T, null, 2) + '\n');
writeFileSync(join(here, 'palette.json'), JSON.stringify({ SOLARIZED, L, D }, null, 2) + '\n');
console.log(`\nWrote ${Object.keys(T).length} tokens -> dsh-plugin-solarized-eyecare/client.js`);
process.exitCode = failures.length > 0 ? 1 : 0;
