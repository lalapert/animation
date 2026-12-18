# Volt Labs 22화 *Mind Swap* (12/20 일 10:00 KST = 미국 토요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: 실험실. Vera가 은색 헬멧을 머리에 쾅 씌우며 뛰어오른다. 옆의 Cleo도 이미 헬멧을 쓰고 있다. "Mind swap helmets! Let's trade brains!" "Hard pass." Vera는 등을 돌리며 "Okay. Just don't press the big red button." Cleo의 엄지가 리모컨 빨간 버튼을 누른다. 번개, 두 몸이 튀어 오르고 머릿속 빛 두 개가 서로 자리를 바꾼다. 이제 Cleo 몸의 Vera는 아무리 신나도 목소리가 납작하고("It worked. Yay." "Why do I sound so bored?"), Vera 몸의 Cleo는 무표정한 얼굴로 고함친다("That's my voice. You're welcome."). "This is me screaming." "I'M WHISPERING." 바람에 Cleo 몸의 머리가 날린다. 주먹을 흔들며 납작한 "Mwah. Ha. Ha." "TERRIFYING. ALSO, YOUR BACK HURTS." "Swap us back. Now." 다시 번개. 제 몸으로 돌아온 Vera: "Yes! My body! My voice!" 그런데 머리가 보라색이고 Cleo 머리는 금발이다. "My hair is purple! Swap it back!" 금발 Cleo가 버튼 위에 엄지를 올린 채: "Hard pass."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- **첫 프레임(항목 14, 17)**: 0프레임부터 헬멧이 Vera 머리 위에서 떨어지고 Vera가 뛰어오른다(화면에서 가장 큰 Vera 몸이 0.5초 안에 위아래로 움직임). 오른쪽 Cleo는 헬멧을 이미 쓰고 무표정, 손에 빨간 버튼 리모컨. 둘 사이 칠판(THE PLAN, PAY RENT 동그라미 2개). 아래 1/4은 실험대 앞판의 VOLT LABS 간판과 테이프로 붙인 "MIND SWAP v1" 종이 표지(선명), 흐린 플라스크는 모서리만. 첫 대사 0초 시작.
- **리뷰 메모 반영(VL21)**: (1) 3.0초 전에 첫 컷("trade"에서 Vera CU로). (2) 0프레임이 비지 않게(인물 둘, 헬멧, 칠판, 앞판 글씨). (3) 큰 물체가 0.5초 안에 움직임(점프와 헬멧 낙하, ACT pop). (4) 전환 와이프의 주인공은 화면 높이 40% 이상의 번개. (5) Cleo 자막 상자는 Vera와 같은 어두운 상자(plates()). (6) 첫 2초는 그림 훅: 헬멧이 떨어지며 번쩍이는 안테나.
- 길이: **length_test: current**. 40~42초(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`, 첫 단어 0.3초 이내, CUT1 < 3.0을 확인한다.
- **목소리는 몸을 따른다**: 바뀐 뒤 Cleo 몸은 Cleo 목소리(Vera의 마음이 신나려 애쓰지만 납작), Vera 몸은 Vera 목소리(Cleo의 마음이라 무표정한데 크게 고함). eleven_v4 태그로 연기를 지시한다. 자막 색도 목소리(몸)를 따른다. 누구 마음인지는 헬멧 꼭대기 전구 색으로 보여 준다(Vera 마음 = 라임, Cleo 마음 = 라벤더, 바뀌면 전구 색도 바뀜).
- 제목 규칙: 제목의 "swap brains"는 첫 대사 "trade brains"와 헬멧, "deadpan assistant"는 0프레임 Cleo, "20 seconds"는 바뀐 채 지내는 시간(약 20초, timeline.py가 확인).
- **항목 15**: 펀치라인마다 주인공이나 개그 물건(헬멧, 리모컨 버튼)이 화면 높이 40% 이상. 와이드는 설정용(OPEN)과 번개 직후 둘(BLAST, BACK)뿐.
- **Look 2 + 카메라·조명(CAMERA_LIGHTING, VL18 실험실 엔진)**: `TL.LOOK = 2`, `TL.ACT` 8개 이상. 네 층(실험실 벽과 칠판 420, 매달린 등·전선·테슬라 코일 140, 인물 0, 흐린 앞 플라스크 −300). 차가운 위 림, 따뜻한 키, 헬멧 전구·번개만 블룸, 그레인. 같은 프레이밍 연속 최대 둘. 와이프 2번(번개).
- 개그 물건: 은색 콜랜더 헬멧 두 개(안테나, 전구) + Cleo의 빨간 버튼 리모컨. Cleo는 원래 "뭐가 되나 보려고 빨간 버튼을 누르는" 캐릭터라 "누르지 마"가 곧 누르라는 말.
- 몸 규칙: 실험대가 허리 아래를 가린다. 손은 모두 팔째로(리그의 팔). 헬멧은 머리 그룹 안에서 그려 머리와 함께 움직인다.
- 다른 편과 겹치지 않게: 발명품은 **마음 바꾸는 헬멧**(처음, 8화 복사기·12화 로봇·13화 거울·18화 클론과 다름: 몸을 늘리지 않고 바꿈). 결말은 **흔적이 남고 조수가 고쳐 주길 거절(첫 대사 콜백)**: 머리색이 바뀐 채 "Hard pass." 17~21화 결말(돌봄 대상, 권력 이동, 방치된 반복, 무기가 아침 식사, 계획이 빚을 지움)과 다름. 장소: 실험실(21화 층계참 다음이라 집으로 돌아옴).
- 동물: 없음(21화도 없음).
- 그림체: 시즌 1 그대로(lab.js 리그, styleA 아님). 헬멧, 번개, 머리색 바뀜은 film.js에서 그린다.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 0프레임부터 헬멧이 떨어지고 Vera가 뛰어오르며 안테나가 번쩍. 옆에 헬멧 쓴 무표정 Cleo와 빨간 버튼. 소리 없이도 "뭔가 바꾸는 기계"가 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자와 무표정 조수가 몸을 바꾼다" |
| 공감 | 4 | 동료 몸으로 하루 살기, 남의 목소리로 말하기. 누구나 상상해 본 것. 직접 겪는 일은 아니라 4 |
| 웃음 밀도 | 5 | 1) 헬멧 쾅(그림) 2) "Hard pass." 3) "don't press the big red button" → 바로 누름 4) "It worked. Yay." 납작 5) "That's my voice. You're welcome." 고함 6) "This is me screaming." 7) "I'M WHISPERING." 바람(그림) 8) 납작한 "Mwah. Ha. Ha." + 주먹(그림) 9) "Also, your back hurts." 10) 보라 머리(그림) 11) "Hard pass." 콜백 |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 12개 이상, CU·인서트(버튼)·줌인·OTS, 네 층 깊이, 번개 와이프 2번, 점프와 튕김 두 번, shotlint 경고 0 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 대사 "trade brains"가 바로 실행되고, 2번 대사 "Hard pass."가 마지막 줄로 돌아온다. 헬멧과 버튼이 처음부터 끝까지 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Hard pass.", "You're welcome.", "Swap us back. Now." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 몸 바꾸기(Freaky Friday류)는 만국 공통, 빨간 버튼도 |
| 끝 버튼과 반복 재생 | 5 | "Hard pass."가 2초 때 대사와 같은 말이라 처음으로 돌아가면 다시 맞물림. 바뀐 머리색은 다시 보면 보이는 장치 |
| 댓글 거리 | 5 | "SWAP OR STAY?": 동료와 하루 몸을 바꿀지. 누구와 바꾸고 싶은지 댓글로 |
| 반복 금지와 움직임 | 5 | 발명품: 마음 바꾸는 헬멧(처음). 결말: 흔적이 남고 조수가 거절, 17~21화와 다름. 동물 없음. 움직임 비트 넷(점프와 헬멧, 번개에 튕김, 고함 바람, 주먹 흔들기) |

- 합계 54/55, 4점 미만 없음. 진행.
- 미국·영국 모두 통한다.
- 가장 큰 위험: 누가 누구 마음인지 헷갈림. 대책: 헬멧 전구 색이 마음을 따라 바뀌고, 번개 때 빛 두 개가 서로 머리로 건너간다. 대사가 바로 설명("Why do I sound so bored?" "That's my voice.").
- 둘째 위험: 고함 대사가 무표정하게 안 들림. 대책: Vera 목소리에 `[shouting at full volume, bored and flat]`, 안정도 그대로, 들어 보고 한 번까지 다시.
- 썸네일 각도: Cleo 몸의 Vera(무표정한데 주먹을 든 Cleo)와 고함치는 Vera 몸(입 크게, 무표정 눈). 헬멧 둘, 전구 색. 글자는 /yt-package로 정한다(최근 10개 표지와 안 겹치게).
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never swap brains with your deadpan assistant for 20 seconds | 81.4 (채택: trade brains는 첫 대사, 바뀐 채 약 20초) |
  | 2 Negative Command | Never press the red button on 2 mind swap helmets | 80.2 |
  | 2 Negative Command | Never swap brains with your deadpan assistant | 52.2 (숫자가 없어 구체성 낮음) |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (TWO, 실험실).** 헬멧이 위에서 떨어져 Vera 머리에 쾅, Vera가 뛰어올랐다 착지(ACT pop). 오른쪽 Cleo 헬멧 쓰고 무표정, 손에 리모컨. 뒤 칠판 PAY RENT 동그라미 2개. 앞판 VOLT LABS, "MIND SWAP v1" 종이 |
| L1 | VERA | `[excited, loud]` | Mind swap helmets! / Let's trade brains! | "trade"에서 VERA_CU(laugh, 안테나 불꽃) |
| L2 | CLEO | `[deadpan, flat]` | Hard pass. | CLEO_CU(ACT tilt) |
| L3 | VERA | `[sly, sing-song, teasing]` | Okay. Just don't press / the big red button. | VERA_MED(scheme, 등을 돌리며 곁눈질, ACT turn) |
| — | | | | BUTTON 인서트: Cleo의 장갑 엄지가 빨간 버튼 위에, 꾹. 이어서 번개가 화면을 세로로 가르는 와이프 |
| — | | | | BLAST (TWO): 두 몸이 튀어 올랐다 떨어짐(ACT shake), 빛 두 개가 머리 사이를 건너고, 전구 색이 바뀜, 연기 작은 퍼프 |
| L4 | CLEO | `[completely flat monotone, trying to sound thrilled]` | It worked. Yay. | BLAST 유지. Cleo 몸이 주먹을 천천히 듦(무표정) |
| L5 | CLEO | `[flat, puzzled]` | Why do I sound / so bored? | CLEO_CU2(ACT tilt) |
| L6 | VERA | `[shouting at full volume, bored and flat]` | That's my voice. / You're welcome. | VERA_PUSH(cool, 반쯤 감은 눈, 팔 늘어뜨림, 줌인) |
| L7 | CLEO | `[flat monotone, trying hard to yell]` | This is me / screaming. | CLEO_MED(팔을 휘두름, 얼굴은 무표정, ACT pop) |
| L8 | VERA | `[shouting very loudly, deadpan]` | I'm whispering. | TWO_WIND: 고함에 바람, Cleo 몸 머리와 플라스크가 흔들림, 카메라 흔들림 |
| L9 | CLEO | `[flat, slow, one syllable at a time]` | Mwah. Ha. Ha. | CLEO_MED2: "Ha"마다 주먹을 흔듦, 얼굴은 그대로 |
| L10 | VERA | `[shouting, flat]` | Terrifying. / Also, your back hurts. | OTS_VERA(Cleo 몸 어깨 너머 Vera 몸, ACT lean) |
| L11 | CLEO | `[flat, urgent]` | Swap us back. / Now. | CLEO_PUSH: 버튼 꾹. 번개 와이프 |
| — | | | | BACK (TWO): 다시 튀어 오름, 빛이 제자리로, 전구 색 원래대로. 그런데 머리색이 서로 바뀜(Vera 라벤더, Cleo 금발) |
| L12 | VERA | `[relieved, triumphant, loud]` | Yes! My body! / My voice! | VERA_CU2(laugh, 두 팔 번쩍) |
| L13 | VERA | `[horrified]` | My hair is purple! / Swap it back! | VERA_MED2(fluster, 손으로 보라 머리를 집음, ACT shake) |
| L14 | CLEO | `[deadpan, a little pleased]` | Hard pass. | END (TWO): 금발 Cleo(smug), 엄지는 버튼 위. 엔드 카드, SWAP OR STAY? |

- 목소리: Vera, Cleo 둘. 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 테이프 종이 "MIND SWAP v1" 아래 작은 글씨 "(v0 swapped the toaster)". 칠판 THE PLAN 그대로.
- 줄기: PAY RENT 동그라미 2개(21화 리셋 뒤, LAB_SERIES 107행). 바뀐 머리색은 이 편에서만(다음 편은 원래대로).

## 4. 게시 문구

```
Swap brains with your coworker for a day, or stay put? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she swaps brains with her assistant using two mind swap helmets.

Volt Labs, episode 22.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: SWAP OR STAY?
- 첫 댓글: Swap or stay?
- 훅 카드: 없음
- 유튜브 제목: Never swap brains with your deadpan assistant for 20 seconds | Volt Labs Ep 22 #shorts
- 표지 문구: /yt-package로 정한다

## 5. Sound and music

- 배경: 실험실 웅웅(lab_hum). 헬멧 쾅(clank), 안테나 지지직(fizz), 버튼(blip), 번개(zap), 연기(puff), 전구 바뀜(sparkle), 고함 바람(whoosh), 옷 스침(cloth), 플라스크 덜컹(clank 작게), 착지(flop). 모두 앞 편에서 복사, 새 효과음 없음.
- 음악(tools/score.py, seed 22): 테마 0초~L3, 버튼 직전 멈춤, 바뀐 동안 낮고 납작하게, 되돌림에서 다시, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- 첫 스틸에서 페이지가 멈춤: 단어 신호 "L9:mwah"가 없음 → 실제 단어 "L9:mwa"로.
- 헬멧 전구 빛이 엉뚱한 자리에 크게 그려짐(K2 층이 기울임을 넣음) → 빛 위치를 변환 행렬 전체로 저장.
- 0프레임에 Vera 헬멧이 K2 상자에 잘려 안 보임 → 떨어지는 높이를 −110으로, 상자 위쪽을 −500/−420으로 넓힘.
- OPEN에서 Vera 왼쪽이 화면 끝에 잘림 → 카메라를 [545, 1030, 1.3, 1.4]로.
- "MIND SWAP v1" 표지 글자가 종이를 넘치고 청록 플라스크에 가려짐 → 종이를 (700, 1636) 250×84로, 글자 28/16. 와이드 샷마다 읽힘.
- 표지 글자 "MY HAIR IS / PURPLE?!"이 4단어 → "MY HAIR'S / PURPLE?!".

## 7. 결과

- 길이 41.73초(엔드 카드 2.5초 포함, length_test: current), -13.9 LUFS, TP -2.9, LRA 3.8, 검은 프레임 없음, STT 14/14, 한국어 0, final_check ALL CHECKS PASS. STT가 L4를 "It, it worked"로 들음(통과).
- look2_audit 1255프레임(리그-프레임 2340) 실패 0, shotlint ok, LOOK 2. 와이프: 번개 두 번(8.44초, 28.84초), 화면 높이 전체.
- 첫 3초: 0~0.5초에 Vera가 뛰고 헬멧이 떨어짐(가장 큰 물체). 1.88초에 Vera CU로 컷.
- 첫 프레임: 왼쪽 팔 든 Vera와 머리 위 헬멧, 오른쪽 헬멧 쓴 Cleo와 리모컨, 콘솔, 칠판과 창문. 아래 25%에 VOLT LABS 간판과 "MIND SWAP v1 (v0 swapped the toaster)" 표지(읽힘), 흐린 플라스크. 첫 줄 "Mind swap helmets! Let's trade brains!" 0초 시작.
- Cleo 자막 상자: plates()가 화자와 상관없이 같은 어두운 상자. Cleo 줄에서 Vera와 같은 상자 확인.
- 웃음 셋 이상: "It worked. Yay." 납작, "This is me screaming." / "I'm whispering."에 방 안 바람(보이는 웃음), 주먹과 "Mwah. Ha. Ha.", "Also, your back hurts.", 보라 머리(보이는 웃음), "Hard pass." 콜백.
- 엔드 카드 "TOMORROW: VOID MART"(41.5초부터): 헬멧 윗부분만 덮고 얼굴은 보임.
- 표지 `channel/thumbs/vl22-mind-swap.jpg` "MY HAIR'S / PURPLE?!"(PURPLE 강조, 최근 10개와 안 겹침): 보라 머리로 당황한 Vera와 금발로 바뀐 득의양양 Cleo, 전구 색도 바뀜. 게시 문구 `channel/ig/posts/vl22-mind-swap.txt`, postlint READY, hook 81.4 STRONG, yt-package 98/100, 첫 댓글 "Swap or stay?".
- 다음 편으로 넘김: 24초 OTS 어깨가 오른쪽 아래 라벤더/흰 덩어리로 보임, 8초 버튼 인서트에서 Cleo 얼굴이 잘리고 엄지 누름이 덜 분명함, 0프레임에 전구 빛이 떨어지는 헬멧 위에 떠 있음(0.24초 뒤 맞음), 표지에서 자물쇠로 뻗은 팔이 어색하게 교차.
