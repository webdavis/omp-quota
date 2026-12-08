# omp-quota

This [omp](https://github.com/can1357/oh-my-pi) extension shows one status with three parts. The parts are what the session waits on, how full the context is, and how much of your subscription you have used.

```text
? 3m · ctx 34% · 7d 45% · Fable 62% ↺ 3d
```

## Install

```sh
omp plugin install npm:@webdavis/omp-quota
```

Restart omp after the install.

## Use

There is nothing to do. The status shows for the main agent in omp's interactive screen.

| Part      | Example       | Meaning                                                                      |
| --------- | ------------- | ---------------------------------------------------------------------------- |
| Attention | `? 3m`        | A tool approval or a plan review has waited on you for 3 minutes             |
| Attention | `↻ 2/5`       | omp retries after a provider error: attempt 2 of 5                           |
| Context   | `ctx 34%`     | The context holds 34% of what it can hold before omp compacts it             |
| Context   | `ctx 58% 2×`  | The tokens are past the model's long-context price threshold                 |
| Context   | `ctx –`       | The agent on screen has no context to read                                   |
| Usage     | `Max 20x`     | The plan of the account this session uses, as omp reports it                 |
| Usage     | `Max 20x you` | The plan, then the name before the `@` of that account's email               |
| Usage     | `7d 45%`      | 45% of your 7-day window is used. A tier's window shows its name, as `Fable` |
| Usage     | `↺ 3d`        | The windows before it reset in 3 days                                        |

- With compaction off, `ctx` is the share of the model's whole window. When omp's compaction setting cannot be read, it is the token count, as in `ctx 250K`.
- While a subagent is on screen, `ctx` is that subagent's.
- A window of a day or longer shows from 30% used, and a shorter one from 50%. At most the two windows nearest their limits show.
- A figure turns to your theme's warning color at 80%, and to its error color at 95%, where it also gets a `!`.
- A usage reading older than 12 minutes is dim.
- On a narrow pane the status shortens. Under 200 columns the user part of the account's email goes, the `you` of `Max 20x you`. Under 160 columns the plan goes and a tier's name becomes its first letter. Under 140 columns the reset time goes. Under 120 columns usage goes.

### The report

Run `/quota` to see what the extension last read:

```text
context-used:       27,871 of 1,000,000 tokens (3% of the window)
compacts-at:        500,000 tokens (50% of the window)
until-compaction:   472,129 tokens

claude:             Max 20x, you@example.com
                    ▶ this session's account
this-week:          █░░░░░░░░░  18% used   resets Sat 4:00 AM (in 3d 4h)
fable:              ████████░░  83% used   resets Sat 4:00 AM (in 3d 4h)

codex:              pro, you@example.com
this-week:          ░░░░░░░░░░   3% used   resets Mon 1:00 AM (in 5d 1h)

read 2m ago
```

- The report lists every account omp is logged in to, with the one this session uses first.
- A bar fills one cell for each full tenth used. The bar and its percent turn to the warning and error colors at the same percents as the status.
- A reset shows in your computer's time zone.
- The dim last line is the age of the usage reading. After a failed read, a `last-usage-error` or `last-context-error` row gives the error and its age.

### Where it shows

omp shows the status as a chip in the status line when your layout lists the `status` segment. Otherwise it shows in a row under the input box. To show it only in the status line, add `status` to a segment list and turn the row off:

```yaml
statusLine:
  showHookStatus: false
```

## Settings

| Setting              | Meaning                                                  | Default |
| -------------------- | -------------------------------------------------------- | ------- |
| `showLongWindowsAt`  | The percent at which a window of a day or longer shows   | `30`    |
| `showShortWindowsAt` | The percent at which a shorter window shows              | `50`    |
| `warnAt`             | The percent at which a figure turns to the warning color | `80`    |
| `alertAt`            | The percent at which a figure turns to the error color   | `95`    |

```sh
omp plugin config set @webdavis/omp-quota showLongWindowsAt 0
```

A change applies once you restart omp. A value that is not a number from 0 to 100 gives the default, and the extension says so when the session starts.

## Limits

- The extension needs omp 19.4 or later.
- It reads omp's compaction ceiling, its usage reports and its agent list from outside omp's extension interface. If an omp update changes one, that part falls back and the extension warns once. A weekly CI job checks them against the newest omp.
- With several accounts logged in to one provider, usage shows once the session's first request has picked one.
- A subagent that runs in a worker thread shows `ctx –`.
- The reset icon is a Nerd Font glyph, so it needs a Nerd Font. This page shows it as `↺`, because GitHub cannot draw it.

## Develop

```sh
bun install                # installs the dependencies in package.json
bun run test               # runs the unit and integration tests, which load nothing from omp
bun run test:omp           # runs the contract tests, which load omp, with the settings saved in test/fixtures
bun run typechecker        # runs the TypeScript type-checker on src/ and test/
bun run format             # formats the files with Prettier
bun run format:check       # checks the format and changes no file
bun run verify             # runs the CI checks: the tests, the type-checker and the format check
bun run workflows:check    # runs actionlint and zizmor on the GitHub Actions workflows
bun run scripts:check      # runs shellcheck and shfmt on the shell scripts
```

`workflows:check` needs `actionlint` and `zizmor`. They are separate programs, not dependencies. Install them:

```sh
brew install actionlint zizmor
```

`workflows:check` also needs a `gh` login. Then zizmor can do the audits that call the GitHub API, as CI does. Log in:

```sh
gh auth login
```

`scripts:check` needs `shellcheck` and `shfmt`. They are separate programs, not dependencies. Install them:

```sh
brew install shellcheck shfmt
```

## Release

Each merge to `main` makes a release. No manual step is necessary. The `publish` workflow does these steps:

1. It does the checks.
2. It calculates the next version from the commits since the last git tag. A breaking change increases the first number. A `feat` commit increases the second number. All other commits increase the third number.
3. It writes the version to `package.json`, commits the change to `main` and creates a git tag for the commit. The commit and the git tag are signed.
4. It publishes the package to npm and creates the GitHub release.

After a merge, pull `main` to get the version commit.
