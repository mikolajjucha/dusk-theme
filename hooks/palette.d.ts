/** A color written #rrggbb. */
export type Hex = `#${string}`

export type Anchors = Record<
  'surface-0' | 'surface-1' | 'surface-2' | 'surface-3' | 'text-primary' | 'text-secondary' | 'text-muted',
  Hex
>
export type Roles = { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
export type Project = { name: string; light: Hex; dark: Hex }

export type Look = {
  mode: 'light' | 'dark'
  phase: string
  project: string | null
  anchors: Anchors
  roles: Roles
  backdrop: { color: 'surface-0' }
  message: {
    text: Hex
    heading: Hex
    tool: Hex
    assistantBg: Hex
    assistantTop: Hex
    assistantBorder: Hex
    userBg: Hex
    userTop: Hex
    userBorder: Hex
    shadow: Hex
  }
}

export const ACCENTS: Record<string, { light: Hex; dark: Hex }>
export function mix(a: Hex, b: Hex, t: number): Hex
export function phaseName(minute: number): string
export function parseProjects(spec: unknown): Project[]
export function projectFor(root: string, projects: readonly Project[]): Project | null
export function lookAt(minute: number, root: string, projects?: readonly Project[]): Look
