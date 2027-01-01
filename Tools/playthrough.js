// 한 판 이어 하기: 메인 화면의 새로하기부터 결말까지 한 저장으로, 실제 버튼을 눌러 가며 걷는다. 실행은 playthrough.sh
{
  const press = t => { const b = [...($modal?.e || document).querySelectorAll('button')].find(b => b.textContent.startsWith(t) && !b.disabled); if (!b) throw new Error('버튼 없음: ' + t); clicks++; b.click(); };
  const list = o => o.join(', ') || '-', log = [], friends = [], bad = [], gaps = [];
  let clicks = 0, total = 0, lastGift = 0, gift = '시작', wordsSeen = 0;
  const tick0 = tick; tick = (k, n = 1) => { total += n; tick0(k, n); };
  const min = f => (f / 3600).toFixed(1);
  const gain = what => { gaps.push([total - lastGift, gift, what]); lastGift = total; gift = what; };
  localStorage.clear(); showTitle(); press('새로하기'); if ($modal) press('새로하기');
  for (let guard = 0; guard < 60 && W.id !== 'ending'; guard++) {
    const id = W.id, t0 = total, had = new Set(save.items), met = new Set(save.forms), skins = Object.keys(save.equip).length;
    try { PLAY[id](); } catch (e) { bad.push(`${nameOf(id)}: ${e.message}`); break; }
    const items = save.items.filter(i => !had.has(i)), pals = save.forms.filter(f => !met.has(f));
    for (const f of pals) { friends.push([FORMS[f].name, nameOf(id), total]); gain('친구 ' + FORMS[f].name); }
    for (const i of items) gain('스킨 ' + SKINS[i].name);
    if (!items.length && !pals.length) gaps.nothing = (gaps.nothing || []).concat(nameOf(id));
    log.push(`| ${log.length + 1} | ${nameOf(id)} | ${min(total - t0)} | ${min(total)} | ${list(pals.map(f => FORMS[f].name))} | ${list(items.map(i => `${SKINS[i].name}(${FORMS[SKINS[i].form].name}${save.forms.includes(SKINS[i].form) ? '' : ', 아직 못 만남'})`))} | ${save.items.length} |`);
    if (W.id === 'ending') break;
    const text = $modal?.e.textContent || ''; press(text.includes('샛길:') ? '샛길:' : '등대 쪽');
  }
  while ($modal?.e.matches('.talk')) { clicks++; $modal.e.querySelector('button').click(); }
  const ended = W.id === 'ending', last = $modal?.e.textContent || ''; if (ended) press('메인 화면으로');
  const first = k => gaps.find(g => g[2].startsWith(k)), sum = [
    `- 결말까지: ${ended ? '도착' : '**도착하지 못함**'} ${bad.join(' / ')}`,
    `- 봇이 걸은 시간: ${min(total)}분, 길 ${log.length}개, 창과 버튼을 누른 횟수 ${clicks}번(대화 넘기기는 결말만 셈)`,
    `- 모은 것: 친구 ${save.forms.length}/${ORDER.length}, 스킨 ${save.items.length}/${Object.keys(SKINS).length}`,
    `- 친구를 만난 때: ${friends.map(([n, s, t]) => `${n} ${min(t)}분(${s})`).join(', ')}`,
    `- 새로 얻는 것이 가장 오래 없던 때: ${gaps.sort((a, b) => b[0] - a[0]).slice(0, 3).map(([t, a, b]) => `${min(t)}분(${a} → ${b})`).join(', ')}`,
    `- 얻는 것이 하나도 없는 길: ${list(gaps.nothing || [])}`,
    `- 결말 뒤 메인 화면: ${[...($title?.querySelectorAll('.menu button') || [])].map(b => b.textContent + (b.disabled ? '(흐림)' : '')).join(' / ')}`,
    `- 결말의 마지막 창: ${last}`,
  ];
  [...sum, '', '| 순서 | 길 | 걸린 분 | 지나온 분 | 만난 친구 | 얻은 스킨 | 모은 스킨 |', '|---|---|---|---|---|---|---|', ...log].forEach(l => print('P|' + l));
}
