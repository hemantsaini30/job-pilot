---
description: Commit to the dev branch, open a pull request into main, and merge it if there are no conflicts
argument-hint: "[commit message]"
disable-model-invocation: true
---

# /dev-pr

Get the current work into `main` through `dev` and a pull request. Typing this command is the
permission to commit, push and merge. Never commit or push directly to `main`.

Commit message or note from the user (may be empty): $ARGUMENTS

## Always

- Never force push, never use `--admin`, never discard or stash the user's changes.
- If a step fails or looks unexpected, stop and report where things stand. Do not work around it.

## 1. Check before touching anything

- `gh auth status`. If not signed in, stop and ask the user to run `gh auth login`.
- `git fetch origin --prune`, then `git status`. Stop if a merge or rebase is in progress.
- Stop if there is nothing to do: a clean tree, and neither `main` nor `dev` has commits that
  `origin/main` lacks.
- If the current branch is neither `main` nor `dev` and has commits that `origin/main` lacks, ask the
  user whether those belong in this pull request.

## 2. Get onto dev

- If on `main` and behind `origin/main`: `git merge --ff-only origin/main`.
- No `dev` anywhere: `git switch -c dev`.
- `dev` has no commits of its own (`git log main..dev` and `git log main..origin/dev` are empty):
  `git switch -C dev main`. Uncommitted changes come along.
- `dev` has its own commits: `git switch dev`, and after committing, `git merge origin/main`. Tell
  the user what else was already on `dev`, since it goes into the same pull request.
- If git refuses to switch because of local changes, stop and report it.

## 3. Check and commit

- Read the diff and the new files. Never commit `.env*`, keys, tokens or `memory.md`. Ask about
  anything that does not look like it belongs.
- If code or dependencies changed, all of these must pass: `npx tsc --noEmit`,
  `npx eslint app components lib actions proxy.ts`, `npm run build`. Skip for docs-only changes.
- Commit unrelated groups of changes separately. Write messages in the repository's style, ending
  with the attribution lines this session gives.

## 4. Push and open the pull request

- `git push -u origin dev`.
- Reuse an open one if `gh pr list --head dev --base main --state open` shows it. Otherwise
  `gh pr create --base main --head dev` with a title and a body saying what changed and how it was
  checked.

## 5. Look for conflicts

- `gh pr view <number> --json mergeable,mergeStateStatus,url`. While `mergeable` is `UNKNOWN`, wait a
  few seconds and ask again.
- `CONFLICTING`: do not merge. List the conflicting files with
  `git merge-tree --write-tree --name-only origin/main dev`, explain each clash, and ask how to
  resolve it.
- `gh pr checks <number>`: wait for pending checks, and do not merge if any fail.

## 6. Merge and sync

- `gh pr merge <number> --merge`. Keep the `dev` branch. A merge commit, not a squash, so `dev`
  stays in step with `main`.
- `git switch main`, `git pull --ff-only origin main`, then `git switch dev`,
  `git merge --ff-only main` and `git push origin dev`.
- Finish on `dev`.

## 7. Report

The pull request link, what was committed, which checks ran, and whether it merged.
