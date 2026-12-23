# Void Mart 24화 *Stakeout* (12/24 목 10:00 KST, 미국 12/23 수 저녁 8시(동부). length_test: current, 목표 40~45초, 엔드 카드 2.5초 포함)

한 줄: 퇴근 한 시간 뒤, Pip이 큰 즉석카메라를 들고 매일 밤 가게를 청소하는 "세 번째 점원"을 잡겠다고 잠복한다. "I won't even blink." 하자마자 곯아떨어진다. "Amateur."라고 비웃은 Rae도 커피를 마시다 그대로 잠든다. 깨어 보니 둘 다 담요를 덮고 있고 바닥이 거울처럼 반짝인다. 카메라가 찍은 사진은 잠든 두 사람, 손글씨 "NICE TRY!".

Hypothesis: 0초부터 가장 큰 덩어리(카메라를 든 Pip의 몸)가 튀어 오르고 0.2초에 플래시가 터지면 첫 0.5초가 정지 화면으로 보이지 않는다.

- 세 번째 점원은 끝까지 화면에 나오지 않는다(손, 그림자, 옷도 없음). 보이는 것은 결과뿐: 걸레 소리, 지나가는 빛, 담요, 바닥, 사진 글씨.
- 이 편의 물건은 즉석카메라 하나. 잠복 도구 → 베개 → 증거 사진 → 저절로 터지는 플래시.
- length_test: current. 40~45초.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 첫 프레임(규칙 14): 왼쪽 Pip(grin)이 노란 카메라를 들고 튀어 오르고, 오른쪽 Rae는 머그를 든 무표정. 계산대 앞판에 "STAKEOUT / ACT NORMAL" 판. 첫 대사 0.12초.
- 검토 규칙 4가지: 1) 0.5초 안에 Pip이 튀어 오르고 플래시 2) 3초 전 Pip 클로즈업으로 컷 3) 프레임 0은 두 사람과 카메라가 채움, 아래 4분의 1에 판 4) 잠드는 장면은 클로즈업, 바닥 공개는 화면 절반 이상.
- 혼자 서는 편(규칙 16): 첫 대사가 설정 전부를 말한다.
- 규칙 15: 펀치라인마다 말하는 인물 클로즈업.
- 카메라·깊이·조명: 23화와 같은 핀홀 시차, 차가운 위 테두리 빛, 블룸, 비네트, 그레인. 렌즈를 가리는 와이프는 없음.
- Look 2: `TL.LOOK = 2`, ACT 12개 이상, 화면을 가로지르는 움직임 2번(밤에 바닥 빛이 지나감, 끝에 사진이 위로 튀어 오름).
- 샷 원칙: 어깨 너머 샷(OTS) 없음. 인서트 5초 이하, 얼굴은 온전히 넣는다. 한 장면에 눈길 끄는 물건 하나.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 카메라를 든 Pip이 튀어나와 플래시, 옆에는 커피 든 무표정 Rae, "STAKEOUT" 판 |
| 설정이 한 줄로 이해되는가 | 5 | "오늘 밤, 매일 밤 가게를 청소하는 누군가를 잡는다." 앞 편 몰라도 됨 |
| 공감 | 5 | 퇴근했는데 붙잡힌 동료, 안 잔다고 큰소리치고 바로 잠드는 사람 |
| 웃음 밀도 | 5 | 1) "I won't even blink." 직후 기절하듯 잠듦, 콧물 방울(그림) 2) "Eleven seconds. Amateur." 3) Rae가 마시다 잠듦(그림) 4) "I blinked!" 5) 거울 바닥에 침이 뚝(그림) 6) "You're drooling on it." 7) 사진 "NICE TRY!"(그림) 8) "I look rested." 9) 저절로 터지는 플래시(그림) |
| 애니메이션 | 5 | LOOK 2, 투샷 / 클로즈업 / 인서트 / 거울 바닥 와이드, 가로지르는 움직임 2번 |
| 첫 장면 약속 | 5 | 첫 프레임의 카메라가 끝까지 중심 |
| 영어가 자연스러운가 | 5 | "I won't even blink.", "Amateur.", "I look rested." 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 잠복근무와 커피는 어디서나 통함 |
| 끝 버튼과 반복 재생 | 5 | 아무도 안 눌렀는데 플래시가 터져 첫 장면의 플래시로 이어짐 |
| 댓글 거리 | 4 | "STAY AWAKE OR NAP?" 양자택일 |
| 반복 금지와 움직임 | 4 | 12화도 자고 일어나니 가게가 깨끗했다. 이번에는 잡으려다 실패하고 사진으로 되레 찍힌다. 결말 종류: 물건이 저절로 움직이는 버튼(23화는 손님이 한 수 위, 22화는 물건이 삼킴, 21화는 변신) |

- 합계 53/55. 4점 미만 없음. 진행.
- 미국식과 영국식: "stakeout", "half price", "amateur" 둘 다 통함.
- 가장 큰 위험: 바닥이 반짝이는 것이 안 읽힘. 대책: 두 사람이 뒤집혀 비치는 거울 바닥이 화면 절반, 이어서 Pip의 비친 얼굴 인서트.
- 썸네일: 담요를 두른 Pip이 크게 놀라며 잠든 두 사람의 사진("NICE TRY!")을 들고 있다. 문구 WHO TOOK / THIS?!
- 유튜브 제목 후보:
  | 공식 | 제목 |
  |---|---|
  | 26 | We tried to catch whoever cleans our store |
  | 15 The Flop Record | **She Lasted 11 Seconds on a Stakeout** (채택) |
  | 2 Negative Command | Never fall asleep on a stakeout |
  | 2 Negative Command | Never do a stakeout with a sleepy coworker |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 투샷: Pip이 카메라를 들고 튀어 오르고 0.2초에 플래시. Rae는 머그. "STAKEOUT" 판 |
| L1 | PIP | `[excited, hushed]` | Tonight we catch whoever / cleans our store every night! | "cleans"에서 Pip 클로즈업 |
| L2 | RAE | `[flatly, tired]` | Our shift ended an hour ago. | Rae 클로즈업 |
| L3 | PIP | `[determined]` | The third clerk won't / catch itself, Rae! | 투샷 |
| L4 | MAGS | `[bright, chirpy salesman]` | Stakeout coffee! Half price / if you stay awake! | MAGS 클로즈업, 쿠폰 홀로그램 |
| L5 | PIP | `[confident, serious]` | I'm a detective. / I won't even blink. | Pip 클로즈업. 말이 끝나자마자 카메라 위에 쿵, 콧물 방울 |
| L6 | RAE | `[deadpan]` | Eleven seconds. / Amateur. | Rae 클로즈업. 홀짝 마시다 그대로 잠듦 |
| — | | | | 밤: 불이 꺼진다. 걸레 소리, 바닥 빛이 화면을 가로지르고, 담요 두 장이 내려앉는다. 카메라 플래시가 저절로 터진다. 아무도 보이지 않는다 |
| L7 | PIP | `[gasps, panicked]` | I blinked! | Pip 클로즈업, 담요를 두른 채 벌떡 |
| L8 | RAE | `[quietly, deadpan]` | Pip, look at the floor. | Rae 클로즈업, 아래를 본다 |
| L9 | PIP | `[awed, delighted]` | It's so shiny! | 와이드: 거울 같은 바닥에 두 사람이 뒤집혀 비침 |
| L10 | PIP | `[delighted]` | I can see my face! | 인서트: 바닥에 비친 Pip의 얼굴 전체 |
| L11 | RAE | `[flatly]` | You're drooling on it. | 인서트 계속: 침이 뚝, 물결 |
| L12 | PIP | `[excited, gasping]` | Wait! The camera / took a picture! | Pip 클로즈업, 카메라에서 사진이 나온다 |
| L13 | PIP | `[deflated, small voice]` | It's us. | 사진 인서트: 담요 덮고 잠든 두 사람, 손글씨 "NICE TRY!" |
| L14 | RAE | `[deadpan, a little pleased]` | I look rested. | Rae 클로즈업. 끝: 계산대 위 카메라가 저절로 번쩍, 둘 다 깜짝, 사진이 날아간다. 엔드 카드 2.5초와 "STAY AWAKE OR NAP?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM24_stakeout.md vm24-stakeout`

## 3. 숨긴 장치와 줄기

- 줄기: 본 적 없는 세 번째 점원(12화 채워진 진열대, 16화 보안 화면, 20화 쪽지). 이번에도 누구인지 보여 주지 않는다.
- 반복 장치: MAGS의 영업 말투, Rae의 짧은 대답과 머그.

## 4. 게시 문구 (`channel/ig/posts/vm24-stakeout.txt`)

```
Overnight stakeout: stay awake or nap? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. Pip and Rae stay up to catch whoever cleans the store every night.

Void Mart, episode 24.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: STAY AWAKE OR NAP?
- 첫 댓글: Would you stay awake or nap?

## 5. Sound and music

- 효과음: 카메라 셔터(shutter), 쿵(thud), 코골이(snore), 걸레(mop), 천(cloth_flutter), 반짝(sparkle), 침(drip), 종이(page), 홀짝(sip), 홀로그램(holo), MAGS 모터(mags_servo), 휙(whoosh).
- 음악(tools/score.py, seed 24): 살금살금 걷는 두 박 스윙, MAGS 징글, 잠든 뒤 부드러운 패드, 바닥 공개에 코드 히트, 끝 버튼.
