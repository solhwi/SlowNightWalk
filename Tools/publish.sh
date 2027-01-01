#!/bin/bash
# 커밋된 게임을 slownightwalk.web.app에 게시하고, 올라간 것이 같은지 확인한다. 게시하라는 말을 들었을 때만 쓴다.
# 사용: publish.sh --check   올리지 않고 준비만 확인 (검사, 커밋, 열쇠, 로그인)
#       publish.sh           확인한 뒤 게시
cd "$(dirname "$0")/.." || exit 1
URL=https://slownightwalk.web.app; FB=${FB:-$HOME/bin/fb.cmd}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
stop() { echo "멈춤: $1"; exit 1; }
[ -z "$(git status --porcelain)" ] || { git -c core.quotepath=false status --short; stop '커밋하지 않은 변경이 있다'; }
git grep -lE 'PRIVATE KEY-----|"private_key"[[:space:]]*:' -- . ':!Tools/publish.sh' && stop '비밀 키로 보이는 내용이 있다'
(timeout 50 cmd //c "$(cygpath -w "$FB") projects:list" < /dev/null > "$T/login" 2>&1) &
bash Tools/build-site.sh > "$T/build" || { cat "$T/build"; stop '게시할 사본을 만들지 못했다'; }
wait; grep -q slownightwalk "$T/login" || stop 'Firebase 로그인이 필요하다. 사용자가 터미널에서 fb.cmd login 을 실행해야 한다'
[ "$(ls site | tr '\n' ' ')" = 'index.html privacy.html ' ] || stop 'site/에 다른 파일이 있다'
same() { for f in index.html privacy.html; do curl -sf --max-time 20 "$URL/$f" -o "$T/$f" && cmp -s "$T/$f" "site/$f" || return 1; done; }
if same; then echo "이미 같은 내용이 게시되어 있다: $URL"; exit 0; fi
echo "준비됨: $(git log -1 --format='%h %s')"
[ "$1" = --check ] && { echo '확인만 했다. 게시하지 않았다.'; exit 0; }
timeout 100 cmd //c "$(cygpath -w "$FB") deploy --only hosting --project slownightwalk --non-interactive" < /dev/null > "$T/deploy" 2>&1
grep -q 'Deploy complete' "$T/deploy" || { grep -v Metadata "$T/deploy" | tail -8; stop '게시하지 못했다'; }
for _ in 1 2 3 4 5; do same && { echo "게시됨: $URL ($(git log -1 --format=%h))"; exit 0; }; sleep 3; done
stop '게시했지만 열어 본 내용이 다르다'
