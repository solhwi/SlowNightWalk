// 봇이 키 입력만으로 모든 스테이지와 히든 스트리트를 깬다. 레벨을 추가하면 PLAY에 푸는 순서를 적는다.
const fail = m => { throw new Error(`${m} @${W.id} x=${(mid(P)[0] / TS).toFixed(1)} 바닥위=${((W.L.floor * TS - P.y - P.h) / TS).toFixed(1)} ${P.kind} "${$toast.textContent}"`); };
const X = () => mid(P)[0] / TS, H = () => (W.L.floor * TS - P.y - P.h) / TS;
function tick(k = {}, n = 1) {
  while (n-- > 0) {
    for (const a of ['left', 'right', 'up', 'jump', 'down', 'act', 'use']) { if (k[a] && !keys[a]) pressed[a] = true; keys[a] = !!k[a]; }
    advance();
    while ($modal?.e.matches('.talk')) $modal.e.querySelector('button').click();
    if (P.dead > 0) fail('실수');
  }
}
function until(what, done, k, sec = 15) { for (let i = 0; !done(); i++) { if (i > sec * 60) fail('시간 초과: ' + what); tick(typeof k === 'function' ? k() : k); } }
const dir = x => x > X() ? { right: true } : { left: true };
const use = kind => { tick({}, 12); morph(kind); if (P.kind !== kind) fail('교체 실패 ' + kind); };
function to(x) { const d = dir(x), s = Math.sign(x - X()); until('걷기 ' + x, () => (x - X()) * s <= 0, d); tick({}, 8); }
function hop(x) { const d = dir(x), s = Math.sign(x - X()); let n = 0; until('점프 ' + x, () => (x - X()) * s <= 0, () => ({ ...d, jump: P.ground ? ++n % 2 : P.vy < 0 })); until('착지', () => P.ground || P.water, {}); }
function fly(x, here) {                                                // 까마귀: 이중 점프 뒤 활공
  use('crow'); const d = dir(x), s = Math.sign(x - X());
  until('땅', () => P.ground, {}); here || edge(x, d, s); tick({ ...d, jump: true }); until('정점', () => P.vy > -30, { ...d, jump: true }); tick(d); 
  until('비행 ' + x, () => (x - X()) * s <= 0, { ...d, jump: true }, 6); until('착지', () => P.ground, () => Math.abs(x - X()) > .15 ? dir(x) : {}); tick({}, 8);
}
function edge(x, d, s) {                                          // 낭떠러지 끝이나 벽 앞까지 걸어가서 뛴다
  const open = () => { const c = Math.floor(X() + s * .55), f = Math.floor((P.y + P.h + 4) / TS); if (!solidTile(c, f)) return false; for (let r = f - 5; r < f; r++) if (solidTile(Math.floor(X() + s * 1.3), r)) return false; return Math.abs(x - X()) > 1.5; };
  let pit = false; for (let c = X() + s; (x - c) * s > 0; c += s) pit ||= !solidTile(Math.floor(c), Math.floor((P.y + P.h + 4) / TS)); if (!pit) return;
  until('끝까지 걷기', () => !open(), d);
}
function swim(x) { use(P.kind === 'octopus' ? 'octopus' : 'turtle'); const d = dir(x), s = Math.sign(x - X()); until('헤엄 ' + x, () => (x - X()) * s <= 0 && !P.water, () => ({ ...d, jump: P.water && Math.abs(P.vx) < 5 })); tick({}, 30); }
function dive(x) { use('turtle'); const d = dir(x), s = Math.sign(x - X()); until('잠수 ' + x, () => (x - X()) * s <= 0, () => ({ ...d, down: P.water })); tick({ down: true }, 30); }
function acorns(x) { use('turtle'); until('도토리 ' + x, () => X() >= x, () => { const hot = W.ents.some(e => e.t === ENTS.acorn && Math.abs(e.x / TS - X()) < 3) || W.pieces.some(p => p.warn > 0 && Math.abs(p.x / TS + .5 - X()) < 1.6); return hot ? { act: true } : { right: true }; }, 40); tick({}, 8); }
const act = () => { tick({ act: true }, 2); tick({}, 6); };
function smash(x) { use('bear'); let n = 0; until('벽 부수기 ' + x, () => X() >= x, () => ({ right: true, act: ++n % 40 < 2 })); }
function climb(x) { use('octopus'); const d = dir(x), s = Math.sign(x - X()); until('벽 타기 ' + x, () => (x - X()) * s <= 0, d); until('착지', () => P.ground, {}); }
const flag = () => until('깃발', () => $modal || W.id === 'ending', { right: true });
const on = s => { if (!sig(s)) fail('신호 꺼짐 ' + s); };
function street(item, play) { const from = W; tick({ use: true }); tick({}); if (W === from) fail('비밀 입구에 못 들어감'); play(); if (!save.items.includes(item)) fail('아이템 없음 ' + item); const gift = W.pieces.find(p => p.id === 'item'), door = W.pieces.filter(p => p.id === 'exit').sort((a, b) => Math.abs(a.x - gift.x) - Math.abs(b.x - gift.x))[0]; if (!door || Math.abs(door.x - gift.x) > 3.1 * TS) fail('선물 옆에 돌아가는 문이 없음'); to(gift.x / TS + .5); to(door.x / TS + .5); tick({ use: true }); tick({}); if (W !== from) fail('골목에서 걸어 나오지 못함'); tick({}, 5); }

const S = n => W.L.chunks[n].x;                                  // 청크 시작 칸
const PLAY = {
  s1() {
    hop(S(1) + 4); tick({ right: true }, 40); dive(S(1) + 4.8); to(S(1) + 2.5); street('turtle_straw', () => { acorns(26); to(26.5); });
    until('터널', () => X() > S(1) + 12.5, () => ({ right: true, down: X() > S(1) + 5 })); swim(S(2) + .6); acorns(S(3) + 2); to(S(3) + 6);
    if (!save.forms.includes('crow')) fail('까마귀 없음'); fly(S(5) + 1);
    until('절벽 구멍', () => X() > S(5) + 9 && P.ground, (() => { let j = 0; return () => ({ right: X() < S(5) + 3.5 || H() > 4.05, jump: P.ground ? ++j % 2 : P.vy < -30 || (P.vy >= -30 && !P.mem.used ? ++j % 2 : true) }); })());
    street('turtle_berry', () => fly(18.5)); to(S(5) + 5); to(S(5) + 7);
  },
  s2() {
    to(S(1) + 1); fly(S(1) + 4.5); down(); on('a'); to(S(1) + 7.5); land(); smash(S(1) + 14.5); down(); on('b'); smash(S(1) + 18); dive(S(1) + 21.5); down(); on('c'); swim(S(1) + 25); on('go'); to(S(2) + 1);
    fly(S(2) + 9); to(S(2) + 11.5); fly(S(2) + 17, true); to(S(2) + 19.3); fly(S(2) + 13.5, true); street('crow_snow', () => { to(5.5); fly(9, true); to(11.3); fly(15, true); to(17.3); fly(23, true); to(27.5); });
    to(S(2) + 18.5); until('땅', () => P.ground, {}); fly(S(3) + 1); to(S(3) + 5); use('bear'); to(S(4) + .5);
    to(S(4) + 2.6); tick({ jump: true, right: true }, 30); until('턱 위', () => P.ground, { right: true }); smash(S(4) + 8.5); to(S(4) + 9.4); street('crow_pinwheel', () => smash(27.5));
    to(S(4) + 2); tick({}, 30); to(S(5) + 2); smash(S(5) + 8);
  },
  s3() {
    to(1.5); street('bear_helmet', () => { use('bear'); to(8); until('상자', () => sig('a'), { right: true }); hop(20); to(27.5); });
    use('bear'); to(S(1) + 4); until('상자', () => sig('g1'), { right: true }); tick({ left: true }, 15); hop(S(1) + 12); to(S(2) + .5);
    acorns(S(2) + 14); smash(S(3) + 1); use('turtle'); dive(S(3) + 6.5); use('octopus'); swim(S(4) + 1); 
    climb(S(4) + 11); climb(S(4) + 7.9); street('bear_honey', () => { dive(12.5); on('key'); until('나오기', () => !P.water && X() > 17.5, { right: true, jump: true }); tick({}, 30); to(27.5); });
    to(S(4) + 11); to(S(4) + 13); land(); ride(0, S(5) + 3, S(5) + 18); to(S(6) + 2); flag();
  },
  s4() {
    to(S(1) + 3); use('octopus'); act(); tick({}, 60); on('g1'); fly(S(2) + 1); 
    climb(S(2) + 12); climb(S(2) + 7.9); street('octopus_chef', () => { climb(24.5); }); to(S(2) + 13);
    use('crow'); to(S(3) - .3); fly(S(4) + 1);
    use('bear'); until('상자', () => sig('g2'), { right: true }); tick({ left: true }, 15); hop(S(4) + 9.5); use('turtle'); dive(S(4) + 13.5); on('key'); swim(S(4) + 16); use('bear'); to(S(5) + .5);
    acorns(S(5) + 9); smash(S(6) + .6); to(S(6) + 4.5); fly(S(6) + 12.4); street('octopus_night', () => { use('octopus'); act(); tick({}, 60); on('a'); use('crow'); to(6.5); fly(14.5); to(24.5); }); to(S(6) + 5); flag();
  },
  r_crow() { fly(S(1) + 9); fly(S(1) + 17); to(S(2) + 1); fly(S(2) + 4.5); on('g1'); flag(); },
  r_bear() { use('bear'); until('상자', () => sig('g1'), { right: true }); tick({ left: true }, 15); hop(S(1) + 12); to(S(2) + 2.6); tick({ jump: true, right: true }, 30); until('턱 위', () => P.ground, { right: true }); to(S(3) + 1); smash(S(3) + 6.5); flag(); },
  r_octopus() { to(S(1) + 3); climb(S(1) + 11); to(S(2) + 2); dive(S(2) + 6.5); on('key'); swim(S(3) - 2.5); flag(); },
  r_turtle() { use('turtle'); to(S(1) + 2); swim(S(1) + 11); acorns(S(3) + 2); flag(); },
};
const down = () => { tick({}, 2); tick({ use: true }, 2); tick({}, 10); };
function ride(n, from, x) { const l = W.pieces.filter(p => p.id === 'lift')[n]; to(from); until('탈것이 돌아옴', () => l.at === 0 && l.time < .1, {}); const c = (l.x + l.w / 2) / TS; to(c); until('탈것 도착', () => l.at === 1, {}, 20); if (x) to(x); }
function beats(x) { until('박자 발판 ' + x, () => X() >= x, () => { const q = tileAt(Math.floor(X() + 1), Math.floor((P.y + P.h + 4) / TS)); const me = tileAt(Math.floor(X()), Math.floor((P.y + P.h + 4) / TS)); return q && (q.id !== 'beat' || q.on && (q.left > .7 || me?.id === 'beat' && me.args[0] === q.args[0])) ? { right: true } : {}; }, 30); tick({}, 8); }
const rise = (x, kind = 'crow') => { use(kind); until('떠오르기 ' + x, () => X() >= x && P.ground, () => X() < x ? { right: true, jump: P.vy > 0 } : {}); };
Object.assign(PLAY, {
  g_moss() { ride(0, S(1) + 2, S(1) + 13); dive(S(2) + 6.5); on('key'); to(S(2) + 9.5); street('turtle_maple', () => { ride(0, 3, 17); to(22.5); }); to(S(2) + 7); swim(S(2) + 9); ride(1, S(3) + 4, S(3) + 11); to(S(3) + 17.5); flag(); },
  g_lake() { ride(0, S(1) + 3, S(1) + 14); to(S(2) + 1.5); down(); on('v'); to(S(2) + 9); fly(S(2) + 12.5); down(); on('!v'); fly(S(2) + 16.5); street('crow_cap', () => { to(4.5); fly(8.5); down(); on('v'); to(14.5); use('turtle'); swim(21); to(26.5); }); to(S(2) + 15); use('turtle'); flag(); },
  g_street() {
    use('crow'); to(S(1) + 2); beats(S(1) + 16.5); to(S(2) + 3.5); down(); to(S(2) + 1.5); fly(S(2) + 5.5); down(); to(S(2) + 9.5); down(); on('g1');
    to(S(3) + 5); rise(S(3) + 9); to(S(3) + 12); to(S(3) + 10.6); street('crow_headphone', () => { to(16.5); down(); to(14); fly(10.5); down(); to(6.5); down(); on('g'); to(25.5); }); flag();
  },
  g_snow() {
    use('turtle'); to(S(1) + 2); until('미끄럼 출발', () => X() > S(1) + 5, { right: true }); until('얼음 미끄럼', () => X() > S(1) + 20, { act: true }); tick({}, 10); use('crow'); to(S(2) + 4); fly(S(2) + 8.5); street('bear_ski', () => { to(4.5); fly(10.5); fly(17.5); fly(23); to(26.5); }); to(S(2) + 4); ride(0, S(2) + 3); fly(S(2) + 11.5); to(S(2) + 15); to(S(3) + 6); if (!save.forms.includes('bear')) fail('곰돌이 없음');
    use('bear'); to(S(4) + 2); smash(S(4) + 8); to(S(4) + 11.5); hop(S(4) + 14); smash(S(4) + 18); flag();
  },
  g_spa() {
    use('crow'); to(S(1) + 5); rise(S(1) + 9); to(S(1) + 12.5); fly(S(1) + 10.5); street('bear_towel', () => { use('bear'); to(8.5); tick({}, 10); on('g'); to(12.5); rise(17); to(19.5); }); to(S(1) + 12); use('turtle'); dive(S(2) + 6.5); on('key'); swim(S(2) + 9);
    to(S(3) + 2); use('bear'); to(S(3) + 7.5); tick({}, 10); on('g1'); to(S(4) - 1); fly(S(4) + 2.5); down(); on('fire'); to(S(4) + 5); rise(S(4) + 11); flag();
  },
  g_school() {
    to(S(1) + 3.5); use('crow'); down(); to(S(1) + 7.5); street('crow_wizard', () => { to(6.5); down(); to(14.5); down(); to(33.5); }); to(S(1) + 5.5); down(); to(S(1) + 13.5); tick({}, 5); on("g1"); to(S(1) + 14.5); down();
    to(S(2) + 4.5); down(); to(S(2) + 10.5); down(); on('m1'); to(S(3) + .5); use('crow'); ride(0, S(3) + 1, S(3) + 12); beats(S(3) + 23); to(S(4) + 1); use('bear'); smash(S(4) + 7); flag();
  },
  g_canal() {
    use('crow'); to(S(1) + 5); rise(S(1) + 9); fly(S(1) + 12.5); street('octopus_festival', () => { to(5.5); rise(9); to(10.7); rise(15); to(20.5); }); to(S(1) + 10.5); to(S(2) + 1); dive(S(2) + 6.5); if (!save.forms.includes('octopus')) fail('문어 없음'); swim(S(2) + 11);
    to(S(3) + 3); use('octopus'); act(); tick({}, 90); on('g1'); to(S(3) + 4); fly(S(3) + 12); ride(0, S(4) + 1, S(4) + 13); flag();
  },
  g_lantern() {
    to(S(1) + 4); climb(S(1) + 10); climb(S(2) + 5); to(S(2) + 5); use('octopus'); swim(S(2) + 11); use('crow'); fly(S(2) + 13.5); down(); to(S(2) + 11); dive(S(2) + 7.5); down(); swim(S(2) + 5); climb(S(2) + 3.2); down(); on('g1'); use('octopus'); to(S(2) + 5); swim(S(2) + 11); fly(S(2) + 13.5); fly(S(2) + 16.5); street('octopus_lantern', () => { use('octopus'); climb(9.5); use('crow'); to(26.5); }); to(S(2) + 15); until('땅', () => P.ground, {}); to(S(2) + 17.5);
    use('crow'); to(S(3) + 13); flag();
  },
  g_glass() {
    use('crow'); to(S(1) + 5); rise(S(1) + 11.4); on('key'); to(S(1) + 13.3); to(S(2) + 3.6); street('turtle_flower', () => { to(4.5); use('turtle'); swim(14); use('crow'); to(17.4); rise(22); to(23.5); }); to(S(2) + 1.5);
    use('bear'); hop(S(2) + 4); until('상자', () => sig('g1'), { right: true }); to(S(2) + 11); use('octopus'); swim(S(3) + 12); use('turtle'); to(S(4) + 4.5); down(); swim(S(4) + 9.5); to(S(4) + 9.5); down(); tick({}, 60); to(S(4) + 12); use('crow'); fly(S(4) + 8.3, true); down(); tick({}, 5); on('m1'); to(S(4) + 17); flag();
  },
  g_harbor() {
    use('octopus'); to(S(1) + 4.5); act(); tick({}, 60); on('taxi'); until('택시', () => W.pieces.find(p => p.id === 'lift').at === 1, {}); to(S(1) + 23.5); fly(S(1) + 19.5); street('octopus_captain', () => { use('octopus'); to(6.5); act(); tick({}, 60); on('a'); until('배', () => W.pieces.find(p => p.id === 'lift').at === 1, {}); to(24.5); }); to(S(1) + 22.5); to(S(2) + 1.5); down(); on('v'); dive(S(2) + 11.5); down(); on('!v'); swim(S(2) + 14);
    to(S(3) + 4.5); down(); sec0(3); use('bear'); to(S(3) + 7); land(); until('상자', () => sig('g1'), { right: true }); tick({ left: true }, 15); use('crow'); fly(S(3) + 17, true); to(S(3) + 21.5); flag();
  },
  g_train() {
    to(S(1) + 7); fly(S(1) + 2.5); on('key'); to(S(1) + 7.5); fly(S(1) + 12); to(S(1) + 14.5); street('bear_conductor', () => { use('crow'); to(24.5); }); to(S(1) + 10); to(S(2) + 7.5); use('bear'); until('상자', () => sig('g1'), { right: true }); tick({ left: true }, 15); hop(S(3) + 11.5); flag();
  },
  g_star() {
    use('crow'); to(S(1) + 5); rise(S(1) + 9); to(S(1) + 9.5); down(); to(S(2) + 10.5); street('turtle_star', () => { to(4); beats(15); to(17.5); rise(22); to(25.5); }); to(S(2) + 7.5); down(); to(S(2) + 11.5); down(); to(S(2) + 10.5); down(); to(S(2) + 13.5); down(); to(S(2) + 3.5); down(); to(S(2) + 5.5); down(); to(S(2) + 2.5); down(); to(S(2) + 7.5); down(); on('g1');
    to(S(3) + 2); beats(S(3) + 16); to(S(3) + 17.5); use('turtle'); to(S(4) + 2); until('살얼음 출발', () => X() > S(4) + 6.3, { right: true }); until('살얼음 미끄럼', () => X() > S(4) + 26, { act: true }); tick({}, 10); flag();
  },
});
// ── 변주 스테이지 30개 ──
const land = () => until('착지', () => P.ground, {}), liftNo = (n, k) => { const all = W.pieces.filter(p => p.id === 'lift'); return all.indexOf(all.filter(p => p.chunk === n)[k]); };
const ink = d => { use('octopus'); tick(d > 0 ? { right: true } : { left: true }, 2); act(); tick({}, 75); };
const curl = () => { if (P.kind !== 'turtle') use('turtle'); tick({ act: true }, 50); tick({}, 6); }, ring = x => { to(x); down(); };
Object.assign(PLAY, {
  g_orgel() {
    use('crow'); ring(S(1) + 17.5); ring(S(1) + 11.5); ring(S(1) + 14.5); on('g1'); to(S(2) + 3); climb(S(2) + 12.6); to(S(2) + 7.5); street('octopus_orgel', () => { use('crow'); ring(14.5); ring(18.5); ring(10.5); on('g'); to(26.3); }); to(S(2) + 14);
    to(S(3) + 6.3); climb(S(3) + 10.3); tick({}, 60); ink(1); on('wound'); dive(S(3) + 13.5); down(); swim(S(3) + 10.6); climb(S(3) + 8.5); down(); to(S(3) + 5.5); land(); down(); climb(S(3) + 10.3); use('octopus'); swim(S(3) + 16.5); fly(S(3) + 23.5); down(); on('g2'); to(S(3) + 27);
    use('crow'); to(S(4) + 3); fly(S(4) + 12); flag();
  },
  g_ocarina() {
    to(S(1) + 10.5); curl(); on('g1'); to(S(2) + 2); use('bear'); until('상자', () => sig('c'), { right: true }); tick({ left: true }, 15); to(S(2) + 11.5); curl(); on('g2'); use('bear'); to(S(2) + 18); hop(S(2) + 22); to(S(3) + 1);
    use('crow'); hop(S(3) + 8); to(S(3) + 18); to(S(3) + 7.5); street('turtle_ocarina', () => { use('bear'); until('상자', () => sig('b'), { right: true }); tick({ left: true }, 15); to(8.5); curl(); on('g'); use('bear'); to(15); hop(19.5); to(25.5); }); to(S(3) + 18); to(S(4) + 2);
    use('bear'); hop(S(4) + 8.3); until('상자', () => sig('x'), { left: true }); tick({ right: true }, 15); climb(S(4) + 11); acorns(S(4) + 13.4); curl(); on('g3'); to(S(4) + 15); land(); flag();
  },
});
const crateTo = (n, x) => { until('상자 ' + x, () => W.pieces.find(p => p.id === 'crate' && p.chunk === n).x / TS >= x - .1, { right: true }); tick({ left: true }, 20); tick({}, 8); };
function swimTo(x, row) { const h = -(row + .87); until(`헤엄 ${x},${row}`, () => Math.abs(X() - x) < .3 && Math.abs(H() - h) < .35, () => ({ right: X() < x - .15, left: X() > x + .15, jump: H() < h - .15, down: H() > h + .15 }), 30); }
const sec0 = s => tick({}, s * 60);
const seek = x => { use('turtle'); until('찾기 ' + x, () => X() >= x, () => ({ right: true, down: P.water })); tick({}, 8); };
const sec = n => street(HID['h' + n][0], HID['h' + n][1]);
const HID = {
  h21: ['turtle_firefly', () => { to(5.5); down(); to(9.5); down(); to(17.5); }],
  h22: ['crow_post', () => { to(4.5); fly(7.5); fly(11.5); fly(20.5,true); to(23.5); }],
  h23: ['turtle_rail', () => { ride(0,3,11.5); use('turtle'); swim(19); to(21.5); }],
  h24: ['turtle_lotus', () => { dive(12.5); on('key'); swim(15.5); to(21.5); }],
  h25: ['crow_azalea', () => { ride(0,3,7.5); to(7.5); down(); fly(19.5,true); to(21.5); }],
  h26: ['crow_shades', () => { to(5.5); down(); to(8.5); down(); to(25.5); }],
  h27: ['crow_beret', () => { to(8.5); rise(12); to(14.5); land(); to(20.5); }],
  h28: ['bear_muff', () => { use('bear'); until('상자',()=>sig('g'),{right:true}); tick({left:true},15); hop(13.5); to(21.5); }],
  h29: ['turtle_swim', () => { dive(8); dive(16); swim(18.5); to(21.5); }],
  h30: ['bear_sheep', () => { use('bear'); to(13.5); hop(17.5); to(21.5); }],
  h31: ['bear_egg', () => { use('bear'); smash(8); to(12.5); smash(17); to(21.5); }],
  h32: ['turtle_snow', () => { to(3.5); use('turtle'); until('물',()=>P.water,{right:true}); swimTo(5,1); to(6.3); down(); swim(9.5); to(10.5); down(); to(19.5); }],
  h33: ['crow_cat', () => { use('crow'); to(3.5); fly(7); fly(11.5); fly(18,true); to(21.5); }],
  h34: ['crow_paint', () => { to(4.5); down(); to(5.5); down(); to(13.5); down(); to(21.5); }],
  h35: ['turtle_school', () => { use('bear'); until('상자',()=>sig('g'),{right:true}); tick({left:true},15); hop(12.5); to(14.5); down(); to(21.5); }],
  h36: ['bear_band', () => { use('bear'); until('상자',()=>W.pieces.find(p=>p.id==='crate').x/TS>=10.9,{right:true}); tick({left:true},15); use('crow'); fly(11.5); fly(14,true); to(20.5); }],
  h37: ['crow_book', () => { ride(0,3,9.5); down(); to(21.5); }],
  h38: ['turtle_wizard', () => { to(5.5); down(); to(16.5); down(); to(21.5); }],
  h39: ['octopus_mask', () => { use('octopus'); to(4.5); ink(1); climb(13.5); ink(1); to(17); land(); to(25.5); }],
  h40: ['octopus_whale', () => { dive(5); swimTo(8.5,2); down(); swim(13.5); to(19.5); }],
  h41: ['octopus_crystal', () => { use('octopus'); to(4.5); down(); climb(10.5); down(); to(14); land(); to(20.5); }],
  h42: ['octopus_tea', () => { use('octopus'); to(5.5); down(); climb(11); to(16); land(); to(15.5); down(); to(21.5); }],
  h43: ['bear_yuzu', () => { use('bear'); to(6.5); tick({},10); on('g'); use('crow'); to(10); rise(17); to(20.5); }],
  h44: ['octopus_frog', () => { use('octopus'); to(4.5); down(); climb(10.5); down(); to(13); land(); dive(15.5); down(); on('g'); swim(18); to(23.5); }],
  h45: ['bear_sprout', () => { use('bear'); until('상자',()=>sig('g'),{right:true}); tick({left:true},15); hop(13.5); use('octopus'); climb(18.5); to(21.5); }],
  h46: ['octopus_light', () => { use('octopus'); to(4.5); ink(1); on('a'); to(25.5); }],
  h47: ['bear_score', () => { use('bear'); smash(8); use('octopus'); to(9.5); down(); climb(15.5); down(); to(18); land(); to(25.5); }],
  h48: ['crow_traveler', () => { ride(0,4,14); to(20.5); }],
  h49: ['octopus_meteor', () => { use('octopus'); to(4.5); ink(1); on('t'); use('crow'); to(12); rise(18); to(21.5); }],
  h50: ['octopus_keeper', () => { dive(7); swim(11.5); climb(17); to(21.5); }],
};
Object.assign(PLAY, {
  g_fern() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); to(s+5.5); down(); to(s+8.5); down(); to(s+16.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); to(s+1); seek(s+13.4); sec(21); swimTo(s+11.2,0); swim(s+13); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); hop(s+7.5); hop(s+9.5); swim(s+14); hop(s+19); }
    flag();
  },
  g_owl() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+3); fly(s+6.5); fly(s+10.5); on('key'); to(s+19); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); fly(s+16); hop(s+18.5); sec(22); to(s+20); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); to(s+14.5); }
    flag();
  },
  g_high() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); ride(L(0),s+2,s+12.5); ride(L(1),s+13,s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+1); dive(s+5.5); down(); on('b'); until('옆굴',()=>X()>=s+9.4,{right:true}); tick({},8); sec(23); to(s+6.5); swim(s+9.5); use('crow'); to(s+8.3); fly(s+11.5); on('a'); to(s+20.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); fly(s+12); }
    flag();
  },
  g_pond() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+3.5); down(); dive(s+5.5); down(); seek(s+9.4); sec(24); to(s+6.5); swim(s+9.3); use('crow'); to(s+8.4); fly(s+11.5); down(); on('g1'); to(s+12.9); land(); rise(s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); dive(s+11.5); swim(s+14); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); to(s+10.5); down(); on('go'); to(s+18.5); }
    flag();
  },
  g_pavil() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); ride(L(0),s+4,s+9.6); on('g1'); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); fly(s+17.4); hop(s+19.5); sec(25); to(s+21); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); acorns(s+5.3); fly(s+11.5); acorns(s+16); }
    flag();
  },
  g_tower() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); ride(L(1),s+3.5,s+9.5); down(); ride(L(0),s+10.5,s+15.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+7.5); down(); to(s+14.5); sec(26); to(s+12.5); down(); to(s+3.5); down(); to(s+7.5); down(); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); fly(s+13); }
    flag();
  },
  g_itae() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+13.5); land(); to(s+13.5); down(); to(s+3.5); land(); to(s+3.5); down(); to(s+5); rise(s+9); land(); to(s+9.5); down(); on('g1'); to(s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+2); fly(s+5.5); down(); on('l'); to(s+15.8); land(); fly(s+19); sec(27); to(s+20.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); to(s+13.5); }
    flag();
  },
  g_slope() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('bear'); to(s+17); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); use('bear'); crateTo(n,s+12); use('crow'); fly(s+12.5); fly(s+14.3,true); sec(28); to(s+16); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('turtle'); acorns(s+17); }
    flag();
  },
  g_pool() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); dive(s+12.5); until('열쇠',()=>sig('key'),{left:true,down:true},25); swim(s+14); to(s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+2); rise(s+8); until('끝',()=>X()>=s+13.4,{right:true}); sec(29); to(s+17); land(); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); smash(s+9); }
    flag();
  },
  g_ranch() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('bear'); to(s+11.5); down(); fly(s+29); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); until('건초',()=>W.pieces.find(p=>p.id==='pulley'&&p.chunk===n&&p.d>0).at>0,{right:true}); tick({left:true},15); until('도르래',()=>W.pieces.find(p=>p.id==='pulley'&&p.chunk===n&&p.d>0).at===1,{}); fly(s+13); fly(s+15.5,true); fly(s+19.5,true); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+8); rise(s+13.6); to(s+14.5); sec(30); to(s+16.5); }
    flag();
  },
  g_kiln() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+2); rise(s+6); to(s+9.5); down(); rise(s+13.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+13); fly(s+18); sec(31); to(s+20.9); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('bear'); to(s+5.5); until('내려가기',()=>W.pieces.find(p=>p.id==='pulley'&&p.chunk===n).at===1,{}); to(s+14.5); hop(s+16.8); hop(s+19); to(s+20.5); }
    flag();
  },
  g_onsen() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+3.5); down(); dive(s+6.5); down(); swim(s+8.5); use('crow'); to(s+8.3); hop(s+8.3); fly(s+10.5); down(); on('go'); to(s+19.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+2); beats(s+13); fly(s+18); sec(32); to(s+20.9); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); acorns(s+4); swim(s+10.5); acorns(s+17); }
    flag();
  },
  g_old() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+3.5); down(); smash(s+15.5); to(s+15.5); down(); on('go'); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); use('bear'); until('상자',()=>sig('g1'),{right:true}); tick({left:true},15); hop(s+12.5); ride(L(0),s+12.5,s+17.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+13.3); fly(s+16.5); sec(33); to(s+17.8); }
    { const n = 4, s = S(n); land(); dive(s+7.5); on('key'); swim(s+12.5); to(s+17.5); }
    flag();
  },
  g_mural() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); land(); to(s+3.5); down(); to(s+6.5); down(); to(s+11.5); on('key'); to(s+16.5); sec(34); to(s+14.5); down(); to(s+3.5); down(); to(s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); to(s+4.5); hop(s+7.5); to(s+8.3); hop(s+11.5); to(s+18); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); smash(s+9); }
    flag();
  },
  g_class() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); to(s+10.5); down(); on('go'); to(s+21.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); hop(s+3); hop(s+7.5); until('왼쪽',()=>sig('h1'),{left:true}); tick({right:true},15); until('오른쪽',()=>sig('h2'),{right:true}); tick({left:true},15); hop(s+18.5); to(s+22); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); fly(s+12); to(s+11.5); fly(s+14.5); to(s+15.5); sec(35); to(s+17.8); }
    flag();
  },
  g_yard() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+4); rise(s+9); land(); to(s+9.5); down(); to(s+7.3); land(); to(s+2.5); land(); to(s+2.5); down(); to(s+13.5); land(); to(s+13.5); down(); on('g1'); to(s+18.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); seek(s+9.4); sec(36); use('turtle'); to(s+6.5); swim(s+9.7); to(s+11); fly(s+20); smash(s+26); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); acorns(s+17.5); }
    flag();
  },
  g_library() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); ride(L(1),s+3,s+8.5); ride(L(0),s+8.5,s+22.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+3.5); down(); to(s+5.5); down(); to(s+3.5); down(); to(s+7.5); down(); to(s+14.5); down(); to(s+12.5); down(); on('go'); to(s+20.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+2); beats(s+16.5); fly(s+22); sec(37); to(s+24.9); }
    flag();
  },
  g_broom() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+2); rise(s+18); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); crateTo(n,s+12); use('crow'); fly(s+12.5); fly(s+14.3,true); to(s+15.5); sec(38); to(s+17); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+4.5); to(s+6); rise(s+17.5); }
    flag();
  },
  g_market() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); climb(s+7.5); ink(1); ink(-1); to(s+10.5); land(); ink(1); on('go'); to(s+23.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); seek(s+14.3); sec(39); swimTo(s+4.6,3); on('key'); swimTo(s+12.5,0); swim(s+14); to(s+18.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+2); beats(s+13.5); }
    flag();
  },
  g_whale() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('turtle'); to(s+2); dive(s+4); swimTo(s+3.6,4); down(); on('b'); swimTo(s+13,4); seek(s+15.3); sec(40); swimTo(s+12.8,4); swimTo(s+12.8,2); swimTo(s+8.5,2); down(); on('a'); swimTo(s+12.8,2); swim(s+15.2); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+2); dive(s+5.5); down(); swim(s+9.5); to(s+14.5); down(); use('crow'); to(s+15.5); fly(s+11.5); down(); on('g1'); to(s+20.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); to(s+13.5); }
    flag();
  },
  g_cave() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+3.5); down(); climb(s+9.5); down(); to(s+9.5); use('octopus'); dive(s+12.5); down(); on('g1'); swim(s+16); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('octopus'); to(s+3); ink(1); on('t'); to(s+17); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); smash(s+9); to(s+13); hop(s+15.3); sec(41); to(s+18.8); }
    flag();
  },
  g_night() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+2.5); use('octopus'); to(s+5.5); down(); climb(s+9.5); to(s+9.5); to(s+14.5); land(); to(s+14.5); down(); on('go'); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); until('상자',()=>sig('g1'),{right:true}); tick({left:true},15); hop(s+10); use('crow'); rise(s+16.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+13); fly(s+18); sec(42); to(s+20.9); }
    flag();
  },
  g_valley() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('octopus'); to(s+2.5); ink(1); on('t'); use('crow'); to(s+4); rise(s+17.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); to(s+12.5); down(); fly(s+28); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('turtle'); seek(s+14.3); sec(43); use('turtle'); swimTo(s+4.7,2); on('key'); swimTo(s+12,0); swim(s+14); to(s+18.5); }
    flag();
  },
  g_marsh() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('crow'); to(s+4); rise(s+8.5); fly(s+15); to(s+16.3); on('key'); land(); to(s+16.5); land(); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+2); use('turtle'); seek(s+15.3); sec(44); swimTo(s+12.8,3); swimTo(s+12.8,0); swim(s+15.2); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('bear'); to(s+15); }
    flag();
  },
  g_seed() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); land(); to(s+3.5); down(); to(s+6.5); down(); use('octopus'); tick({right:true},6); ink(1); on('t'); to(s+12.5); down(); to(s+3.5); down(); to(s+20.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); crateTo(n,s+12); use('crow'); fly(s+12.5); fly(s+14.3,true); to(s+15.5); sec(45); to(s+17.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); to(s+1.5); land(); fly(s+18); }
    flag();
  },
  g_bridge() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('octopus'); to(s+3); ink(1); on('p'); to(s+17); ink(1); on('q'); to(s+30); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); to(s+2.5); down(); to(s+10.5); down(); climb(s+14.5); to(s+14.5); down(); on('go'); to(s+24.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('bear'); to(s+12.5); down(); fly(s+28.6); hop(s+30.5); sec(46); to(s+31.8); }
    flag();
  },
  g_pier() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+1.5); down(); climb(s+9.5); use('octopus'); dive(s+13.5); down(); seek(s+17.4); sec(47); swimTo(s+12,1); use('octopus'); swimTo(s+11.6,1); until('탑으로',()=>X()<s+9.9&&P.ground,{left:true,jump:P.water},12); to(s+9.5); down(); to(s+6.5); land(); to(s+6.5); down(); on('g1'); climb(s+9.5); dive(s+13.5); swim(s+17.5); to(s+22.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); ride(L(0),s+3,s+17); ride(L(1),s+18,s+31); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); to(s+4.5); down(); sec0(4); use('bear'); to(s+8); land(); smash(s+16); use('turtle'); to(s+19.5); down(); until('밀물', () => P.water && H() > -2, { jump: true }); swim(s+22.5); }
    flag();
  },
  g_station() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); to(s+2.5); down(); ride(L(0),s+3.3,s+17.5); down(); ride(L(1),s+18.5,s+31.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('bear'); until('상자',()=>sig('g1'),{right:true}); tick({left:true},15); hop(s+14); to(s+18.5); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); climb(s+12.8); to(s+14); sec(48); to(s+16.5); }
    flag();
  },
  g_meteor() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('octopus'); to(s+2.7); { const q=W.pieces.find(p=>p.id==='lift'&&p.chunk===n); until('수레',()=>q.at===0&&q.time<.1,{}); to(s+5.5); for (const [t,h] of [['a',3],['b',6]]) { until('높이',()=>H()>=h-.1,{},20); P.face=1; act(); } tick({},60); on('go'); } to(s+9); land(); to(s+23.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+2); rise(s+18); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); use('crow'); to(s+2); beats(s+13); fly(s+18); sec(49); to(s+20.9); }
    flag();
  },
  g_break() {
    { const n = 1, s = S(n), L = k => liftNo(n, k); use('bear'); to(s+14.5); use('turtle'); dive(s+20.5); down(); on('l'); swim(s+24.2); to(s+29.5); }
    { const n = 2, s = S(n), L = k => liftNo(n, k); land(); climb(s+9.5); to(s+12.5); land(); fly(s+22.3); smash(s+29); }
    { const n = 3, s = S(n), L = k => liftNo(n, k); land(); to(s+15.5); fly(s+19); sec(50); to(s+22); }
    flag();
  },
});
const only = '';
save = newSave();
for (const id of STAGES) {
  if (only && id !== only) continue;
  try {
    save.forms = friendsAt(id); if (!isOpen(id)) fail('길이 안 열림 ' + id);
    startStage(id); PLAY[id]();
    if (!$modal) fail('깃발에 닿지 않음');
    if (WALK[stepOf(id) + 1] && !$modal.e.textContent.includes('등대 쪽')) fail('갈래길 안내 없음');
    while ($modal) ui.close(); print(`통과 ${id} ${W.L.name} (${Math.round(W.t)}초)`);
  } catch (e) { print('실패 ' + id + ' ' + e.message + '\n\u00a7   ' + e.stack.split('\n').filter(l => /a.html/.test(l)).slice(0, 6).map(l => l.match(/at (\S+)/)?.[1] + ':' + l.match(/:(\d+):/)?.[1]).join(' < ')); while ($modal) ui.close(); save.done.push(id); }
}

// ── 저장 · 가방 · 진행 ──
const check = (name, ok) => print((ok ? '통과 ' : '실패 ') + name);
if (!only) {
  check('아이템 전부 획득', save.items.length === Object.keys(SKINS).length);
  check('모든 아이템에 얻는 곳이 있음', Object.keys(SKINS).every(i => itemPlace(i).startsWith('스테이지')));
  ui.close(); startStage('s4'); ui.bag();
  $modal.e.querySelector('[data-id="turtleturtle_berry"]').click(); ui.close();
  toTitle(); check('착용이 저장되고 이어하기로 복원', save.equip.turtle === 'turtle_berry' && save.stage === 's4' && save.forms.length === 4);
  const press = t => [...document.querySelectorAll('button')].find(b => b.textContent === t).click();
  press('새로하기'); check('새로하기는 먼저 확인', !!$modal && loadSave().items.length === Object.keys(SKINS).length);
  press('취소'); check('취소하면 저장 유지', mode === 'title' && loadSave().items.length === Object.keys(SKINS).length);
  press('새로하기'); [...$modal.e.querySelectorAll('button')].at(-1).click();
  check('새 게임은 거북이만', mode === 'play' && save.forms.join() === 'turtle' && !save.items.length && P.kind === 'turtle');
  ui.settings(); const t = W.t; check('설정 중 일시정지', mode === 'pause'); ui.close(); check('설정 닫으면 재개', mode === 'play' && W.t === t);
  toTitle(); localStorage.setItem(SAVE_KEY, '{"v":1,"forms":["dragon"],"items":["없는것","crow_snow"],"equip":{"crow":"x"},"stage":99}'); const s = loadSave();
  check('이상한 저장 데이터 정리', s.forms.join() === 'turtle' && s.items.join() === 'crow_snow' && !s.equip.crow && s.stage === WALK[0][0]);
  localStorage.setItem(SAVE_KEY, '{깨짐'); check('깨진 저장은 없는 것으로', loadSave() === null);
}
// 시작 직후 첫 프레임 (run-html.sh가 본문을 그대로 실행하므로, 전환 대기 없이 월드가 준비돼야 한다)
check('시작할 때 전환을 기다리지 않음', /\nfit\(\); showTitle\(\);/.test([...document.scripts].at(-1).textContent));
for (const s of ['title', ...Object.keys(LEVELS)]) { loadWorld(s); P = null; save = newSave(); mode = 'title'; render(); }
check('모든 레벨이 오류 없이 그려짐', true);
// 실수하면 물방울을 타고 체크포인트로
loadWorld('s1'); save = newSave(); makePlayer(); mode = 'play'; for (let i = 0; i < 20; i++) advance();
const home = mid(P)[0]; P.x += 300; slip('시험'); const mid0 = P.dead; for (let i = 0; i < 90; i++) advance();
check('물방울로 체크포인트에 돌아옴', mid0 > 0 && P.dead <= 0 && Math.abs(mid(P)[0] - home) < 2 && P.ground);
{ localStorage.setItem(SAVE_KEY, '{"v":1,"forms":["turtle","crow","bear"],"items":[],"equip":{},"stage":2,"unlocked":2,"seen":[],"finished":false}');
  const s = loadSave(); save = s; check('예전 저장을 이어받음', s.stage === 'g_ranch' && s.done.join() === 's1,s2' && isOpen('g_moss') && !isOpen('s4')); }
save = newSave(); save.forms = [...ORDER]; save.done = ['r_crow', 'r_turtle']; startStage('s4'); clearStage();
for (let n = 0; $modal?.e.matches('.talk'); n++) { render(); $modal.e.querySelector('button').click(); }
check('걸은 샛길만 결말에 나옴', sig('lit') && sig('crow') && sig('turtle') && !sig('bear') && $modal.e.textContent.includes('2 / 4'));
{ const rnd = Math.random; Math.random = () => .1; save = newSave(); save.forms = [...ORDER]; startStage('s1');
  const at = (kind, id) => { const p = W.pieces.find(p => p.id === id); morph(kind); P.say = null; P.morph = 0; for (const q of W.pieces) q.seen = {}; P.x = p.x; P.y = p.y; lookAround(); return P.say?.text || ''; };
  check('까마귀는 비밀 입구를 떠올림', at('crow', 'secret').includes('기억났어')); save.items = Object.keys(SKINS);
  check('이미 찾은 입구는 말하지 않음', !at('crow', 'secret')); startStage('s4');
  check('문어는 과녁을 알아봄', at('octopus', 'target').includes('먹물'));
  check('모든 친구에게 대사가 있음', ORDER.every(k => FORMS[k].says && FORMS[k].story.length === 2)); Math.random = rnd; }

{ while ($modal) ui.close(); save = newSave(); save.forms = ['turtle', 'crow', 'bear']; startStage('s2'); const g = W.pieces.find(p => p.id === 'gate' && p.args[1]), step2 = () => { for (let i = 0; i < 3; i++) advance(); return g.shut; };   // S-11
  const shut = [step2(), ...['a', 'b', 'c'].map(k => { setSig(k); return step2(); })]; render(); setSig('b', false); const back = step2(); check('정낭은 나무 셋이 모두 내려가야 열림 (S-11)', shut.join() === 'true,true,true,false' && back);
  check('결말과 첫 기억이 같은 방향을 말함 (K-06)', /방향이 낳은 기적/.test(ending.toString()) && /이쪽이라고만/.test(LEVELS.r_turtle)); }

{ while ($modal) ui.close(); const bad = []; for (const forms of [['turtle'], [...ORDER]]) for (const items of [[], Object.keys(SKINS)]) { save = newSave(); save.forms = forms; save.items = items; startStage('g_moss');   // U-31
    for (const s of [{ kind: 'turtle' }, { kind: 'bear' }, { kind: 'turtle', skin: 'turtle_berry' }]) { ui.bag(s); if (/null|undefined/.test($modal.e.textContent)) bad.push(JSON.stringify(s)); ui.close(); } }
  check('가방 설명에 빈 값이 글자로 나오지 않음 (U-31) ' + bad, !bad.length); }

{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage('g_train'); const sea = x => { W.camX = x; let n = 0; const f = ctx.fillRect; ctx.fillRect = (...a) => { n++; f.apply(ctx, a); }; ART.train_sea[2](); delete ctx.fillRect; return n; };   // S-12
  check('밤 기차의 창밖에 바다가 나중에 차오름 (S-12)', !sea(0) && sea(W.w * TS - VW) > 5); }

check('제주를 참고한 길의 골목은 그 장소의 배경 (S-13)', ['s2', 's3', 'g_ranch', 'g_cave', 'g_star', 'g_meteor', 'g_break'].every(g => words(g, 'secret').every(h => parseLevel(h).theme === parseLevel(g).theme)));

{ while ($modal) ui.close(); save = newSave(); save.forms = ['turtle', 'crow', 'bear']; startStage('s2'); const heard = [], go3 = () => { for (let i = 0; i < 3; i++) advance(); heard.push($toast.textContent); }; $toast.textContent = ''; go3(); for (const [k, v] of [['a', true], ['b', true], ['b', false], ['b', true], ['c', true]]) { setSig(k, v); go3(); }   // U-32
  check('손잡이를 당기면 정낭이 안 보여도 몇이 남았는지 알려 줌 (U-32) ' + heard, !heard[0] && ['둘 남', '하나 남', '도로', '하나 남', '모두'].every((t, i) => heard[i + 1].includes(t))); }

{ while ($modal) ui.close(); const r0 = Math.random; Math.random = () => .1; save = newSave(); save.forms = [...ORDER]; startStage('s2'); const g = W.pieces.find(p => noticeKey(p) === 'jeong'), hear = k => { P.morph = 0; morph(k); P.morph = 0; P.say = null; P.wary = false; for (const q of W.pieces) q.seen = { [k]: q !== g }; P.x = g.x - TS; P.y = g.y; lookAround(); return P.say?.text || ''; };   // C-13
  const shut = ORDER.map(hear); if (new Set(shut).size !== 4) print('실패 네 친구의 말이 서로 다르지 않음'); setSig('go'); const open = ORDER.map(hear); Math.random = r0; check('친구들이 정낭을 알아보고, 열린 뒤에는 말이 달라짐 (C-13) ' + shut.map(t => t.length), shut.every(Boolean) && !open[0] && open[1] !== shut[1] && open[2] !== shut[2]); }

// ── 밸런스 규칙 (.claude/skills/make-stage/SKILL.md와 같은 숫자) ──
// 구멍 너비별로 건널 수 있는지 시험 (평지 또는 h칸 높은 곳에서 출발)
function can(kind, gap, fill, h = 0) {
  const W0 = 30 + gap, ten = '#'.repeat(10), row = s => s + '\n';
  LEVELS.zz = '\nname z\ntheme forest\n---\n' + row('.'.repeat(W0)).repeat(12) + (h ? row(ten + '.'.repeat(W0 - 10)).repeat(h) : '') + row(ten + fill.repeat(gap) + '#'.repeat(20) + '<') + row(ten + fill.repeat(gap) + '#'.repeat(20)) + '#'.repeat(W0);
  for (const at of [1, 4, 8]) for (const j1 of [6, 12, 18, 24, 30]) {
    save = newSave(); save.forms = [...ORDER]; loadWorld('zz'); makePlayer(); mode = 'play'; placeFeet(5 * TS, (W.L.floor - h) * TS); morph(kind);
    for (const k in keys) keys[k] = pressed[k] = false; for (let i = 0; i < 20; i++) advance();
    let t = -1;
    for (let i = 0; i < 600; i++) {
      keys.right = true; if (t < 0 && P.ground && P.x > 10 * TS - at) t = 0;
      const jump = t >= 0 && t !== j1; if (jump && !keys.jump) pressed.jump = true; keys.jump = jump; if (t >= 0) t++;
      advance(); while ($modal) ui.close();
      if (P.dead > 0 || P.water || P.y > W.L.floor * TS) break;
      if (P.ground && t > 2 && P.x + P.w > (10 + gap) * TS) return true;
    }
  }
  return false;
}
const reach = (k, f, h) => { let g = 1; while (g < 40 && can(k, g, f, h)) g++; return g - 1; };
check('까마귀는 구멍을 8칸까지만 난다', can('crow', 8, '^') && !can('crow', 9, '^'));
check('헤엄 못 치는 친구는 물을 못 넘는다', !['crow', 'bear'].some(k => [0, 3, 6].some(h => can(k, 3, '~', h))));
delete LEVELS.zz;
const rule = (name, bad) => { check(name, !bad.length); if (bad.length) print('   ' + bad.join(' / ')); };
const real = Object.keys(LEVELS).filter(id => !/^(title|ending)$/.test(id)), gaps = [];
for (const id of real) for (const text of LEVELS[id].split('\n---').slice(1)) {
  const rows = text.split('\n').slice(1).filter(l => !l.includes(' = ')), tool = /= (lift|beat|crumble|wind|bridge)/.test(text);
  for (const r of rows) for (const [m] of r.matchAll(/\^+|~+/g)) {
    if (m[0] === '~' && rows.indexOf(r) === rows.findIndex(l => l.includes('~~')) && !/[A-Za-z]~|~[A-Za-z]/.test(r) && m.length < 3) gaps.push(`${id} 물 ${m.length}칸(3 이상)`);
    if (m[0] === '^' && (tool ? m.length < 9 : m.length > 7)) gaps.push(`${id} 구멍 ${m.length}칸(${tool ? '장치가 있으면 9 이상' : '날아서는 7 이하'})`);
  }
}
rule('구멍과 물의 너비 규칙', gaps);
// ── 컨셉 규칙 (CONCEPT.md) ──
const texts = [...real.map(id => [id, LEVELS[id].split('\n').filter(l => / = (sign|memory)|^name/.test(l)).join(' ')]), ...ORDER.map(k => [k, JSON.stringify(FORMS[k])]), ...Object.entries(SKINS).map(([k, s]) => [k, s.name + s.desc])];
rule('컨셉에 안 맞는 말이 없음', texts.flatMap(([id, t]) => (t.match(/죽|실패|게임 오버|공격|전투|복수|악당|괴물|목숨|빨리|서둘러|제한 시간|호그와트|해리/g) || []).map(w => `${id} "${w}"`)));
rule('스테이지마다 이야기 등불과 배경 장면', STAGES.flatMap(id => [/ = memory .+ \| .+/.test(LEVELS[id]) ? '' : id + ' 등불 없음', / = scene /.test(LEVELS[id]) ? '' : id + ' 장면 없음'].filter(Boolean)));
rule('등불 글은 한 줄 45자 이하', real.flatMap(id => [...LEVELS[id].matchAll(/= memory (.*)/g)].flatMap(m => m[1].split(' | ')).filter(l => l.length > 45).map(l => `${id} ${l.length}자`)));
rule('모든 배경이 등록됨', real.filter(id => !THEMES[/theme (\S+)/.exec(LEVELS[id])?.[1]]));
// 바뀐 직후(아직 한 번도 움직이기 전)에 그려도 오류가 없어야 한다
{ const bad = []; for (const [n, f] of [['시작', () => startStage('g_moss')], ['다시 시작', restart], ['골목', () => enterStreet('h9')], ['골목 다시 시작', restart], ['나가기', leaveStreet]]) { while ($modal) ui.close(); mode = 'play'; save = newSave(); try { f(); render(); } catch (e) { bad.push(n + ' ' + e.message); } }
  rule('장면이 바뀐 직후에도 캐릭터가 그려짐', bad);
  mode = 'busy'; ui.settings(); check('화면 전환 중에는 창이 열리지 않음', !$modal); mode = 'play'; }
// ── 터치 조작: 손가락 이벤트로 걷고 뛰고 여러 손가락을 함께 쓴다 ──
{ while ($modal) ui.close(); save = newSave(); startStage('g_moss'); while ($modal) ui.close(); touch.on = true; touch.show();
  for (const k in keys) delete keys[k]; for (const k in pressed) delete pressed[k];   // 키보드를 한 번도 안 쓴 휴대폰과 같은 상태
  const pad = $touch.querySelector('.pad'), jump = $touch.querySelector('.jump'), r = pad.getBoundingClientRect();
  const ev = (t, type, id, x = 0, y = 0) => t.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y }));
  for (let i = 0; i < 30; i++) advance(); const x0 = P.x;
  ev(pad, 'pointerdown', 1, 50); for (let i = 0; i < 30; i++) advance(); const walked = P.x > x0 + 20;
  ev(jump, 'pointerdown', 2); advance(); advance(); check('걸으면서 점프(두 손가락)', walked && keys.right && keys.jump && P.vy < 0);
  ev(jump, 'pointerup', 2); ev(pad, 'pointermove', 1, -50); check('밀어서 방향 바꾸기', keys.left && !keys.right && !keys.jump);
  ev(pad, 'pointermove', 1, 40, 40); check('아래 대각선', keys.right && keys.down);
  ev(pad, 'pointermove', 1, 50, 8); check('옆으로 밀 때 아래가 눌리지 않음', keys.right && !keys.down);
  ev(pad, 'pointermove', 1, 0, -50); check('스틱을 위로 밀어도 땅에서는 뛰지 않음', keys.up && !keys.jump && !keys.right);
  { const use = $touch.querySelector('.use'), box = s => $touch.querySelector(s).getBoundingClientRect(), u = box('.use'), j = box('.jump'), a = box('.act');
    check('Z가 가장 크고 오른쪽, 점프는 왼쪽 아래, 능력은 왼쪽 위', u.width > j.width && u.width > a.width && u.right > j.right && u.right > a.right && j.left < u.left && j.bottom > u.bottom && a.left < u.left && a.top < u.top);
    const gap = (p, q) => Math.hypot(p.x + p.width / 2 - q.x - q.width / 2, p.y + p.height / 2 - q.y - q.height / 2) - (p.width + q.width) / 2; check('버튼끼리 겹치지 않음', gap(u, j) > 3 && gap(u, a) > 3 && gap(j, a) > 3);
    ev(use, 'pointerdown', 3); check('Z 버튼', pressed.use && !keys.down); ev(use, 'pointerup', 3); ev(pad, 'pointerup', 1);
    ev($touch.querySelector('.zone'), 'pointerdown', 4, 120, -90); check('원 바깥을 누르면 원이 손가락으로 옴', touch.stick && !keys.right && !keys.up); ev(pad, 'pointermove', 4, 170, -90); check('옮겨 온 원에서도 걷기', keys.right);
    ev(pad, 'pointerup', 4); check('손을 떼면 제자리', !touch.stick && !keys.right && !$pad.style.transform); ev(pad, 'pointerdown', 1, 50); }
  ui.settings(); touch.show(); check('창이 열리면 버튼이 사라지고 손을 뗌', $touch.hidden && !keys.right && !fingers.size);
  ui.close(); touch.show(); check('닫아도 저절로 걷지 않음', !$touch.hidden && !keys.right);
  dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })); touch.show(); check('키보드를 쓰면 터치 버튼을 숨김', $touch.hidden); dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' })); }
{ while ($modal) ui.close(); save = newSave(); startStage('g_moss'); const seen = new Set(); let side = 0; for (let c = 0; c < CHAPTERS.length; c++) { ui.stages(c); for (const b of $modal.e.querySelectorAll('.stage b')) b.textContent === '샛길' ? side++ : seen.add(+b.textContent); } check('스테이지 고르기에 모든 길이 있음', seen.size === WALK.length && side === STAGES.filter(s => s.startsWith('r_')).length);
  ui.stages(); check('아직 못 간 길은 잠김', $modal.e.querySelectorAll('.stage:not(:disabled)').length === 1); ui.close(); }
{ while ($modal) ui.close(); const stay = [], back = [], go1 = k => { for (const a of ['left', 'right', 'use']) { pressed[a] = !!k[a] && !keys[a]; keys[a] = !!k[a]; } advance(); };   // U-01
  for (const h of Object.keys(LEVELS).filter(i => /^h\d/.test(i))) {
    save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); enterStreet(h); const x0 = P.x;
    for (let i = 0; i < 40; i++) go1({ use: i % 8 < 4 }); if (!W.parent) { stay.push(h); continue; }
    for (let i = 0; i < 90 && P.x < x0 + 50; i++) go1({ right: true }); for (let i = 0; i < 90 && P.x > x0; i++) go1({ left: true });
    go1({}); go1({ use: true }); go1({}); if (W.parent) back.push(h);
  }
  check('골목에 들어서서 Z를 거듭 눌러도 나가지지 않음 ' + stay, !stay.length); check('골목에서 돌아오면 나갈 수 있음 ' + back, !back.length); }
{ while ($modal) ui.close(); save = newSave(); save.done = ['g_moss', 'g_fern']; save.items = stageItems('g_moss'); startStage('s1'); ui.stages(0);   // F-01
  const mark = n => { const i = $modal.e.querySelectorAll('.stage')[n].querySelector('i'); return !i ? '없음' : i.className || '빈 등'; };
  check('길 고르기에서 다 찾은 길, 남은 길, 안 걸은 길이 구별됨', [0, 1, 2].map(mark).join() === 'lit,빈 등,없음'); ui.close(); }
{ while ($modal) ui.close(); save = newSave(); save.forms = ['turtle', 'crow', 'bear']; startStage('g_moss'); touch.on = true; touch.show(); ui.hud(); const faces = [...document.querySelectorAll('.slots button')]; faces[1].click(); for (let i = 0; i < 30; i++) advance();   // P-13
  check('휴대폰에는 교체 버튼이 없고 왼쪽 위 얼굴로 바꿈 (P-13)', !$touch.querySelector('.swap') && $touch.querySelectorAll('[data-key]').length === 3 && P.kind === 'crow'); faces[0].click(); for (let i = 0; i < 30; i++) advance(); touch.on = false; touch.show(); }
{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); const w = W.pieces.find(p => p.id === 'water'), turn = () => { morph(nextForm()); for (let i = 0; i < 30; i++) advance(); return P.kind; };   // U-05
  placeFeet(w.x + 48, w.y + 30); for (let i = 0; i < 5; i++) advance(); const wet = P.water; check('물속에서는 헤엄치는 친구로 건너뛰어 바뀜', wet && [turn(), turn()].join() === 'octopus,turtle'); }
{ const again = [], shut = [], go1 = k => { pressed.use = !!k && !keys.use; keys.use = !!k; advance(); };   // U-04
  for (const s of STAGES) for (const h of words(s, 'secret')) { while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage(s); const p = W.pieces.find(p => p.id === 'secret' && p.args[0] === h), feet = [p.x + 16, p.y + TS];
    placeFeet(...feet); enterStreet(h); leaveStreet(); for (let i = 0; i < 40; i++) { placeFeet(...feet); go1(i % 8 < 4); } if (W.parent) { again.push(h); continue; }
    placeFeet(...W.spawn); go1(0); placeFeet(...feet); go1(0); go1(1); if (!W.parent) shut.push(h); }
  check('골목에서 나와 Z를 거듭 눌러도 다시 들어가지지 않음 ' + again, !again.length); check('벗어났다 돌아오면 다시 들어갈 수 있음 ' + shut, !shut.length); }
{ const stuck = [], seen = []; for (const s of Object.keys(LEVELS).filter(k => / = lift 0 -/.test(LEVELS[k]))) { const count = () => W.pieces.filter(p => p.id === 'lift' && p.args[0] === '0' && +p.args[1] < 0);   // U-06: 탈것 밑에 갇히지 않는다
    while ($modal) ui.close(); save = newSave(); startStage(s); const n = count().length;
    for (let k = 0; k < n; k++) { while ($modal) ui.close(); save = newSave(); startStage(s); mode = 'play'; const u = count()[k], [hx, hy] = u.home; if (!solidsIn({ x: hx + 40, y: hy + TS + 4, w: 10, h: 10 }, P).length || !solidsIn({ x: hx - 20, y: hy + 4, w: 10, h: 10 }, P).length || !solidsIn({ x: hx + u.w + 10, y: hy + 4, w: 10, h: 10 }, P).length) continue;
      if (u.args[3] && u.args[3] !== '-') u.args[3] = '-'; for (let i = 0; i < 900 && u.at < 1; i++) advance(); placeFeet(hx + u.w / 2, hy + TS); let out = false; seen.push(s);
      for (let i = 0; i < 1500 && !out; i++) { const dx = i > 700 ? (i % 400 < 200 ? 'right' : 'left') : ''; for (const d of ['left', 'right']) keys[d] = d === dx; const j = i > 700 && i % 40 < 20; pressed.jump = j && !keys.jump; keys.jump = j; advance(); out = P.y + P.h <= hy + 2; }
      for (const d of ['left', 'right', 'jump']) keys[d] = pressed[d] = false; if (!out) stuck.push(s); } }
  check('탈것 밑 구덩이에 서도 갇히지 않음 (' + seen.length + '곳) ' + stuck, seen.length && !stuck.length); }
check('첫 등 퍼즐이 이어진 등을 알려 줌 (U-02)', /스위치 앞에 서면 \| 이어진 등이 빛난다/.test(LEVELS[WALK.map(w => w[0]).find(id => / = flip /.test(LEVELS[id]))]));
{ while ($modal) ui.close(); const keep = localStorage.getItem(SAVE_KEY), s = { ...newSave(), forms: [...ORDER], done: WALK.flat(), stage: 'g_bell', finished: true }; if (!LEVELS.g_bell) s.stage = WALK[5][0];   // F-02
  localStorage.setItem(SAVE_KEY, JSON.stringify(s)); showTitle(); const b = [...$title.querySelectorAll('.menu button')].find(b => b.textContent.startsWith('이어하기')); b.click(); const open = $modal?.e.querySelectorAll('.stage:not(:disabled)').length;
  check('결말 뒤 이어하기가 길 고르기로 이어짐', !b.disabled && open > 5 && save.finished); $modal.e.querySelector('.stage').click(); for (let i = 0; i < 60; i++) advance(); check('메인에서 고른 길이 시작됨', mode === 'play' && !$title && !$modal && !!P);
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...s, finished: false })); showTitle(); [...$title.querySelectorAll('.menu button')][0].click(); for (let i = 0; i < 60; i++) advance(); check('결말 전 이어하기는 그 길에서 바로 시작', W.id === s.stage && mode === 'play'); keep === null ? localStorage.removeItem(SAVE_KEY) : localStorage.setItem(SAVE_KEY, keep); }
{ while ($modal) ui.close(); const walk = (h, forms) => { save = newSave(); save.forms = forms; startStage('g_moss'); enterStreet(h); const p = W.pieces.find(p => p.id === 'item'), z = u => { pressed.use = u; keys.use = u; placeFeet(p.x + 16, p.y + TS); advance(); pressed.use = keys.use = false; }; z(0); z(0); const label = P.near?.label; z(1); z(0); return [label, save.equip[SKINS[p.args[0]].form] === p.args[0], P.near?.label]; };   // I-01
  const h = Object.keys(LEVELS).find(k => /^h\d/.test(k) && SKINS[words(k, 'item')[0]]?.form === 'bear'), a = walk(h, [...ORDER]), b = walk(h, ['turtle']);
  check('얻은 자리에서 바로 입어 보기', a[0] === 'Z 입어 보기' && a[1] && !a[2]); check('아직 못 만난 친구의 스킨은 입어 보라고 하지 않음', !b[0] && !b[1]); }
{ while ($modal) ui.close(); const r0 = Math.random; let n = 0; Math.random = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647 * .34; save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); let last = {}, twice = 0, heard = 0;   // C-01
  for (let i = 0; i < 120; i++) { morph(ORDER[(ORDER.indexOf(P.kind) + 1) % 4]); const t = P.say?.text; if (t) { heard++; if (last[P.kind] === t) twice++; last[P.kind] = t; } for (let k = 0; k < 25; k++) advance(); } Math.random = r0;
  check('혼잣말이 친구마다 8개이고 연달아 같지 않음', ORDER.every(k => new Set(FORMS[k].says).size >= 8) && heard > 60 && !twice); }
{ while ($modal) ui.close(); save = newSave(); save.done = ['g_moss', 'g_fern']; startStage('s1'); const see = id => { while ($modal) ui.close(); ui.bag({ kind: SKINS[id].form, skin: id }); return $modal.e.querySelector('.go'); };   // U-03
  const far = see(stageItems(WALK[20][0])[0]), here = see(stageItems('s1')[0]), b = see(stageItems('g_fern')[0]); b?.click(); for (let i = 0; i < 60; i++) advance(); check('가방에서 열린 길로 바로 가고, 먼 길과 지금 길에는 버튼이 없음', !far && !here && W.id === 'g_fern' && !$modal); }
{ while ($modal) ui.close(); const was = touch.on, bad = [], size = touch.size, W0 = innerWidth, H0 = innerHeight; touch.on = true; Object.defineProperty(window, 'innerWidth', { value: 844, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: 390, configurable: true });   // P-06
  save = newSave(); save.forms = [...ORDER]; fit(); for (const id of Object.keys(LEVELS).filter(k => k !== 'title' && k !== 'ending')) { startStage('g_moss'); loadWorld(id); makePlayer(); mode = 'play'; for (const p of W.pieces.filter(p => /^(goal|item|exit)$/.test(p.id))) { placeFeet(p.x + 16, p.y + TS); W.camX = null; mode = 'play'; if (p.id === 'goal') p.t = { ...p.t, touch() {} }; if (p.id === 'item') p.open = true; step(); const s = 390 / VH, x = (844 - VW * s) / 2 + (p.x + 16 - W.camX) * s; if (x < 150 || x > 844 - 196) bad.push(id + ':' + p.id + Math.round(x)); } }
  check('휴대폰에서 깃발·상자·출구가 버튼에 가리지 않음 ' + bad, !bad.length); check('휴대폰 크기에서는 버튼이 그대로', touch.size() === 1);
  Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true }); check('태블릿에서는 버튼이 커짐 (P-04)', touch.size() > 1.2); 
  Object.defineProperty(window, 'innerWidth', { value: W0, configurable: true, writable: true }); Object.defineProperty(window, 'innerHeight', { value: H0, configurable: true, writable: true }); touch.on = false; fit(); loadWorld('h9'); makePlayer(); mode = 'play'; placeFeet(W.w * TS - 60, P.y + P.h); W.camX = null; step(); check('PC 화면은 길 끝에서 멈춤', W.camX <= Math.max(0, W.w * TS - VW) + 1 || W.w * TS <= VW); touch.on = was; }
{ const m = WALK.map(w => moonAt(w[0])); check('달이 길마다 조금씩 지고 보름달 그대로 (K-02)', m.every((p, i) => !i || p[1] >= m[i - 1][1] && p[0] > m[i - 1][0]) && m.at(-1)[1] - m[0][1] > 100 && moonAt('ending')[1] < 300); }
{ const n = {}; for (const [id] of WALK) { const t = /\ntheme (.*)/.exec(LEVELS[id])[1].trim(), m = THEMES[t].music || 'stage'; (n[m] ||= []).push(stepOf(id) + 1); } print('곡마다 길: ' + Object.entries(n).map(([k, v]) => k + ' ' + v.join(' ')).join(' / '));   // K-01
  check('모든 곡의 마디가 여덟 박이고 화음이 네 음', Object.values(TRACKS).every(t => t.tune.every(b => b.split(' ').length === 8) && t.chords.every(c => c.split(' ').length === 4))); check('한 곡이 본길의 절반을 넘지 않음', Object.values(n).every(v => v.length <= WALK.length / 2)); }
{ while ($modal) ui.close(); const r0 = Math.random; let n = 7; Math.random = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647 * .34; save = newSave(); save.forms = [...ORDER]; save.items = ['bear_egg']; save.equip = { bear: 'bear_egg' }; startStage('g_moss'); const got = new Set(); for (let i = 0; i < 80; i++) { morph(ORDER[(ORDER.indexOf(P.kind) + 1) % 4]); if (P.say) got.add(P.say.text); for (let k = 0; k < 25; k++) advance(); } Math.random = r0;   // I-02
  check('입은 스킨의 대사만 가끔 나옴', got.has(WEAR.bear_egg) && got.size > 10 && !Object.entries(WEAR).some(([k, v]) => k !== 'bear_egg' && got.has(v))); check('스킨 대사가 친구마다 셋 이상이고 없는 스킨은 없음', ORDER.every(k => Object.keys(WEAR).filter(i => SKINS[i]?.form === k).length >= 3) && Object.keys(WEAR).every(i => SKINS[i])); }
{ while ($modal) ui.close(); save = newSave(); save.done = ['g_moss', 's1']; startStage('g_fern'); ui.notes(0); const t = $modal.e.querySelector('.pages').textContent, n = $modal.e.querySelectorAll('.page').length;   // K-03
  check('산책 수첩에 걸은 길의 글만 모임', n === 2 && t.includes('보름달이 뜨는 밤') && !t.includes('물소리를 따라')); ui.close(); save.done = []; ui.notes(0); check('빈 수첩도 열림', $modal.e.textContent.includes('아직 적힌 것이 없다')); ui.close(); save.done = WALK.flat(); const all = CHAPTERS.map((c, i) => { ui.notes(i); return $modal.e.querySelectorAll('.page p').length; }); ui.close(); check('모든 길의 글이 수첩에 있음 ' + all, all.reduce((a, b) => a + b) >= STAGES.length); }
{ while ($modal) ui.close(); const g = (b = [], x = 0, y = 0) => [null, { connected: true, mapping: 'standard', axes: [x, y, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: b.includes(i) })) }], run = (pads, n) => { for (let i = 0; i < n; i++) { pad.read(pads); if (mode === 'play') advance(); else clock += STEP; } };   // P-03
  const keep = localStorage.getItem(SAVE_KEY); localStorage.removeItem(SAVE_KEY); showTitle(); $title.querySelector('button:not(:disabled)').focus(); run(g([0]), 1); run(g(), 60); check('패드로 새로하기', mode === 'play' && W.id === 'g_moss');
  const x0 = P.x; run(g([], 1), 30); const x1 = P.x; run(g([0], 1), 6); const up = P.vy < 0 || !P.ground; run(g(), 60); const x2 = P.x; run(g(), 30); check('패드로 걷고 뛰고 멈춤', x1 > x0 + 20 && up && Math.abs(P.x - x2) < 1 && !keys.right);
  save.forms = [...ORDER]; run(g([5]), 30); run(g(), 2); const k = P.kind; run(g([9]), 1); run(g(), 2); const open = !!$modal; run(g([1]), 1); run(g(), 2); check('패드로 친구 바꾸기, 설정 열고 닫기', k === 'crow' && open && !$modal && mode === 'play'); run(g([0], 1), 3); run([], 2); check('패드가 빠지면 키가 풀림', !keys.right && !keys.jump && !pad.held.size);
  save = newSave(); startStage('g_moss'); keep === null ? localStorage.removeItem(SAVE_KEY) : localStorage.setItem(SAVE_KEY, keep); }
{ while ($modal) ui.close(); const has = WALK.map(w => w[0]).filter(s => /= bench/.test(LEVELS[s])), ch = has.map(s => chapterOf(stepOf(s))); check('쉬는 자리가 장마다 하나 (S-03)', ch.join() === '0,1,2,3');   // S-03
  save = newSave(); save.forms = [...ORDER]; startStage('g_lake'); const p = W.pieces.find(p => p.id === 'bench'), press = u => { pressed.use = u; keys.use = u; advance(); pressed.use = keys.use = false; }; placeFeet(p.x + 16, p.y + TS); press(0); const a = P.near?.label; press(1); for (let i = 0; i < 600; i++) advance(); render(); const sat = p.on && W.rest > 9 && P.near?.label; press(1); const up = !p.on; press(1); keys.right = true; for (let i = 0; i < 20; i++) advance(); keys.right = false; check('벤치에 앉고, 일어나고, 걸으면 바로 일어남', a === 'Z 앉기' && sat === 'Z 일어나기' && up && !p.on && !W.rest); }
{ const lost = []; let n = 0; for (const id of Object.keys(LEVELS).filter(k => /= crate/.test(LEVELS[k]) && /= hold/.test(LEVELS[k]))) for (let k = 0; ; k++) {   // U-07: 상자를 지나치게 밀어도 막히지 않는다
    while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); loadWorld(id); makePlayer(); mode = 'play'; const c = W.pieces.filter(p => p.id === 'crate')[k]; if (!c) break; for (let i = 0; i < 60; i++) advance(); const hx = c.x, holds = W.pieces.filter(p => p.id === 'hold' && p.chunk === c.chunk); if (!holds.length) continue;
    morph('bear'); placeFeet(c.x - 18, c.y + TS); let gone = 0, came = false; for (let i = 0; i < 1000 && !$modal; i++) { keys.right = i < 600; advance(); if (Math.abs(c.x - hx) > 60) gone = 1; else if (gone && Math.abs(c.x - hx) < 2) came = true; } keys.right = false; n++; if (!(came || Math.abs(c.x - hx) < 2 || holds.some(h => Math.abs(c.x - h.x) < 20 && Math.abs(c.y - h.y) < 40))) lost.push(id + '#' + k); }
  check('상자를 끝까지 밀어도 받침 위나 제자리에 있음 (' + n + '개) ' + lost, n > 10 && !lost.length); }
{ while ($modal) ui.close(); const keep = localStorage.getItem(SPOT_KEY), bad = []; let yes = 0, no = [], runs = 0;   // P-05: 중간부터 이어 해도 끝까지 풀린다
  for (const [id] of WALK) { save = newSave(); save.forms = [...ORDER]; startStage(id); const L = W.L; for (let c = 1; c < L.chunks.length; c++) {
      let at = null; const x0 = L.chunks[c].x; for (let x = x0; x < x0 + 4 && !at; x++) for (let y = 3; y < W.h && !at; y++) if (tileAt(x, y)?.id === 'ground' && !solidTile(x, y - 1) && !solidTile(x, y - 2) && y >= L.floor) at = [(x + .5) * TS, y * TS];
      if (!at) continue; while ($modal) ui.close(); startStage(id, { id, chunk: c, at }); if (W.cpChunk !== c) { no.push(stepOf(id) + 1 + '-' + c); continue; } yes++;
      const lines = PLAY[id].toString().split('\n').filter(l => /^\s*\{ const n = \d/.test(l)); if (lines.length !== L.chunks.length - 2) continue; runs++;
      const body = lines.filter(l => +/const n = (\d)/.exec(l)[1] >= c).join('\n') + '\nflag();';
      for (let tryNo = 0; tryNo < 3; tryNo++) try { if (tryNo) { while ($modal) ui.close(); startStage(id, { id, chunk: c, at }); tick({}, 40 * tryNo); } eval(body); if (!$modal) bad.push(id + c); break; } catch (e) { for (const k in keys) keys[k] = false; while ($modal) ui.close(); if (!/^실수/.test(e.message) || tryNo === 2) { bad.push(id + c + ' ' + e.message.slice(0, 50)); break; } }   // 도토리에 맞은 것은 때를 바꿔 다시
  } }
  print(`이어 하기: 되는 구간 ${yes}, 처음부터 하는 구간 ${no.length} (${no}), 봇이 끝까지 걸은 것 ${runs}`); check('중간부터 이어 해도 깃발에 닿음 ' + bad, yes > 120 && runs > 60 && !bad.length);
  while ($modal) ui.close(); save = newSave(); save.done = ['g_moss']; startStage('g_fern'); const c = W.L.chunks[3], at = [(c.x + 1.5) * TS, W.L.floor * TS]; placeFeet(...at); for (let i = 0; i < 20; i++) advance(); const s = JSON.parse(localStorage.getItem(SPOT_KEY)); save.stage = 'g_fern'; startGame(save); const here = W.cpChunk === 3 && Math.abs(mid(P)[0] - at[0]) < 40; startStage('g_fern'); const fresh = W.cpChunk < 1;
  startStage('g_fern', { id: 'g_moss', chunk: 2, at }); const other = W.cpChunk < 1; startStage('g_fern', { id: 'g_fern', chunk: 2, at: ['x', null] }); const broken = W.cpChunk < 1;
  check('이어하기는 마지막 체크포인트, 길 고르기는 처음부터, 깨진 기록은 무시', s.chunk === 3 && here && fresh && other && broken); check('자리는 클라우드에 올리지 않음', !/spot|chunk/.test(saveText(save))); keep === null ? localStorage.removeItem(SPOT_KEY) : localStorage.setItem(SPOT_KEY, keep); }
{ const top = []; for (const id of Object.keys(LEVELS)) for (const c of parseLevel(id).chunks) if (c.rows && [...c.rows[0]].some(ch => c.legend[ch]?.words[0] === 'acorns')) top.push(id); check('도토리 잎이 천장 위로 겹쳐 쌓이지 않음 ' + top, !top.length);   // U-08
  while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; const none = []; for (const s of STAGES) for (const h of words(s, 'secret')) for (const own of [0, 1]) { while ($modal) ui.close(); save.items = own ? Object.keys(SKINS) : []; startStage(s); enterStreet(h); const g = W.pieces.find(p => p.id === 'item'); for (const p of W.pieces) { if (p.id === 'gate') p.shut = false, p.t = { ...p.t, update() {} }; if (p.id === 'door') p.gone = true; } placeFeet(g.x + 16, g.y + TS); advance(); if (!W.pieces.some(p => p.id === 'exit' && Math.abs(p.x - g.x) <= 3 * TS)) none.push(h + own); }
  check('선물 옆에 늘 돌아가는 문이 열림 ' + none, !none.length); }
{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); touch.on = true; options.lefty = true; touch.show(); const mid0 = innerWidth / 2, c = q => { const r = $touch.querySelector(q).getBoundingClientRect(); return r.x + r.width / 2; }, left = ['.use', '.jump', '.act'].every(q => c(q) < mid0) && c('.pad') > mid0; const a = touch.cover(); options.lefty = false; touch.show(); const b = touch.cover(), right = ['.use', '.jump', '.act'].every(q => c(q) > mid0) && c('.pad') < mid0;   // P-08
  ui.settings(); const has = $modal.e.textContent.includes('버튼 자리'); ui.close(); touch.on = false; ui.settings(); const pc = $modal.e.textContent.includes('버튼 자리'); ui.close(); touch.show(); check('왼손 배치로 좌우가 바뀌고 되돌아옴', left && right && a[0] === b[1] && a[1] === b[0] && has && !pc); }
{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; save.items = Object.values(WINTER); startStage('g_moss'); const find = () => [...$modal.e.querySelectorAll('button')].find(b => b.textContent === '넷이 함께 겨울 차림');   // I-03
  ui.bag({ kind: 'bear', skin: 'bear_ski' }); const b = find(), before = isWinter(); b?.click(); const worn = ORDER.every(k => save.equip[k] === WINTER[k] && SKINS[WINTER[k]].form === k), gone = !find(); ui.close();
  save.items.pop(); save.equip = {}; ui.bag({ kind: 'bear', skin: 'bear_ski' }); const hidden = !find(); ui.close();
  save.items = Object.values(WINTER); save.equip = { ...WINTER }; loadWorld('title'); let err = ''; try { render(); } catch (e) { err = e.message; } save.forms.pop(); check('겨울 차림 네 벌을 한 번에 입고 메인 화면에 눈이 내림 ' + err, b && !before && worn && gone && hidden && !err && !isWinter()); }
{ while ($modal) ui.close(); const bad = []; let n = 0;   // U-10: 반딧불을 따라가면 모든 등 퍼즐이 풀리고, 열 번 전에는 나오지 않는다
  for (const id of [...STAGES, ...Object.keys(LEVELS).filter(k => /^h\d/.test(k))]) for (const k of parseLevel(id).cells.filter(c => c.id === 'all').map(c => c.chunk)) { loadWorld(id); const a = W.pieces.find(p => p.id === 'all' && p.chunk === k), fl = W.pieces.filter(p => p.id === 'flip' && p.chunk === k); if (!fl.length) continue; n++; makePlayer(); placeFeet(fl[0].x, fl[0].y + TS);
    const hit = f => { for (const s of f.args) setSig(s, !sig(s)); W.flips = (W.flips || 0) + 1; firefly(); }, done = () => a.args.slice(1).every(s => sig(s)), lit = () => fl.filter(f => f.hint); let early = false; for (let i = 0; i < 9; i++) { hit(fl[0]); early ||= lit().length > 0; } if (done()) hit(fl[0]); else hit(fl[0]);
    if (!a.args.slice(1).every(s => fl.some(f => f.args.includes(s.replace('!', ''))))) { while (W.flips < 14) hit(fl[0]); if (lit().length) bad.push(id + ' 못 푸는데 나옴'); continue; }
    if (done()) hit(fl[1]); while (W.flips < 12) hit(fl[0]); let steps = 0; while (!done() && steps++ < 6 && lit().length === 1) hit(lit()[0]); if (early || !done() || lit().length) bad.push(`${id}/${k}${early ? ' 이름' : ''}`); }
  check(`등 퍼즐 ${n}곳에서 반딧불을 따라가면 풀림 ` + bad, n >= 8 && !bad.length); }
{ const src = [...document.scripts].map(s => s.textContent).join('\n'), fast = [...src.matchAll(/[^\n]*(?:globalAlpha|rgba\()[^\n;]*Math\.sin\(clock \* (\d+(?:\.\d+)?)[^\n]*/g)].filter(m => +m[1] > 8 && !m[0].includes('fast = [')).map(m => m[0].trim().slice(0, 60));   // U-11
  const c0 = clock, c = document.createElement('canvas'); c.width = c.height = 40; const back = ctx, p = { on: true, args: ['0'], left: 2 }, sum = l => { p.left = l; ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 40, 40); ctx.save(); PIECES.beat.draw(p); ctx.restore(); const d = ctx.getImageData(0, 0, 40, 40).data; ctx = back; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i]; return n; };
  const v = [1.2, .7, .5, .3, .1].map(sum), down = v.every((x, i) => !i || x <= v[i - 1] + 40); clock = c0 + .07; const same = Math.abs(sum(.3) - v[3]) < 2; clock = c0; check('박자 발판이 깜빡이지 않고 옅어지고, 빠르게 번쩍이는 그림이 없음 ' + fast, !fast.length && down && same); }
{ const by = {}; for (const [k, s] of Object.entries(SKINS)) if (s.deco) (by[s.deco] ||= []).push(k); const twin = Object.entries(by).filter(([, v]) => v.length > 1).map(([d, v]) => d + ':' + v), none = Object.values(SKINS).filter(s => s.deco && !DECO[s.deco]).length, idle = Object.keys(DECO).filter(d => !by[d] && !Object.values(SKINS).some(s => s.back === d)); check(`스킨마다 장식 그림이 다름 (I-04) ${twin} ${idle}`, !twin.length && !none && !idle.length); }
{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; save.items = Object.keys(SKINS); startStage('g_moss'); const wide = [], over = (e, n) => { for (const x of [e, ...e.querySelectorAll('p,button:not(.cell),.jua,.detail,.line,h2')]) if (x.clientWidth && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'auto') wide.push(n + ':' + (x.textContent || x.className).slice(0, 14)); };   // U-12
  for (const k of Object.keys(SKINS)) { ui.bag({ kind: SKINS[k].form, skin: k }); over($modal.e, k); ui.close(); } for (const t of [false, true]) { touch.on = t; touch.show(); ui.settings(); over($modal.e, '설정'); ui.close(); ui.stages(); over($modal.e, '고르기'); ui.close(); ui.notes(); over($modal.e, '수첩'); ui.close(); } touch.on = false; touch.show();
  for (const k of ORDER) for (const l of [...FORMS[k].story, ...(FORMS[k].join || []).map?.(x => Array.isArray(x) ? x[1] : x) || []]) { ui.talk([[k, String(l)]]); over($modal.e, k); ui.close(); } check('낱말이 중간에서 끊기지 않고 글이 창 밖으로 나가지 않음 ' + [...new Set(wide)].slice(0, 6), getComputedStyle(document.body).wordBreak === 'keep-all' && !wide.length); }
{ const cut = []; for (const k of ORDER) for (const s of [undefined, ...Object.keys(SKINS).filter(i => SKINS[i].form === k)]) { const c = portrait(k, s, false), n = c.width, g = c.getContext('2d').getImageData(0, 0, n, n).data, a = (x, y) => g[(y * n + x) * 4 + 3] > 120; for (let i = 0; i < n; i++) if (a(i, 0) || a(i, n - 1) || a(0, i) || a(n - 1, i)) { cut.push(s || k); break; } } check('가방 그림에서 모자가 잘리지 않음 (U-13) ' + cut, !cut.length); }
{ while ($modal) ui.close(); const bad = [], spots = WALK.map(w => w[0]).filter(s => /= bench/.test(LEVELS[s]));   // C-06
  for (const id of spots) { save = newSave(); save.forms = friendsAt(id); startStage(id); const p = W.pieces.find(p => p.id === 'bench'), lines = BENCH_TALK[id] || []; placeFeet(p.x + 16, p.y + TS); advance(); pressed.use = keys.use = true; advance(); pressed.use = keys.use = false; const heard = []; for (let i = 0; i < 60 * 24; i++) { advance(); const l = benchLine(); if (l && heard.at(-1) !== l.text) { heard.push(l.text); if (W.rest < 3) bad.push(id + ' 이름'); } if (i % 200 === 0) render(); }
    if (lines.length < 3 || heard.join() !== lines.map(l => l[1]).join()) bad.push(id + heard.length); if (lines.some(l => l[1].length > 32)) bad.push(id + ' 김'); pressed.left = keys.left = true; for (let i = 0; i < 12; i++) advance(); keys.left = false; if (W.rest || p.on) bad.push(id + ' 안 일어남');
    save.forms = ['turtle']; W.rest = 5; if (benchLine() && benchLine().kind !== 'turtle') bad.push(id + ' 못 만난 친구가 말함'); W.rest = 0; }
  check('벤치마다 만난 친구들이 이야기를 나누고 일어나면 끝남 ' + bad, spots.length === 4 && !bad.length); }
{ while ($modal) ui.close(); const bad = []; for (const id of [...STAGES, 'h2', 'h9', 'h21']) { save = newSave(); save.forms = [...ORDER]; loadWorld(id); makePlayer(); const fl = W.L.floor;   // U-14: 벽에 바짝 붙은 자리로 어떤 친구가 내려와도 벽에 걸치지 않는다
    for (let x = 1; x < W.w - 1; x++) for (const [side, edge] of [[-1, 0], [1, 1]]) if (!solidTile(x, fl - 1) && solidTile(x, fl) && solidTile(x + side, fl - 1)) for (const k of ORDER) { P.kind = k; P.w = FORMS[k].w; P.h = FORMS[k].h; const at = (x + edge) * TS - side * FORMS.crow.w / 2; placeFeet(at, fl * TS); if (solidsIn(P).length) bad.push(`${id} ${x} ${k}`); } }
  save.forms = [...ORDER]; startStage('g_moss'); mode = 'play'; P.y = (W.h + 3) * TS; for (let i = 0; i < 100; i++) advance(); if (P.y > W.h * TS || P.dead > 0) bad.push('그물'); { const g = W.pieces.find(p => p.id === 'ground' && solidTile(p.x / TS + 1, p.y / TS) && p.y / TS > W.L.floor); W.cp = [W.spawn[0], (W.L.floor + 3) * TS]; placeFeet(...W.cp); if (solidsIn(P).length) bad.push('땅속 체크포인트'); } check('벽 옆으로 돌아와도 벽에 끼거나 땅 밑으로 빠지지 않음 (U-14) ' + bad.slice(0, 5), !bad.length); }
{ let seed = 424243, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bad = [], k = {};   // 아무렇게나 누르는 봇: 오류, 땅속, 길 밖이 없어야 한다
  for (const id of STAGES) { while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage(id); mode = 'play'; placeFeet((W.L.chunks[Math.floor(rnd() * W.L.chunks.length)].x + 1.5) * TS, W.L.floor * TS); let stuck = 0;
    for (let i = 0; i < 1500 && !$modal; i++) { if (i % 30 === 0) { for (const [q, c] of [['left', .3], ['right', .55], ['down', .15], ['jump', .4], ['act', .25], ['use', .2]]) k[q] = rnd() < c; if (rnd() < .2) morph(ORDER[Math.floor(rnd() * 4)]); } for (const q in k) { pressed[q] = k[q] && !keys[q]; keys[q] = k[q]; } advance(); n++;
      if (!Number.isFinite(P.x + P.y + P.vx + P.vy) || P.x < -TS || P.x > W.w * TS || P.y > (W.h + 1) * TS) { bad.push('밖 ' + W.id); break; } stuck = P.dead <= 0 && solidsIn({ x: P.x + 5, y: P.y + 5, w: P.w - 10, h: P.h - 10 }).length ? stuck + 1 : 0; if (stuck > 60) { bad.push('낌 ' + W.id); break; } }
    for (const q in keys) keys[q] = pressed[q] = false; }
  while ($modal) ui.close(); check(`아무렇게나 ${n}걸음 눌러도 오류나 끼임이 없음 ` + bad, n > 30000 && !bad.length); }
{ const all = Object.values(AMBIENT).join(' ').split(' '), lost = all.filter((t, i) => !THEMES[t] || all.indexOf(t) !== i), calls = [], fake = () => ({ gain: P2(), frequency: P2(), connect(x) { return x; }, start() {}, stop() {}, type: '' }), P2 = () => ({ value: 0, setValueAtTime(v) { calls.push(v); }, linearRampToValueAtTime(v) { calls.push(v); }, exponentialRampToValueAtTime(v) { calls.push(v); }, setTargetAtTime() {} });   // K-04
  const ac = { sampleRate: 8000, createGain: fake, createOscillator: fake, createBiquadFilter: fake, createBufferSource: fake, createBuffer: (c, n) => ({ sampleRate: 8000, getChannelData: () => new Float32Array(n) }) }; const gaps = Object.keys(AMBIENT).flatMap(k => Array.from({ length: 30 }, () => ambientNote(ac, {}, k, 1))), loud = calls.filter(v => v < 1); hush.buf = null;
  check('장소의 소리가 배경과 맞고 작고 드문드문함 (K-04) ' + lost, !lost.length && Math.min(...gaps) > 1 && Math.max(...loud) <= .16 && ambientOf('title') === 'bugs' && !ambientOf('x', 'library')); }
{ while ($modal) ui.close(); const N = newSave(), bad = [], keep = localStorage.getItem(SAVE_KEY), J = [null, 1, 'x', [], {}, { a: 1 }, [null], ['없음', 3]];   // U-15: 저장의 어느 항목이 어떻게 망가져도 시작된다
  for (const k of Object.keys(N).filter(k => k !== 'v')) for (const v of J) { try { while ($modal) ui.close(); localStorage.setItem(SAVE_KEY, JSON.stringify({ ...N, done: ['g_moss'], stage: 'g_fern', [k]: v })); showTitle(); const c = loadSave(); startGame(c); advance(); render(); ui.bag(); ui.close(); ui.stages(); ui.close(); ui.notes(); ui.close(); saveText(save); if (k !== 'done' && k !== 'stage' && !save.done.includes('g_moss')) bad.push(k + ' 진행 사라짐'); } catch (e) { bad.push(k + JSON.stringify(v) + e.message.slice(0, 30)); } }
  const c = cleanSave({ ...N, items: ['crow_cap', 'crow_cap'], equip: { turtle: 'crow_cap', crow: 'crow_cap' } }); if (c.items.length !== 1 || c.equip.turtle || c.equip.crow !== 'crow_cap') bad.push('스킨'); while ($modal) ui.close(); keep === null ? localStorage.removeItem(SAVE_KEY) : localStorage.setItem(SAVE_KEY, keep); check('망가진 저장으로도 게임이 시작됨 ' + bad.slice(0, 4), !bad.length); }
{ const no = Object.keys(SKINS).filter(k => !WEAR[k]), long = Object.entries(WEAR).filter(([, v]) => v.length > 26).map(([k]) => k), twice = Object.values(WEAR).filter((v, i, a) => a.indexOf(v) !== i); check(`스킨 50벌 모두 입으면 하는 말이 있음 (I-05) ${no} ${long} ${twice}`, !no.length && !long.length && !twice.length); }
{ while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; startStage('g_moss'); const p = W.pieces.find(p => p.id === 'lift'), [dx, dy, sec] = p.args, T = +sec; const lap = ride => { p.time = 1.31; let n = 0; placeFeet(W.spawn[0], W.spawn[1]); while (p.time < 1.3 + T && p.time > 1.3 && n++ < 2000) { if (ride) { P.x = p.x + 30; P.y = p.y - P.h - .01; P.vy = 0; P.dead = 0; } p.t.update(p); } return n / 60; }; const empty = lap(false), full = lap(true); check(`빈 탈것은 빨리 돌아오고 태우면 천천히 감 (U-16) ${empty.toFixed(1)}초 ${full.toFixed(1)}초`, empty < full * .7 && Math.abs(full - T) < .2); }
{ const key = [], dup = [], seen = {}; for (const id of [...STAGES, ...Object.keys(LEVELS).filter(k => /^h\d/.test(k))]) for (const c of parseLevel(id).cells.filter(c => c.id === 'sign')) { const [k, t] = c.args.join(' ').split(' || '); if (/↑|↓|←|→|(^|\s)\d\s|숫자 키/.test(t || k)) key.push(id); if (/[↑↓←→]/.test(k)) { if (seen[k] && seen[k] !== id) dup.push(id); seen[k] = id; } } check('휴대폰 팻말에 키보드 키가 없고 같은 조작 설명을 되풀이하지 않음 (U-17) ' + [...new Set(key)] + ' / ' + [...new Set(dup)], !key.length && !dup.length); }
{ const top = []; for (const id of Object.keys(LEVELS)) { const L = parseLevel(id); for (const c of L.chunks) if (L.floor > c.floor) for (const ch of c.rows[0]) { const k = c.legend[ch]?.words[0]; if (k && k !== 'wind' && PIECES[k] && (!PIECES[k].tile || /^(gate|door)$/.test(k))) top.push(id + ':' + k); } } check('맨 윗줄의 구조물이 위로 겹쳐 쌓이지 않음 ' + top, !top.length); }
{ const bad = [], was = touch.on; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; for (const on of [false, true]) { touch.on = on; document.body.classList.toggle('touch', on); for (const id of STAGES) { loadWorld(id); makePlayer(); mode = 'play'; for (const m of W.pieces.filter(p => p.id === 'memory')) { placeFeet(m.x + 16, m.y + 32); W.camX = null; tick({}, 2); capFor = null; caption(m); const k = $ui.getBoundingClientRect().width / VW || 1, r = $cap.getBoundingClientRect(), o = $ui.getBoundingClientRect(), top = (r.top - o.top) / k, bot = (r.bottom - o.top) / k, y = P.y - W.camY; if (r.height && top < y + P.h - 3 && bot > y) bad.push(`${id}${on ? '폰' : 'PC'}`); if (!r.height) bad.push('안 보임'); if (on && bot > VH * .55) bad.push(id + ' 버튼 자리'); } } } touch.on = was; document.body.classList.toggle('touch', was); caption(null); check('등불 글이 읽는 친구를 가리지 않음 (U-18) ' + [...new Set(bad)], !bad.length); }
{ while ($modal) ui.close(); save = {...newSave(), forms: [...ORDER], done: WALK.slice(0, 40).map(w => w[0])}; loadWorld('g_school'); makePlayer(); mode = 'play'; ui.stages(); const A = () => document.activeElement, k = (code, repeat = false) => A().dispatchEvent(new KeyboardEvent('keydown', { code, key: code, repeat, bubbles: true, cancelable: true })), y = () => A().getBoundingClientRect().top, x = () => A().getBoundingClientRect().left; const start = A().matches('.stage.here'), y0 = y(), x0 = x(); let n = 0; while (A().matches('.stage') && n++ < 9) { const before = y(); k('ArrowUp'); if (A().matches('.stage') && y() >= before) break; } const tab = A().matches('.tabs .on'); k('ArrowDown'); const back = A().matches('.stage.here'); let down = true; const b4 = y(); k('ArrowUp'); k('ArrowDown'); if (A().matches('.stage') && y() === b4 && Math.abs(x() - x0) > 1) down = false; const held = !A().dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', repeat: true, bubbles: true, cancelable: true })); while ($modal) ui.close(); check(`길 고르기는 지금 길에서 시작해 위아래 줄로 움직임 (U-19) ${start} ${tab} ${back} ${down} ${held}`, start && tab && back && down && held); }
{ const used = new Set(Object.keys(LEVELS).flatMap(id => [...LEVELS[id].matchAll(/= warp (\S+)/g)].map(m => m[1]))), pic = n => { const c = document.createElement('canvas'); c.width = c.height = 64; const old = ctx; ctx = c.getContext('2d'); ctx.translate(16, 16); ART['frame_' + n][2](); ctx = old; const d = c.getContext('2d').getImageData(21, 13, 22, 32).data, g = []; for (let i = 0; i < d.length; i += 4) g.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); const m = g.reduce((a, b) => a + b) / g.length; return g.map(v => v - m); }, names = [...used], bad = names.filter(n => !FRAME_ART[n]); let low = 99; if (!bad.length) names.forEach((a, i) => names.slice(i + 1).forEach(b => { const A = pic(a), B = pic(b); low = Math.min(low, A.reduce((s, v, k) => s + Math.abs(v - B[k]), 0) / A.length); })); check(`출구 그림을 색 없이도 구분함 (U-20) ${names} 차이 ${low.toFixed(0)}`, !bad.length && low > 15); }
{ const bad = [], was = touch.on; let up = 0, n = 0; while ($modal) ui.close(); for (const on of [false, true]) { touch.on = on; for (const id of [...STAGES, ...Object.keys(LEVELS).filter(k => /^h\d/.test(k))]) { loadWorld(id); const signs = W.pieces.filter(p => p.id === 'sign'); for (const s of signs) { ctx.save(); s.t.draw(s); ctx.restore(); } for (const p of W.pieces.filter(p => /^(warp|secret|bell|lever|flip|bench)$/.test(p.id))) { n++; const z = on ? 1.3 : 1, y = nearY(p), x = p.x + 16; if (y !== p.y - 16) up++; if (signs.some(s => x + 44 * z > s.box[0] && x - 44 * z < s.box[1] && y + 12 * z > s.box[2] && y - 12 * z < s.y - 4)) bad.push(id + ' ' + p.id); } } } touch.on = was; check(`하는 일 안내가 팻말 글을 덮지 않음 (U-21) ${n}곳 가운데 ${up}곳을 올림 ${[...new Set(bad)]}`, !bad.length && up > 10 && up < n / 2); }
{ const bad = [], was = touch.on; let moved = 0; while ($modal) ui.close(); for (const on of [false, true]) { touch.on = on; for (const id of [...STAGES, ...Object.keys(LEVELS).filter(k => /^h\d/.test(k))]) { loadWorld(id); for (const s of W.pieces.filter(p => p.id === 'sign')) { ctx.save(); s.t.draw(s); ctx.restore(); const [l, r, t] = s.box, c = s.x + 16; if (s.aside[on + '']) moved++; if (c < l + 8 || c > r - 8) bad.push(id + ' 기둥이 상자 밖'); for (const p of W.pieces.filter(p => /^(gate|door|secret)$/.test(p.id))) for (const q of p.cells) if (Math.min(r, q.x + q.w) - Math.max(l, q.x) > 6 && Math.min(s.y - 4, q.y + q.h) - Math.max(t, q.y) > 6) bad.push(id + ' ' + p.id); } } } touch.on = was; check(`팻말이 문과 골목 입구를 덮지 않음 (U-23) ${moved}개를 비켜 세움 ${[...new Set(bad)]}`, !bad.length && moved > 15); }
{ const bad = [], was = touch.on, long = '스위치마다 이어진 등이 달라. 겹치는 등을 먼저 보자.'; let n = 0, up = 0, high = 0; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; for (const on of [false, true]) { touch.on = on; for (const id of STAGES) { loadWorld(id); makePlayer(); mode = 'play'; const signs = W.pieces.filter(p => p.id === 'sign'); for (const s of signs) { ctx.save(); s.t.draw(s); ctx.restore(); } for (const q of W.pieces.filter(p => /^(sign|warp|bell|lever|flip)$/.test(p.id))) { placeFeet(q.x + 16, q.y + 32); P.near = q.id === 'sign' ? null : { p: q, label: 'Z' }; const cx = Math.max(0, Math.min(W.w * TS - VW, mid(P)[0] - VW * .45)), y = sayY(long, cx), x = P.x + P.w / 2, [w, dx] = balloonAt(x - cx, long), L = x + dx - w / 2, R = x + dx + w / 2, z = on ? 1.3 : 1; n++; if (y < P.y - 16) up++; high = Math.max(high, P.y - y); if (signs.some(s => R > s.box[0] && L < s.box[1] && y - 3 > s.box[2] + .5 && y - 30 < s.y - 4)) bad.push(id + ' 팻말'); if (P.near && R > q.x + 16 - 44 * z && L < q.x + 16 + 44 * z && y - 3 > nearY(q) - 12 * z + .5 && y - 30 < nearY(q) + 12 * z) bad.push(id + ' 안내'); } } } touch.on = was; P.near = null; check(`말풍선이 팻말과 안내를 덮지 않음 (U-24) ${n}곳 가운데 ${up}곳을 올림, 가장 높이 ${Math.round(high)}px ${[...new Set(bad)]}`, !bad.length && up > 20 && high < 200); }
{ const at = { wind: [], flow: [] }, miss = ORDER.filter(k => !FORMS[k].notice.flow); for (const id of STAGES) { loadWorld(id); for (const p of W.pieces) if (p.id === 'wind') { const k = noticeKey(p); if (!at[k].includes(id)) at[k].push(id); if (k === 'flow' !== (tileAt(Math.floor(p.x / TS), Math.floor(p.y / TS))?.id === 'water')) miss.push(id); } } while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; loadWorld('g_whale'); makePlayer(); mode = 'play'; const f = W.pieces.find(p => noticeKey(p) === 'flow'); placeFeet(f.x, f.y); P.say = null; lookAround(); check(`물살을 바람이라 부르지 않음 (C-08) 물살 ${at.flow} "${P.say?.text}"`, !miss.length && at.flow.length === 4 && at.wind.length > 3 && /물살/.test(P.say?.text || '')); }
{ const bad = []; let n = 0; const line = (k, p) => { const v = FORMS[k].notice[p.id]; return (typeof v === 'function' ? v(p) : v)[0]; }; for (const id of STAGES) { loadWorld(id); for (const p of W.pieces) { if (p.id === 'door') { n++; const k = W.pieces.find(q => q.id === 'key' && (q.args[0] || 'key') === (p.args[0] || 'key')); if (/물속부터/.test(line('octopus', p)) !== (tileAt(Math.floor(k.x / TS), Math.floor(k.y / TS))?.id === 'water')) bad.push(id + ' 열쇠'); } if (p.id === 'lift') { n++; const on = p.args[3] && p.args[3] !== '-'; if (/기다리면/.test(line('turtle', p)) !== (!on || sig(p.args[3]))) bad.push(id + ' 탈것'); if (on && !p.args[3].startsWith('!')) { setSig(p.args[3], true); if (!/기다리면/.test(line('turtle', p))) bad.push(id + ' 켜진 탈것'); setSig(p.args[3], false); } } if (p.id === 'target' && /문이/.test(line('octopus', p)) !== W.pieces.some(q => q.id === 'gate' && q.args.includes(p.args[0]))) bad.push(id + ' 과녁'); if (p.id === 'lever' && W.pieces.some(q => q.id === 'tide' && q.args[0] === '!' + p.args[0])) { n++; if (!/물때/.test(line('octopus', p))) bad.push(id + ' 물때'); } else if (p.id === 'lever' && /닫히는/.test(line('octopus', p)) !== W.pieces.some(q => q.args?.includes('!' + p.args[0]))) bad.push(id + ' 손잡이'); } } check(`친구가 알려 주는 말이 실제 장치와 맞음 (U-25) ${n}곳 ${[...new Set(bad)]}`, !bad.length && n > 30); }
{ const bad = []; const few = id => { loadWorld(id); const a = W.pieces.filter(p => p.id === 'all').find(a => W.pieces.some(f => f.id === 'flip' && f.args.some(s => a.args.slice(1).some(n => n.replace('!', '') === s)))), f = W.pieces.filter(p => p.id === 'flip'), need = a.args.slice(1); let best = 99; for (let m = 0; m < 1 << f.length; m++) { const v = {}; need.forEach(s => v[s.replace('!', '')] = sig(s.replace('!', ''))); f.forEach((p, i) => { if (m >> i & 1) for (const s of p.args) v[s] = !v[s]; }); if (need.every(s => s[0] === '!' ? !v[s.slice(1)] : v[s])) best = Math.min(best, [...m.toString(2)].filter(x => x === '1').length); } return best; }; if (few('g_class') !== 2) bad.push('22번 두 번'); if (few('g_bridge') !== 3) bad.push('39번 셋'); loadWorld('g_market'); const t = W.pieces.filter(p => p.id === 'target').map(p => W.L.floor - p.y / TS); if (t.length !== 3 || t.filter(h => h > 4).length !== 2) bad.push('28번 과녁'); loadWorld('g_onsen'); if (W.pieces.filter(p => p.id === 'flip' && inWater(p.x, p.y)).length !== 1) bad.push('19번 물속'); check('팻말이 말하는 숫자와 자리가 맞음 (U-26) ' + bad, !bad.length); }
{ const W0 = innerWidth, H0 = innerHeight, was = touch.on, bad = [], size = (w, h, on) => { Object.defineProperty(window, 'innerWidth', { value: w, configurable: true, writable: true }); Object.defineProperty(window, 'innerHeight', { value: h, configurable: true, writable: true }); touch.on = on; fit(); return VW; }; while ($modal) ui.close();
  const gap = (w, h) => w - size(w, h, true) * Math.min(w / VW, h / VH); for (const [w, h] of [[844, 390], [932, 430], [667, 375], [800, 360], [740, 360]]) if (gap(w, h) > 2) bad.push(`${w}×${h} 빈 곳 ${Math.round(gap(w, h))}px`); if (size(390, 844, true) !== 960) bad.push('세로'); if (size(1024, 768, true) !== 960) bad.push('태블릿'); if (size(2560, 1080, false) !== 960) bad.push('PC');
  size(844, 390, true); loadWorld('title'); W.camX = (960 - VW) / 2; const c1 = W.camX; size(390, 844, true); if (!(c1 < 0) || W.camX !== 0) bad.push('돌렸을 때 메인 화면'); startStage('g_lake'); mode = 'play'; step(); size(844, 390, true); if (W.camX !== null) bad.push('돌렸을 때 길'); step(); if (!Number.isFinite(W.camX)) bad.push('화면 자리');
  const r = document.getElementById('ui').style.width || getComputedStyle(document.getElementById('ui')).width; if (r !== '960px') bad.push('창 층 ' + r); size(W0, H0, was); check('긴 휴대폰에서 양옆이 비지 않고 PC와 창은 그대로 (P-11) ' + bad, !bad.length); }
{ const bad = [], was = mode; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; let n = 0;   // S-04
  for (const id of STAGES) { loadWorld(id); const ms = W.pieces.filter(p => p.id === 'mirror'); if (!ms.length) continue; n++; makePlayer(); mode = 'play'; const f = W.pieces.find(p => p.id === 'bloom'), g = W.pieces.find(p => p.id === 'gate' && p.args[0] === f.args[0]); let good = 0;
    for (let m = 0; m < 1 << ms.length; m++) { ms.forEach((p, i) => { p.turn = m >> i & 1; }); for (let i = 0; i < 4; i++) step(); if (sig(f.args[0]) !== !g.shut) bad.push(id + ' 꽃과 문이 다름'); if (sig(f.args[0])) good++; else if (!m) 0; }
    if (good !== 1) bad.push(id + ' 답 ' + good + '개'); loadWorld(id); makePlayer(); for (let i = 0; i < 4; i++) step(); if (sig(f.args[0])) bad.push(id + ' 처음부터 피어 있음');
    for (const p of W.pieces.filter(p => p.id === 'mirror')) { const t = p.turn; placeFeet(p.x + 16, p.y + TS); P.near = null; pressed.use = true; step(); pressed.use = false; if (p.turn === t) bad.push(id + ' 안 돌아감'); } }
  mode = was; check('달빛 거울은 답이 하나이고 꽃이 지면 문도 닫힘 (S-04) ' + n + ' ' + bad, n === 2 && !bad.length); }
{ const bad = [], was = mode; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; let n = 0;   // S-08
  for (const id of STAGES) { loadWorld(id); const a = W.pieces.find(p => p.id === 'pulley' && p.d > 0); if (!a) continue; n++; makePlayer(); mode = 'play'; const b = W.pieces.find(p => p.id === 'pulley' && p.d < 0), run = s => { for (let i = 0; i < s * 60; i++) step(); };
    for (const k of ORDER) { placeFeet(a.x + a.w / 2, a.y); P.morph = 0; morph(k); if (P.kind !== k) bad.push(id + ' 교체 ' + k); run(4); if (a.at !== (k === 'bear' ? 1 : 0)) bad.push(id + ' ' + k + ' ' + a.at); if (b && Math.abs(b.y - b.home - b.d * TS * a.at) > 1) bad.push(id + ' 짝');
      if (k === 'bear') { morph('crow'); run(4); if (a.at !== 0 || Math.abs(P.y + P.h - a.y) > 3) bad.push(id + ' 가벼워지면 올라와야 함'); } } }
  mode = was; check('도르래는 묵직할 때만 내려가고 가벼워지면 태워 올라옴 (S-08) ' + n + ' ' + bad, n === 2 && !bad.length); }
{ const bad = [], was = mode; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; let n = 0;   // S-09
  for (const id of STAGES) { loadWorld(id); const t = W.pieces.find(p => p.id === 'tide'); if (!t) continue; n++; makePlayer(); mode = 'play'; const c = t.cells.find(c => c.y === t.top), wet = () => inWater(c.x + 16, c.y + 16), run = s => { for (let i = 0; i < s * 60; i++) step(); }; run(1);
    const want = W.L.cells.filter(q => q.id === 'tide').length; if (W.pieces.filter(p => p.id === 'tide').reduce((s, p) => s + p.cells.length, 0) !== want) bad.push(id + ' 칸 수'); if (W.pieces.filter(p => p.id === 'tide').length !== 1) bad.push(id + ' 물이 나뉨');
    if (W.L.cells.filter(q => q.id === 'cracked').some(q => tileAt(q.x, q.y)?.id !== 'cracked')) bad.push(id + ' 벽이 없음'); if (!wet()) bad.push(id + ' 처음에 차 있어야 함'); setSig('ebb'); run(6); if (wet() || t.level !== t.low) bad.push(id + ' 안 빠짐'); setSig('ebb', false); run(6); if (!wet() || t.level !== t.top) bad.push(id + ' 안 참'); }
  for (const id of Object.keys(LEVELS)) { loadWorld(id); const miss = W.L.cells.filter(c => c.id !== 'start' && !W.pieces.some(p => p.id === c.id && p.chunk !== undefined) && !/^(friend|start)$/.test(c.id)); if (miss.length) bad.push(id + ' 빠진 것 ' + miss[0].id); }
  mode = was; check('밀물과 썰물이 오가고 겹친 구조물이 빠지지 않음 (S-09) ' + n + ' ' + bad, n === 2 && !bad.length); }
{ const bad = [], was = mode; while ($modal) ui.close(); let n = 0;   // U-27
  for (const h of Object.keys(LEVELS).filter(k => /^h\d/.test(k))) for (const from of ORDER) { save = newSave(); save.forms = [...ORDER]; loadWorld(h); makePlayer(); mode = 'play'; const g = W.pieces.find(p => p.id === 'item'), id = g.args[0], f = SKINS[id].form; if (from === f) continue; n++;
    placeFeet(g.x + 16, g.y + TS); morph(from); for (let i = 0; i < 40; i++) step(); pressed.use = true; step(); pressed.use = false; for (let i = 0; i < 3; i++) step(); if (P.kind !== f || skinOf(f) !== id) bad.push(h + ' ' + from + '→' + P.kind); }
  mode = was; check('입어 보기를 누르면 그 친구로 바뀌어 입음 (U-27) ' + n + ' ' + bad.slice(0, 5), n === Object.keys(SKINS).length * 3 && !bad.length); }
{ const was = mode; while ($modal) ui.close(); let hit = 0, n = 0, hurt = 0;   // U-28
  for (const id of STAGES) { save = newSave(); save.forms = [...ORDER]; loadWorld(id); const r = W.pieces.find(p => p.id === 'acorns'); if (!r) continue; makePlayer(); mode = 'play'; let y = r.y / TS + 1; while (!solidTile(r.x / TS, y)) y++; if (wetTile(r.x / TS, y - 1)) continue; n++;
    placeFeet(r.x + 16, y * TS); for (let i = 0; i < 90; i++) { keys.act = true; placeFeet(r.x + 16, y * TS); const e = W.ents.length; step(); if (P.dead > 0) { hurt++; break; } if (W.ents.length < e || W.ents.length > e) hit = Math.max(hit, 1); } keys.act = false; P.dead = 0; let t = 0; for (; t < 200 && !(P.dead > 0); t++) { placeFeet(r.x + 16, y * TS); step(); } if (t > 110) hurt += 100; }
  mode = was; check(`도토리는 2초 안에 떨어지고 웅크리면 안전함 (U-28) ${n} ${hurt}`, n >= 7 && hit && !hurt); }
{ const bad = [], was = mode; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; let n = 0;   // C-09, T-01
  for (const id of STAGES) { loadWorld(id); const w = W.pieces.find(p => p.id === 'water' && p.cells.some(c => solidTile(c.x / TS - 1, c.y / TS) && !solidTile(c.x / TS - 1, c.y / TS - 1) && !wetTile(c.x / TS, c.y / TS - 1))); if (!w) continue; const c = w.cells.find(c => solidTile(c.x / TS - 1, c.y / TS) && !solidTile(c.x / TS - 1, c.y / TS - 1) && !wetTile(c.x / TS, c.y / TS - 1)); n++;
    makePlayer(); mode = 'play'; P.morph = 0; placeFeet(c.x - 16, c.y); for (const k of ORDER) { P.morph = 0; morph(k); P.react = null; for (let i = 0; i < 20; i++) step(); if (P.kind === k && (P.pose === 'wary') !== (k === 'crow')) bad.push(id + ' ' + k + ' ' + P.pose); if (P.kind === 'crow' && !FORMS.crow.wary.near.includes(P.say?.text)) bad.push(id + ' 말 없음'); } }
  loadWorld('g_moss'); makePlayer(); mode = 'play'; morph('crow'); P.morph = 0; placeFeet(4 * TS, W.L.floor * TS); for (let i = 0; i < 30; i++) step(); if (P.wary) bad.push('마른 땅에서도 떪'); mode = was; check('까마귀만 물가에서 떨며 핑계를 댐 (C-09) ' + n + ' ' + bad.slice(0, 6), n > 8 && !bad.length);
  const t = FORMS.turtle, all = [...t.says, ...t.calm, ...Object.keys(WEAR).filter(k => SKINS[k]?.form === 'turtle').map(k => WEAR[k])], talk = k => { const v = t.notice[k], p = W.pieces[0]; return (typeof v === 'function' ? v(p) : v)[0]; };
  check('거북이의 말이 사실과 어긋나지 않음 (C-10)', !all.some(s => /더 천천히|느려지는|쉬었다 갈까/.test(s)) && /웅크리면/.test(talk('acorns')) && /돌리면/.test(talk('mirror'))); }
{ const bad = [], was = mode, wt = touch.on; while ($modal) ui.close();   // C-11
  for (const k of ORDER) { const c = CHAT[k]; if (c.length !== 100) bad.push(k + ' ' + c.length); if (new Set(c).size !== c.length) bad.push(k + ' 겹침 ' + c.filter((x, i) => c.indexOf(x) !== i)); c.forEach(t => { if (!t.trim() || t !== t.trim() || t.length > 36) bad.push(t); }); }
  save = newSave(); save.forms = [...ORDER]; startStage('g_lake'); mode = 'play'; for (const k of ORDER) { P.morph = 0; if (P.kind !== k) morph(k); heard[k] = null; const got = new Set(); for (let i = 0; i < 100; i++) { chat(); got.add(P.say.text); } if (got.size !== 100) bad.push(k + ' 되풀이 ' + got.size); }
  save.forms = ['turtle', 'crow']; P.morph = 0; morph('crow'); heard.crow = null; for (let i = 0; i < 250; i++) { chat(); if (/곰돌이|문어/.test(P.say.text)) { bad.push('못 만난 친구: ' + P.say.text); break; } }
  const tap = (el, dx, drag = 0) => { P.say = null; step(); const r = $root.getBoundingClientRect(), s = r.height / VH, [x, y] = mid(P), o = { pointerId: 5, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + (x - W.camX) * s + dx, clientY: r.top + (y - W.camY) * s }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: o.clientX + drag })); return !!P.say && CHAT[P.kind].includes(P.say.text); };
  for (let i = 0; i < 90; i++) step(); if (!tap(cv, 0)) bad.push('눌러도 말 안 함'); if (tap(cv, 200)) bad.push('빈 곳을 눌러도 말함'); if (!tap($zone, 0)) bad.push('조이스틱 자리'); if (tap($zone, 0, 60)) bad.push('끌었는데 말함'); mode = 'pause'; if (tap(cv, 0)) bad.push('멈췄는데 말함');
  fingers.clear(); touch.apply(); touch.on = wt; mode = was; check('친구를 누르면 400마디로 말을 건넴 (C-11) ' + bad.slice(0, 8).join(' / '), !bad.length); }
{ while ($modal) ui.close(); const ids = Object.keys(SKINS), bad = ids.filter(i => !TALE[i] || TALE[i].split(' | ').length !== 2 || TALE[i].split(' | ').some(l => l.length > 46));   // I-06
  check('모든 아이템에 두 줄 서사가 있음 (I-06) ' + bad, !bad.length && Object.keys(TALE).every(i => SKINS[i]) && new Set(Object.values(TALE)).size === ids.length);
  const r = cleanSave({ ...newSave(), forms: [...ORDER], items: ['crow_pirate', 'bear_panda', 'bear_gat', 'bear_score', 'bear_egg'], seen: ['bear_gat'], equip: { crow: 'crow_pirate', bear: 'bear_panda' } });
  check('바뀐 아이템은 옛 저장에서 새것으로 옮겨짐 (I-06)', r.items.join() === 'crow_pinwheel,bear_helmet,bear_score,bear_egg' && r.seen.join() === 'bear_score' && r.equip.crow === 'crow_pinwheel' && r.equip.bear === 'bear_helmet');
  save = newSave(); save.forms = [...ORDER]; startStage('h5'); mode = 'play'; const c = W.pieces.find(p => p.id === 'item'); placeFeet(c.x + 16, c.y + 32); for (let i = 0; i < 4; i++) step(); check('아이템을 얻으면 서사가 보임 (I-06)', $cap.textContent === TALE.bear_helmet.replace(' | ', '\n') && $cap.classList.contains('on'));
  ui.bag(); const b = $modal.e.querySelector('[data-id="bearbear_helmet"]'); b.focus(); b.dispatchEvent(new MouseEvent('mouseenter')); b.click(); check('가방에서도 서사가 보임 (I-06)', !!$modal.e.querySelector('.tale')?.textContent.includes('안전모')); ui.close(); save = newSave(); startStage('g_moss'); mode = 'play'; }
{ const bad = [], use = WALK.flat().map(id => [id, THEMES[/\ntheme (.*)/.exec(LEVELS[id])[1].trim()]]);   // K-05
  for (const [id, t] of use) if (!t.music || !TRACKS[t.music]) bad.push(id + ' 곡 없음');
  let run = 1, longest = 1; WALK.forEach((w, i) => { const m = k => THEMES[/\ntheme (.*)/.exec(LEVELS[WALK[k][0]])[1].trim()].music; run = i && m(i) === m(i - 1) ? run + 1 : 1; longest = Math.max(longest, run); });
  for (const [k, t] of Object.entries(TRACKS)) t.tune.forEach((b, i) => { const ch = t.chords[i % t.chords.length].split(' ').map(n => (+n % 12 + 12) % 12); b.split(' ').forEach((n, j) => { if (n !== '.' && j % 4 === 0 && !ch.includes((+n % 12 + 12) % 12) && ch.some(c => c === ((+n % 12 + 12) % 12 + 11) % 12)) bad.push(`${k} ${i + 1}마디 ${j + 1}박 부딪힘`); if (n !== '.' && (+n + (t.key || 0) > 24 || +n + (t.key || 0) < -5)) bad.push(k + ' 너무 높거나 낮음 ' + n); }); if (t.bpm > 92) bad.push(k + ' 빠름'); });
  check('장소의 갈래마다 곡이 있고 음이 부딪히지 않음 (K-05) 이어지는 길 ' + longest + ' ' + bad.join(' / '), !bad.length && new Set(use.map(u => u[1].music)).size >= 12 && longest <= 5); }
{ const bad = [], was = mode; while ($modal) ui.close();   // U-29, C-12
  save = newSave(); startStage('g_moss'); mode = 'play'; const ps = pad.seen; pad.seen = false; poked = false; $toast.textContent = ''; for (let i = 0; i < 60 * 8; i++) step(); pad.seen = ps; if (!$toast.textContent.includes('누르면 말을')) bad.push('안내 없음'); $toast.textContent = ''; for (let i = 0; i < 60 * 8; i++) step(); if ($toast.textContent) bad.push('안내가 되풀이됨');
  poked = false; save.done = ['g_moss', 'g_fern', 's1']; W.still = 0; for (let i = 0; i < 60 * 8; i++) step(); if ($toast.textContent) bad.push('익숙한 사람에게도 안내');
  save = newSave(); save.forms = [...ORDER]; persist(); showTitle(); const r = $root.getBoundingClientRect(), s = r.height / VH, hit = (x, y, el = $title) => { W.greet = null; el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + (x - W.camX) * s, clientY: r.top + y * s })); return W.greet; };
  ORDER.forEach((k, i) => { const g = hit(LINEUP(i), W.L.floor * TS - 30); if (!g || !CHAT[k].includes(g.text)) bad.push('메인 ' + k); }); if (hit(300, W.L.floor * TS - 30)) bad.push('빈 곳'); if (hit(LINEUP(0), 60)) bad.push('하늘'); drawWorld();
  save = newSave(); persist(); mode = was; check('누를 수 있다고 한 번 알려 주고 메인 화면의 친구도 말을 함 (U-29 C-12) ' + bad.join(' / '), !bad.length); }
{ const bad = [], was = mode, wt = touch.on; while ($modal) ui.close(); touch.on = false; const key = code => dispatchEvent(new KeyboardEvent('keydown', { code, cancelable: true })), g = b => [{ connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === b })) }];   // P-14, I-07, U-30
  save = newSave(); save.forms = [...ORDER]; save.items = ['bear_helmet']; startStage('g_lake'); mode = 'play'; for (let i = 0; i < 30; i++) step(); P.say = null; key('KeyC'); if (!P.say?.chat) bad.push('C 키'); P.say = null; pad.read(g(3)); pad.read([]); if (!P.say?.chat) bad.push('패드 Y'); P.say = null; pad.read(g(1)); pad.read([]); if (P.say?.chat) bad.push('패드 B가 말을 걺');
  for (const k in pressed) pressed[k] = false;
  const b = W.pieces.find(p => p.id === 'bench'), words = []; placeFeet(b.x + 16, b.y + 32); step(); b.on = true; W.rest = 0; for (let i = 0; i < 60 * 4; i++) step(); if (!benchLine()) bad.push('벤치 말 없음'); const f = ctx.fillText; ctx.fillText = t => words.push(t); try { chat(); drawWorld(); if (!words.includes(P.say.text)) bad.push('벤치에서 누른 말이 안 보임'); P.say = null; words.length = 0; drawWorld(); if (!words.includes(benchLine()?.text)) bad.push('벤치 대화가 안 돌아옴'); } finally { ctx.fillText = f; }
  startStage('h5'); mode = 'play'; const c = W.pieces.find(p => p.id === 'item'); placeFeet(c.x + 16, c.y + 32); for (let i = 0; i < 4; i++) step(); if (P.memo !== c.tale || !$cap.textContent.includes('굴지기가')) bad.push('다시 온 상자에 서사 없음');
  persist(); showTitle(); W.greet = null; key('KeyC'); const a = W.greet?.i; key('KeyC'); if (a !== 0 || W.greet?.i !== 1) bad.push('메인 C 키 ' + a);
  save = newSave(); persist(); touch.on = wt; mode = was; check('키보드와 패드로도 말을 걸고, 벤치와 다시 온 상자에서도 글이 보임 (P-14 I-07 U-30) ' + bad.join(' / '), !bad.length); }
{ const bad = [], was = mode; while ($modal) ui.close(); save = newSave(); save.forms = [...ORDER]; const put = (k, x, act, n = 40) => { P.morph = 0; if (P.kind !== k) { placeFeet(x * TS, W.L.floor * TS); morph(k); } placeFeet(x * TS, W.L.floor * TS); for (let i = 0; i < n; i++) { keys.act = act; if (!i) pressed.act = act; advance(); } keys.act = false; };   // S-10, I-08
  startStage('g_ocarina'); mode = 'play'; const h = W.pieces.find(p => p.id === 'hole'), x = h.x / TS + .5; for (const k of ORDER) { put(k, x, false); if (sig('p')) bad.push(k + ' 서서 막힘'); } put('bear', x, true); if (sig('p')) bad.push('곰돌이가 막음'); if (sig('g1')) bad.push('문이 벌써 열림'); put('turtle', x, true); if (!sig('p') || !sig('g1')) bad.push('거북이로 안 막힘'); put('turtle', x + 3, false); if (sig('p') || !sig('g1')) bad.push('떠난 뒤 문이 닫힘');
  const before = P.mem.song || 0; put('turtle', x + 3, true); if (P.mem.song) bad.push('기본 모습이 노래함'); save.items = ['turtle_ocarina']; equip('turtle', 'turtle_ocarina'); put('turtle', x + 3, false); for (let k = 0; k < 2; k++) { pressed.act = keys.act = true; advance(); for (let i = 0; i < 20; i++) advance(); keys.act = false; advance(); } if (P.mem.song !== 2) bad.push('오카리나 음 ' + P.mem.song);
  startStage('g_orgel'); mode = 'play'; for (const o of W.pieces.filter(p => p.id === 'orgel')) { const s = o.t.song(o); if (new Set(s).size !== s.length || s.some(n => !(n >= 1 && n <= 4))) bad.push('오르골 점 ' + s); } const o2 = W.pieces.filter(p => p.id === 'orgel')[1]; for (let i = 0; i < 90; i++) advance(); if (o2.time) bad.push('태엽 없이 움직임'); setSig('wound'); for (let i = 0; i < 90; i++) advance(); if (!o2.time) bad.push('태엽을 감아도 멈춤'); render();
  save = newSave(); startStage('g_moss'); mode = was; check('바람 구멍은 웅크린 거북이만 막고 오르골은 태엽이 감겨야 돎 (S-10 I-08) ' + bad.join(' / '), !bad.length); }
{ const t = [FORMS.turtle.story.join(' '), LEVELS.r_turtle, ending.toString()].map(s => /이쪽/.test(s)); check('거북이의 기억, 소개, 결말이 같은 불빛을 말하고 오름의 땅은 검은 돌 (K-07 S-14)', t.every(Boolean) && ['cliff', 'ranch', 'mine', 'cave', 'star', 'meteor'].every(k => THEMES[k].tile === 'basalt')); }
// ── 클라우드 저장: 가짜 서버로 두 기기를 흉내 낸다 (모두 마이크로태스크라 run-html이 결과를 받는다) ──
(async () => {
  const docs = {}; let say, down = false, count = 0; const A = { id: 'a', uid: 'ua', name: '가' }, B = { id: 'b', uid: 'ub', name: '나' };
  const api = { onUser: f => { say = f; f(null); }, signIn: async () => say(A), signOut: async () => say(null),
    async read(u) { if (down) throw Error('끊김'); return docs[u] ? { ...docs[u] } : null; },
    async remove(u) { if (down) throw Error('끊김'); delete docs[u]; say(null); return true; },
    async write(u, t, rev) { if (down) throw Error('끊김'); if ((docs[u]?.rev || 0) !== rev) throw Error('changed'); docs[u] = { save: t, rev: rev + 1 }; count++; } };
  const rest = async () => { for (let i = 0; i < 60; i++) await null; }, mk = (stage, done) => ({ ...newSave(), done, stage });
  const put = s => store.write(SAVE_KEY, s), here = () => loadSave()?.done.length, there = u => JSON.parse(docs[u].save).done.length;
  const pick = async t => { const b = [...$modal.e.querySelectorAll('button')].find(b => b.textContent === t); b.click(); await rest(); };
  const title = async () => { while ($modal) ui.close(); showTitle(); await rest(); };
  try {
    localStorage.clear(); while ($modal) ui.close(); showTitle();
    check('파일로 열면 로그인 대신 안내가 나옴', !!$title.querySelector('[data-cloud=label]') && (await cloud.click(), $modal.e.textContent.includes('웹 주소'))); ui.close();
    const [o1, o2, o3] = WALK.map(w => w[0]);
    const cont = () => !$title.querySelector('button').disabled;
    put(newSave()); await title(); check('갓 시작한 저장이면 이어하기가 흐림', !cont() && !$title.querySelector('small'));
    put({ ...newSave(), items: [Object.keys(SKINS)[0]] }); await title(); check('첫 스테이지라도 얻은 것이 있으면 이어하기', cont());
    put(mk(o2, [o1])); cloud.use(api); await cloud.click(); await rest();
    check('처음 로그인하면 이 기기 저장이 올라감', there('a') === 1 && cloud.state === 'ok');
    await title(); check('메인 화면에 계정과 저장 상태가 나옴', ['가', '클라우드에 저장됨', '로그아웃'].every(t => $title.querySelector('.account').textContent.includes(t)) && $title.querySelector('small').textContent.includes(nameOf(o2)));
    count = 0; await title(); check('바뀐 것이 없으면 다시 올리지 않음', count === 0);
    docs.a = { save: saveText(mk(o3, [o1, o2])), rev: 2 }; await title();
    check('다른 기기에서 더 한 저장을 받아 옴', here() === 2 && !$modal && save.done.length === 2);
    startGame(loadSave()); while ($modal) ui.close(); docs.a = { save: saveText(mk(o1, [])), rev: 3 }; await cloud.sync(); await rest();
    check('노는 중에는 저장을 바꾸지 않음', here() === 2 && cloud.state === 'wait' && mode === 'play');
    save.seen = []; save.done = [o1]; persist(); await title();
    check('양쪽이 다르면 덮어쓰지 않고 물음', !!$modal && here() === 1 && there('a') === 0 && $modal.e.textContent.includes('어느 저장'));
    await pick('나중에'); await title(); check('나중에를 고르면 둘 다 그대로', cloud.state === 'later' && here() === 1 && docs.a.rev === 3);
    await cloud.sync(); await rest(); await pick('이 기기'); check('이 기기를 고르면 클라우드에 올라감', there('a') === 1 && docs.a.rev === 4 && cloud.state === 'ok');
    docs.a = { save: saveText(mk(o3, [o1, o2])), rev: 5 }; put(mk(o1, [])); await title(); await pick('클라우드');
    check('클라우드를 고르면 받아 오고 전 저장은 따로 보관', here() === 2 && store.read(BACKUP_KEY).done.length === 0);
    down = true; save = mk(o1, [o1]); persist(); await cloud.sync(); check('끊기면 이 기기에 남김', cloud.state === 'error' && here() === 1 && there('a') === 2);
    down = false; await cloud.sync(); await rest(); check('다시 연결되면 올라감', there('a') === 1 && cloud.state === 'ok');
    await cloud.leave(); await rest(); check('로그아웃해도 이 기기 저장은 남음', here() === 1 && !cloud.user && cloud.label() === '구글로 로그인');
    await title(); say(B); await rest(); check('다른 계정에는 묻고 나서 담음', !!$modal && !docs.b);
    await pick('새로 시작'); check('다른 계정으로 새로 시작', !loadSave() && !docs.b && there('a') === 1);
    docs.b = { save: '{깨짐', rev: 1 }; put(mk(o2, [o1])); await title(); check('깨진 클라우드 저장은 덮어쓰지 않음', cloud.state === 'error' && docs.b.rev === 1 && here() === 1);
    delete docs.b; store.write(LINK_KEY, { uid: 'ub', rev: 4, sent: '' }); await title(); check('계정 번호로 맞추던 저장은 묻지 않고 이메일로 옮김', !$modal && docs.b?.rev === 1 && store.read(LINK_KEY).id === 'b');
    docs.b = { save: saveText(mk(o3, [o1, o2])), rev: 7 }; localStorage.removeItem(LINK_KEY); put(newSave()); await title(); check('빈 기기에서 로그인하면 묻지 않고 받아 옴', !$modal && here() === 2);
    put(newSave()); await title(); check('로그인한 채 새로 시작한 것은 되돌리지 않음', here() === 0 && there('b') === 0); save = mk(o2, [o1]); persist(); await cloud.sync();
    down = true; cloud.account(); await pick('클라우드 저장 삭제'); await pick('삭제'); check('삭제에 실패하면 그대로 남음', !!docs.b && !!cloud.user);
    down = false; cloud.account(); await pick('클라우드 저장 삭제'); await pick('취소'); check('삭제는 먼저 확인', !!docs.b);
    cloud.account(); await pick('클라우드 저장 삭제'); await pick('삭제'); check('클라우드 저장을 지우고 이 기기 저장은 남김', !docs.b && !cloud.user && here() === 1 && !store.read(LINK_KEY));
    say(null); clearTimeout(cloud.timer);
  } catch (e) { check('클라우드 저장 검사 ' + e.message + ' ' + e.stack.split('\n')[1], false); }
  { const m = q => document.head.querySelector(q)?.content || '', icon = document.head.querySelector('link[rel=icon]')?.href || '', img = new Image(); const ok = await new Promise(r => { img.onload = () => r(true); img.onerror = () => r(false); img.src = icon; setTimeout(() => r(false), 1500); }); check('링크 미리보기 글과 탭 아이콘이 있음 (P-09)', m('meta[property="og:title"]') === '등대까지 천천히' && m('meta[property="og:description"]').length > 10 && ok);
  let held = 0; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { held++; return { released: false, release: async () => { held--; } }; } } }); while ($modal) ui.close(); startStage('g_moss'); mode = 'play'; awake.last = performance.now(); await awake.check(); const a = held; await awake.check(); const b = held; awake.last = performance.now() - 200000; await awake.check(); const c = held; awake.last = performance.now(); await awake.check(); mode = 'title'; await awake.check(); const d = held;
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { throw new Error('no'); } } }); mode = 'play'; await awake.check(); delete navigator.wakeLock; check('걷는 동안만 화면을 켜 두고, 오래 비우면 놓아줌 (P-10)', a === 1 && b === 1 && c === 0 && d === 0 && !awake.busy); }
  check('클라우드 검사를 끝까지 함', true);
})();
