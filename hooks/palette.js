// Dusk: the colors for a minute of the day and a project.
// Plain JavaScript with no dependencies, so it can be checked outside the app.

// --- color math ---------------------------------------------------------------

const toRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const toHex = rgb => '#' + rgb.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')

/** Mixes two colors: t = 0 is a, t = 1 is b. */
export const mix = (a, b, t) => {
  const x = toRgb(a)
  const y = toRgb(b)
  return toHex(x.map((v, i) => v + (y[i] - v) * t))
}

// --- times of day -------------------------------------------------------------

const ANCHOR_KEYS = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted']

// Light, but muted: paper in the shade, never white.
// Cooler in the morning, warm at noon, sunset-tinted late in the afternoon.
const MORNING = {
  'surface-0': '#c6c4bc', 'surface-1': '#cdcbc3', 'surface-2': '#d3d1ca', 'surface-3': '#d3d1ca',
  'text-primary': '#171613', 'text-secondary': '#33312c', 'text-muted': '#45423c',
}
const NOON = {
  'surface-0': '#d5cdbe', 'surface-1': '#dcd5c7', 'surface-2': '#e2dccf', 'surface-3': '#e2dccf',
  'text-primary': '#1e1a14', 'text-secondary': '#3d362c', 'text-muted': '#50483b',
}
const LATE = {
  'surface-0': '#cdbfa7', 'surface-1': '#d5c8b2', 'surface-2': '#dcd0bc', 'surface-3': '#dcd0bc',
  'text-primary': '#221b12', 'text-secondary': '#42382a', 'text-muted': '#554938',
}

// Dark: violet at dusk, brown in the evening, amber phosphor at night.
const DUSK = {
  'surface-0': '#15131c', 'surface-1': '#1b1823', 'surface-2': '#211d2a', 'surface-3': '#272231',
  'text-primary': '#ebe5ef', 'text-secondary': '#c8bfd0', 'text-muted': '#a59bb0',
}
const EVENING = {
  'surface-0': '#16110e', 'surface-1': '#1c1612', 'surface-2': '#221b16', 'surface-3': '#28201a',
  'text-primary': '#f0e2cf', 'text-secondary': '#d3bfa5', 'text-muted': '#af9a80',
}
const NIGHT = {
  'surface-0': '#110c08', 'surface-1': '#17110b', 'surface-2': '#1c150e', 'surface-3': '#221a11',
  'text-primary': '#f2dcb8', 'text-secondary': '#d9b98a', 'text-muted': '#b39367',
}

const h = (hh, mm = 0) => hh * 60 + mm

// Keyframes in minutes of the day. Within one mode the colors blend smoothly;
// light and dark swap at 6:00 and 18:30.
const LIGHT_KEYS = [
  [h(6), MORNING],
  [h(9, 30), MORNING],
  [h(12, 30), NOON],
  [h(15), NOON],
  [h(18, 30), LATE],
]
const DARK_KEYS = [
  [h(18, 30), DUSK],
  [h(20), DUSK],
  [h(21, 30), EVENING],
  [h(23), NIGHT],
  [h(30), NIGHT], // 6:00 the next day
]

const lerpAnchors = (keys, minute) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [m0, a] = keys[i]
    const [m1, b] = keys[i + 1]
    if (minute >= m0 && minute <= m1) {
      const t = m1 === m0 ? 0 : (minute - m0) / (m1 - m0)
      const out = {}
      for (const k of ANCHOR_KEYS) out[k] = mix(a[k], b[k], t)
      return out
    }
  }
  return { ...keys[keys.length - 1][1] }
}

/** The name of the time of day for a minute of the day. */
export const phaseName = minute => {
  if (minute >= h(6) && minute < h(11)) return 'morning'
  if (minute >= h(11) && minute < h(15)) return 'day'
  if (minute >= h(15) && minute < h(18, 30)) return 'afternoon'
  if (minute >= h(18, 30) && minute < h(20, 30)) return 'dusk'
  if (minute >= h(20, 30) && minute < h(23)) return 'evening'
  return 'night'
}

// --- projects -----------------------------------------------------------------

const ROLES = {
  light: { accent: '#b0582a', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#7a4f94' },
  dark: { accent: '#ffa94d', danger: '#e8705a', success: '#a8c97a', warning: '#e9c46a', pro: '#c9a0dc' },
}

/** Accent colors a project can take, for light and dark. */
export const ACCENTS = {
  green: { light: '#2f7d4f', dark: '#7fd19a' },
  blue: { light: '#2f64a8', dark: '#86b4ee' },
  teal: { light: '#1f7a78', dark: '#6fd0c8' },
  violet: { light: '#6a4aa8', dark: '#b79cf0' },
  rose: { light: '#a8445e', dark: '#f09ab0' },
  amber: { light: '#9a6410', dark: '#f0c060' },
}

/**
 * Reads the `projects` option: comma-separated `text=color` pairs, such as
 * `my-app=green, api=blue`. A project matches when its folder path contains
 * the text, case ignored. Unknown colors and empty pairs are skipped.
 */
export const parseProjects = spec =>
  String(spec ?? '')
    .split(',')
    .map(pair => pair.split('=').map(s => s.trim()))
    .filter(([text, color]) => text && color && ACCENTS[color.toLowerCase()])
    .map(([text, color]) => ({ name: text, ...ACCENTS[color.toLowerCase()] }))

export const projectFor = (root, projects) =>
  projects.find(p => root.toLowerCase().includes(p.name.toLowerCase())) ?? null

// --- the whole look -----------------------------------------------------------

/**
 * Everything the theme needs for a minute of the day and the session's folder:
 * anchors, roles, accent, and the message and backdrop colors.
 */
export const lookAt = (minute, root, projects = []) => {
  const m = ((minute % 1440) + 1440) % 1440
  const mode = m >= h(6) && m < h(18, 30) ? 'light' : 'dark'
  const anchors = mode === 'light' ? lerpAnchors(LIGHT_KEYS, m) : lerpAnchors(DARK_KEYS, m < h(6) ? m + 1440 : m)
  const project = projectFor(root, projects)
  const roles = { ...ROLES[mode] }
  if (project) roles.accent = project[mode]
  const accent = roles.accent

  const s1 = anchors['surface-1']
  const s2 = anchors['surface-2']
  const t1 = anchors['text-primary']
  const dark = mode === 'dark'

  // The chat's background is the app's own color (surface-0).
  const backdrop = { color: 'surface-0' }

  const assistantBg = dark ? s1 : s2
  const userBg = mix(dark ? s2 : s1, accent, dark ? 0.1 : 0.08)

  // One color across the whole app: sidebar, side panels, the band under the
  // prompt and the chat share one shade. Messages take their backgrounds from
  // the original surfaces, so they still stand out.
  const flat = { ...anchors }
  for (const k of ['surface-1', 'surface-2', 'surface-3']) flat[k] = anchors['surface-0']

  return {
    mode,
    phase: phaseName(m),
    project: project?.name ?? null,
    anchors: flat,
    roles,
    backdrop,
    message: {
      text: t1,
      heading: dark ? mix(accent, t1, 0.25) : mix(accent, t1, 0.35),
      tool: anchors['text-secondary'],
      assistantBg,
      assistantTop: dark ? mix(assistantBg, t1, 0.03) : mix(assistantBg, '#ffffff', 0.15),
      assistantBorder: mix(assistantBg, accent, dark ? 0.12 : 0.14),
      userBg,
      userTop: mix(userBg, accent, dark ? 0.06 : 0.05),
      userBorder: mix(userBg, accent, dark ? 0.4 : 0.35),
      shadow: dark ? '#00000066' : '#3a2a1a1f',
    },
  }
}
