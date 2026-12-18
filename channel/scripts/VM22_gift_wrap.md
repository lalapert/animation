# Void Mart 22화 *Gift Wrap* (12/19 토 10:00 KST, 미국 12/18 금 저녁 8시(동부). length_test: current, 목표 40~45초, 엔드 카드 2.5초 포함)

한 줄: 크리스마스 주간, Pip의 "FREE GIFT WRAP" 코너. 단골 Dennis가 계산대에 작은 블랙홀을 올려놓는다. "Can you gift-wrap a black hole? It's for my ex." Pip은 신나서 포장지를 덮지만 포장지가 통째로 빨려 들어간다. 더 큰 롤도, MAGS의 9.99달러짜리 프리미엄 포장지도 사라진다. "He said he needed space." Pip까지 끌려 들어가자 Rae가 빈 상자를 던져 덮고, 상자는 반짝이는 작은 정육면체로 구겨진다. Pip이 리본을 붙인다. "He's gonna love it!" "Briefly." 끝: 뒤 벽의 "DAYS SINCE LAST INCIDENT" 판이 날아와 선물 속으로 빨려 들어간다.

Hypothesis: 0초부터 큰 물건(블랙홀에 빨려 가는 포장지)과 그걸 잡아당기는 Pip의 몸이 함께 움직이면 정지 화면처럼 보이지 않는다(검토 세션 12/18 첫 0.5초 큰 움직임 규칙).

- 손님은 Dennis(5, 9, 18화의 민달팽이 단골). 팔이 짧고 물건을 들지 않으므로 이 편에서는 손을 쓰지 않는다.
- length_test: current. 40~45초.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 첫 프레임(규칙 14): Pip이 크게, 포장지 롤을 두 손으로 잡고(팔에 붙은 손) 블랙홀과 줄다리기. 포장지 끝이 소용돌이로 빨려 들어간다. 오른쪽 Dennis. 아래 띠: 계산대 앞 "FREE GIFT WRAP" 판과 포장된 선물 상자들(선명, 캐스트 평면). 첫 대사 0.12초.
- 검토 세션(12/18) 4가지:
  1. 0.5초 안에 Pip이 블랙홀 쪽으로 끌려갔다 되당긴다(몸 전체가 움직임), 포장지가 펄럭이며 빨려 들어감, 블랙홀 원반이 돈다.
  2. 1.9초 무렵 블랙홀 인서트로 컷(3초 전 프레이밍 변화).
  3. 프레임 0: 인물(Pip, Dennis)과 블랙홀이 화면을 채움. 아래 4분의 1에 선명한 판, 선물 상자, 손.
  4. 전환 장면(PULL, BOX 던지기)에서 Pip 화면 높이 40% 이상.
- 혼자 서는 편(규칙 16): 첫 대사가 설정 전부를 말한다(블랙홀을 전 애인 선물로 포장해 달라).
- 제목의 "gift-wrap", "black hole", "ex"는 모두 첫 대사에 있다.
- 규칙 15: 펀치라인마다 말하는 인물 클로즈업. 가장 큰 펀치라인("He said he needed space.")에 줌인.
- 카메라·깊이·조명(CAMERA_LIGHTING.md): 21화와 같은 핀홀 시차, 깊이 4층(벽 / 줄전구 / 인물·계산대·블랙홀 / 흐린 소품), 그림 2프레임마다, 차가운 위 테두리 빛, 블룸(블랙홀 강착원반, MAGS 눈), 비네트, 그레인. 컷에서 포장지 와이프.
- Look 2: `TL.LOOK = 2`, ACT 12개 이상, 화면을 가로지르는 움직임 2번(포장지 롤이 풀리며 화면을 가로질러 블랙홀로, Rae가 던진 상자가 화면을 가로질러 블랙홀 위로).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 0초: Pip이 포장지를 붙잡고 끌려가는 중, 계산대 위 블랙홀이 포장지를 삼키고 있다. 소리 없이도 "뭐지?" |
| 설정이 한 줄로 이해되는가 | 5 | "전 애인 선물로 블랙홀을 포장해 달라." 앞 편 몰라도 됨 |
| 공감 | 5 | 연말 무료 선물 포장 코너, 포장지가 모자람, 전 애인에게 주는 복수 선물 |
| 웃음 밀도 | 5 | 1) "It's for my ex." 2) "Nobody has. They're all in there." 3) 덮은 포장지가 쏙 빨려 들어감(그림) 4) MAGS "It also disappears!" 5) "He said he needed space." 6) "Respect." 7) Pip이 끌려가 머리카락이 블랙홀로 날림(그림) 8) 상자가 작은 정육면체로 구겨짐(그림) 9) "Briefly." 10) 사고 판이 날아가 빨려 들어감(그림) |
| 애니메이션 | 5 | LOOK 2, ACT 12개 이상, 투샷 / 클로즈업 / OTS / 인서트(블랙홀, 상자) / 미디엄 와이드, 가로지르는 움직임 2번, 시차 카메라, shotlint 0 |
| 첫 장면 약속 | 5 | 첫 프레임의 블랙홀 포장이 끝까지 중심: 포장지 → 더 큰 롤 → 프리미엄 포장지 → Pip → 상자 → 리본 → 사고 판 |
| 영어가 자연스러운가 | 5 | "Can you gift-wrap a black hole?", "He said he needed space.", "Use a box.", "Briefly." 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 선물 포장, 전 애인, "I need space" 이별 말은 어디서나 통함 |
| 끝 버튼과 반복 재생 | 4 | "Briefly." 뒤 사고 판이 빨려 들어가며 블랙홀이 아직 살아 있음을 보여 줌. 첫 장면의 빨려 들어가는 그림으로 되돌아감 |
| 댓글 거리 | 5 | "SWEET GIFT OR REVENGE?" 양자택일, 각자의 전 애인 선물 이야기 |
| 반복 금지와 움직임 | 5 | 결말 종류: 물건이 물건을 삼키는 그림 버튼(21화는 변신 개그, 20화는 따뜻한 미스터리). 동물 개그 아님. 움직임: 포장지 빨려 들어감, Pip 끌려감, 상자 던지기, 판 날아감 |

- 합계 54/55. 4점 미만 없음. 진행.
- 미국식과 영국식: "gift-wrap", "ex", "Respect." 둘 다 통함.
- 가장 큰 위험: 블랙홀이 작은 검은 공처럼 보여 읽히지 않음. 대책: 기울어진 주황·분홍 강착원반, 빛 휘는 고리, 블룸, 포장지가 나선으로 빨려 들어가는 줄무늬, 첫 대사에 "black hole".
- 썸네일 각도: Pip 크게(gasp), 포장지를 붙잡고 블랙홀 쪽으로 끌려가는 얼굴, 오른쪽 아래 빛나는 블랙홀에 리본. 문구 "HE NEEDED / SPACE" (/yt-package 94/100, 지난 10편 문구와 겹치지 않음).
- 유튜브 제목 후보("gift-wrap", "black hole", "ex"는 첫 대사):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never gift-wrap a black hole for your ex | 52.2 OK |
  | 2 Negative Command | Never gift-wrap a black hole for your ex at 3am | 81.4 STRONG ("3am"은 화면에 없음, 버림) |
  | 2 Negative Command | Never offer free gift wrap to a guy with a black hole | 54.6 OK |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 투샷(인물 크게): 왼쪽 Pip이 포장지 롤을 두 손으로 붙잡고 끌려갔다 되당긴다(0.5초 안), 포장지 끝이 계산대 위 블랙홀로 빨려 들어간다. 오른쪽 계산대 위 Dennis. 아래: "FREE GIFT WRAP" 판, 포장된 선물 상자. 빨아들이는 바람 소리 |
| L1 | DENNIS | `[cheerful, polite]` | Hi! Can you gift-wrap a black hole? / It's for my ex. | 1.9초 블랙홀 인서트(포장지 나선)로 컷, 다시 Dennis 쪽 투샷 |
| L2 | PIP | `[gasps, thrilled]` | Ooh! I've never wrapped a black hole! | Pip 클로즈업, 눈 반짝(ACT pop) |
| L3 | RAE | `[flatly]` | Nobody has. / They're all in there. | Rae 클로즈업, 홀짝 |
| — | | | | 미디엄: Pip이 포장지 한 장을 블랙홀 위에 덮는다. 쏙(슬러프) 빨려 들어가 사라진다. 그림 개그 |
| L4 | PIP | `[determined, chipper]` | Okay! More paper! | Pip이 큰 롤을 던지고, 롤이 풀리며 화면을 가로질러 블랙홀로 빨려 들어간다(가로지르기 1) |
| L5 | MAGS | `[bright, chirpy salesman]` | Premium paper, nine ninety-nine! / It also disappears! | MAGS 클로즈업, 금색 포장지 홀로그램과 가격표 |
| L6 | PIP | `[sweet, curious]` | Aw. Does he like space? | Dennis 어깨 너머 Pip(OTS) |
| L7 | DENNIS | `[sweetly, a little too sweet]` | He said he needed space. | Dennis 클로즈업, 천천히 밀어 들어감(가장 큰 펀치) |
| L8 | RAE | `[deadpan]` | Respect. | Rae 클로즈업, 머그를 살짝 든다 |
| — | | | | 미디엄 와이드: Pip이 리본을 들고 다가가다 블랙홀 쪽으로 미끄러진다. 머리카락과 조끼가 블랙홀로 날린다 |
| L9 | PIP | `[yelping, panicked]` | Rae! It's pulling me in! | Pip 화면 높이 40% 이상 |
| L10 | RAE | `[bored]` | Use a box. | Rae가 빈 상자를 던진다. 상자가 화면을 가로질러 블랙홀 위로(가로지르기 2), 쿵. Pip이 풀려난다 |
| — | | | | 상자 인서트: 상자가 구겨지며 반짝이는 작은 정육면체가 된다. Pip의 손(소매째)이 리본을 붙인다 |
| L11 | PIP | `[triumphant]` | Ta-da! Free gift wrap! | Pip 클로즈업, 정육면체를 든다 |
| L12 | DENNIS | `[delighted]` | He's gonna love it! | Dennis 클로즈업 |
| L13 | RAE | `[deadpan]` | Briefly. | Rae 클로즈업, 홀짝. 끝 장면: 뒤 벽 "DAYS SINCE LAST INCIDENT" 판이 날아와 선물 속으로 빨려 들어간다. 엔드 카드 2.5초와 "SWEET GIFT OR REVENGE?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM22_gift_wrap.md vm22-gift-wrap`

## 3. 숨긴 장치와 줄기

- 이번 편은 줄기 없음(SEASON1 §4 22화). 반복 장치: Dennis 단골, MAGS의 영업 말투, Rae의 한 단어 대답, "DAYS SINCE LAST INCIDENT" 판.
- 계산대 옆 "EMPLOYEE OF THE MONTH" 액자에 오늘도 MAGS 사진.

## 4. 게시 문구 (`channel/ig/posts/vm22-gift-wrap.txt`)

```
Black hole for your ex: sweet gift or pure revenge? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. A customer wants a black hole gift-wrapped for his ex.

Void Mart, episode 22.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: SWEET GIFT OR REVENGE?
- 첫 댓글: Sweet gift or revenge?

## 5. Sound and music

- 효과음: 빨아들이는 바람(새로), 포장지 바스락(새로), 슬러프(새로), 상자 쿵(새로), 휙(whoosh), 반짝(sparkle), 홀짝(sip), 뿅(boing), MAGS 모터(mags_servo), 홀로그램(holo), 받기(catch), 꿀꺽(gulp).
- 음악(tools/score.py, seed 22): 밝은 테마, 빨려 들어갈 때 하강, MAGS 징글, "space" 뒤 잠깐 멈춤, 상자 쿵에 코드 히트, 끝 버튼.

## 6. 제작하며 고친 것

- FREE GIFT WRAP 간판을 선물 상자들이 가림 → 상자를 낮추고 작게.
- 리본이 블랙홀 핵 위로 지나가 사탕막대처럼 보임 → 리본을 블랙홀보다 먼저 그려 원반·핵 아래로 사라지게.
- 선물 태그가 뒤집혀 보임 → 회전 범위를 줄임.
- 블랙홀이 토성처럼 읽힘 → 핵 위아래로 휘어진 빛 고리(렌즈 호)를 넣음.
- 첫 0.5초 움직임이 약함 → Pip의 줄다리기 당김을 키우고 Dennis가 "Hi!"에 깡충 뜀.
- "Use a box." 상자가 Rae 얼굴을 가림 → 상자와 손을 내림.
- MAGS 홀로그램 롤이 "PREMIUM" 글자를 가림 → 아래로 옮김.
- BOX 인서트가 작음 → 확대, 상자를 키움. Pip 가슴의 상자가 손에 묻힘 → 상자를 크고 낮게.

## 7. 결과

- 길이 42.58초(엔드 카드 포함, length_test: current), -14.0 LUFS, TP -3.6, 검은 프레임 없음, STT 13/13(그 밖에 Pip의 [gasps], 끝 버튼 효과음만), 한국어 0, check ALL PASS, 목소리 여유 최저 10.6 dB(L5).
- look2_audit 1281프레임(리그-프레임 3588) 실패 0, shotlint ok, LOOK 2. 와이프 2번(MAGS CU, PULL).
- 첫 3초: 0초부터 Pip이 포장지 줄다리기로 끌려가고 Dennis가 뜀(0.25초에 위치가 확연히 바뀜), 1.75초에 블랙홀 CU로 컷.
- 첫 프레임: 왼쪽 Pip(gasp)과 빨간 줄무늬 포장지, 가운데 블랙홀과 "BLACK HOLE" 카드, 오른쪽 Dennis, 아래 4분의 1에 FREE GIFT WRAP 간판과 포장된 선물 상자.
- CAMERA_LIGHTING §5:
  - 들어간 것: 평면 카메라, 전경 흐림 소품, 블랙홀 빛 블룸, 그레인, k2Shade 그림자와 테두리 빛, 와이프 2번, 컷마다 프레이밍 교대.
  - 안 들어간 것: 블랙홀 보랏빛이 인물에 비치는 색 조명(PULL에서 빛 번짐만).
  - 확인: 완성본 시트 1초 간격, 0~3초 시트, 13·26·27.5·32.5·41초 확대, 자막 위치.
- 다음 편으로 넘김: 13초 "Okay! More paper!" 자막이 FREE GIFT WRAP 간판 일부를 가림, 줄다리기 포장지 줄이 일부만 읽힘, PULL에서 금색 줄이 블랙홀 뒤에 숨음, OPEN에서 Rae 머리카락이 오른쪽 가장자리에 조금 잘림, 상자 구겨짐이 덜 보임, BOX 인서트 대부분이 흐린 배경, 블랙홀이 여전히 토성처럼 보일 수 있음.
