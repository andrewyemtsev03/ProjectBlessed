#!/bin/sh
# Everything from the painted game's branch to the finished file, about a minute. Needs `npm install` in tools/vista once.
cd "$(dirname "$0")/.." && node hand/build.mjs raw && node hand/bake.mjs && node hand/build.mjs web && node hand/check.mjs
