# Tripo generations for the Lost Shore

Every generation costs credits; each was submitted once. All `image_to_model`, family hd, `v3.5-20261108`, geometry detailed, PBR, delight on. Texture extreme (8K) for 1 to 5, detailed (4K) for 6 and 7. The pictures are in `art/` (sent as PNG, kept as WebP), painted with `make_image` after `design/approved/place-lost-shore.png`.

| # | For | Picture | Task | Model | Idempotency key |
|---|---|---|---|---|---|
| 1 | horned-dinosaur statue | statue.webp | 01a2cb8c-f9ec-7620-b6c5-e488b0cb01cf | 01a2cb8f-0a7e-7500-bd61-484e75b04e3f | beach-statue-v1 |
| 2 | temple gate | gate.webp | 01a2cb8d-1380-7a47-bf88-79207e4f2a03 | 01a2cb90-cba5-727a-b131-bf6a4f5c1384 | beach-gate-v1 |
| 3 | the statue's plinth | plinth.webp | 01a2cb8d-1abb-7c55-9154-2a50dccc930a | 01a2cb8f-77ea-7cb1-85b7-dd56fab514ef | beach-plinth-v1 |
| 4 | broad stair with flanks | stair.webp | 01a2cb8d-2f6b-7bbc-b558-c22c366d9a07 | 01a2cb90-45cb-7359-9256-339195e47ea1 | beach-stair-v1 |
| 5 | double stone door | door.webp | 01a2cba5-5774-7ace-9480-17a3efff96c3 | 01a2cba8-1a2b-789e-98bd-5ddb83469e19 | beach-door-v1 |
| 6 | cycad trunk with cone | trunk-cycad.webp | 01a2cba8-1cc4-79c9-80a9-f1db88866d75 | 01a2cbaa-69ce-7d0c-8a40-cae7fe03b0ef | beach-trunk-cycad-v1 |
| 7 | beach boulder | boulder.webp | 01a2cbd3-d465-73f1-abc5-d980797c2026 | 01a2cbd5-9e19-7e33-a1f7-0dc3bc6c508e | beach-boulder-v1 |

Each was exported once as GLB (exports are not generations). Raw sculpts are kept outside the repository; `props/thin.mjs` turns them into the game's files, `props/fit.mjs` says where each stands.
