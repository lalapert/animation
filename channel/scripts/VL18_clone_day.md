# Volt Labs 18화 *Clone Day* (12/12 토 10:00 KST = 미국 금요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: Vera가 클론 기계(분홍 CLONE-O-MATIC, 화면에 x5)에서 자기 미니 클론 다섯을 뽑아낸다. "Five clones of me! Finally, someone to fetch my coffee!" 미니들: "Fetch your own coffee!" 미니들은 정말로 자기 커피를 타 마신다. "Which one is the real you?" 다섯이 동시에 "Me! Me! Me!" Vera: "I'm the real one! I'm the boss!" "No, I'M the boss!" Cleo: "They're exactly like you." 미니들이 우르르 Vera에게 몰려와 하나가 Vera 머리 위에 앉아 커피를 마신다. "Cleo! Get rid of them! Keep one!" Cleo가 다이얼을 KEEP 1로 돌리고 빨간 버튼을 누른다. 기계가 미니 넷을 빨아들인다. 남은 하나가 Cleo에게 조그만 머그를 내민다. "Coffee, boss?" "I'M the boss!" Cleo의 엄지가 빨간 버튼 위에서 멈춘다. Vera가 머그를 내민다. "...Coffee, boss?" Cleo: "Two sugars."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- 인스타 3초 유지율은 큰 얼굴이나 큰 개그 물건으로 시작한 편이 높다(6화 78.9%, 7화 81.4%, VL11·VL12는 첫 2초가 약해 46~57%). **첫 프레임은 개그 그림**: 왼쪽에 Vera(scheme, 기계를 가리킴), 가운데 분홍 클론 기계의 유리문이 막 열리고 김이 나며 미니 Vera들이 튀어나온다(0.2초부터 움직임). 기계 화면에 큰 글자 x5. 앞쪽 아래에는 흐린 플라스크와 비커 3개. 소리 없이도 "자기 복제를 다섯이나?"가 읽힌다. 클론 기계와 미니들이 끝까지 중심이다(복제 → 말 안 들음 → 몰려듦 → 기계로 빨아들임 → 남은 하나가 Cleo를 보스로 고름 → Vera도).
- 길이: **length_test: current** (PRODUCTION §2.2). 40~45초, Volt Labs는 42초 이하(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`를 확인한다.
- 제목 규칙(검토 세션 11/27): 제목의 숫자와 단어(five, clone, coffee)는 첫 대사("Five clones of me! Finally, someone to fetch my coffee!")에 있고, five는 첫 2초 화면 글자(기계 화면 x5)에도 있다.
- **Look 2 + 카메라·조명 개선(CAMERA_LIGHTING, Volt Labs 첫 편)**: `TL.LOOK = 2`, `TL.ACT` 8개 이상. 한 대의 핀홀 카메라가 먼 벽(z 420), 중간(z 140), 인물(z 0), 흐린 앞 소품(z −300) 네 층을 비춘다(줌 = 달리, 시차). 대사마다 프레이밍을 바꾸고 웃음 동안은 카메라를 세운다. 그림은 2프레임마다(12장/초), 카메라는 매 프레임. 위쪽 차가운 림, 따뜻한 키, 전구·플라스크·기계 화면만 블룸, 비녜트, 고정 시드 그레인. 컷 두 번은 렌즈 앞을 지나가는 흐린 물건으로 넘어간다. 클로즈업(VERA_CU, CLEO_CU), 어깨 너머(OTS_CLEO), 개그 물건 인서트(DIAL: KEEP 5 → 1과 빨간 버튼), 가장 큰 펀치라인 줌인(VERA_PUSH: "Cleo! Get rid of them!"). 같은 프레이밍 연속 컷은 최대 둘, shotlint 경고 0. 몸이 화면을 가로지르는 움직임 3번: 미니 줄이 왼쪽에서 오른쪽 커피 기계로 달려감, 미니들이 오른쪽에서 왼쪽 Vera에게 우르르, 기계가 양쪽에서 미니들을 빨아들임.
- 개그 물건 규칙: 클론 기계(진분홍 틀, 하늘색 유리)는 초록 벽돌 벽과 다른 색 계열. 빨아들이는 장면(웃음이 터지는 곳)에서 기계는 화면 높이의 20% 이상.
- 댓글(작가님 11/16): 끝 화면 `TL.ASK` = `VERA OR CLEO?`, 캡션 첫 줄도 같은 두 선택지 + "Tell me.", 첫 댓글 "Vera or Cleo?". 끝 화면 동안 얼굴은 y 780 아래.
- 실험실 편(LAB_SERIES): 칠판이 보이는 샷에서 PAY RENT 동그라미는 19개.
- 몸 규칙: Vera와 Cleo는 작업대 뒤, 허리 아래는 작업대에 가려진다. 미니들은 작업대 위에 서므로 짧은 다리(가운 자락 아래 검은 타이츠와 신발)까지 보인다. 손은 모두 팔째로(Vera는 point, 머그는 reachR 손에, Cleo는 리모컨, 미니의 머그도 reachR 손에).
- 다른 편과 겹치지 않게: 8화 복사기, 12화 로봇 분신, 13화 거울 쌍둥이와 달리 이번 복제는 **반만 한 미니 Vera 다섯**(고글을 이마에 얹음). 결말은 **권력 이동**(Cleo가 보스가 된다): 13~17화 결말(바꿔치기, 실패가 놀이, 화해, 손님이 됨, 돌봄 대상)과 다름.
- 동물: 없음.
- 그림체: 시즌 1 그대로(lab.js 리그, labkit.js 실험실). 클론 기계, 커피 기계, 머그, 미니의 다리는 film.js에서 그린다.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 분홍 클론 기계에서 김과 함께 미니 Vera 다섯이 튀어나오고 화면에 x5. 옆에서 Vera가 의기양양하게 가리킨다. 0.3초에 첫 대사. 소리 없이 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자가 자기 복제를 다섯 만들었는데 다 자기처럼 보스 행세" |
| 공감 | 5 | "나 같은 사람 다섯이면 일이 될까?" 직장 공감(커피 심부름, 누가 보스냐)과 자기 자신에 대한 농담. 미국·영국 사무실 문화 그대로 |
| 웃음 밀도 | 5 | 1) 첫 프레임 미니 다섯(그림) 2) "Fetch your own coffee!" 3) 미니들이 정말 자기 커피를 타 마심(그림) 4) "Me! Me! Me!" 다섯이 동시에 자기를 가리킴(그림) 5) "They're exactly like you." 6) 미니가 Vera 머리 위에서 커피(그림) 7) 기계가 미니들을 쭉 빨아들임(그림) 8) "Coffee, boss?"를 Cleo에게 9) Vera의 "...Coffee, boss?" 10) "Two sugars." current 기준(3번)보다 훨씬 많다 |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 15개 이상, CU·OTS·인서트·줌인 각 1번 이상, 네 층 깊이와 흐린 앞 소품, shotlint 경고 0, 가로지르는 움직임 3번 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 프레임의 클론 기계와 미니들이 끝까지 중심. 커피라는 한 줄기 개그가 첫 대사에서 마지막 대사("Two sugars.")까지 간다 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Fetch your own coffee!", "They're exactly like you.", "Coffee, boss?", "Two sugars." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 복제 기계, 커피 심부름, 보스. 상표·작품 이름 없음(미니언이라는 말도 쓰지 않는다) |
| 끝 버튼과 반복 재생 | 4 | 첫 대사의 "someone to fetch my coffee"가 끝에 Vera 자신이 커피를 바치는 것으로 뒤집힌다. 다시 보면 첫 프레임 기계 옆 리모컨이 처음부터 Cleo 손에 있었다. 루프 연결은 15화보다 약해서 4 |
| 댓글 거리 | 5 | "VERA OR CLEO?": 진짜 보스는 누구냐. 따라 할 대사 "Two sugars.", "Fetch your own coffee!" |
| 반복 금지와 움직임 | 5 | 발명품: 클론 기계(8화 복사기, 12화 로봇 분신, 13화 거울 쌍둥이와 달리 반 크기 미니 다섯). 결말: 권력 이동(Cleo가 보스), 13~17화와 다름. 동물 없음. 움직임 3번 |

- 합계 54/55, 4점 미만 없음. 진행. (앞 8항목만 세면 40/40, 36/40 기준을 넘는다.)
- 미국 중심(사무실 커피 심부름, "boss"), 영국도 통한다.
- 가장 큰 위험: 미니 다섯이 폰에서 작아 누가 누군지 안 읽히는 것. 대책: 미니는 Vera와 같은 얼굴·가운에 커다란 고글, 작업대 위에 서서 머리가 Vera 가슴 높이, 미니 대사 샷은 미니 무리로 들어가는 MED. 둘째 위험: 고음 합창 대사의 STT. 대책: Vera 목소리 +5반음, 두 겹(double)으로만, 짧고 분명한 단어.
- 썸네일 각도: Vera가 크게(fluster, 머리 위에 미니가 커피를 마시며 앉음), 옆에 미니들이 자기를 가리킴. 글자 "5 OF ME?!"
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never clone yourself five times if you want coffee | 81.4 (채택: 15화 뒤 두 편 만의 Never, 숫자·물건·반전. five, clone, coffee는 첫 대사에, five는 첫 2초 화면 x5에) |
  | 고백형 | I made five mini clones of myself and lost my job | 77.8 (job이 화면과 대사에 없어서 보류) |
  | 질문형 Why | Why five clones of me refuse to fetch one coffee | 51.8 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (MED, 실험실).** 가운데 작업대 뒤에 분홍 클론 기계(유리 캡슐, 화면 x5, 옆에 KEEP 다이얼). 유리문이 위로 쉭 열리며 김, 미니 Vera 다섯이 차례로 작업대 위로 퐁퐁 뛰어내린다(0.2초부터). Vera(scheme)는 왼쪽에서 기계를 가리킨다. 오른쪽 Cleo는 리모컨. 앞쪽 아래 흐린 플라스크·비커 |
| L1 | VERA | `[triumphant, shouting]` | Five clones of me! / Finally, someone to fetch my coffee! | OPEN. "Five"에 ACT pop, "coffee"에 Vera가 미니들에게 손가락질 |
| L2 | MINIS | `[bossy, squeaky]` | Fetch your own coffee! | OPEN 그대로, 미니 다섯이 동시에 팔짱(ACT shake) |
| — | | | | COFFEE (WIDE). 미니들이 줄지어 작업대 위를 왼쪽에서 오른쪽 끝 커피 기계로 달려간다(가로지름 1). 커피 기계가 쪼르륵, 미니마다 조그만 머그를 들고 홀짝. Vera는 입이 떡(fluster) |
| L3 | CLEO | `[deadpan, flat]` | Which one is the real you? | CLEO_CU(ACT tilt) |
| L4 | MINIS | `[all at once, squeaky]` | Me! Me! Me! | GROUP (WIDE). 미니 다섯이 저마다 자기를 가리킨다(ACT pop) |
| L5 | VERA | `[indignant, shouting]` | I'm the real one! / I'm the boss! | VERA_CU(ACT shake) |
| L6 | MINIS | `[bossy, squeaky]` | No, I'M the boss! | MINIS_MED. 미니 무리로 들어간 MED, 머그를 치켜든다(ACT pop) |
| L7 | CLEO | `[deadpan]` | They're exactly like you. | OTS_CLEO. Vera 어깨 너머로 Cleo(ACT nod) |
| — | | | | STAMPEDE (WIDE). 미니들이 머그를 든 채 오른쪽에서 왼쪽 Vera에게 우르르 몰려간다(가로지름 2). 하나가 폴짝 Vera 머리 위에 앉아 홀짝(ACT back) |
| L8 | VERA | `[frantic, shouting]` | Cleo! Get rid of them! / Keep one! | VERA_PUSH(클로즈업, 줌인, 가장 큰 펀치라인. 머리 위 미니. ACT shake) |
| — | | | | DIAL (INSERT). Cleo의 손이 KEEP 다이얼을 5에서 1로 돌리고, 빨간 버튼을 꾹(딸깍) |
| — | | | | SUCTION (WIDE). 기계 유리문이 열리고 바람이 분다. 미니 넷이 양쪽에서 쭉 늘어나며 빙글빙글 기계 안으로 빨려 들어간다(가로지름 3, Vera 머리 위 미니도 쏙). 문이 쾅, 유리 안에 미니 넷이 찌부. 하나만 Cleo 앞 작업대에 남는다 |
| L9 | MINIS | `[sweet, tiny]` | Coffee, boss? | MINI_MED. 남은 미니가 Cleo에게 머그를 받쳐 든다(ACT pop) |
| L10 | VERA | `[outraged, shouting]` | I'M the boss! | VERA_CU2(ACT shake) |
| — | | | | CLEO_CU2. Cleo는 말없이 리모컨 빨간 버튼 위에 엄지를 올리고 Vera를 본다(웃음 동안 카메라 정지, ACT tilt) |
| L11 | VERA | `[meek, small]` | ...Coffee, boss? | VERA_MED. Vera가 두 손 대신 오른손으로 머그를 Cleo 쪽으로 내민다(ACT slump) |
| L12 | CLEO | `[smug, deadpan]` | Two sugars. | END(투샷, 뒤로 빠짐, 얼굴은 y 780 아래, ACT nod). 엔드 카드, VERA OR CLEO? |

- 목소리: Vera, Cleo, 미니들(MINIS: Vera 목소리 +5반음, 합창 대사는 두 겹). 새 스톡 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 기계 안에 빨려 들어간 미니 넷 중 하나가 유리에 입김을 불어 BOSS라고 쓴다(설명하지 않는다).
- 줄기: 시즌 1막(매 화 발명품이 실패한다). 칠판의 PAY RENT 동그라미는 19개.

## 4. 게시 문구

```
Who's the real boss: Vera or Cleo? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she clones herself five times to get a coffee.

Volt Labs, episode 18.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: VERA OR CLEO?
- 첫 댓글: Vera or Cleo?
- 훅 카드: 없음
- 유튜브 제목: Never clone yourself five times if you want coffee | Volt Labs Ep 18 #shorts

## 5. Sound and music

- 배경: 실험실 방 공기(환풍, 60 Hz 전구 웅웅). 기계 김 쉭(teleport/whoosh), 미니 착지 퐁(blip), 종종걸음(steps), 커피 쪼르륵(pour), 홀짝(sip), 다이얼 딸깍(clank), 버튼(blip), 흡입 바람(whoosh, hum), 문 쾅(door_fall 짧게), 옷 스침 cloth.
- 음악(tools/score.py, seed 18): 테마 0초~L2 끝, 커피 달리기 scurry, 우르르 scurry, 흡입 아래 tiptoe 대신 침묵, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- L5 STT에 앞 줄 문장이 섞여 들렸다 → lines.json L5에 `noctx: true`, L5만 다시 생성. STT 통과.
- 첫 길이 43.21초 → 쉼과 몇 동작을 줄여 41.71초.
- 첫 프레임에서 날아오르는 클론이 Vera 얼굴을 가렸다 → 포물선 높이 560, 출발 시각 `tp = -.18 + .2*i`로 얼굴 위를 지나게.
- KEEP 다이얼이 Cleo 몸 뒤에 숨었다 → DIALP (604, 1160)으로 옮기고 어두운 판('#3b3f52')과 기둥 받침을 붙임. 다이얼 인서트 샷도 같은 자리로.
- CLEO_CU와 어깨 너머 샷에서 클론 머리가 Cleo 입을 가렸다 → 눈높이 eyeAt 640/620으로 올리고 클론 크기 MS 85→72(클론 머리가 두 주인공 턱 아래).
- 컷 0.2초 띠, 확대 접사, 첫 프레임: 얼룩, 떨어진 손, 얼굴 위 자막 없음.

## 7. 결과

- 길이 41.7초(엔드 카드 2.5초 포함, length_test: current), -13.9 LUFS, TP -2.3, 검은 프레임 없음, STT 12/12, 한국어 0, final_check ALL CHECKS PASS.
- look2_audit 1254프레임(리그-프레임 6232) 실패 0, shotlint ok, ACT 19개, 몸이 화면을 가로지르는 움직임 2번(커피 달리기 L→R, 우르르 R→L). 와이프 2번(플라스크 6.6초, 머그 28.1초).
- 첫 프레임: Vera가 왼쪽에 크게 손가락질, 자홍 포드 안 클론 넷, 공중에 클론 하나, 아래 30%에 흐린 플라스크 3개. 첫 줄 0.06초 시작.
- 개그 소품(자홍 포드, 초록 벽 앞) 흡입 장면에서 화면 높이 약 42%.
- 표지 `channel/thumbs/vl18-clone-day.jpg` "5 OF / ME?!"(5 강조), 게시 문구 `channel/ig/posts/vl18-clone-day.txt`, postlint READY, hook 81.4 STRONG, yt-package 80/100(남은 것: 모바일 잘림, "five"를 숫자로 못 셈. five/clones/coffee는 첫 줄과 0.2초 자막에 있음), 첫 댓글 "Vera or Cleo?".
- CAMERA_LIGHTING §5 (볼트랩스 첫 업그레이드 편):
  - 들어간 것: 평면 카메라(먼 벽 420 / 중간 140 / 인물 0 / 전경 -300), 전경 흐림 소품, 2프레임 작화(ON2), 블룸, 그레인, k2Shade 그림자, 글자가 화면 끝에 안 잘리게(signsIn), 컷마다 프레이밍 교대(같은 프레이밍 연속 최대 2).
  - 안 들어간 것: 미니 클론의 개별 표정 연기(크기가 작아 drawVera2 그대로), 클론 다섯 각각의 손 연기(reachR/armsDown/cheer만 사용).
  - 확인: 컷 앞뒤 0.2초 띠 전부, 첫 프레임, 대사 중 얼굴 선명, 자막 위치(코트/작업대 위). VL17 대 VL18 나란히 비교 시트를 봄(같은 CU 프레이밍에서 깊이와 빛 차이 확인).
  - 추가 제작 시간 약 25분(엔진 이식, 겹침 수정 3회), 영상 렌더 약 1020초(2503프레임, 작업자 3), 추가 유료 사용 없음.
- ElevenLabs: 대사 12줄 485자 + L5 재생성 53자 = 538자. 효과음 15개는 전부 앞 편에서 복사(새 생성 0).
