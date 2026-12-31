# The inventory sheet
All of it is our own; nothing from outside.

| File | From |
|---|---|
| `items/<id>.webp`, `items/<id>-<size>.webp` | `design/approved/items/`, painted for the project (ChatGPT) and approved by the owner; trimmed and the edge cleaned by `tools/vista/ui/items.mjs`. |
| `items/<id>-card.webp` | the same pictures, larger, for the item cards |
| `items/widowhook*.webp` | `design/widows-hook/hook-item.png`, painted for the project (ChatGPT) after the picture the owner chose; cleaned and cut by `tools/vista/ui/items.mjs` |
| `items/harvester*.webp` | `design/harvester/item.png`, painted for the project (ChatGPT) after the approved picture; cleaned and cut by `tools/vista/ui/items.mjs` |
| `items/ember_step*.webp`, `items/stagger_ring*.webp` | `design/step-and-ring/`, painted for the project (ChatGPT) after the approved item pictures, not yet approved; cleaned and cut by `tools/vista/ui/items.mjs` |
| `card/frame.webp`, `card/iron.webp` | cut from `design/approved/item-card/plate.png`, an empty plate painted for the project (ChatGPT) after the approved `design/approved/item-card-iron-plate.png` (`tools/vista/ui/cards.mjs`) |
| `card/haze.webp` | reckoned by `tools/vista/ui/cards.mjs`, no picture behind it |
| `belt/*.webp` | cut from `design/approved/inventory-belt/empty-belt.png` and `parts.png`, painted for the project (ChatGPT) and approved by the owner (`tools/vista/ui/belt.mjs`) |
| `inventory-panel.webp` | `design/approved/inventory-panel-empty.png`, regraded to the metal of the health orb (`tools/vista/ui/grade.mjs`) |
| `weapon-<id>.webp`, `weapon-<id>-tall.webp` | drawn from the game's own models (`assets/weapons/`, `assets/shrine/props/torch.glb`) under the lamps of the approved weapon cards; credits of the models stand beside them |
| `weapon-pistol.webp`, `weapon-pistol-tall.webp` | cut from `design/approved/weapon-cinder-maw.png` (`tools/vista/weapons/cinder-maw/art.mjs`) |
| `hint-<slot>.webp` | cut from `tools/vista/ui/source/armour-hints.png`, painted for the project (ChatGPT) after the approved concept |
| `portrait-default.webp` | `design/approved/inventory-hero-portrait.png`, painted for the project (ChatGPT) and chosen by the owner; only its edge is cleaned |
| `weapon-widowhook.webp`, `weapon-widowhook-tall.webp` | `design/widows-hook/hook-item.png`, painted for the project (ChatGPT) after the picture the owner chose; edge cleaned by `tools/vista/weapons/widows-hook/art.mjs` |
| `tree/atlas.webp`, `tree/ground.webp`, `tree/hem.webp`, `tree/seam.webp`, `tree/bridge.webp` | the skill tree: cut by `node tools/vista/ui/tree.mjs` from `tools/vista/ui/source/tree/*.png`, painted for the project (ChatGPT) |
| `items/iron_*.webp`, `carrion_hood*`, `buried_jerkin*`, `gravedigger_gloves*`, `mourning_rags*`, `dead_mans_boots*` | `tools/vista/hero/worn/items/*.png`, painted for the project (ChatGPT) after the approved item pictures, the last five after renders of his own model (`tools/vista/hero/worn/ref/own-*.jpg`); these five not yet approved |
| `hero.webp` | the game's own hero, `assets/hero/hero.glb` |

Made by `node tools/vista/ui/make.mjs` and `node tools/vista/ui/hero.mjs`. The relics' icons are those of `assets/relics/cards/`.

Since the inventory is a band along the foot of the window, `inventory-panel.webp`, `portrait-default.webp`, `hero.webp`, the `-tall` pictures and those `weapon-<id>.webp` that have a painted one in `items/` are kept but not shown.
