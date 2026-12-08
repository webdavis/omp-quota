# omp-quota

An [omp](https://github.com/can1357/oh-my-pi) extension that shows your Claude Code and Codex usage in omp's status
line.

![omp's status line showing context use, subscription usage and when it resets](docs/status-line.png)

## Features

| Feature                        | What it shows                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| 5-hour and weekly usage limits | How much you have used of each, with a countdown to each reset                                 |
| Usage pace                     | `↑20%` or `↓12%` when you are 10 or more points ahead of or behind an even pace, on wide panes |
| Context window used            | `ctx 34%`: how close the conversation is to the point where omp compacts it                    |
| Long context pricing           | `$` when the conversation is long enough that the model charges more for each token            |
| Waiting for your approval      | `? 3m`: how long the agent has waited for you to approve a tool call or review a plan          |
| Auto-retry attempt             | `↻ 2/5`: which attempt omp is on after a provider error                                        |
| Print a usage report           | `/quota` prints the context, then the plan, email and usage for all of your accounts           |

## Install

```bash
omp plugin install npm:@webdavis/omp-quota
```

> [!NOTE]
> Restart omp after the install.

## Usage

The status shows in omp's status line. There is nothing to set up.

| What you see              | What it means                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `? 3m`                    | The agent has waited 3 minutes for you to approve a tool call or review a plan          |
| `↻ 2/5`                   | The agent is retrying after a provider error: attempt 2 of 5                            |
| `ctx 34%`                 | The conversation is 34% of the way to when omp compacts it                              |
| `ctx 58% $`               | The model now charges more for each token, so your next message costs more              |
| `ctx n/a`                 | The agent on screen has no context to read                                              |
| `Max 20x`                 | Your plan                                                                               |
| `Max 20x you`             | Your plan, then the part of your account's email before the `@`                         |
| `Max 20x you@example.com` | Your plan, then your account's whole email                                              |
| `7d ██░░░ 45%`            | You have used 45% of your 7-day usage. A limit for one model shows its name, as `Fable` |
| `↑20%`                    | You are using it 20 points faster than an even pace, so you may run out early           |
| `↓12%`                    | You are using it 12 points slower than an even pace, so you have room to spare          |
| `↺ 3d`                    | The usage resets in 3 days                                                              |

### Which limits show

A limit stays hidden until you have used enough of it:

| Limit                               | Shows from |
| ----------------------------------- | ---------- |
| A day or longer, such as the weekly | 30% used   |
| Shorter than a day, such as 5-hour  | 50% used   |

Only the two limits closest to being used up show. The pace marker shows once you are 10 or more points off an even
pace. You can change these points in [Settings](#settings).

### Colors

- Usage and context are in your theme's success color under 70%, its warning color from 70% and its error color from
  90%, with a `!` added at 90%.
- Ahead of pace is in the warning color from 10 points, and in the error color from 25. Behind pace is dim.
- A usage reading older than 12 minutes is dim.

### Narrow panes

omp drops the whole status from its status line when it does not fit, so the status shows the fullest version that
fits beside your other segments, and gets shorter as space runs out:

![The status with the plan, the whole email, bars, pace and the reset](docs/status-line.png)

![The status with the plan, the part of the email before the @, bars, pace and the reset](docs/status-line-email-name.png)

![The status with the plan, bars, pace and the reset](docs/status-line-plan.png)

![The status with usage percents, short model names and the reset](docs/status-line-short.png)

After that, reset times go, then usage, leaving `ctx` alone.

If the status shows in the row under the input box instead, the pane's width decides:

| Pane width  | What shows                                                         |
| ----------- | ------------------------------------------------------------------ |
| 240 or more | Everything, with the part of your email before the `@`             |
| 200 to 239  | The plan, the bars and the pace                                    |
| 140 to 199  | Usage and reset times, with a model's name cut to its first letter |
| 120 to 139  | Usage, without reset times                                         |
| Under 120   | No usage                                                           |

### Context

- While a subagent is on screen, `ctx` shows that subagent's context.
- If omp's auto-compact is off, `ctx` is how much of the model's whole context window is used.
- If omp's auto-compact setting cannot be read, `ctx` is the token count, as in `ctx 250K`.

### The report

Run `/quota` to see what the extension last read. The report shows under the agent's latest reply:

![The /quota report: the context, then each account with its plan and usage bars](docs/quota-report.png)

- It lists every account omp is logged in to. The account this session uses comes first, marked
  `← used by this session`.
- Each bar fills one cell for every 10% used, and turns to the warning and error colors at the same points as the
  status.
- A reset shows in your computer's time zone.
- The dim last line says how long ago the usage was read. If a read fails, a `last-usage-error` or `last-context-error`
  row says what went wrong and when.
- Press `Alt+O`, then the letter shown on a button: an account's email copies it, and an account's name, such as
  `claude:`, opens that provider's usage page. Before the first reply, the report prints without buttons.

### Show it in the status line

omp puts the status in its status line only when your status line layout includes the `status` segment. Without it, the
status shows in a row under the input box instead. To use only the status line, add `status` to one of your segment
lists and turn the row off:

```yaml
statusLine:
  showHookStatus: false
```

## Settings

| Setting              | Meaning                                                                                  | Default |
| -------------------- | ---------------------------------------------------------------------------------------- | ------- |
| `showLongWindowsAt`  | Show a limit of a day or longer, such as the weekly one, once you have used this percent | `30`    |
| `showShortWindowsAt` | Show a shorter limit, such as the 5-hour one, once you have used this percent            | `50`    |
| `warnAt`             | Turn the status to the warning color at this percent                                     | `70`    |
| `alertAt`            | Turn the status to the error color at this percent                                       | `90`    |

```bash
omp plugin config set @webdavis/omp-quota showLongWindowsAt 0
```

Restart omp for a change to apply. A value that is not a number from 0 to 100 is ignored and the default is used. The
extension tells you so when the session starts.

## Limits

- Needs omp 19.4 or later.
- Some of what it reads comes from parts of omp that can change without notice: the compaction point, the usage reports
  and the agent list. If an omp update breaks one, that part is skipped and omp-quota warns you once. A weekly CI check
  runs against the newest omp.
- If you are logged in to several accounts of one provider, usage appears after your first message, once omp has picked
  an account.
- A subagent that runs in a worker thread shows `ctx n/a`.
- The reset icon is a Nerd Font glyph, so it needs a Nerd Font. This page shows it as `↺`, because GitHub cannot draw
  it.

## Develop

### Setup

Install the dependencies:

```bash
bun install
```

Install the linters for the GitHub Actions workflows and the shell scripts:

```bash
brew install actionlint zizmor shellcheck shfmt
```

Log in to GitHub, so zizmor can call the GitHub API as CI does:

```bash
gh auth login
```

### Commands

```bash
bun run test               # runs the unit and integration tests, which load nothing from omp
bun run test:omp           # runs the contract tests, which load omp, with the settings saved in test/fixtures
bun run typechecker        # runs the TypeScript type-checker on src/ and test/
bun run format             # formats the files with Prettier
bun run format:check       # checks the format and changes no file
bun run verify             # runs the CI checks: the tests, the type-checker and the format check
bun run workflows:check    # runs actionlint and zizmor on the GitHub Actions workflows
bun run scripts:check      # runs shellcheck and shfmt on the shell scripts
```

## Versions

Every merge to `main` publishes a new version to npm. See [Releases](https://github.com/webdavis/omp-quota/releases) for
what changed in each one.

For automatic versioning, `git` commits must follow
[Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) style. This means the `git` commit subject line
needs to be written in one of the following formats:

- `type: summary`
- `type(scope): summary`

The commit type sets the next version number. Here is a breakdown of the different commit types and their corresponding
version bumps:

| Commit            | Type                                                                                       | Raises           | Example            |
| ----------------- | ------------------------------------------------------------------------------------------ | ---------------- | ------------------ |
| A breaking change | Any type followed by `!`, such as `feat!`, or a `BREAKING CHANGE:` line in the commit body | The major number | `1.4.2` to `2.0.0` |
| A new feature     | `feat`                                                                                     | The minor number | `1.4.2` to `1.5.0` |
| Anything else     | `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`                 | The patch number | `1.4.2` to `1.4.3` |
