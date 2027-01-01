#!/bin/bash
# 프로토타입 검사: 봇이 모든 스테이지·히든 스트리트를 깨고 저장/메뉴, 밸런스·컨셉 규칙을 확인한다 (약 10초)
cd "$(dirname "$0")/.." || exit 1
O=$(bash Tools/run-html.sh Tools/test-html.js)
[ -n "$O" ] || O='실패: 실행되지 않음 (index.html 문법 오류?)'
# 문서: 모든 스테이지와 히든 스트리트가 STAGES.md에 있는가
for id in $(grep -oE '^(g_[a-z]+|r_[a-z]+|s[0-9]+|h[0-9]+): `' index.html | cut -d: -f1); do
  grep -qw -- "$id" STAGES.md || O+=$'\n'"실패 STAGES.md에 $id 설명이 없음"
done
echo "$O"; ! grep -qE '^(실패|오류)' <<< "$O"
