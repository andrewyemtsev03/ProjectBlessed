# The Last Door's sounds

`build_door.py` cuts, layers and levels the recordings named in `sources.json` (57, all CC0) into `game/vista/snd/fight/door/dr_*`, and writes `sounds.json` and `CREDITS.md` there. `check_door.py` measures every file: no pitch, no late start, nothing at full scale (`report-door.md`).

The game knows them as `door-<name>` (`game/vista/js/door-sound.js`). They were judged by numbers only: nobody has listened to them yet. The other files in that folder (hinge, gate, pound ..) are older; weapons still use `door/pound`.
