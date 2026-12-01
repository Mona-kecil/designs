// Which elements each mixer control changes, so hovering a control can point at them in the preview.
export const AFFECTS: Record<string, string> = {
  'role:heading': 'h1, h2, h3, .display, .stat-value, .price, .brand, .quote',
  'role:body': '.prose p, .lede, .list p, td, .checks li, .muted:not(.stat-label)',
  'role:ui': 'button, input, textarea, select, label, th, .badge, .nav-links, .kicker, .stat-label',
  'role:mono': 'code, pre, .mono',
  '--text-base': 'p, li, td, button, input, textarea',
  '--scale-ratio': 'h1, h2, h3, .display, .stat-value, .price, .quote',
  '--radius-container': '.block, .inset',
  '--radius-control': '.button, .input, .segmented, .switch, .badge, .icon',
  '--border-width': '.block, .button, .input, .segmented, .switch, .badge',
  '--gap': '.layout',
  '--pad': '.block',
};

export const TEMPLATES = [
  ['dashboard', 'Dashboard'],
  ['landing', 'Landing'],
  ['settings', 'Settings'],
  ['article', 'Article'],
  ['components', 'Components'],
] as const;
