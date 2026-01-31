---
description: How to use Graphite (gt) for version control and PR submission. Use this instead of git push or gh pr create.
---
# Graphite Workflow
This workflow describes how to use Graphite (`gt`) for managing stacks of changes and submitting Pull Requests, following the [Graphite CLI Quickstart](https://graphite.com/docs/cli-quick-start) patterns.
## 1. Create a Branch and Commit (New PR)
To stage changes, commit, and create a new stacked branch in one step:
```bash
gt create --all --message "feat(scope): Description of changes"
# Short usage: gt c -am "message"
```
// turbo
- `--all` (`-a`): Stages all modified files (like `git add .`).
- `--message` (`-m`): Sets the commit message and branch name.
- This creates a new branch *on top* of your current branch.
## 2. Submit Stack (Publish PRs)
To push your changes to GitHub and create/update Pull Requests:
```bash
gt submit --no-interactive --publish
# Short usage: gt s --no-interactive --publish
```
// turbo
- `--publish`: Converts draft PRs to ready-for-review (or creates them as ready).
- `--stack` (`gt ss`): Submits the current branch and all its descendants (useful if you've modified a base branch).
## 3. Update Existing PR (Addressing Feedback)
To update the current branch/PR with new changes:
### Option A: Amend the existing commit (Cleaner history)
```bash
gt modify --all
# Short usage: gt m -a
```
// turbo
This stages changes and amends the current commit. Then run `gt submit` to push.
### Option B: Add a new commit
```bash
gt modify --commit --all --message "fix: Address review comments"
# Short usage: gt m -cam "message"
```
// turbo
This adds a new commit to the current branch. Then run `gt submit`.
## 4. Navigation
Move around your stack of branches:
```bash
gt top      # Go to the newest branch in the stack
gt bottom   # Go to the base branch
gt up       # Go up one level (dependent branch)
gt down     # Go down one level (dependency branch)
gt checkout # Interactive branch picker
```
// turbo
## 5. Sync with Remote
Frequently sync to pull changes from trunk (main), restack your branches, and delete merged branches:
```bash
gt sync
```
// turbo
- **Always run this** before starting new work or if your stack looks out of date.
- It will prompt you to delete branches that have been merged.
