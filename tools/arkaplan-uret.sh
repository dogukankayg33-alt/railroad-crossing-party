#!/bin/bash
# Codex ($imagegen) ile fotogerçekçi arka plan kütüphanesi üretir (bir kez, yerel). Var olanları atlar.
HEDEF="$(cd "$(dirname "$0")/../render/arkaplan" && pwd -W 2>/dev/null || pwd)"
uret() {
  ad="${1%%|*}"; tarif="${1#*|}"
  [ -f "$HEDEF/$ad.png" ] && { echo "VAR $ad"; return; }
  codex exec --skip-git-repo-check -s workspace-write -C "$HEDEF" "Use \$imagegen to generate ONE image and save it as $ad.png in the current directory.

Image size: 1536x1024 (landscape).
Photorealistic photograph, background plate for compositing cartoon characters on top. $tarif.
Eye-level camera, sharp, natural colors, high detail, bright and cheerful, wide empty space where characters can stand.
STRICT: no text, letters, numbers, logos, signs, traffic signals, railroad crossing signals or barriers, no trains, no vehicles, no people, no animals, no watermarks.

Do not write any code or other files. When done, print only the saved file path." > /dev/null 2>&1
  [ -f "$HEDEF/$ad.png" ] && echo "HAZIR $ad" || echo "HATA $ad"
}
export -f uret; export HEDEF
grep -v "^\s*$" "${1:-$(dirname "$0")/arkaplan-listesi.txt}" | tr '\n' '\0' | xargs -0 -P 3 -I{} bash -c 'uret "$@"' _ {}
