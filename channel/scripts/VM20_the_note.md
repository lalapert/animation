# Void Mart 20화 *The Note* (12/15 화 10:00 KST, 미국 12/14 월 저녁 8시(동부). length_test: current, 목표 40~45초, 엔드 카드 2.5초 포함)

한 줄: 직원은 Pip과 Rae 둘뿐인데 Pip이 노란 포스트잇 "YOU'RE DOING GREAT."를 받는다. Pip은 감동해서 울고, Rae는 "Not me." MAGS도 아니다("손이 없음. 포스트잇은 세일 중"). Rae의 머그는 누가 또 채워 놨고 쪽지가 붙어 있다. Pip이 STAFF ONLY 문에 답장을 붙이고 노크하자 문의 작은 창구에서 노란 종이비행기 답장이 날아온다. 끝: Rae 등에도 쪽지 "YOU TOO, RAE." Rae: "...Not me."

Hypothesis: a store video or record reveals a secret about the staff

- 이 편의 기록은 **쪽지**다. 16화는 CCTV 화면(영상 기록)이 "직원 2명인데 3명"을 보여 줬고, 20화는 손글씨 쪽지(종이 기록)가 같은 비밀을 보여 준다. 셋째 점원의 정체는 밝히지 않는다(27화).
- length_test: current. 40~45초.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 7화, 14화, 16화, 17화, 18화, 19화: 첫 프레임에 읽히는 물건이 크게 있고 끝까지 그 물건이 중심. 이 편의 물건은 **노란 포스트잇**. 뒤 벽은 보라, 쪽지는 밝은 노랑(다른 색 계열).
- 첫 프레임(규칙 14): Pip 얼굴이 크게 정면, 감동의 눈물 + 손(팔과 함께)에 든 큰 노란 쪽지 "YOU'RE DOING GREAT." 같은 프레임 옆에 무표정 Rae와 머그(표정 대비). 위에 어두운 받침 위 글 "ONLY 2 OF US WORK HERE". 아래 30%는 흐린 앞쪽 소품 3개(컵라면, 도넛 상자, 포스트잇 묶음). 첫 대사 0.3초 안에 시작.
- 혼자 서는 편(규칙 16): 0초 화면 글 "ONLY 2 OF US WORK HERE"와 첫 대사 "Rae, only two of us work here. So who left me this note?"가 설정을 다시 말한다. 16화를 안 봐도 이해된다.
- 제목의 "2"는 0초 화면 글에, "note"는 첫 대사에 있다.
- 규칙 15: 모든 펀치라인에서 말하는 인물이나 쪽지가 화면 높이 40% 이상(클로즈업, 인서트). 와이드는 상황 설명과 가로지르는 움직임에만. 19화의 약점(와이드에서 MAGS가 작음)을 피한다: MAGS 대사는 클로즈업.
- 카메라·깊이·조명(CAMERA_LIGHTING.md): 핀홀 시차, 깊이 4층(벽 / 선반 / 인물과 계산대 / 흐린 소품), 그림 2프레임마다, 테두리 빛, 블룸(쪽지 노랑, 냉장고 불빛), 비네트, 그레인. 컷에서 노란 쪽지 와이프.
- Look 2: `TL.LOOK = 2`, ACT 8개 이상, 화면을 가로지르는 움직임 2번(Pip이 Rae 뒤를 지나 STAFF ONLY 문으로 달려감, 종이비행기를 쫓아 다시 Rae 뒤를 지나 돌아옴).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 장면 약속 | 5 | 첫 프레임의 노란 쪽지가 끝까지 중심: 쪽지 → Rae 아님 → MAGS 아님 → 머그 쪽지 → 답장 → 종이비행기 답장 → Rae 등 쪽지 |
| 끝 버튼과 반복 재생 | 5 | 끝 대사 "...Not me."가 2번째 대사로 돌아가고, 마지막 그림은 첫 프레임과 같은 투샷(이번엔 Rae가 쪽지) |
| 첫 2초 그림 훅 | 5 | 0초: 우는 Pip 얼굴 크게 + 큰 노란 쪽지, 옆 무표정 Rae, 위 "ONLY 2 OF US WORK HERE". 0.1초에 첫 대사 |
| 설정이 한 줄로 이해되는가 | 5 | "직원 둘인 가게에 누가 쪽지를 남긴다." 이전 편 몰라도 됨 |
| 공감 | 5 | 회사에서 받은 익명 칭찬 쪽지, 누가 채워 둔 커피, 칭찬받으면 무너지는 사람과 안 그런 척하는 사람 |
| 웃음 밀도 | 4 | 1) "Not me." 2) "Then definitely not me." 3) "I have no hands. But sticky notes are on sale!" 4) 커피 리필 + "drink water" 5) 노크하자 창구에서 날아오는 종이비행기 답장(그림) 6) "pen pal" / "trespasser" 7) 등 쪽지 + "...Not me." |
| 애니메이션 | 5 | LOOK 2, ACT 10개 이상, 투샷 / 클로즈업 / OTS / 인서트(쪽지, 머그) / 와이드, 가로지르는 움직임 2번, 시차 카메라, shotlint 0 |
| 영어가 자연스러운가 | 5 | "Not me.", "Then definitely not me.", "We have a pen pal!", "We have a trespasser." 모두 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 포스트잇 칭찬 쪽지, 펜팔은 어디서나 통함 |
| 댓글 거리 | 4 | "PEN PAL OR INTRUDER?" 양자택일, 누가 썼는지 추측 |
| 반복 금지와 움직임 | 5 | 결말 종류: 따뜻한 미스터리 + 무표정 부정(19화는 상사 승리, 18화는 따뜻한 반전). 16화와 다른 기록(영상 → 종이). 움직임: 달리기, 종이비행기, 쪽지 떼기 |

- 합계 53/55. 4점 미만 없음. 진행.
- 가장 큰 위험: 쪽지 글씨가 작으면 안 읽힘. 대책: 쪽지 인서트(쪽지가 화면 높이 40% 이상), 굵은 손글씨 글꼴, 노랑 위 진한 남색 글씨.
- 썸네일 각도: Pip 크게, 감동의 눈물 + 쪽지, 옆 작은 무표정 Rae. 문구 "PIP'S SECRET / FAN?!" (지난 10편 문구와 겹치지 않음, 16화 "WHO HIRED / THAT?!"와 다른 말로 같은 비밀을 가리킴).
- 유튜브 제목 후보(제목 규칙: "2"는 0초 화면 글, "note"는 첫 대사):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 16 The Verbatim Question | Only 2 of us work here, so who left me this note? | 77.8 STRONG (채택) |
  | 3 Nobody Tells You | Nobody tells you who writes the notes when only 2 of you work here | 79.3 STRONG (길고 흐림) |
  | 2 Negative Command | Never read the sticky note if only 2 people work here | 85.8 STRONG (16화 제목 "Never check the security camera if you only have 2 employees"와 같은 틀이라 버림) |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 투샷(얼굴 크게): Pip 감동의 눈물, 손에 큰 노란 쪽지 "YOU'RE DOING GREAT." 옆 Rae 무표정, 머그. 위 어두운 받침 글 "ONLY 2 OF US WORK HERE". 아래 흐린 컵라면, 도넛 상자, 탄산 캔 |
| L1 | PIP | `[tearful, moved]` | Rae, only two of us work here. / So who left me this note? | Pip이 쪽지를 들어 보인다(ACT), 코를 훌쩍 |
| L2 | RAE | `[flatly]` | Not me. | Rae 클로즈업 |
| L3 | PIP | `[sniffling, delighted]` | It says I'm doing great! | 쪽지 인서트, 글씨가 화면 가득 |
| L4 | RAE | `[deadpan]` | Then definitely not me. | Rae OTS, 홀짝 |
| L5 | PIP | `[gasps, hopeful]` | MAGS? Was it you? | Pip 클로즈업, 위를 본다 |
| L6 | MAGS | `[bright, chirpy salesman]` | I have no hands. / But sticky notes are on sale! | MAGS 클로즈업, 포스트잇 묶음 홀로그램 가격표 |
| L7 | RAE | `[flatly, a little puzzled]` | Someone refilled my coffee. / The note says drink water. | 머그 인서트: 가득 찬 커피, 노란 쪽지 "DRINK SOME WATER :)" |
| L8 | PIP | `[determined]` | I'm writing back! | Pip이 "THANK YOU!" 쪽지를 들어 보인다. 이어 와이드: Rae 뒤를 지나 STAFF ONLY 문으로 달려가 쪽지를 붙이고(탁) 세 번 노크한다(발소리) |
| — | | | | 문의 창구가 열리고 따뜻한 빛과 함께 노란 종이비행기가 날아온다(펄럭). Pip이 Rae 뒤를 지나 쫓아가 두 손으로 잡는다. 쪽지 와이프 |
| L9 | PIP | `[squealing with joy]` | We have a pen pal! | 쪽지 인서트 "YOU'RE WELCOME :)" 그리고 Pip 클로즈업 |
| L10 | RAE | `[deadpan]` | We have a trespasser. | Rae 클로즈업 |
| L11 | PIP | `[gasps]` | Rae! There's one on your back! | Pip이 Rae 어깨 너머로 삐져나온 쪽지를 가리키고, Rae가 직접 등에서 쪽지를 뗀다(찍) |
| L12 | RAE | `[flatly, secretly touched]` | ...Not me. | 쪽지 인서트 "YOU TOO, RAE." 끝 장면: 첫 프레임 같은 투샷, 이번엔 Rae가 쪽지를 들고 살짝 웃으며 채워진 커피를 마신다. 엔드 카드 2.5초와 "PEN PAL OR INTRUDER?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM20_the_note.md vm20-the-note`

## 3. 숨긴 장치와 줄기

- 시즌 줄기 "셋째 점원": 16화처럼 Rae의 커피가 또 채워져 있다. 쪽지 글씨는 모두 같은 반듯한 손글씨. 정체는 밝히지 않는다.
- 계산대 옆 "EMPLOYEE OF THE MONTH" 액자에 오늘도 MAGS 사진. "DAYS SINCE LAST INCIDENT" 판.
- 반복 장치: MAGS의 영업 말투, Rae의 무표정 한마디, Pip의 감탄.

## 4. 게시 문구 (`channel/ig/posts/vm20-the-note.txt`)

```
Pen pal or intruder? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. Only two people work here, and someone keeps leaving them notes.

Void Mart, episode 20.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: PEN PAL OR INTRUDER?
- 첫 댓글: Pen pal or intruder?
