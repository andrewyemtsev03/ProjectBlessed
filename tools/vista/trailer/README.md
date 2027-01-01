# The trailer (v1, 1 January 2027)

`trailer-v1.mp4` (65.7 s, 1080p60, game sounds only) and `trailer-v1-sheet.jpg` (every shot with its time) lie in the studio's media folder. Films are never committed.

## Make it again
    export HERO_MODULES=A:/ProjectBlessed/tmp/vesna/nm NODE_PATH=A:/ProjectBlessed/tmp/vesna/nm/node_modules
    node tools/vista/trailer/shoot.mjs <take>                                   films one take again (25 to 90 s; --secs 5 if the card is busy and it runs into its limit; --look 1: only a small sheet)
    node tools/vista/trailer/cut.mjs <out.mp4> --sheet <sheet.jpg>              cuts everything (about 90 s; --sound 1: only the sound new)

- `edit.js`: the order, which second of which take, how long, how loud. To swap a shot, change one line here.
- `takes.js`: what happens in each take and where the camera stands. `set.js`: helpers. `clock.js`: clock, dice and sound go one picture at a time, so sound and picture are always together and a take comes out the same again.
- Takes (1440p60 and raw sound, a sheet and a list of hits each): `A:\ProjectBlessed\tmp\trailer\takes`. Keep.

## Sound
Each shot has the sound the game made in that take. Besides: `hit` is the Club-tail's hammer and the Last Door's clap, slowed, under hard cuts, cards and title; under the last charge lies the Tyrant's own roar out of `s_rex`; the wind of the first picture comes back under the title. No music.

## Not used, or to be better next time
- `s_plough` begins with the hero close before the jaws; `s_tail` (tail swing) is hidden behind the Tyrant, needs a camera from behind him. `w_maw`, `w_reap`, `p_swordsb`, `p_dag`, `s_beach` are written; the last three have no film yet.
- `s_hud`: the names of the weapons at the bottom are left out (cut.mjs), because a take gives him weapons past the bag and the glass then names the wrong one.
- The fights were filmed on the evening of 1 January, some before main was merged: d_open, d_sword, p_swords, p_torch, w_storm, w_reapd, w_hook, w_freeze, w_bone, w_chest, all places, s_rex, s_run, s_plough, s_club, s_flyers, s_stalk, s_packlow, g_lady, g_beast, g_door. Film those again when the look of one of them changes (enemy burns already have).
