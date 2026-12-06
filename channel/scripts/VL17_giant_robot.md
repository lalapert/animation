# Volt Labs 17화 *Giant Robot* (12/10 목 10:00 KST = 미국 수요일 저녁, length_test: short, 목표 25~30초, 엔드 카드 2.5초 포함)

한 줄: Vera가 뒷마당에서 조립한 거대 로봇 DOOM-BOT(가슴에 50 FT)에게 "동네 꽃을 다 짓밟아라!" 명령한다. 로봇은 거리로 성큼성큼 걸어가더니 손에 든 조그만 분홍 물뿌리개로 담장 위 화분에 살살 물을 준다. 시든 꽃이 펑 피어난다. "Not water! CRUSH!" 로봇은 기뻐하며 화분을 줄줄이 피운다. Cleo: "It's very gentle." "I said DESTROY!" 로봇이 돌아와 Vera 머리 위에 물을 붓고, 커다란 화분을 Vera 앞에 내려놓아 Vera를 '심는다'. Cleo: "It thinks you're wilting." 흠뻑 젖은 Vera: "...I am wilting." 로봇이 화분에 이름표 VERA: WATER DAILY를 꽂는다.

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- 인스타 3초 유지율은 큰 얼굴이나 큰 개그 물건으로 시작한 편이 높다(6화 78.9%, 7화 81.4%, VL11·VL12는 첫 2초가 약해 46~57%). **첫 프레임은 개그 그림**: 뒷마당 작업대 뒤의 Vera(scheme, 지휘하듯 가리킴)와 Cleo(deadpan, 리모컨), 둘 뒤로 담장 위에 우뚝 선 거대 로봇. 가슴판에 DOOM-BOT / 50 FT, 무서운 빨간 눈인데 한 손에는 조그만 분홍 물뿌리개, 안테나에는 데이지 한 송이. 소리 없이도 "무시무시한 로봇인데 물뿌리개?"가 읽힌다. 로봇과 꽃이 끝까지 중심이다(명령 → 물주기 → 줄줄이 개화 → Vera에게 물 → Vera를 화분에 심음).
- 길이: **length_test: short** (PRODUCTION §2.2). 25~30초(엔드 카드 2.5초 포함). timeline.py가 `25 <= DUR <= 30`을 확인한다.
- 제목 규칙(검토 세션 11/27): 제목의 숫자와 단어(50-foot, doom robot, crush, flower)는 첫 2초 화면 글자(가슴판 DOOM-BOT / 50 FT)와 첫 대사("Fifty-foot doom robot! Crush their flowers!")에 있다.
- **Look 2**: `TL.LOOK = 2`, `TL.ACT` 8개 이상, 클로즈업(VERA_CU, CLEO_CU), 어깨 너머(OTS_VERA), 개그 물건 인서트(INSERT: 화분의 꽃이 펑 피어남), 가장 큰 펀치라인 줌인(VERA_PUSH: "I said DESTROY!"), shotlint 경고 0. 몸이 화면을 가로지르는 움직임 3번: 로봇이 거리 화면을 왼쪽에서 오른쪽으로 걸어 가로지른다, 로봇이 오른쪽에서 왼쪽으로 걸어 돌아온다, 큰 화분이 위에서 화면을 가로질러 Vera 앞으로 내려온다.
- 댓글(작가님 11/16): 끝 화면 `TL.ASK` = `DOOM OR FLOWERS?`, 캡션 첫 줄도 같은 두 선택지 + "Tell me.", 첫 댓글 "Doom or flowers?". 끝 화면 동안 얼굴은 y 780 아래.
- 바깥 편(LAB_SERIES §2: 뒷마당, 거리, 큰 것). 칠판은 나오지 않는다 → PAY RENT 동그라미는 이 편에서 보이지 않는다.
- 몸 규칙: 둘 다 뒷마당 작업대 뒤, 허리 아래는 작업대(마지막에는 Vera 앞의 큰 화분)에 가려진다. 다리는 한 번도 보이지 않는다. 손은 모두 팔째로(Vera는 point, Cleo는 두 손으로 리모컨). 로봇의 집게손도 모두 팔째로.
- 동물: 없음(15화, 16화도 없음).
- 그림체: 이 편만의 원래 그림(lab.js 리그 + film.js에서 그린 뒷마당·거리·로봇·화분). styleA.js는 쓰지 않는다.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 50 FT DOOM-BOT이 빨간 눈으로 서 있는데 손에는 조그만 분홍 물뿌리개, 안테나에 데이지. 앞에서 Vera가 당당하게 지휘. 소리 없이 읽힌다. 길이 short 25~30초 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자의 파괴 로봇이 꽃에 물만 준다" |
| 공감 | 4 | 무섭게 생겼는데 순한 큰 개, 시키는 일 대신 착한 일만 하는 기계. 정원 가꾸기는 미국·영국 교외에서 흔하다. 직장 공감보다는 약해서 4 |
| 웃음 밀도 | 5 | 1) 1프레임 무서운 로봇의 분홍 물뿌리개(그림) 2) "Crush their flowers!" 뒤 살살 물주기, 꽃이 펑(그림) 3) "Not water! CRUSH!" 뒤 화분이 줄줄이 펑펑(그림) 4) "It's very gentle." 5) "I said DESTROY!"에 Vera 머리 위로 물(그림) 6) 큰 화분에 Vera를 심음 + "It thinks you're wilting." 7) "...I am wilting." + 이름표 VERA: WATER DAILY(그림). short 기준(2번)보다 많다 |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 10개 이상, CU·OTS·인서트·줌인 각 1번 이상, shotlint 경고 0, 화면을 가로지르는 움직임 3번(로봇 걸어감, 로봇 돌아옴, 화분 내려옴) |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 프레임의 로봇과 물뿌리개가 끝까지 중심. 말장난으로 갈아타지 않고 개그의 대부분이 그림 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Not water! CRUSH!", "It's very gentle.", "It thinks you're wilting.", "...I am wilting." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 거대 로봇, 화분, 물뿌리개. 상표·작품 이름 없음(거대 로봇 장르는 세계 공통) |
| 끝 버튼과 반복 재생 | 4 | 끝에 Vera가 1프레임의 시든 꽃과 똑같이 화분에 심겨 물을 받는다. 다시 보면 1프레임 안테나의 데이지가 로봇이 처음부터 정원사였다는 단서. 루프 연결은 15화보다 약해서 4 |
| 댓글 거리 | 4 | "DOOM OR FLOWERS?": 파괴냐 꽃이냐. 따라 할 대사 "It thinks you're wilting." |
| 반복 금지와 움직임 | 5 | 발명품: 거대 로봇(12화 조수 로봇은 사람 크기 복제, 이번은 50피트 파괴 로봇이고 계획표 줄). 결말: 악당이 발명품의 '돌봄 대상'이 된다(화분에 심김), 12~16화 결말(협상, 바꿔치기, 눈놀이, 드론의 애정과 화해, 결국 손님)과 다름. 동물 없음. 움직임 3번 |

- 합계 52/55, 4점 미만 없음. 진행. (앞 8항목만 세면 39/40, 36/40 기준도 넘는다.)
- 미국 중심(교외 앞마당 화분, 물뿌리개), 영국도 통한다(정원 가꾸기).
- 가장 큰 위험: 거대 로봇이 폰에서 "크게" 안 읽히는 것. 대책: 로봇은 담장과 지붕 위로 솟게, 사람 머리보다 몇 배 큰 몸통, 굵은 외곽선, 가슴판 글자는 크게. 물뿌리개는 로봇 손에서 작게(크기 대비가 개그).
- 썸네일 각도: Vera가 크게(fluster, 흠뻑 젖고 화분에 심김), 뒤에서 로봇이 분홍 물뿌리개로 물을 붓는다. 글자 "DOOM BOT?!"
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never order a 50-foot doom robot to crush flowers | 80.2 (15화와 같은 Never 공식이라 이번엔 보류) |
  | 질문형 Why | Why my 50-foot doom robot won't crush a single flower | 77.8 (채택: 숫자, 물건, 반전이 다 있고 15화 Never와 다른 공식. 50 FT는 가슴판에, fifty-foot doom robot, crush, flowers는 첫 대사에 나온다) |
  | 고백형 | I told my 50-foot doom robot to crush flowers. It refused. | 51.8 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (WIDE, 뒷마당).** 맑은 하늘, 나무 담장 너머 동네 지붕. 담장 위로 거대 로봇 DOOM-BOT이 우뚝(가슴판 DOOM-BOT / 50 FT, 빨간 눈, 안테나에 데이지, 오른손 집게에 조그만 분홍 물뿌리개). Vera(scheme)는 왼쪽 작업대 뒤에서 오른팔로 로봇을 가리키며 지휘, Cleo(deadpan)는 오른쪽에서 리모컨. 로봇 웅웅 소리, 동네 공기 |
| L1 | VERA | `[triumphant, shouting]` | Fifty-foot doom robot! / Crush their flowers! | OPEN. "Crush"에 로봇 눈이 번쩍(ACT pop). 대사 뒤 로봇이 오른쪽으로 돌아 쿵쿵 걸어 나간다 |
| — | | | | STREET (WIDE, 거리). 로봇이 화면 왼쪽에서 오른쪽으로 쿵쿵 걸어 가로지른다(지붕 위로 머리). 낮은 담 위 시든 화분들. 로봇이 허리를 굽혀 분홍 물뿌리개로 한 화분에 살살 물을 준다. 눈은 ^ ^ |
| — | | | | INSERT. 시든 꽃이 고개를 들고 펑 피어난다. 작은 반짝임 |
| L2 | VERA | `[furious, shrill]` | Not water! / CRUSH! | VERA_CU. 두 팔 흔들며(ACT shake) |
| — | | | | STREET2. 로봇이 신나서 나머지 화분들에 물을 주고 꽃이 줄줄이 펑펑펑 피어난다. 창가 화단도 |
| L3 | CLEO | `[flat, deadpan]` | It's very gentle. | CLEO_CU(ACT tilt) |
| L4 | VERA | `[screaming, furious]` | I said DESTROY! | VERA_PUSH(클로즈업, 줌인, 가장 큰 펀치라인. ACT pop) |
| — | | | | WIDE_BACK. 로봇이 오른쪽에서 왼쪽으로 쿵쿵 걸어 돌아와 Vera 뒤에 선다. 분홍 물뿌리개를 Vera 머리 위로 기울여 물을 붓는다(첨벙, ACT back). Vera 흠뻑. 이어서 다른 집게손이 커다란 테라코타 화분을 위에서 내려 Vera 앞 작업대 자리에 쿵 내려놓는다(Vera가 화분에 심긴 모양) |
| L5 | CLEO | `[deadpan]` | It thinks you're wilting. | OTS_VERA. 젖은 Vera 어깨 너머로 Cleo(ACT nod) |
| L6 | VERA | `[soaked, small, defeated]` | ...I am wilting. | VERA_MED. 젖은 머리, 물방울, 화분 속(ACT slump) |
| — | | | | END(투샷, 얼굴은 y 780 아래). 로봇 집게가 화분에 이름표 VERA: WATER DAILY를 꽂고, 물뿌리개로 한 번 더 톡톡. Cleo가 슬쩍 본다(ACT nod). 엔드 카드, DOOM OR FLOWERS? |

- 목소리: Vera, Cleo. 새 스톡 목소리 없음. 로봇은 말하지 않는다(소리 효과만).

## 3. 숨긴 장치와 줄기

- 이스터에그: 로봇 등의 작은 스티커 "ASSEMBLED BY CLEO"(설명하지 않는다: 그래서 순하다).
- 줄기: 시즌 1막(매 화 세계 정복 발명품이 실패한다). 로봇은 이후 동네 배경 소품으로 나올 수 있다. PAY RENT 동그라미는 이 편에서 보이지 않는다(실험실 밖).

## 4. 게시 문구

```
Giant robot: doom or flowers? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today her 50-foot doom robot only waters flowers.

Volt Labs, episode 17.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: DOOM OR FLOWERS?
- 첫 댓글: Doom or flowers?
- 훅 카드: 없음
- 유튜브 제목: Why my 50-foot doom robot won't crush a single flower | Volt Labs Ep 17 #shorts

## 5. Sound and music

- 배경: 뒷마당과 거리 street_day(동네 공기). 로봇 웅웅(hum, 낮게), 걸음 쿵쿵(stomp), 서보 윙(servo), 물 졸졸(pour), 꽃 펑(bloom), 첨벙(splash), 화분 쿵(thud), 옷 스침 cloth, 이름표 톡 blip.
- 음악(tools/score.py, seed 17): 테마 0초~"Crush"에서 끊김, 로봇 걸어감 scurry 대신 tiptoe(살살 물주기), 줄줄이 개화 scurry, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- look2_audit epArm 실패 1(15.57초): 로봇 다리/팔 튜브가 Vera 어깨 근처에서 시작해 캐스트 팔로 오인됨 → 로봇 팔다리는 같은 모양의 별도 함수(rTube)로 그림.
- 첫 장면에 분홍 물뿌리개가 Vera 뒤에 가려 안 보였다 → 로봇이 물뿌리개를 머리 높이로 들고 있게 하고 1.3배.
- 되돌아오는 걸음에서 팔만 화면 밖에서 늘어나 있었다 → 걷는 동안 물뿌리개는 몸 앞에 붙임.
- 끝 장면에서 팻말 꽂는 로봇 팔이 Vera 얼굴을 가로질렀고 팻말이 화면 왼쪽에 잘렸다 → 팻말을 Vera와 Cleo 사이로, 팔은 인물 뒤로.
- 큰 화분 테두리가 허리 아래라 '심어진' 느낌이 약했다 → 테두리를 가슴 높이(LCT-90)로.
- 거리 샷 왼쪽 끝에 마당 잔디 띠가 보였다 → 인도/차도를 x 1040부터.
- 표지: 물뿌리개 주둥이가 Vera 머리 뒤에 숨었다 → 팔과 물뿌리개를 Vera 앞에 그리고 기울기 0.5.

## 7. 결과

- 길이 26.3초(엔드 카드 2.5초 포함, length_test: short), -13.9 LUFS, TP -2.7, 검은 프레임 없음, STT 6/6, final_check ALL CHECKS PASS.
- look2_audit 792프레임 실패 0, shotlint ok, ACT 13개, 몸이 화면을 가로지르는 움직임 2번(로봇 L→R 거리 샷, R→L 마당 샷).
- 표지 `channel/thumbs/vl17-giant-robot.jpg` "IT WATERED / ME?!"(ME?! 강조), 게시 문구 `channel/ig/posts/vl17-giant-robot.txt`, postlint READY, hook 77.8 STRONG, yt-package 80/100(남은 것: 고정 꼬리 포함 79자), 첫 댓글 "Doom or flowers?".
