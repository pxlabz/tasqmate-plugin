---
name: work-on
description: Start work on a Tasqmate task by its key, such as ENG-42. Use when asked to work on, pick up, start or fix a Tasqmate task. Takes the task, moves it to In Progress, reads its context, and names the branch.
argument-hint: <task key, such as ENG-42>
---

Work on the Tasqmate task whose key was given with this request (such as ENG-42). If no key was given, ask which task, or call `task_list` with `assignee: "me"` and offer the open ones.

The tools below are the Tasqmate MCP server's. If they are missing, the server is not signed in: tell the person to run `/mcp` (Claude Code) or `codex mcp login tasqmate` (Codex) and pick an agent on the page that opens.

1. Call `task_start` with the key as `id`. It takes the task if nobody has it, moves it to the team's first started status, and returns a branch name and the task's context: description, subtasks, links, docs, files and recent comments. A done, cancelled or Triage task is refused; say so and stop.
2. Read that context. Open any doc it lists with `doc_view`, and any file you need with `file_get`.
3. Create the branch it names, unless this repository names branches its own way.
4. Do the work. When you make a decision worth keeping or hit a blocker, say so on the task with `comment_add`.
5. When you open a pull request, put it on the task with `task_link`, then wrap up (the `wrap-up` skill): comment what changed and how you checked it, and move the task to review.
