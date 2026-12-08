---
name: wrap-up
description: Wrap up a Tasqmate task when the work is done or a pull request is open. Links the pull request, comments a summary, and moves the task to review.
argument-hint: <task key> [pull request URL]
---

Wrap up the Tasqmate task whose key was given with this request (such as ENG-42), or the one you have been working on in this session. If a pull request address was given, use it.

1. If there is a pull request and it is not on the task yet, put it there with `task_link`.
2. Post one short comment with `comment_add`: what changed, how you checked it, and anything left open.
3. Move the task with `task_update` to the team's review status, such as In Review, or to Done when nobody needs to review it. An unknown status name is refused with the team's list of statuses, so pick from that list.
