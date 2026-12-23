# paint.sh TILE "which edges are finished" "what is in the picture"
cd /home/claude/work/world/$1 && cat > p.txt <<P
Use your built-in image generation tool to EDIT the first attached image (guide.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.

The first image is a rough 3D guide of part of a town. $2 is already a finished painting. The second image is another finished part of the same town, for style only.

Repaint the whole first image as one finished painting in exactly the style of the finished part and of the second image: dark gothic occult-noir comic painting, realistic materials, heavy black ink shadows, wet stone reflecting warm orange lantern light, cold blue-grey rain light, grim medieval mood at night.

What is in it: $3

Rules:
- Keep the camera, isometric angle, scale and framing identical. Every building, wall, roof, window, door, stair, fence, lamp, brazier, statue and tree stays exactly where it is, with the same outline and size.
- Leave the finished part exactly as it is, and continue its light, colour, line weight and brushwork into the rest with no visible join.
- The guide is lit too brightly and too evenly. The final picture must be as dark and moody overall as the finished part: deep shadows, with only small pools of warm light around lamps, windows and braziers.
- Replace blurry 3D textures with painted detail: individual slates, timber framing, leaded windows glowing amber, worn stone, moss, puddles.
- Braziers are iron bowls on legs holding glowing red coals only, no tall flames.
- No people, no animals, no text, no signature, no border, no new large objects.

When done, copy the resulting PNG to ./painted.png and print its pixel size.
P
rm -f painted.png; timeout 420 codex exec --skip-git-repo-check -s workspace-write -i guide.png -i style.jpg - < p.txt > run.log 2>&1; [ -f painted.png ] && echo "$1 $(file painted.png | cut -d, -f2)" || (echo "$1 FAILED"; tail -5 run.log)
