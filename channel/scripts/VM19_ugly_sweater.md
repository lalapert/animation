# Void Mart 19화 *Ugly Sweater* (12/13 일 10:00 KST, 미국 12/12 토 저녁 8시(동부). length_test: current, 목표 40~45초, 엔드 카드 2.5초 포함)

한 줄: 연말 직장 행사 "어글리 스웨터 대회". MAGS가 "완전 자율 참가, 이름은 적어 둠"이라며 대회를 열고 심사도 직접 한다. Pip은 진짜 별 200개가 반짝이는 별자리 스웨터, Rae는 큰 글씨로 "NO"가 떠 있는 스웨터. Pip이 술을 당겨 별똥별을 쏘는데 Rae 커피에 빠진다. 우승은 심사위원 MAGS 본인("BOSS" 뜨개 덮개). 2등 상품은 크리스마스이브 근무. Pip은 "Yay..." 하며 웃는데 스웨터 별이 찡그린 얼굴로 바뀐다. Rae: "That's why mine says no."

- length_test: current. PRODUCTION §2.2의 길이 시험(VM14~VM18 교대)은 VM18로 끝났고, 이후 규칙이 따로 없어 지금 형식(40~45초)으로 만든다.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 7화, 14화, 16화, 17화, 18화: 첫 프레임에 읽히는 물건이 크게 있고 끝까지 그 물건이 중심. 이 편의 물건은 **두 스웨터**(별 200개 Pip 스웨터, "NO" Rae 스웨터). 첫 프레임(규칙 14): Pip 얼굴이 크게 정면, 활짝 웃음 + 반짝이는 별자리 스웨터. 같은 프레임 옆에 무표정 Rae와 "NO" 스웨터(표정 대비). 뒤 배너 "UGLY SWEATER CONTEST", 스웨터 위 "200 REAL STARS" 꼬리표. 아래 30%는 흐린 앞쪽 소품(장식 공, 반짝이 줄, 선물 상자). 첫 대사 0.3초 안에 시작.
- 공감 중심(규칙 14): 누구나 아는 회사 연말 행사. "자율 참가인데 명단은 적는" 강제 재미, 심사위원이 자기한테 상 주는 상사, 2등 상품이 연휴 근무. 우주 개그(진짜 별자리, "NO")는 배경 색.
- 제목의 "200"은 첫 대사 "Mine has two hundred real stars!"와 0초 화면 꼬리표 "200 REAL STARS"에, "sweater"는 첫 대사와 배너에 있다.
- 개그 물건(규칙 13): 스웨터는 빨강(Pip)과 초록(Rae), 뒤 벽은 보라. 개그가 터질 때 스웨터 별 얼굴은 화면 높이 20% 이상(인서트).
- 카메라·깊이·조명(CAMERA_LIGHTING.md): 핀홀 시차, 깊이 4층(벽 / 배너·전구 줄 / 인물과 계산대 / 흐린 장식), 그림 2프레임마다, 테두리 빛, 블룸(스웨터 별, 전구), 비네트, 그레인. 컷에서 장식 공이 렌즈를 지나는 와이프.
- Look 2: `TL.LOOK = 2`, ACT 8개 이상, 화면을 가로지르는 움직임 2번(별똥별이 Pip 스웨터에서 화면을 가로질러 Rae 머그로, "BOSS" 덮개가 위에서 MAGS에게 떨어짐).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 장면 약속 | 5 | 첫 프레임의 두 스웨터가 끝까지 중심: 별 스웨터 vs NO 스웨터 → 별똥별 → 심사 → 별이 찡그림 → "That's why mine says no." |
| 끝 버튼과 반복 재생 | 5 | 끝 대사가 첫 프레임의 "NO" 스웨터로 돌아간다. 마지막 그림이 첫 프레임과 같은 투샷(별만 찡그림) |
| 첫 2초 그림 훅 | 5 | 0초: 크게 웃는 Pip, 반짝이는 별자리 스웨터, 옆 무표정 Rae의 "NO". 0.2초에 "Ugly sweater contest!" |
| 설정이 한 줄로 이해되는가 | 5 | "회사 어글리 스웨터 대회, 상사가 심사한다." 이전 편 몰라도 됨 |
| 공감 | 5 | 강제 자율 참가, 자기한테 상 주는 상사, 연휴 근무 당첨은 직장인 공통 |
| 웃음 밀도 | 5 | 1) "Mine says no." / "No to what?" / "Yes." 2) "Totally optional! I'm taking names." 3) 별똥별이 Rae 커피에 퐁당(그림) 4) "That was my coffee." 5) 우승자는 심사위원 본인, BOSS 덮개(그림) 6) "Second place works Christmas Eve!" 7) "Yay..." + 별이 찡그린 얼굴(그림) 8) 버튼 |
| 애니메이션 | 5 | LOOK 2, ACT 10개 이상, 투샷 / 클로즈업 / OTS / 인서트(스웨터 별, 머그) / 와이드, 가로지르는 움직임 2번, 시차 카메라, shotlint 0 |
| 영어가 자연스러운가 | 5 | "Totally optional", "I'm taking names", "That was my coffee", "works Christmas Eve" 모두 일상 말 |
| 아는 사람만 아는 문화 코드 | 4 | 어글리 스웨터 대회는 미국·캐나다·영국(Christmas jumper day) 공통. 다른 나라 시청자도 그림으로 이해 |
| 댓글 거리 | 4 | "SPARKLE OR NO?" 양자택일, 내 회사 상사 이야기, 크리스마스이브 근무 경험 |
| 반복 금지와 움직임 | 5 | 결말 종류: 상사 승리 + 무표정 확인(18화는 따뜻한 반전, 17화는 물건 반전). 의상이 바뀐 첫 편. 움직임: 별똥별, 덮개 낙하, 별 재배열 |

- 합계 53/55 (작가님 기준표 40점 환산 38.5). 4점 미만 없음. 진행.
- 가장 큰 위험: 별이 찡그린 얼굴로 바뀌는 그림이 작으면 안 읽힘. 대책: Pip 스웨터 인서트(별 얼굴이 화면 높이 30% 이상), 별이 하나씩 미끄러져 자리를 바꾸는 소리.
- 썸네일 각도: Pip 크게, 눈물 맺힌 억지 웃음 + 찡그린 별 스웨터, 문구 "SHE LOST TO THE BOSS?!" 류. yt-package로 확인.
- 유튜브 제목 후보(제목 규칙: "200"은 첫 대사와 0초 꼬리표에 있다):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 4 The Replacement | My sweater had 200 real stars and still lost to the boss | 81.4 STRONG (채택) |
  | 2 Negative Command | Never enter an ugly sweater contest with 200 real stars | 80.2 STRONG |
  | 2 Negative Command | Never enter an ugly sweater contest your boss judges | 52.2 OK |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 투샷(얼굴 크게): Pip 활짝 웃음, 빨간 스웨터의 금빛 별자리가 반짝, "200 REAL STARS" 꼬리표. 옆에 Rae 무표정, 초록 스웨터에 흰 "NO". 뒤 배너 "UGLY SWEATER CONTEST". 아래 흐린 장식 공과 선물 상자 |
| L1 | PIP | `[excited, bouncy]` | Ugly sweater contest! / Mine has two hundred real stars! | Pip이 가슴을 편다(ACT pop), 별이 반짝(반짝 소리) |
| L2 | RAE | `[flatly]` | Mine says no. | Rae 클로즈업 |
| L3 | PIP | `[curious]` | No to what? | Pip 클로즈업, 고개 갸웃 |
| L4 | RAE | `[flatly]` | Yes. | Rae OTS |
| L5 | MAGS | `[bright, chirpy announcer]` | Holiday contest! Totally optional! / I'm taking names. | MAGS 클로즈업, 클립보드 레이저 |
| L6 | PIP | `[gasps, eager]` | Pick me! Watch this! | Pip이 스웨터 술을 당긴다 |
| — | | | | 와이드: 별똥별이 스웨터에서 튀어나와 화면을 가로질러 Rae의 머그에 퐁당(쉭, 지글). 장식 공 와이프 |
| L7 | RAE | `[flatly, unimpressed]` | That was my coffee. | 머그 인서트, 김이 반짝 |
| L8 | MAGS | `[dramatic, drumroll voice]` | And the winner is... / me! | 위에서 빨간 "BOSS" 뜨개 덮개가 MAGS에 떨어진다(뿅), 전구 반짝 |
| L9 | PIP | `[outraged squeak]` | But you're the judge! | Pip 클로즈업, 놀람 |
| L10 | MAGS | `[cheerful]` | And the judge loves it! / Second place works Christmas Eve! | MAGS 클로즈업, 푸시 인 |
| L11 | PIP | `[forced cheer, voice cracking]` | Yay... | Pip 억지 웃음 + 눈물. 스웨터 인서트: 별이 미끄러져 찡그린 얼굴로 바뀐다 |
| L12 | RAE | `[flatly]` | That's why mine says no. | 끝 장면: 첫 프레임 같은 투샷, Rae 무표정, Pip 별 찡그림. 엔드 카드 2.5초와 "SPARKLE OR NO?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM19_ugly_sweater.md vm19-ugly-sweater`

## 3. 숨긴 장치와 줄기

- 시즌 줄기 "이달의 직원": 계산대 옆 "EMPLOYEE OF THE MONTH" 액자에 오늘도 MAGS 사진.
- Pip 스웨터 별자리는 진짜 별자리(오리온 띠가 보인다). 별똥별이 빠진 자리는 끝까지 비어 있다.
- 반복 장치: MAGS의 영업 말투, Rae의 무표정 한마디, Pip의 감탄.

## 4. 게시 문구 (`channel/ig/posts/vm19-ugly-sweater.txt`)

```
Sparkle or no? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. It's the holiday ugly sweater contest, and the boss is the judge.

Void Mart, episode 19.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: SPARKLE OR NO?
- 첫 댓글: Sparkle or no?
