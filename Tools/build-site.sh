#!/bin/bash
# 웹에 올릴 파일만 site/에 모은다. 검사를 통과해야 만든다. 올리기: firebase deploy --only hosting
cd "$(dirname "$0")/.." || exit 1
bash Tools/test-html.sh > /dev/null || { echo '검사 실패: bash Tools/test-html.sh 로 확인'; exit 1; }
grep -q '넣어 주세요' privacy.html && { echo 'privacy.html에 빈칸이 있음'; exit 1; }
mkdir -p site && cp index.html privacy.html site/ && ls -l site
