#!/bin/bash
# 새로하기부터 결말까지 한 저장으로 걸으며 흐름을 재고(약 3초), 폴더를 주면 주요 화면도 찍는다(약 15초 더).
# 사용: playthrough.sh [화면을 담을 폴더]
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d); { sed "/^const only = '';/,\$d" Tools/test-html.js; cat Tools/playthrough.js; } > "$T/p.js"
bash Tools/run-html.sh "$T/p.js" > "$T/o" & RUN=$!   # 화면 찍기와 함께 돌린다
if [ -n "$1" ]; then
  mkdir -p "$1"; OUT=$(cygpath -m "$(realpath "$1")"); E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
  shot() { # 이름 JS : PC와 휴대폰 크기로 찍는다
    for d in pc:960:544:false phone:844:390:true; do IFS=: read -r n w h t <<< "$d"; (
      H="$T/$1_$n.html"; sed -e '/^<\/script>/,$d' index.html > "$H"
      echo "touch.on=$t; const play=(id,forms=ORDER)=>{save={...newSave(),forms:[...forms],done:STAGES.slice(0,STAGES.indexOf(id)),items:Object.keys(SKINS).slice(0,20)};while(\$modal)ui.close();loadWorld(id);makePlayer();mode='play';ui.hud();},stand=id=>{const p=W.pieces.find(p=>p.id===id);placeFeet(p.x+16,p.y+32);}; setTimeout(()=>{ $2 },300);</script></body></html>" >> "$H"
      "$E" --headless --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -m "$T")/u_$1_$n" --window-size=$w,$h --virtual-time-budget=2500 --screenshot="$(cygpath -w "$OUT/$1_$n.png")" "file:///$(cygpath -m "$H")" > /dev/null 2>&1 ) & done; }
  sheet() { # 크기별로 한 장에 모은다
    { echo '<body style="margin:0;background:#222;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'; for f in "$1"/0*_$2.png; do b=$(basename "$f" .png); echo "<div>${b%_*}<br><img style='width:100%' src='file:///$(cygpath -m "$(realpath "$f")")'></div>"; done; } > "$T/s_$2.html"
    "$E" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$(cygpath -m "$T")/us_$2" --window-size=1560,$3 --screenshot="$(cygpath -w "$OUT/모음_$2.png")" "file:///$(cygpath -m "$T/s_$2.html")" > /dev/null 2>&1; }
  shot 01_메인 "showTitle();"; shot 02_첫길 "play('g_moss',['turtle']);"; shot 03_만남 "play('s1',['turtle']);meet('crow');"; wait $(jobs -p | grep -vx "$RUN")
  shot 04_골목 "play('g_lake');enterStreet(words('g_lake','secret')[0]);"; shot 05_지나옴 "play('s1');clearStage();"; shot 06_가방 "play('g_canal');ui.bag();"; wait $(jobs -p | grep -vx "$RUN")
  shot 07_스테이지고르기 "play('g_canal');ui.stages();"; shot 08_네친구 "play('s4');"; shot 09_결말 "play('s4');save.done.push('r_crow');ending();"; wait $(jobs -p | grep -vx "$RUN")
  sheet "$1" pc 1000 & sheet "$1" phone 830 & wait $(jobs -p | grep -vx "$RUN"); echo "화면: $OUT/모음_pc.png, 모음_phone.png"; echo
fi
wait $RUN; sed -n 's/^P|//p' "$T/o"; grep '^오류' "$T/o" && R=1; grep -q '^P|- 결말까지: 도착' "$T/o" || R=1
rm -rf "$T"; exit ${R:-0}
