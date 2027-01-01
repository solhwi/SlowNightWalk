#!/bin/bash
# index.html에 JS 파일을 덧붙여 브라우저 없이 실행하고 print() 출력만 보여 준다. 사용: run-html.sh 파일.js
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d); W=$(cygpath -m "$T")
sed -e 's/^let FAST = false;/let FAST = true;/' -e 's/^requestAnimationFrame(frame);$//' -e '/fonts.googleapis/d' -e '/^<\/script>/,$d' index.html > "$T/a.html"
{ cat <<'J'
const $out = document.createElement('pre'), print = s => { $out.textContent += '\u00a7' + s + '\n'; };
addEventListener('error', e => { print('오류 ' + e.message + ' ' + e.lineno); document.body.append($out); });
J
cat "$1"; echo 'document.body.replaceChildren($out);</script>'; } >> "$T/a.html"
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --user-data-dir="$W/p" --dump-dom "file:///$W/a.html" 2>/dev/null | grep -o '§.*' | sed 's/^§//; s/<\/pre>.*//; s/&lt;/</g; s/&gt;/>/g'
rm -rf "$T"
