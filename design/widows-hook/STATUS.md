# Widow's Hook: where it stands (31 December 2026)

Both hands like the Thorn-iron. Left click: swings, left then right; held down he goes on swinging. Right click: the hook dash. Only with `?arsenal=1` (or the demo).

**Changed at the owner's word:** the throw and haul (left button held) is out, parked in `tools/vista/widowhook/parked-haul`. Between blows the iron no longer flies about on a loose chain: it hangs from his left fist beside his leg, the rest of the chain gathered in two loops in the same hand, the right arm free. The swing's fire is torn flame along the way it really flew, with smoke, a taut chain that glows towards the iron, bursts that go the way of the blow, and nothing left burning on the ground.

**The dash** took the slam's place (parked in `tools/vista/widowhook/parked-slam`). One click: he hurls the hook to the pointer (2.4 to 8.5 m), it bites into the ground or the first wall or big enemy, the chain snaps taut and drags him after it, low over the ground. Ordinary enemies on the line are struck once and thrown aside; where it bit he crashes down and the ground bursts. A boss stops him, is struck once and is not moved. His way ends before an edge, a gap or cover. He may roll out of it until the hook has left his hand, then only once he is down. He can be hurt on the way. 70 to 92 damage, once to each. Two seconds from one dash to the next; the iron flares up when it is ready. Aimed over an edge or at a wall right beside him he makes a short dash of 1.5 to 3 m, turned along the edge by at most 55 degrees; the hook never crosses a drop. Where even 1.5 m is not to be had and the iron would strike nobody, he does not throw: the chain clinks and there is no wait. A short dash ends in a smaller burst. All numbers: `DASH` in `js/unique/hook-rules.js`.

Half a second after a dash or a swing nothing on the ground gives light any more (`after.jpg`: half a second and two seconds after a dash on the bridge, after a swing, after a dash in the Court); what stays for some seconds is dark, torn ground. While he breathes with the Still Heart the iron stays down at his side: `tools/vista/weapons/widowhook/breath.mjs`.

Pictures: `dash.jpg`, `carry-before-after.jpg`, `swing-before-after.jpg`. The `rework-*` and `trial*` pictures are older; those with *haul* or *cast* show what is gone.

Cost of the dash (2560x1440, 60 dead, quiet card, one run each): its effects 0.1 to 0.7 ms a picture on Medium, under 0.2 ms on High, and 0.3 ms of script. Dash after dash without the wait: 88 pictures a second on Medium, 103 on High; what is lost there is the dead breaking apart, not the hook (`tools/vista/weapons/widowhook/cost.mjs`).

Open: the glow of the chain is weak in full sun while he swings; not heard by ear.

**How he moves** was gone over on 31 December: ranked faults, numbers and pictures in `ANIMATIONS.md`.
