#!/bin/sh
# Everything from game/bell/ to the finished files, about a minute. Needs `npm install` in tools/vista once (gltf-validator too, for check.mjs).
cd "$(dirname "$0")/.." && node bell/record.mjs && node bell/build.mjs raw && node bell/bake.mjs || exit 1
node bell/build.mjs web & a=$!; node bell/build.mjs unreal & b=$!; wait $a && wait $b && node bell/check.mjs
