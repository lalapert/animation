# Void Mart 23화 *Returns* (12/21 월 10:00 KST, 미국 12/20 일 저녁 8시(동부). length_test: current, 목표 40~45초, 엔드 카드 2.5초 포함)

한 줄: 지친 회사원 손님이 "TUESDAY"라고 적힌 유리병을 계산대에 쾅 내려놓는다. 병 안에는 작은 비구름이 비를 뿌리고 있다. "I want to return this Tuesday. I bought it yesterday." 비가 하루 종일 왔고 상사가 그 안에 있었단다. Rae가 영수증을 달라고 하자 영수증 날짜는 "TOMORROW". "Yeah. I haven't bought it yet." MAGS는 "어제까지 유효한" 적립금을 권한다. Pip이 상태를 확인하겠다며 뚜껑을 열자 비구름이 튀어나와 화면을 가로질러 손님 머리 위에서 비를 뿌린다. Rae가 뚜껑을 던져 닫는다. "Exchanges only." Pip이 반짝이는 FRIDAY 병을 내민다. "Yes! How much?" "Two Mondays." 끝: 손님이 기다렸다는 듯 MONDAY 병 두 개를 쾅쾅 내려놓는다.

Hypothesis: 0초부터 화면에서 가장 큰 덩어리(병을 내리꽂는 손님의 몸과 놀라 뒤로 물러나는 Pip)가 함께 움직이고, 병 안 비구름에서 번개가 치면 첫 0.5초가 정지 화면으로 보이지 않는다.

- 손님은 이 편 한 번만 나오는 지친 회사원(회색 정장, 느슨한 빨간 넥타이, 눈 밑 다크서클, 헝클어진 머리). 팔은 어깨에서 손까지 한 번에 그린다(손이 팔에 붙음).
- 화요일은 끝까지 손에 잡히는 물건(병)이다. 요일 말장난을 추상으로 바꾸지 않는다(8화의 실패). 병 → 영수증 → 비구름 → FRIDAY 병 → MONDAY 병 두 개.
- length_test: current. 40~45초.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 첫 프레임(규칙 14): 왼쪽 Pip(gasp), 가운데 계산대 위 TUESDAY 병(비구름, 번개), 오른쪽 손님이 두 손으로 병을 내리꽂는 중. 아래 띠: 계산대 앞 "RETURNS / NO RECEIPT, NO REFUND" 판, 왼쪽 호출 벨, 오른쪽 반품 바구니(고무 오리, 양말 한 짝, 뒤집힌 우산). 첫 대사 0.12초.
- 검토 규칙 4가지:
  1. 0.5초 안에 손님의 몸 전체가 앞으로 숙여지며 병을 쾅 내려놓고, Pip이 뒤로 젖혀진다. 병 안에서 번개.
  2. "Tuesday" 직전(약 1.2초)에 병 인서트로 컷(3초 전 프레이밍 변화).
  3. 프레임 0: 인물 둘과 병이 화면을 채움. 아래 4분의 1에 선명한 판, 벨, 바구니.
  4. 전환 장면(구름이 튀어나올 때, 뚜껑이 날아올 때)에서 Pip 화면 높이 40% 이상.
- 혼자 서는 편(규칙 16): 첫 대사가 설정 전부를 말한다(어제 산 화요일을 반품하겠다).
- 제목의 "return", "Tuesday", "bought", "yesterday"는 모두 첫 대사에 있다.
- 규칙 15: 펀치라인마다 말하는 인물 클로즈업. 가장 큰 펀치라인("Yeah. I haven't bought it yet.")에 줌인.
- 카메라·깊이·조명(CAMERA_LIGHTING.md): 22화와 같은 핀홀 시차, 깊이 4층(벽 / 줄전구 / 인물·계산대·병 / 흐린 소품), 그림 2프레임마다, 차가운 위 테두리 빛, 블룸(번개, MAGS 눈, FRIDAY 병의 해), 비네트, 그레인. 컷에서 먹구름 와이프.
- Look 2: `TL.LOOK = 2`, ACT 12개 이상, 화면을 가로지르는 움직임 2번(뚜껑이 열리자 비구름이 화면을 가로질러 손님 머리 위로, Rae가 던진 뚜껑이 화면을 가로질러 병으로).
- VL22에서 넘어온 약점 두 가지:
  1. OTS 어깨가 형체 없는 덩어리 → 이 편의 OTS(손님 어깨 너머 Pip)는 흐림 대신 선명한 외곽선으로 그린 손님 뒷모습: 헝클어진 머리와 삐친 머리카락, 양쪽 귀, 흰 셔츠 깃, 회색 정장 어깨와 솔기. 흐림은 2px만.
  2. 인서트가 얼굴을 반만 자름 → 인서트 두 개(병, 영수증)는 얼굴을 전혀 넣지 않는다. 화면 공간에 흐린 배경과 큰 물건만. 영수증을 든 손은 화면 아래 가장자리에서 들어오는 정장 소매에 붙어 있다.
- 22화에서 넘긴 약점: 자막이 아래 판을 가림 → 판을 자막 판(약 y 1400~1530) 아래로 내림.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 0초: 손님이 비구름 든 TUESDAY 병을 계산대에 쾅, 번개, Pip이 놀라 젖혀짐. 소리 없이도 "병에 화요일이?" |
| 설정이 한 줄로 이해되는가 | 5 | "어제 산 화요일을 반품하고 싶다." 앞 편 몰라도 됨 |
| 공감 | 5 | 반품 창구, 영수증 요구, 비 오는 날, 상사, 월요일이 싫은 마음 |
| 웃음 밀도 | 5 | 1) "And my boss was in it." + 병 안에서 작은 상사가 주먹질(그림) 2) 영수증 날짜 TOMORROW(그림) 3) "I haven't bought it yet." 4) "Store credit, valid yesterday!" 5) 비구름이 손님 머리 위에서 비를 뿌림(그림) 6) "It's doing it again." 7) "Two Mondays." 8) 손님이 MONDAY 병 두 개를 바로 꺼내 놓음(그림) |
| 애니메이션 | 5 | LOOK 2, ACT 12개 이상, 투샷 / 클로즈업 / OTS / 인서트(병, 영수증) / 와이드, 가로지르는 움직임 2번, 시차 카메라, shotlint 0 |
| 첫 장면 약속 | 5 | 첫 프레임의 화요일 병이 끝까지 중심: 병 → 영수증 → 뚜껑 열기 → 비구름 → 뚜껑 닫기 → FRIDAY 병 → MONDAY 병 |
| 영어가 자연스러운가 | 5 | "I want to return this Tuesday.", "Receipt?", "Exchanges only.", "Two Mondays." 반품 창구의 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 반품·교환·적립금, 월요일이 제일 싫다는 감정은 어디서나 통함 |
| 끝 버튼과 반복 재생 | 4 | "Two Mondays." 뒤 손님이 MONDAY 병 두 개를 기다렸다는 듯 꺼냄. 첫 장면의 병을 쾅 내려놓는 그림으로 되돌아감 |
| 댓글 거리 | 5 | "WORSE: MONDAY OR TUESDAY?" 양자택일, 각자의 최악의 요일 |
| 반복 금지와 움직임 | 5 | 결말 종류: 손님이 한 수 위인 그림 버튼(22화는 물건이 물건을 삼키는 버튼, 21화는 변신 개그). 동물 개그 아님. 움직임: 병 내리꽂기, 구름 탈출, 비, 뚜껑 던지기, 병 두 개 쾅쾅 |

- 합계 54/55. 4점 미만 없음. 진행.
- 미국식과 영국식: "return", "receipt", "store credit", "exchanges only" 둘 다 통함.
- 가장 큰 위험: 병 속 화요일이 그냥 물병처럼 보임. 대책: 큰 "TUESDAY" 라벨, 병 안 먹구름과 빗줄기, 번개 블룸, 첫 대사에 "Tuesday".
- 썸네일 각도: Pip 크게(gasp), 앞에 비구름이 든 TUESDAY 병, 번개. 문구 "REFUND MY / TUESDAY?!" (/yt-package로 확인, 지난 10편 문구와 겹치지 않음).
- 유튜브 제목 후보("return", "Tuesday", "bought", "yesterday"는 첫 대사):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never return a Tuesday you bought yesterday | 81.4 STRONG |
  | 2 Negative Command | Never try to return a Tuesday | 80.2 STRONG |
  | 질문 | Can you return a used Tuesday? | 47.0 WEAK |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 미디엄(인물 크게): 오른쪽 손님이 두 손으로 TUESDAY 병을 계산대에 쾅(0.5초 안), 병 안 번개. 왼쪽 Pip이 뒤로 젖혀짐. 아래: "RETURNS" 판, 벨, 반품 바구니. 유리 쿵 |
| L1 | CUST | `[exhausted, fed up]` | I want to return this Tuesday. / I bought it yesterday. | "Tuesday" 직전 병 인서트(얼굴 없음)로 컷, "I bought"에서 손님 클로즈업 |
| L2 | PIP | `[gasps, delighted]` | Ooh, a whole Tuesday! / What's wrong with it? | 손님 어깨 너머 Pip(OTS, 선명한 어깨) |
| L3 | CUST | `[bitter, tired]` | It rained all day. / And my boss was in it. | 투샷(손님과 병): "boss"에 병 안에서 작은 상사가 튀어나와 주먹질 |
| L4 | RAE | `[flatly]` | Receipt? | Rae 클로즈업, 손바닥을 내민다 |
| — | | | | 영수증 인서트(얼굴 없음): 정장 소매의 손이 영수증을 내민다. "1 TUESDAY (USED) $4.99 / DATE: TOMORROW" |
| L5 | RAE | `[deadpan, unimpressed]` | This is dated tomorrow. | 영수증 인서트 계속, "tomorrow"에 날짜에 빨간 동그라미 |
| L6 | CUST | `[matter-of-fact, weary]` | Yeah. / I haven't bought it yet. | 손님 클로즈업, 천천히 밀어 들어감(가장 큰 펀치) |
| L7 | MAGS | `[bright, chirpy salesman]` | No problem! Store credit, / valid yesterday! | MAGS 클로즈업, 쿠폰 홀로그램 "STORE CREDIT / VALID: YESTERDAY" |
| L8 | PIP | `[chipper, eager]` | Let me check the condition! | Pip 클로즈업, 병을 두 손으로 들고 뚜껑을 돌린다 |
| — | | | | 와이드: 뚜껑이 퐁 튀고 비구름이 튀어나와 화면을 가로질러(가로지르기 1) 손님 머리 위에 자리 잡고 비를 뿌린다. 그림 개그 |
| L9 | CUST | `[defeated, flat]` | It's doing it again. | 손님 미디엄, 머리 위 비구름, 흠뻑 젖음 |
| L10 | RAE | `[bored]` | Exchanges only. | Rae가 새 뚜껑을 던진다. 뚜껑이 화면을 가로질러(가로지르기 2) 병에 탁 닫히고 비구름이 병 속으로 빨려 들어간다 |
| L11 | PIP | `[excited, salesy]` | How about a Friday? / It's sparkly! | Pip 클로즈업, 반짝이는 FRIDAY 병(선글라스 낀 해, 색종이) |
| L12 | CUST | `[hopeful, delighted]` | Yes! How much? | 손님 클로즈업, 얼굴이 환해짐 |
| L13 | RAE | `[deadpan]` | Two Mondays. | Rae 클로즈업, 홀짝. 끝 장면: 손님이 기다렸다는 듯 MONDAY 병 두 개를 쾅쾅 내려놓는다(병 속 자명종이 울림). 엔드 카드 2.5초와 "WORSE: MONDAY OR TUESDAY?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM23_returns.md vm23-returns`

## 3. 숨긴 장치와 줄기

- 이번 편은 줄기 없음(SEASON1 §4 23화). 반복 장치: MAGS의 영업 말투, Rae의 한 단어 대답, "DAYS SINCE LAST INCIDENT" 판, "EMPLOYEE OF THE MONTH" 액자의 MAGS.
- 영수증 맨 아래 작은 글씨: "THANK YOU! COME AGAIN YESTERDAY".

## 4. 게시 문구 (`channel/ig/posts/vm23-returns.txt`)

```
Worse day of the week: Monday or Tuesday? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. A tired customer wants to return a Tuesday he bought yesterday.

Void Mart, episode 23.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: WORSE: MONDAY OR TUESDAY?
- 첫 댓글: Worse day: Monday or Tuesday?

## 5. Sound and music

- 효과음: 유리병 쿵(jar_down, 7화), 유리 짤랑(jar, 7화), 뚜껑 퐁(새로), 비(새로), 번개 지직(zap), 도장(stamp), 호출 벨(desk_bell), 휙(whoosh), 반짝(sparkle), 홀짝(sip), 종이(page), MAGS 모터(mags_servo), 홀로그램(holo), 꿀꺽(gulp), 받기(catch).
- 음악(tools/score.py, seed 23): 지친 월요일 아침 같은 느린 스윙으로 시작, MAGS 징글, "yet" 뒤 잠깐 멈춤, 뚜껑이 닫힐 때 코드 히트, FRIDAY 병에 밝게, 끝 버튼.
