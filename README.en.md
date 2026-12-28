<p align="center">
  <img src="assets/cover.svg" alt="AI Agent Skills · Codex, Claude Code, Cursor" width="100%">
</p>

<p align="center">
  <a href="README.md">Türkçe</a> · <strong>English</strong>
</p>

**Five independent skills for coding agents.** Start with a real task, from reviewing a Git branch to checking an app release. Each skill includes its instructions, examples and any scripts it needs. The instructions are in Turkish and you can ask for results in English.

[Skills](#skills) · [Setup](#setup) · [Translation example](#translation-example) · [Prompts](#prompts) · [Requirements](#requirements)

## Getting started

Imagine you have just changed a checkout screen and added a new message. You want to check that it works in every language.

1. **Find the changes.** Use [branch review](skills/git-branch-review/SKILL.md) to identify the affected screens and translation files.
2. **Find gaps.** Use [translation checks](skills/i18n-gap-audit/SKILL.md) to compare keys and variable names across languages.
3. **Verify behavior.** Ask for a [parallel review](skills/parallel-defect-audit/SKILL.md) of the cart and checkout. Request reproduction steps, the expected result and the actual result for each issue.

For a translation check alone, use just the second skill. Each skill works independently.

## Skills

| Task | Skill | What you get |
| --- | --- | --- |
| **Find a reproducible defect** | [`parallel-defect-audit`](skills/parallel-defect-audit/SKILL.md) | Each reviewer looks at one part of the project. You get one list with evidence, severity and steps to reproduce. |
| **Review a branch before merging** | [`git-branch-review`](skills/git-branch-review/SKILL.md) | Compare commits, spot files changed on both sides and flag configuration changes. |
| **Check a translation** | [`i18n-gap-audit`](skills/i18n-gap-audit/SKILL.md) | Find missing keys, mismatched variables and text that bypasses translation. |
| **Localize store screenshots** | [`store-visuals-localize`](skills/store-visuals-localize/SKILL.md) | Render localized artwork, compare dimensions and look for text left in the source language. |
| **Check an Expo release** | [`expo-store-release`](skills/expo-store-release/SKILL.md) | Compare release profiles, version numbers and companion app settings before a build. |

## Setup

Clone the collection next to your project.

```sh
git clone --depth 1 --branch kaynak https://github.com/Arda444/ai-agent-skills.git
```

Copy one complete folder from [skills/](skills/) into the target project. Use the location for your agent. If the folder already exists, compare the files before replacing anything.

| Agent | Project folder | Example after installation |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/` | `.agents/skills/i18n-gap-audit/SKILL.md` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` | `.claude/skills/i18n-gap-audit/SKILL.md` |
| [Cursor](https://cursor.com/docs/skills) | `.cursor/skills/` | `.cursor/skills/i18n-gap-audit/SKILL.md` |

Open your project in a new agent session and select the skill by name. You can also run the helper scripts directly.

## Translation example

The Turkish file contains both the cart title and the total. The English file contains only the title.

<img src="assets/key-parity.svg" width="100%" alt="Both languages have cart.title. Only the Turkish file has cart.total.">

With the Codex layout above and `tr.json` and `en.json` in `locales/`, run this from the project root.

```sh
node .agents/skills/i18n-gap-audit/scripts/key_parity.mjs --dir locales --base tr --list
```

The [checker](skills/i18n-gap-audit/scripts/key_parity.mjs) prints this line in Turkish. Here, “eksik” means “missing”.

```text
[en] eksik: cart.total
```

The check leaves both files unchanged. Add the English translation and run the check again. If the key disappears from the list, both files contain it. Review the meaning of the translation separately.

| Option | When to use it |
| --- | --- |
| `--list` | Include all missing and extra keys beyond the first 20 |
| `--json` | Pass the report to another tool |
| `--strict` | Exit with code 2 for missing or extra keys or empty values |

## Prompts

<details>
<summary><strong>parallel-defect-audit</strong> · Find a reproducible defect</summary>

> Review the search and favorites screens in parallel. Report only issues you can reproduce. Leave the code unchanged.

</details>

<details>
<summary><strong>git-branch-review</strong> · Review a branch before merging</summary>

> Compare my current branch with origin/feature/search using local references. Show overlapping edits and leave the working tree untouched.

</details>

<details>
<summary><strong>i18n-gap-audit</strong> · Check a translation</summary>

> Compare the Turkish and English translations in ./locales. List missing keys separately from placeholders that changed.

</details>

<details>
<summary><strong>store-visuals-localize</strong> · Localize store screenshots</summary>

> Check the English store screenshots against the Turkish originals. Flag changed dimensions and any remaining Turkish text. Keep the originals intact.

</details>

<details>
<summary><strong>expo-store-release</strong> · Check an Expo release</summary>

> Check the iOS release profile against version 2.3.0, build 42. Report discrepancies only. Do not start a build or submit anything.

</details>

## Requirements

Install tools for the tasks you plan to run.

| Skill | Local tools |
| --- | --- |
| Parallel review | A coding agent. Parallel execution requires support for subagents. |
| Branch review | Git and PowerShell. Sync with backups requires Windows and Robocopy. Preview with `-DryRun` first. |
| Translation checks | Node.js. All four checkers use built-in modules. |
| Store artwork | Python 3.10+ and Pillow for dimensions. For OCR, add Tesseract with the target language packs and `pytesseract`. Rendering uses Node.js, Playwright and Chromium. |
| Expo releases | Node.js 20+ for local checks. Remote build history also requires PowerShell, EAS CLI and an Expo account. |

> [!NOTE]
> A review request covers inspection. Ask explicitly before merging, pushing, building or submitting a release. Keep signing files and credentials outside the skill folders.
