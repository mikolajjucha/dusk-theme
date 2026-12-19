# Dusk

A calm theme for Claude Code that follows the time of day.

Dusk is muted paper in the morning, warm paper by day, violet at dusk and amber phosphor at night. As the evening goes on it gets darker and puts out less blue light. Nothing moves or blinks. Colors change a little every five minutes, so you only notice the change when you look away and back. Each of your projects can also have its own accent color, which makes it easy to tell several sessions apart.

## What it looks like

| Time | Look |
| --- | --- |
| 6:00 – 11:00 | **Morning**: muted, slightly cool paper |
| 11:00 – 15:00 | **Day**: warm paper in the shade, never white |
| 15:00 – 18:30 | **Afternoon**: paper warming toward sunset |
| 18:30 – 20:30 | **Dusk**: deep violet |
| 20:30 – 23:00 | **Evening**: warm brown |
| 23:00 – 6:00 | **Night**: amber phosphor, like an old terminal |

- **One color for the whole app.** The sidebar, the side panels and the chat share one shade.
- **Soft, rounded messages.** Rounded cards without outlines, whose edges fade gently into the background.
- **Easy on the eyes.** Monospaced type with generous line height, and body text at 9:1 contrast or better at every hour.
- **Project accents.** Headings, a light tint on your own messages and code keywords take the project's color.

Dusk draws in the Claude desktop app and the Claude mobile app. Claude Code in a terminal or an editor doesn't draw themes.

## Install

At the prompt of a Claude Code session in a terminal:

```
/plugin install dusk --marketplace mikolajjucha/dusk-theme
```

Answer `y` to add the marketplace, then pick the user scope. Dusk starts in that session and in every session after it.

From a shell:

```
claude plugin install dusk --marketplace mikolajjucha/dusk-theme
```

In the desktop app: click **+** next to the prompt box, then **Plugins** → **Add marketplace** with `mikolajjucha/dusk-theme`, then **Add plugin**.

## Project colors

Set the **Project colors** option to comma-separated `text=color` pairs:

```
my-app=green, api=blue
```

A session whose folder path contains the text takes that accent (case ignored). The colors are `green`, `blue`, `teal`, `violet`, `rose` and `amber`. Other sessions use the time of day's own accent: terracotta by day and amber at night.

You can set the option when you install, or later:

```
claude plugin configure dusk@dusk-theme
```

## Preview another hour

| Command | What it does |
| --- | --- |
| `/dusk` | Shows the time of day, mode and project |
| `/dusk 21:30` | Previews the theme at 21:30 |
| `/dusk auto` | Goes back to the clock |

## Turn it off

```
claude plugin disable dusk@dusk-theme
```

## License

MIT
