#!/bin/bash
# 스테이지 테스트: 봇으로 걸으며 잰 값과 살펴볼 점을 스테이지별로 낸다 (약 6초).
# 사용: stage-report.sh           모두 걷고 docs/09의 표시 사이를 새로 채운다
#       stage-report.sh 7 s3 ...  적은 길만 걷고 화면에만 보여 준다
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d); N=4; ONLY=$(printf "'%s'," "$@"); [ $# -gt 0 ] || ONLY=; D=docs/09_스테이지_테스트_리포트.md
for i in $(seq 0 $((N - 1))); do
  { echo "const PART = $i, PARTS = $N, ONLY = [$ONLY];"; sed '/^function walk/,$d' Tools/stage-report.js; sed "/^const only = '';/,\$d" Tools/test-html.js; sed -n '/^function walk/,$p' Tools/stage-report.js; } > "$T/$i.js"
  bash Tools/run-html.sh "$T/$i.js" > "$T/$i.txt" &
done; wait
if grep -h '^오류' "$T"/*.txt; then rm -rf "$T"; exit 1; fi
cat "$T"/*.txt | sort -s -t'|' -k1,1n | cut -d'|' -f2- > "$T/all"
[ "$(grep -c '^###' "$T/all")" -gt 0 ] || { echo '맞는 스테이지가 없음'; exit 1; }
if [ -n "$ONLY" ]; then cat "$T/all"; else
  perl -e 'local $/; open F,$ARGV[0]; $_=<F>; open G,$ARGV[1]; my $t=<G>; my $d=$ARGV[2]; s/(<!-- 결과 -->\n).*?(<!-- \/결과 -->)/$1."잰 날: $d\n\n$t".$2/se; print' "$D" "$T/all" "$(date +%F)" > "$T/o" && cp "$T/o" "$D"; cat "$T/all"
fi
echo "--- 통과 $(grep -c '^통과' "$T/all") / 막힘 $(grep -c '^\*\*막힘' "$T/all") · 문제 $(grep -c '^- \*\*문제' "$T/all") · 주의 $(grep -c '^- \*\*주의' "$T/all") · 참고 $(grep -c '^- \*\*참고' "$T/all")"
! grep -q '^- \*\*문제' "$T/all"; R=$?; rm -rf "$T"; exit $R
