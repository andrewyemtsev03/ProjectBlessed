# ProjectBlessed development workflow

Read this file and the topic ownership table in [CLAUDE.md](CLAUDE.md) before editing. Check your current branch, working tree, remote branches and open pull requests. Use a separate clone or Git worktree per agent. Never switch a shared checkout under another agent or discard their changes.

## Concept art for new models

Concept art is needed only when a **new model** is about to be made: a new enemy, boss, NPC, item or other object that does not exist in the game yet. Show the owner concept images made with **ChatGPT Images** and wait for approval before modeling.

1. Read the brief and existing references. Use ChatGPT Images to show the proposed design in the game's style and from the relevant camera angle.
2. Present the actual images to the owner in chat. Label alternatives clearly and ask which design to use. A prompt, description or plan alone is insufficient.
3. Wait for the owner to approve a specific concept before making the model. If the owner requests revisions, show updated concepts and wait again.
4. Build from the approved image. Include its reference and the owner's decision in any handoff. Reuse that approval for the same design across agents.

If you lack ChatGPT Images access, ask the owner or an equipped agent for the concept. Do not substitute another generator.

**Polishing what already exists needs no concept art.** This covers effects, lighting, animation, sound, UI, textures, balance and fixes for a model that is already in the repository or that the owner has already supplied. Go ahead, then show the owner the result in the game.

## Choose a branch

- `main` is the stable default branch for official demos and live releases.
- `develop` is the permanent integration branch for combined playtests. Keep it after release merges.
- Use one short-lived `feature/<topic>` branch per active task. Examples include `feature/open-world`, `feature/combat`, `feature/skill-tree`, `feature/items`, `feature/enemies`, `feature/bosses`, `feature/characters`, `feature/ui`, `feature/audio`, `feature/progression` and `feature/optimization`. Use a distinct suffix for parallel tasks. Use `fix/<topic>` or `docs/<topic>` for fixes or documentation.
- Existing work stays on its current branch. When ready, merge the latest `origin/develop` into your own branch and open a PR targeting `develop`. Leave other agents' branches and PRs alone.

For a new task, substitute your own unused branch name in a clean checkout.

```sh
git status -sb
git fetch origin
git switch --no-track -c feature/example origin/develop
```

## Integrate a change

1. Keep work in the assigned modules. Coordinate shared edits with the owner, minimize the diff and mention shared files in the commit. Avoid unrelated formatting and generated files.
2. Commit small changes on your branch. Never push directly to `main` or `develop`, force-push shared history, or delete another agent's branch.
3. Run `git fetch origin` and `git merge origin/develop` on your topic branch before review. Preserve both sides' work. Ask the relevant owner about uncertain conflicts. Recheck the base before merging and retest if it changed.
4. Run relevant tests. For gameplay changes, launch the game and exercise the changed feature through its real entry point. Check saves and adjacent systems when affected. A standalone prototype alone is insufficient.
5. Push your branch with `git push -u origin HEAD`. Explicitly select **develop** as the PR base because GitHub defaults to **main**. Include scope, shared files, tests, remaining risks and demo instructions. Merge only when authorized. Report the PR, merge SHA and any unresolved issues.
6. After merge, retire only your own completed topic branch when safe. Start the next task from fresh `origin/develop`.

## Release a build

Playtest the combined build from `develop` and record its commit. With owner approval, open a release PR from `develop` to `main`. Use a merge commit to preserve shared history. Keep both permanent branches. Tag approved releases on the merged `main` commit with a unique version such as `v0.1.0`. Never move an existing release tag.

Only the owner of the open-world topic publishes the live game, always from `main`. Include the source branch and commit with each demo. If a legacy change lands on `main` separately, bring it back into `develop` through a synchronization PR before the next release.
