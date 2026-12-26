#!/bin/sh
# Everything from the painted game's branch to the finished files, about a minute and a half. Needs `npm install` in tools/vista once.
cd "$(dirname "$0")/.." && node lady/build.mjs raw && node lady/bake.mjs && node lady/build.mjs web && node lady/check.mjs
