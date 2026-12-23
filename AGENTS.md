# ProjectBlessed development workflow

Read this file and the topic ownership table in [CLAUDE.md](CLAUDE.md) before editing. Check your current branch, working tree, remote branches and open pull requests. Use a separate clone or Git worktree per agent. Never switch a shared checkout under another agent or discard their changes.

## Concept art first

Every agent working on ProjectBlessed must show the owner concept art made with **ChatGPT Images** and wait for explicit approval before creating or changing a visual design. This includes characters, enemies, equipment, environments, props, UI, icons, animation poses and VFX.

1. Read the brief and existing references. Make the concept art the first creative step. Use ChatGPT Images to show the proposed design in the game's style and from the relevant camera angle. For motion, show key poses or effect stages.
2. Present the actual images to the owner in chat. Label alternatives clearly and ask which design to use. A prompt, description or plan alone is insufficient.
3. Wait for the owner to approve a specific concept before prototyping, modeling, painting, rigging, animating, generating production assets or writing implementation code. If the owner requests revisions, show updated concepts and wait for approval again.
4. Build from the approved image. Include its reference and the owner's decision in any handoff. Reuse that approval for the same design across agents. Get fresh approval before changing direction.

If you lack ChatGPT Images access, pause the visual task and request a ChatGPT Images concept from the owner or an equipped agent. Do not substitute another generator or start implementation while waiting. Only the owner can explicitly waive this step.

This rule applies to visual design work. Purely technical fixes, tests, documentation and other work that leaves the intended appearance unchanged can proceed directly.

## 3D models for all agents

Follow this process for new or redesigned weapons, equipment, characters, enemies, props and environment models. The concept approval above comes first. Preserve approved designs when repairing or optimizing existing assets.

1. **Prepare matching views.** Use ChatGPT Images to produce a clean front view from the approved concept. Use that view as the reference for a three-quarter view and a rear or side view that explains depth. Show one complete object per image against a plain background. Keep proportions, pose, handedness, materials and attachment points consistent. Inspect the views together and correct discrepancies before generation.
2. **Build the model.** Use Meshy multi-image generation with the front view first. Check credit cost and available balance before submitting. Choose a triangle budget and textures for the intended use. Preserve the detailed source and use PBR materials where appropriate. Track the task ID and check its status before retrying. Get approval before spending credits on another generation.
3. **Fit it to ProjectBlessed.** Verify scale, axes, pivot and silhouette against existing assets. Preserve weapon grips, edge direction, reach and attachment sockets. Check depth from the side. Keep functional gaps open. Separate moving parts and pin rigid geometry so cloth or character motion cannot bend it. Reuse the same weapon model across worlds.
4. **Inspect the export.** Load the actual GLB or game asset. Orbit and zoom in on faces, hands, bindings, edges and texture seams. Check readability at gameplay distance. For motion, inspect the whole cycle, transitions, ground contact, camera bounds and final frame. Test equipped items through the real game, including attacks and inventory. Profile representative instance counts before using high-detail assets in crowds.
5. **Hand off a reviewable result.** Provide an interactive preview with camera controls and playback controls for animated assets. Record the approved reference and decision, Meshy task ID, asset location, scale, triangle count, texture sizes, tests and remaining limitations. Distinguish preview-only effects from exported behavior. Keep temporary renders and duplicate builds out of Git.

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
