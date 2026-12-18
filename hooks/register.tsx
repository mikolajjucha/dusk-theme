import type { EngineInterface, Register, ThemeSetArgs, ThemeMessageRule } from 'claude-code'

import { makeColors } from './make-colors.js'
import { lookAt, parseProjects } from './palette.js'
import type { Project } from './palette.js'

// Dusk: a theme that follows the time of day (muted paper by day, violet at
// dusk, amber phosphor at night) and tints its accent with the color of the
// project the session works in. Nothing moves: colors shift a little every
// five minutes.

const TICK_MS = 5 * 60_000

let offsetMin: number | null = null // the computer's time zone offset, in minutes
let preview: number | null = null // a time previewed with /dusk, in minutes of the day
let lastKey = ''

/** The computer's time zone, from `date +%z`, such as +0100. */
const readOffset = async ($: EngineInterface): Promise<number> => {
  try {
    const { exitCode, stdout } = await $.process.run(['date', '+%z'], { timeoutMs: 5000 })
    const m = /^([+-])(\d\d)(\d\d)/.exec(stdout.trim())
    if (exitCode === 0 && m) {
      const sign = m[1] === '-' ? -1 : 1
      return sign * (Number(m[2]) * 60 + Number(m[3]))
    }
  } catch {
    // without `date`, the runtime's own time zone stands
  }
  return -new Date().getTimezoneOffset()
}

const minuteNow = async ($: EngineInterface): Promise<number> => {
  if (preview !== null) return preview
  offsetMin ??= await readOffset($)
  const now = await $.clock.now()
  return Math.floor(now / 60_000 + offsetMin) % 1440
}

const build = (minute: number, root: string, projects: readonly Project[]) => {
  const L = lookAt(minute, root, projects)
  const { theme } = makeColors({
    label: 'Dusk',
    only: L.mode,
    roles: L.roles,
    [L.mode]: { gray: { anchors: L.anchors } },
  })
  const g = L.message
  const radius = 18

  const user: ThemeMessageRule = {
    color: g.text,
    backgroundColor: g.userBg,
    borderColor: g.userBorder,
    borderWidth: 1,
    radius,
    paddingX: 18,
    paddingY: 12,
    shadow: { x: 0, y: 3, blur: 16, color: g.shadow },
    fill: { gradient: { angle: 135, stops: [g.userTop, g.userBg] } },
  }
  const assistant: ThemeMessageRule = {
    color: g.text,
    backgroundColor: g.assistantBg,
    borderColor: g.assistantBorder,
    borderWidth: 1,
    radius: radius + 2,
    paddingX: 22,
    paddingY: 16,
    shadow: { x: 0, y: 5, blur: 22, color: g.shadow },
    fill: { gradient: { angle: 180, stops: [{ at: 0, color: g.assistantTop }, { at: 0.35, color: g.assistantBg }, { at: 1, color: g.assistantBg }] } },
  }

  const base: ThemeSetArgs = {
    colors: theme,
    overrideColorScheme: L.mode,
    backdrop: L.backdrop,
  }
  const look: ThemeSetArgs = {
    ...base,
    style: {
      Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 23, letterSpacing: 0.2 },
      Heading: { fontFamily: ['mono'], color: g.heading, fontWeight: 'semibold', letterSpacing: 1 },
      UserMessage: user,
      AssistantMessage: assistant,
      ToolUse: {
        fontFamily: ['mono'],
        color: g.tool,
        backgroundColor: g.assistantBg,
        borderColor: g.assistantBorder,
        borderWidth: 1,
        radius: 12,
        paddingX: 12,
        paddingY: 4,
      },
    },
  }
  return { L, base, look, key: JSON.stringify([L.anchors, L.roles.accent]) }
}

const fmt = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`

let projects: readonly Project[] = []

const apply = async ($: EngineInterface, force = false) => {
  const root = await $.session.root()
  const { L, base, look, key } = build(await minuteNow($), root, projects)
  if (!force && key === lastKey) return L
  lastKey = key

  let set
  try {
    set = await $.theme.set(look)
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(base)
  }
  // No status line message: when no window is attached the theme simply
  // waits and draws once one is. The reason goes to the log alone.
  if (!set.isDrawn) {
    $.ui.log(`dusk: ${set.reason}`)
  }
  return L
}

export const register: Register = (on, options) => {
  projects = parseProjects(options.projects)

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'dusk',
      description: 'Dusk theme: show the time of day, preview a time (/dusk 21:30) or go back to the clock (/dusk auto)',
    })
    await apply($, true)
    $.clock.every(TICK_MS, () => apply($))

    return next(e)
  })

  on('command.run', { command: 'dusk' }, async ($, e) => {
    const arg = e.args.trim()
    const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(arg)

    if (m) {
      const hh = Number(m[1])
      const mm = Number(m[2] ?? 0)
      if (hh > 23 || mm > 59) return { text: 'Give a time from 0:00 to 23:59, such as /dusk 21:30.' }
      preview = hh * 60 + mm
    } else if (arg === 'auto' || arg === '') {
      if (arg === 'auto') preview = null
    } else {
      return { text: 'Usage: /dusk, /dusk 21:30 or /dusk auto.' }
    }

    const L = await apply($, true)
    const when = preview !== null ? `previewing ${fmt(preview)}` : `following the clock, now ${fmt(await minuteNow($))}`
    const where = L.project ? `project ${L.project}` : 'no project color'
    return { text: `Dusk: ${L.phase} (${L.mode}), ${where}, ${when}.` }
  })
}
