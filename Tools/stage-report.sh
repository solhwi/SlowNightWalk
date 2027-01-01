#!/bin/bash
# 스테이지 테스트: 봇으로 모든 길(또는 적은 길만)을 걸어 잰 값을 표로 낸다. 사용: stage-report.sh [번호나 id ...]
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d); N=4; ONLY=$(printf "'%s'," "$@"); [ $# -gt 0 ] || ONLY=
for i in $(seq 0 $((N - 1))); do
  { echo "const PART = $i, PARTS = $N, ONLY = [$ONLY];"; cat Tools/stage-report.js | sed -n '1,/^function walk/{/^function walk/!p}'; sed "/^const only = '';/,\$d" Tools/test-html.js; sed -n '/^function walk/,$p' Tools/stage-report.js; } > "$T/$i.js"
  bash Tools/run-html.sh "$T/$i.js" > "$T/$i.txt" &
done; wait
echo '순서 | id | 번호 | 이름 | 봇 | 전체 초 | 그중 골목 | 교체 | Z | 가장 오래 걸린 구간(초) | 가장 긴 기다림(초) | 체크포인트 사이(초) | 안 쓴 친구 | 0.1초 늦은 봇 | 0.2초 늦은 봇'
cat "$T"/*.txt | sort -n; grep -h 오류 "$T"/*.txt >&2; rm -rf "$T"
