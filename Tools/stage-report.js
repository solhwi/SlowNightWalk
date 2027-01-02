// 스테이지 테스트: 봇으로 걸으며 잰 값을 내보낸다. 실행은 stage-report.sh. PART/PARTS = 나눠 돌리는 번호, ONLY = 스테이지 id나 번호
let M = null;
tick = (k = {}, n = 1) => {
  while (n-- > 0) {
    const now = k;
    for (const a of ['left', 'right', 'up', 'jump', 'down', 'act', 'use']) { if (now[a] && !keys[a]) pressed[a] = true; keys[a] = !!now[a]; }
    const still = !Object.values(now).some(Boolean), useP = pressed.use, was = P.kind;
    advance();
    if (M) {
      const street = !!W.parent, c = street ? -1 : W.L.chunks.findLastIndex(c => mid(P)[0] >= c.x * TS);
      M.t++; if (street) M.street++; else M.chunks[c] = (M.chunks[c] || 0) + 1;
      if (M.kind !== P.kind) { M.swap++; M.kind = P.kind; } if (c > 0) M.forms[P.kind] = (M.forms[P.kind] || 0) + 1;
      if (useP && P.near) M.use++;
      M.still = still ? M.still + 1 : 0; if (M.still > M.wait) { M.wait = M.still; M.waitAt = c; }
      if (!street) { if (M.cp !== W.cpChunk) { M.cp = W.cpChunk; M.since = 0; } if (++M.since > M.far) { M.far = M.since; M.farAt = c; } }
    }
    while ($modal?.e.matches('.talk')) $modal.e.querySelector('button').click();
    if (P.dead > 0) fail('실수');
  }
};
function walk(id) {
  while ($modal) ui.close(); mode = 'play'; for (const k in keys) keys[k] = pressed[k] = false;
  P = null; save = newSave(); save.done = STAGES.slice(0, STAGES.indexOf(id)); save.forms = friendsAt(id);
  M = { t: 0, street: 0, swap: 0, use: 0, still: 0, wait: 0, since: 0, far: 0, cp: -1, chunks: {}, forms: {} };
  let bad = '';
  try { startStage(id); M.kind = P.kind; PLAY[id](); if (!$modal) fail('깃발에 닿지 않음'); }
  catch (e) { const c = W.parent ? '히든 스트리트' : W.L.chunks[W.L.chunks.findLastIndex(c => mid(P)[0] >= c.x * TS)]?.name; bad = `${c || '?'}: ${e.message}`; }
  const m = M; M = null; m.bad = bad; m.name = i => parseLevel(id).chunks[i]?.name || i; return m;
}
const KO = { lift: '탈것', beat: '박자 발판', crumble: '내려앉는 발판', ice: '얼음', spring: '튀는 발판', steam: '김', lever: '손잡이', bell: '종', warp: '그림 문', flip: '뒤집기 스위치', glim: '등', wind: '바람', plate: '발판', hold: '무거운 발판', hole: '바람 구멍', ocarina: '커다란 오카리나', orgel: '오르골', target: '먹물 과녁', key: '열쇠', door: '잠긴 문', acorns: '도토리', crate: '상자', cracked: '금 간 벽', gate: '신호 문', mirror: '달빛 거울', pulley: '도르래 발판', tide: '밀물과 썰물', bridge: '다리' };
const dev = id => [...new Set(parseLevel(id).cells.map(c => c.id))].filter(i => KO[i]), main = WALK.map(w => w[0]);
const gapsOf = id => LEVELS[id].split('\n---').slice(1).flatMap(t => /= (lift|beat|crumble|wind|bridge)/.test(t) ? [] : [...t.split('\n').slice(1).filter(l => !l.includes(' = ')).join('\n').matchAll(/\^+/g)].map(m => m[0].length));
function signs(id) {                                            // 휴대폰 크기에서 겹치는 팻말
  loadWorld(id); ctx.font = '12.5px "Malgun Gothic",sans-serif';
  const b = W.pieces.filter(p => p.id === 'sign').map(p => { const [k, t] = p.args.join(' ').split(' || '), l = (t || k).split(' | '), w = (Math.max(...l.map(s => ctx.measureText(s).width)) + 20) * 1.4, h = (10 + l.length * 17) * 1.4; return { x: p.x + 16 - w / 2, y: p.y - 4 - h, w, h }; });
  return b.some((a, i) => b.slice(i + 1).some(c => overlap(a, c)));
}
const list = STAGES.filter(id => !ONLY.length || ONLY.includes(id) || ONLY.includes(String(stepOf(id) + 1)) && !id.startsWith('r_'));
list.forEach((id, i) => {
  if (i % PARTS !== PART) return;
  const m = walk(id), s = f => Math.round(f / 60), side = id.startsWith('r_'), n = stepOf(id), at = c => c < 0 ? '히든 스트리트' : `${+c + 1}번째 구간(${[...LEVELS[id].matchAll(/^---(.*)$/mg)][c]?.[1].trim() || "이름 없음"})`, d = dev(id);
  const top = Object.entries(m.chunks).sort((a, b) => b[1] - a[1])[0] || [0, 0], before = new Set(main.slice(0, n).flatMap(dev)), fresh = side ? [] : d.filter(x => !before.has(x)), prev = !side && n ? dev(main[n - 1]) : [], same = d.filter(x => prev.includes(x)), count = k => W.pieces.filter(p => p.id === k).length;
  const notes = [], say = (lv, t) => notes.push([lv, t]), skipped = friendsAt(id).concat(words(id, 'friend')).filter(k => !(m.forms[k] > 120)).map(k => FORMS[k].name);
  if (m.bad) say('문제', `봇이 막혔다. ${m.bad}`);
  if (signs(id)) say('문제', '휴대폰에서 팻말끼리 겹친다.');
  loadWorld(id);
  if (fresh.length >= 3) say('주의', `처음 보는 장치가 한꺼번에 ${fresh.length}개 나온다(${fresh.map(x => KO[x]).join(', ')}). 기준은 1~2개다.`);
  if (s(top[1]) >= 20) say('주의', `${at(top[0])} 하나에 봇도 ${s(top[1])}초가 걸린다. 실수하면 그 구간 처음으로 돌아온다.`);
  if (s(m.wait) >= 7) say('주의', `${at(m.waitAt)}에서 가만히 ${s(m.wait)}초를 기다린다.`);
  if (count('flip') >= 3) say('주의', `뒤집기 스위치 ${count('flip')}개와 등 ${count('glim')}개. 봇은 답을 알지만 처음 보는 사람은 헤맬 수 있다.`);
  if (prev.length && same.length >= 3 && same.length / new Set([...d, ...prev]).size >= .6) say('주의', `바로 앞 길과 장치가 거의 같다(${same.map(x => KO[x]).join(', ')}).`);
  const tight = gapsOf(id).filter(g => g === 7).length;
  if (tight) say('참고', `까마귀가 7칸을 날아야 하는 구멍이 ${tight}곳 있다. 한계가 8칸이라 여유가 적다.`);
  if (m.swap >= 7) say('참고', `친구를 ${m.swap}번 바꾼다. 휴대폰에서는 얼굴을 누르느라 손이 바쁘다.`);
  if (s(m.t - m.street) >= 50) say('참고', `골목을 빼고도 ${s(m.t - m.street)}초로 긴 편이다.`);
  if (skipped.length) say('참고', `봇의 풀이에서는 ${skipped.join(', ')}가 나설 일이 없었다.`);
  const line = t => print(String(STAGES.indexOf(id)).padStart(2, '0') + '|' + t);
  line(`### ${side ? '샛길' : n + 1 + '.'} ${nameOf(id)}`); line(''); line(`${m.bad ? '**막힘**' : '통과'} · 전체 ${s(m.t)}초${m.street ? `(골목 ${s(m.street)}초)` : ''} · 친구 교체 ${m.swap}번 · Z ${m.use}번`); line('');
  const ord = ['문제', '주의', '참고']; for (const [lv, t] of notes.sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0]))) line(`- **${lv}** ${t}`); if (!notes.length) line('- 눈에 띄는 점 없음'); line('');
});
