# Tasqmate plugin for Claude Code and Codex

One install gives a coding agent Tasqmate's hosted MCP server (`https://tasqmate.com/mcp`)
and two skills for the work-on-a-task loop. The server signs you in with your Tasqmate
account: a page opens where you pick the agent the connection works as (one you own, or as
an admin a new one), and it acts as that agent until someone revokes its key on the agent's
page in Settings › Agents.

| Skill | Claude Code | Codex | What it does |
| --- | --- | --- | --- |
| `work-on` | `/tasqmate:work-on ENG-42` | `$tasqmate:work-on ENG-42` | `task_start`: take the task, move it to In Progress, read its context, make the branch |
| `wrap-up` | `/tasqmate:wrap-up ENG-42 <PR URL>` | `$tasqmate:wrap-up ENG-42` | Link the pull request, comment a summary, move the task to review |

## Claude Code

```sh
claude plugin marketplace add pxlabz/tasqmate-plugin
claude plugin install tasqmate@tasqmate
```

Or, in a session, `/plugin marketplace add pxlabz/tasqmate-plugin` then `/plugin install tasqmate@tasqmate`.
Sign in with `/mcp` (pick `plugin:tasqmate:tasqmate`), or
`claude mcp login plugin:tasqmate:tasqmate` from a shell.

## Codex

```sh
codex plugin marketplace add pxlabz/tasqmate-plugin
codex plugin add tasqmate@tasqmate
```

Or run `/plugins` in a session and install Tasqmate from there. Then sign in with
`codex mcp login tasqmate`.

## What is in here

- `plugins/tasqmate/`: the plugin.
  - `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`: one manifest per tool.
  - `.mcp.json`: the hosted server, read by both.
  - `skills/`: `work-on` and `wrap-up`, read by both. They say the same as the server's own
    `work-on` and `wrap-up` MCP prompts, and name only tools every new connection has (the
    server's `core` toolset); keep them in step with the server.
- `.claude-plugin/marketplace.json` (Claude Code) and `.agents/plugins/marketplace.json` (Codex):
  the marketplaces that list it. Both use the name `tasqmate`, so the install command reads
  `tasqmate@tasqmate` in either tool.

## Changing it

Raise `version` in both manifests on every change: Claude Code and Codex compare it to decide
whether an installed copy needs updating. Before pushing, check it with:

```sh
bun validate.ts
claude plugin validate --strict plugins/tasqmate
claude plugin validate --strict .
```

## License

MIT
