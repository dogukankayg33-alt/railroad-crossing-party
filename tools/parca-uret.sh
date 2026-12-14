#!/bin/bash
# Codex ($imagegen) ile izole parça kütüphanesi (render/parca/ham/*.png). Var olanları atlar.
# Satır biçimi: ad|boyut|zemin(yesil|mor)|tarif
HEDEF="$(cd "$(dirname "$0")/../render/parca/ham" && pwd -W 2>/dev/null || pwd)"
uret() {
  IFS='|' read -r ad boyut zemin tarif <<< "$1"
  [ -f "$HEDEF/$ad.png" ] && { echo "VAR $ad"; return; }
  if [ "$zemin" = mor ]; then renk="pure flat magenta #FF00FF"; else renk="pure flat chroma green #00FF00"; fi
  codex exec --skip-git-repo-check -s workspace-write -C "$HEDEF" "Use \$imagegen to generate ONE image and save it as $ad.png in the current directory.

Image size: $boyut.
Isolated object for compositing (a cut-out sprite): $tarif.
High-end photorealistic product render / studio photograph, physically based materials (painted metal, glass, plastic), soft studio lighting from upper left, crisp edges, rich saturated colors.
Background: a single perfectly uniform $renk background with NO shadow, NO gradient, NO floor, NO reflections. The object must not contain that background color anywhere.
The whole object is fully inside the frame with a small margin, centered, not cropped.
STRICT: no text, letters, numbers, logos, watermarks.

Do not write any code or other files. When done, print only the saved file path." > /dev/null 2>&1
  [ -f "$HEDEF/$ad.png" ] && echo "HAZIR $ad" || echo "HATA $ad"
}
export -f uret; export HEDEF
LISTE="${1:-$(dirname "$0")/parca-listesi.txt}"
grep -v '^\s*$' "$LISTE" | grep -v '^#' | tr '\n' '\0' | xargs -0 -P "${PARALEL:-3}" -I{} bash -c 'uret "$@"' _ {}
