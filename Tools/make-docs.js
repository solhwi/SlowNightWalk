// 기획서의 표를 게임 데이터에서 만든다. 실행은 make-docs.sh. 출력: "이름|줄"
{
const KO = { lift: '탈것', beat: '박자 발판', crumble: '내려앉는 발판', ice: '얼음', spring: '튀는 발판', steam: '김', lever: '손잡이', bell: '종', warp: '그림 문', flip: '뒤집기 스위치', glim: '등', all: '조건 등', wind: '바람', plate: '발판', hold: '무거운 발판', hole: '바람 구멍', ocarina: '커다란 오카리나', orgel: '오르골', target: '먹물 과녁', key: '열쇠', door: '잠긴 문', acorns: '도토리', crate: '상자', cracked: '금 간 벽', gate: '신호 문', mirror: '달빛 거울', pulley: '도르래 발판', tide: '밀물과 썰물', bridge: '다리' };
const AIRKO = { firefly: '반딧불', leaf: '나뭇잎', dust: '먼지', feather: '깃털', snow: '눈', bubble: '물방울', petal: '꽃잎', note: '음표', puff: '김', candle: '촛불', streak: '스치는 불빛', twinkle: '별' }, MUS = { snow: '눈과 온천', water: '물가', city: '도시', east: '홍등', title: '메인', street: '골목' };
const out = (d, s) => print(d + '|' + s), names = f => f.map(k => FORMS[k].name).join(', ');
const main = WALK.map(w => w[0]), chap = n => n < 12 ? 1 : n < 27 ? 2 : n < 40 ? 3 : 4, title = ['', '1장 혼자 나선 길', '2장 겨울에서 깬 친구', '3장 물의 도시', '4장 불빛을 향해'];
const hidden = [/^(all)$/], dev = id => [...new Set(parseLevel(id).cells.map(c => c.id))].filter(i => KO[i] && !hidden[0].test(i));
const seen = new Set(), count = {};
// 배경
out('bg', '| 배경 | 쓰는 길 | 하늘 색 | 떠다니는 것 | 음악 |'); out('bg', '|---|---|---|---|---|');
const cv2 = document.createElement('canvas'); cv2.width = VW; cv2.height = VH;
const skyOf = t => { const back = ctx; ctx = cv2.getContext('2d'); ART[THEMES[t].sky][2](); const px = y => '#' + [...ctx.getImageData(3, y, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); const r = [px(1), px(VH >> 1), px(VH - 1)]; ctx = back; return r.map(c => '`' + c + '`').join(' '); };
for (const t in THEMES) { const use = STAGES.filter(s => parseLevel(s).theme === t).map(s => (s.startsWith('r_') ? '샛길 ' : stepOf(s) + 1 + '. ') + nameOf(s)); out('bg', `| \`${t}\` | ${use.join(', ') || (t === 'street' ? '히든 스트리트 공용' : '-')} | ${skyOf(t)} | ${AIRKO[THEMES[t].air] || '-'} | ${MUS[THEMES[t].music] || '산책'} |`); }
// 캐릭터
out('ch', '| 친구 | 크기(칸) | 빠르기(칸/초) | 능력 | 몸짓 | 대표 색 |'); out('ch', '|---|---|---|---|---|---|');
const POSE = { idle: '서 있기', walk: '걷기', shell: '웅크리기', nod: '끄덕임', air: '날갯짓', glide: '활공', flash: '번뜩임', wary: '물 앞에서 떨기', sneak: '물가 살금살금', panic: '물 위에서 허둥대기', push: '밀기', smash: '부수기', startle: '놀람', climb: '벽 타기', ink: '먹물', greet: '인사' };
for (const k of ORDER) { const f = FORMS[k]; out('ch', `| ${f.name} | ${(f.w / 32).toFixed(1)}×${(f.h / 32).toFixed(1)} | ${(f.speed / 32).toFixed(1)} | ${f.desc} | ${Object.keys(f.poses).map(p => POSE[p] || p).join(', ')} | ${Object.values(f.pal).slice(0, 3).map(c => '`' + c + '`').join(' ')} |`); }
// 스테이지
let last = 0;
main.forEach((id, i) => {
  const n = i + 1, L = parseLevel(id), d = dev(id), fresh = d.filter(x => !seen.has(x)); d.forEach(x => { seen.add(x); count[x] = (count[x] || 0) + 1; });
  if (chap(n) !== last) { last = chap(n); out('st', ''); out('st', '### ' + title[last]); out('st', ''); out('st', '| 번호 | 이름 | 길이(칸) | 쓸 수 있는 친구 | 쓰는 장치 | 처음 나오는 장치 | 숨은 스킨 |'); out('st', '|---|---|---|---|---|---|---|'); }
  const met = words(id, 'friend').map(k => ` (+${FORMS[k].name})`).join('');
  out('st', `| ${n} | ${L.name} | ${L.w} | ${names(friendsAt(id))}${met} | ${d.map(x => KO[x]).join(', ') || '-'} | ${fresh.map(x => KO[x]).join(', ') || '-'} | ${stageItems(id).map(x => SKINS[x].name).join(', ')} |`);
});
out('side', '| 샛길 | 이름 | 갈라지는 곳 | 길이(칸) | 쓰는 장치 | 결말에 오는 손님 |'); out('side', '|---|---|---|---|---|---|');
const GUEST = { crow: '돌아온 까마귀 무리', bear: '꿀단지 등불', octopus: '등불을 흔드는 할아버지', turtle: '바다로 가는 아기 거북이들' };
for (const id of STAGES.filter(s => s.startsWith('r_'))) { const k = id.slice(2), L = parseLevel(id); out('side', `| ${FORMS[k].name} | ${L.name} | ${stepOf(id) + 1}번 뒤 | ${L.w} | ${dev(id).map(x => KO[x]).join(', ')} | ${GUEST[k]} |`); }
out('dev', '| 장치 | 본길에서 쓰는 횟수 |'); out('dev', '|---|---|'); for (const [k, v] of Object.entries(count).sort((a, b) => b[1] - a[1])) out('dev', `| ${KO[k]} | ${v} |`);
for (const c of [1, 2, 3, 4]) { const w = main.filter((_, i) => chap(i + 1) === c).map(id => parseLevel(id).w); out('len', `| ${title[c]} | ${w.length} | ${Math.round(w.reduce((a, b) => a + b) / w.length)} | ${Math.min(...w)}~${Math.max(...w)} |`); }
// 스킨
for (const k of ORDER) {
  const mine = Object.entries(SKINS).filter(([, s]) => s.form === k).map(([id, s]) => [id, s, main.findIndex(m => stageItems(m).includes(id)) + 1]).sort((a, b) => a[2] - b[2]);
  out('sk', ''); out('sk', `### ${FORMS[k].name} (${mine.length}개)`); out('sk', ''); out('sk', '| 얻는 곳 | 이름 | 바뀌는 것 | 가방 글 | 서사 |'); out('sk', '|---|---|---|---|---|');
  for (const [id, s, n] of mine) out('sk', `| ${n}. ${nameOf(main[n - 1])} | ${s.name} | ${[s.deco && (/^(seeds|shellstars|stars)$/.test(s.deco) ? '무늬' : '머리 장식'), s.back && '망토', s.pal && '색'].filter(Boolean).join(', ')} | ${s.desc} | ${TALE[id].split(' | ').join(' ')} |`);
  out('cnt', `| ${FORMS[k].name} | ${mine.length} | ${[1, 2, 3, 4].map(c => mine.filter(m => chap(m[2]) === c).length).join(' | ')} |`);
}
}
