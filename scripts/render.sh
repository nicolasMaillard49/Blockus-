#!/usr/bin/env bash
# Blender 4.3 + ImageMagick 7. Run at the repository root.
set -eu
export OUT="${OUT:-$(mktemp -d)}"
dest=public/atelier
mkdir -p "$OUT" "$dest"
if [ "${1:-}" != pack ]; then
 blender -b -t 7 -noaudio --python-exit-code 1 -P scripts/atelier.py -- "icon();neon(0);neon(1);[figurines(i) for i in range(1,7)]"
fi
# The rounded corners on the home screen are applied by the OS.
magick -size 640x640 -define gradient:center=320,326 -define gradient:radii=460,470 radial-gradient:'#9860f9-#150958' "$OUT/mascot.png" -gravity center -resize 96% -composite -resize 512x512 -quality 94 "$dest/mark.webp"
magick "$dest/mark.webp" -resize 180x180 -strip public/apple-touch-icon.png
magick "$dest/mark.webp" -resize 64x64 -strip public/blockus.png
for i in 0 1; do
 magick montage "$OUT"/spin$i-*.png -tile 12x8 -background none -geometry 160x160+0+0 -quality 83 "$dest/spin$i.webp"
done
magick montage "$OUT"/spin{0,1}-00.png "$OUT"/piece*-0.png -tile 2x7 -background none -geometry '200x200!+0+0' -quality 91 "$dest/models.webp"
magick montage "$OUT"/piece*-[1-4].png -tile 8x6 -background none -geometry 140x140+0+0 -quality 84 "$dest/motion.webp"
