# 등대까지 천천히 (폴더·프로젝트 이름은 옛 이름 RaisingTurtle)
한 명이 거북이·까마귀·곰돌이·문어로 바꿔 가며 푸는 2D 퍼즐 플랫포머 웹 게임. **`index.html` 한 파일**이 전부이고 빌드가 없다. Unity는 쓰지 않는다(2027-01-02 사용자 결정).

**컨셉: 평화롭고 힐링되는 밤 산책.** 스테이지·캐릭터·글·그림·소리를 새로 만들 때는 먼저 `CONCEPT.md`를 읽고 맞춘다. 스테이지 순서와 퍼즐, 장치 목록은 `STAGES.md`.

**스테이지·퍼즐·히든 스트리트·배경을 만들거나 고칠 때는 반드시 `make-stage` 스킬(`.claude/skills/make-stage/SKILL.md`)을 먼저 따른다.** `CONCEPT.md`의 "정해진 것"은 사용자 결정이므로 어기게 되면 먼저 묻는다.

## 폴더
| 위치 | 내용 |
|---|---|
| `index.html` `privacy.html` | 게임과 개인정보 처리방침. 웹에 올라가는 것은 이 둘뿐 |
| `README.md` | 저장소 첫 화면의 소개. 길·스킨 수, 친구, 조작이 바뀌면 함께 고친다. 사진은 `docs/images/` |
| `CONCEPT.md` `STAGES.md` | 정해진 것과 분위기 기준 / 스테이지별 풀이와 장치 |
| `docs/` | 기획서와 개발 계획. 03~05의 표는 `bash Tools/make-docs.sh`로 다시 채운다 |
| `Tools/` | 검사(`test-html.sh`), 스테이지 테스트(`stage-report.sh`), 한 판 이어 하기(`playthrough.sh`), 로컬 서버(`serve.ps1`), 게시(`publish.sh`) |
| `site/` | 게시할 사본. 직접 고치지 않는다 |

## 작업하면 기획서도 고친다 (사용자 결정)
**게임을 바꾸면 말하지 않아도 같은 작업에서 기획서에 반영한다.** 맞는 문서가 없으면 `docs/`에 번호를 이어 새로 만들고 `docs/README.md`에 넣는다. 마지막에 어떤 문서를 고쳤는지 알린다.
| 바꾼 것 | 고칠 문서 |
|---|---|
| 로그인 / 저장 항목 | `01` / `02`, `privacy.html`, `firestore.rules` |
| 캐릭터·배경 / 스테이지 / 스킨 | `03` / `04`, `STAGES.md` / `05` → `bash Tools/make-docs.sh`로 표 갱신 |
| 휴대폰 화면 / 조작 | `06` / `08` |
| 계획을 마쳤거나 바꿈 | `07` |
| 분위기나 사용자 결정 | `CONCEPT.md` |

## 추가하는 법
파일 전체를 읽지 말 것. `grep -n "═══" index.html`로 구역을 찾아 그 부분만 읽는다.
| 추가할 것 | 할 일 |
|---|---|
| 캐릭터 | `FORMS` 한 항목 + `BODY` 그리기 함수. 몸짓은 `poses`에 이름과 장수를 적는다(idle 필수). 레벨에 `F = friend <id>`로 만나게 한다 |
| 스킬 | `SKILLS` 한 항목 → 캐릭터의 `skills`에 넣기 |
| 아이템(스킨) | `SKINS` 한 항목(pal 색 / deco 머리 장식 / back 망토) + `WEAR` 대사 하나 + `TALE` 서사 두 줄(얻는 장소와 이어지게) + 히든 스트리트에 `I = item <id>`. 가방 UI와 획득처 안내는 자동 |
| 구조물 | `PIECES` 한 항목 + `ART` 그림 |
| 배경음 / 장소의 소리 | `TRACKS` 한 항목(코드 + 멜로디). 어느 배경에서 트는지는 `TRACKS` 바로 아래 갈래 표 / `AMBIENT`에 배경 이름 |
| 스테이지 | `LEVELS`에 청크를 이어 쓰고 `WALK`에 id 추가(만나는 친구는 `friendsAt`이 자동 계산). 형식은 "2. 레벨" 주석. `STAGES.md`에 설명 추가 |
| 히든 스트리트 | `LEVELS`에 `h<숫자>` 레벨(theme은 street이나 그 장소 이름. 보랏빛과 음악은 자동) + 스테이지에 `D % = secret <id>` |
| 본길·샛길 | `WALK`에 id 추가(샛길은 `r_<친구>`), `FORMS`의 `story`. 혼잣말은 `says`·`notice`. 결말 대사는 `ending` |
| 배경 | `THEMES` 한 항목(하늘, 흐르는 층, 떠다니는 것, 땅 tile·grass, music, 장치 모습 pad·spring·bell) → 레벨에 `theme <이름>` |
| 배경 장면 / 이야기 | `ART`의 `sc_<이름>` → 레벨에 `H = scene <이름>` / `m = memory 글 | 둘째 줄` |

- 고치면 `bash Tools/test-html.sh`(약 10초). 새 레벨은 `Tools/test-html.js`의 `PLAY`에 푸는 순서를 한 줄 적는다. 봇이 진짜 물리로 깨 본다.
- 친구별 높이·거리와 구멍·물의 너비 규칙은 `make-stage` 스킬의 밸런스 표. 검사가 같은 숫자를 확인한다.
- 저장: localStorage `raisingTurtle.save` / `.spot`(마지막 체크포인트, 클라우드에 안 올림) / `.options`. 항목을 바꾸면 `loadSave`에서 옛 저장을 걸러 준다.
- 조작: 상호작용 Z(`use`), 능력 X(`act`), 잠수 ↓(`down`). 터치는 `index.html`의 `touch`(`#touch`): 왼쪽 조이스틱, 오른쪽 Z·점프·X. 새 조작 키를 만들면 터치 버튼과 게임패드(`PAD`)에도 넣고 `docs/08`을 고친다.
- "스테이지 테스트"라고 하면 `stage-test` 스킬을 따른다.
- "플레이 리뷰"라고 하거나 의견 번호(`U-01` 등)로 개발을 시키면 `play-review` 스킬을 따른다.
- "리뷰하고 게시까지"라고 하면 `review-ship` 스킬을 따른다(리뷰 → 수정 → 커밋 → 푸시 → 게시. 푸시는 항상 한다).
- 개인정보 처리방침은 `privacy.html`. 저장하거나 보내는 정보가 바뀌면 함께 고친다.
- 구글 로그인·클라우드 저장: `index.html`의 `cloud`. 브라우저 저장이 원본이고 Firestore `saves/<구글 이메일>`와 맞춘다(`FIREBASE`가 null이면 꺼짐). 보안 규칙은 `firestore.rules`. 로컬 주소는 `.claude/launch.json`의 `game`(http://localhost:8123). 저장 항목을 바꾸면 `saveText`도 고친다. 웹 게시: 커밋한 뒤 `bash Tools/publish.sh`(검사, `site/` 만들기, 게시, 비교. `--check`는 확인만). 주소는 https://slownightwalk.web.app. 올리는 것은 사용자가 요청할 때만.
