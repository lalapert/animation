# Volt Labs 19화 *Rocket Boots* (12/14 월 10:00 KST = 미국 일요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: Vera가 옥상에서 주황색 로켓 부츠를 얼굴 옆에 치켜든다. "Rocket boots! Zero brakes! Brakes are for quitters!" Cleo: "How do you land?" "Landing is a future problem." 점화, Vera는 연기 기둥을 남기고 하늘로 쏘아 올라간다. "I'm flying! Cleo, I'm flying!" 동네 하늘을 한 바퀴 돌다 이웃 옥상 빨랫줄을 뚫고 분홍 이불을 망토처럼 달고 돌아온다. "Cleo! How do I stop?!" "Sounds like a future problem." "When does the fuel run out?!" "Tuesday." "It's Monday!" "Cleo! Throw me something!" Cleo가 샌드위치를 던지고 Vera가 지나가며 받는다. "...Thanks." "See you Tuesday."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- 3초 유지율은 큰 얼굴과 큰 개그 물건으로 시작한 편이 높다. **첫 프레임(항목 14)**: Vera 얼굴이 크고 정면(laugh, 활짝 웃음), 오른손으로 주황 로켓 부츠 한 짝을 얼굴 옆에 치켜든다. 부츠 노즐에서 불꽃이 튀고 연기가 피어오른다(0.1초부터 움직임). 웃는 얼굴 대 연기 나는 부츠가 한 프레임 안의 대비. 뒤는 파란 하늘(부츠 주황과 다른 색 계열). 아래 30%에는 흐린 앞 소품 3개(화분, 라바콘, 페인트 통), 자막은 어두운 받침 상자 위. 첫 대사 0.1초 시작.
- 길이: **length_test: current**. 40~42초(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`와 첫 단어 0.3초 이내를 확인한다.
- 제목 규칙: 제목의 단어(rocket boots, zero, brakes)는 첫 대사 "Rocket boots! Zero brakes! Brakes are for quitters!"에 모두 있다.
- **항목 15**: 모든 펀치라인에서 주인공이나 부츠가 화면 높이 40% 이상. 하늘 장면의 웃음은 전부 가까이(SKY_CU, SKY_PUSH, SKY_MED). 와이드는 설정용 둘뿐(옥상 이륙 LIFTOFF, 동네 한 바퀴 LAP).
- **Look 2 + 카메라·조명(CAMERA_LIGHTING, VL18 이식)**: `TL.LOOK = 2`, `TL.ACT` 8개 이상. 핀홀 카메라, 네 층(먼 하늘과 도시 420, 중간 굴뚝·물탱크·구름 140, 인물 0, 흐린 앞 소품 −300). 하늘 장면은 구름과 동네 지붕이 층마다 다른 속도로 흘러 속도감이 난다. 위쪽 따뜻한 해 림, 하늘색 그림자, 부츠 불꽃만 블룸, 그레인. 같은 프레이밍 연속 최대 둘. 몸이 화면을 가로지르는 움직임 3번: 한 바퀴(왼→오), 샌드위치 달라며 지나감(오→왼), 받으며 지나감(왼→오).
- 개그 물건 규칙: 로켓 부츠(주황 몸통, 은색 발목, 초록 번개 줄, 검은 굽 노즐)는 파란 하늘·벽돌과 다른 색. 점화 인서트에서 부츠가 화면 높이의 40% 이상, 첫 프레임에서 약 25%. 부츠 불꽃과 연기가 끝까지 보인다.
- 몸 규칙(전신 리그 없음): 옥상에서는 허리 아래가 난간에 가린다. 하늘에서는 허리 아래가 부츠 배기 연기 구름에 덮이고 그 아래로 불꽃만 보인다. 부츠는 점화 인서트에서만 발째로 보인다(검은 타이츠 다리가 화면 위로 나감). 손은 모두 팔째로(부츠는 reachR 손에, 샌드위치는 Cleo의 reachL 손과 Vera의 reachR 손에).
- 다른 편과 겹치지 않게: 15화(옥상, 드론)와 같은 옥상이지만 이번엔 Vera 자신이 난다. 결말은 **방치된 반복**(Vera는 화요일까지 돌고 Cleo는 태연히 작별): 13~18화 결말(바꿔치기, 실패가 놀이, 화해, 손님이 됨, 돌봄 대상, 권력 이동)과 다름.
- 43화 복선: 왼쪽 부츠 노즐에 가는 금(인서트에서 보임), 한 바퀴 돌 때 왼쪽 불꽃이 한 번 '퍽' 꺼졌다 켜진다(설명하지 않는다).
- 동물: 없음.
- 그림체: 시즌 1 그대로(lab.js 리그). 옥상, 하늘, 부츠, 연기, 이불, 샌드위치는 film.js에서 그린다.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 활짝 웃는 Vera 얼굴 옆에 연기 나는 거대한 로켓 부츠. 0.1초에 "Rocket boots! Zero brakes!". 소리 없이도 "저걸 신고 날 건가?"가 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "브레이크 없는 로켓 부츠를 신은 미친 과학자가 멈추지 못한다" |
| 공감 | 4 | "나중 문제는 나중의 나에게" 미루기 농담, 월요일에 화요일까지 갇히는 느낌. 직접 겪는 일은 아니라 4 |
| 웃음 밀도 | 5 | 1) 부츠 들고 웃는 얼굴(그림) 2) "Brakes are for quitters!" 3) "Landing is a future problem." 4) 연기 기둥 남기고 발사(그림) 5) 분홍 이불 망토(그림) 6) "Sounds like a future problem." 7) "Tuesday." 8) "It's Monday!" 9) 샌드위치 캐치(그림) 10) "...Thanks." 11) "See you Tuesday." |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 15개 이상, CU·인서트·줌인·와이드, 네 층 깊이와 흐르는 하늘, 가로지름 3번, shotlint 경고 0 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 프레임의 부츠가 끝까지 불을 뿜는다. "future problem"이 L3에서 L6로 돌아오고, 브레이크 없음이 결말(화요일까지 비행)이 된다 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Brakes are for quitters!", "Landing is a future problem.", "See you Tuesday." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 로켓 부츠, 브레이크, 요일. 상표·작품 이름 없음 |
| 끝 버튼과 반복 재생 | 4 | 첫 대사의 자랑(브레이크 없음)이 끝의 "See you Tuesday."로 값을 치른다. 다시 보면 첫 프레임 부츠 노즐에 이미 금이 가 있다. 루프 연결은 약해서 4 |
| 댓글 거리 | 5 | "VERA OR CLEO?": 누가 맞나(브레이크 vs 속도). 따라 할 대사 "Landing is a future problem.", "Brakes are for quitters!" |
| 반복 금지와 움직임 | 5 | 발명품: 로켓 부츠(처음). 결말: 방치된 반복, 13~18화와 다름. 동물 없음. 가로지름 3번 |

- 합계 53/55, 4점 미만 없음. 진행.
- 미국·영국 모두 통한다("future problem"은 영미권 인터넷 말투).
- 가장 큰 위험: 하늘에서 Vera 하체가 없어 보이는 것. 대책: 허리 아래를 굵은 배기 연기 구름이 덮고, 그 아래 두 줄기 불꽃이 나온다(로켓이 연기를 뿜는 건 자연스럽다). 둘째 위험: 바람 소리에 대사가 묻힘. 대책: 바람은 대사 아래로 덕킹, mix.py 8 dB 확인.
- 썸네일 각도: Vera 크게(fluster, 이불 망토를 달고 겁에 질린 얼굴), 아래로 불 뿜는 연기 구름. 글자 "HOW DO I / STOP?!"(STOP 강조). 처음 안 "NO / BRAKES?!"는 제목과 겹쳐 yt-package 62점이라 바꿈.
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never wear rocket boots with zero brakes | 80.2 (채택: rocket boots, zero, brakes 모두 첫 대사에) |
  | Negative Command + 요일 | Never fly rocket boots with no brakes on a Monday | 85.8 (Monday가 첫 대사에 없어서 보류) |
  | 실수 고백 | Rocket boots with zero brakes was a mistake | 59.6 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (CU, 옥상).** 파란 하늘, 벽돌 난간 뒤 Vera(laugh)가 주황 로켓 부츠 한 짝을 얼굴 옆에 치켜든다. 노즐에서 불똥과 연기(0.1초부터). 아래 흐린 화분·라바콘·페인트 통. 자막은 어두운 받침 상자 |
| L1 | VERA | `[triumphant, shouting]` | Rocket boots! Zero brakes! / Brakes are for quitters! | OPEN. "Rocket"에 ACT pop, "quitters"에 lean |
| L2 | CLEO | `[deadpan, flat]` | How do you land? | CLEO_CU(ACT tilt) |
| L3 | VERA | `[smug, casual]` | Landing is a future problem. | VERA_CU(ACT nod), 부츠를 툭 |
| — | | | | BOOTS (INSERT). 옥상 자갈 위 부츠 두 짝(타이츠 다리가 화면 위로). 왼쪽 노즐에 가는 금. 쿵 발 구르기, 노즐 점화 불꽃, 부츠가 화면 위로 쏘아 올라감 |
| — | | | | LIFTOFF (WIDE). Vera가 난간 뒤에서 연기 기둥을 남기며 하늘로 솟는다(화면 위로). Cleo는 연기 속에 그대로(ACT back) |
| L4 | VERA | `[thrilled, shouting over wind]` | I'm flying! / Cleo, I'm flying! | SKY_CU. 하늘, 두 팔 번쩍(cheer), 구름이 휙휙(ACT pop) |
| — | | | | LAP (WIDE). 옥상 너머 하늘에서 Vera가 왼쪽에서 오른쪽으로 동네를 한 바퀴(가로지름 1), 이웃 옥상 빨랫줄을 뚫고 지나감. 왼쪽 불꽃이 한 번 '퍽' 꺼졌다 켜짐 |
| L5 | VERA | `[panicked, shouting]` | Cleo! How do I stop?! | SKY_PUSH. 분홍 이불이 망토처럼 펄럭(줌인, ACT shake) |
| L6 | CLEO | `[deadpan, calling up]` | Sounds like a future problem. | CLEO_UP. 올려다보는 Cleo(ACT nod) |
| L7 | VERA | `[frantic, shouting]` | When does the fuel run out?! | SKY_MED(ACT shake) |
| L8 | CLEO | `[flat]` | Tuesday. | CLEO_CU2(웃음 동안 카메라 정지, ACT tilt) |
| L9 | VERA | `[horrified, shouting]` | It's Monday! | SKY_CU2(ACT back) |
| L10 | VERA | `[desperate, shouting]` | Cleo! Throw me something! | PASS (MED, 옥상). Vera가 오른쪽에서 왼쪽으로 Cleo 머리 위를 지나감(가로지름 2) |
| — | | | | PASS. Cleo가 앞치마 주머니에서 샌드위치를 꺼내 위로 던지고, 되돌아온 Vera가 왼쪽에서 오른쪽으로 지나가며 낚아챔(가로지름 3, ACT pop) |
| L11 | VERA | `[quietly, sheepish]` | ...Thanks. | SKY_MED2. 샌드위치를 문 채 날아감(ACT slump) |
| L12 | CLEO | `[deadpan, calm]` | See you Tuesday. | END(Cleo MED, 뒤 하늘에 Vera가 작게 원을 그림, 얼굴은 y 780 아래, ACT nod). 엔드 카드, VERA OR CLEO? |

- 목소리: Vera, Cleo. 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 왼쪽 부츠 노즐의 가는 금과 한 번 꺼지는 불꽃(43화 *Hero*에서 부츠가 고장 난다).
- 줄기: 시즌 1막(매 화 발명품이 실패한다). 칠판이 나오지 않는 편이라 PAY RENT 동그라미는 이번엔 보이지 않는다.

## 4. 게시 문구

```
Brakes or no brakes: Vera or Cleo? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she flies rocket boots with zero brakes over the neighborhood.

Volt Labs, episode 19.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: VERA OR CLEO?
- 첫 댓글: Vera or Cleo?
- 훅 카드: 없음
- 유튜브 제목: Never wear rocket boots with zero brakes | Volt Labs Ep 19 #shorts

## 5. Sound and music

- 배경: 옥상 낮 거리(street_day), 하늘에서는 바람(gust). 부츠 불똥(fizz), 발 구르기(stomp), 점화(ignite), 로켓 굉음(rocket), 발사(launch), 지나감(whoosh), 퍽 꺼짐(puff), 빨랫줄(cloth_flutter), 샌드위치 던지기(swish), 받기(catch), 옷 스침 cloth.
- 음악(tools/score.py, seed 19): 테마 0초~L3, 발사 위로 리프트, 하늘 장면 아래 낮게, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- 첫 프레임에서 부츠가 오른쪽 끝에 잘렸다 → OPEN을 `cu fill .29, dx 90, eyeAt 660`, 부츠 잡는 손 위치 HOLD0 (95, -215).
- 첫 프레임 아래 전경 소품이 하나만 보였다(전경 평면 확대로 화면 밖) → 소품 크기를 `k / P0.Z`로 나눠 화면 크기 고정. 화분, 깡통, 고깔 셋이 아래 30%에.
- 지붕 한 바퀴(LAP)에서 Vera가 작고 연기 구름이 Cleo와 겹쳤다 → 비행 높이와 빨랫줄을 올리고 카메라를 1.9배로 당겨 따라가게. 빨래 걸리는 순간 Vera 약 80%.
- 로켓 소리: rocket.wav는 줄어드는 한 방이라 반복이 안 된다 → 점화 순간에만 rocket.wav(실제 소리), 비행 중 지속음은 mix.py 'machine' rocket 합성음 유지.
- 믹스 검사에서 퓨즈 지지직이 딸깍 6개로 잡혔다 → fizz에 lp 5000, g -21. 딸깍 0.
- 표지: cheer가 손 위치를 덮어써 부츠가 떠 보였고, 팔이 부츠를 가렸다 → cheer 빼고, 부츠를 Vera보다 먼저 오른쪽으로 비켜 그림. 글자도 "HOW DO I / STOP?!"으로(제목과 안 겹치게).
- 컷 0.2초 띠 15곳, 확대 접사(첫 프레임, 20.25초), 첫 프레임: 얼룩, 떨어진 손, 얼굴 위 자막 없음.

## 7. 결과

- 길이 40.4초(엔드 카드 2.5초 포함, length_test: current), -13.9 LUFS, TP -2.8, LRA 8.9, 검은 프레임 없음, STT 12/12, 한국어 0, final_check ALL CHECKS PASS.
- look2_audit 1214프레임(리그-프레임 1810) 실패 0, shotlint ok, ACT 17개, 몸이 화면을 가로지르는 움직임 2번(첫 통과 R→L 29.7초, 둘째 통과 L→R 32.1초). 와이프 2번(점화 연기 → 이륙, 구름 → 하늘 CU).
- 첫 프레임: Vera가 왼쪽 위에 크게 정면으로 활짝 웃고, 오른쪽에 연기 나는 주황 부츠(화면 높이 약 35%, 하늘·보라 건물과 다른 색), 어두운 판 자막, 아래 30%에 흐린 화분·깡통·고깔과 벽돌 난간. 첫 줄 "Rocket boots! Zero brakes!" 0초 시작.
- 펀치라인마다 크기: L6 21.8초 Cleo CU 50% 넘음, L8 25.9초 Cleo CU, L9 27.3초 Vera ECU, 받기 32.3초 Vera 약 45%, L11 33.4초 Vera 약 60%, L12 35.3초 Cleo 약 56%. 부츠 점화 인서트 약 28%.
- 표지 `channel/thumbs/vl19-rocket-boots.jpg` "HOW DO I / STOP?!"(STOP 강조), 게시 문구 `channel/ig/posts/vl19-rocket-boots.txt`, postlint READY, hook 80.2 STRONG, yt-package 80/100(남은 것: 제목 길이 66, 모바일 잘림), 첫 댓글 "Vera or Cleo?".
- CAMERA_LIGHTING §5:
  - 들어간 것: 평면 카메라, 전경 흐림 소품, 불꽃 블룸, 그레인, k2Shade 그림자와 테두리 빛, 와이프 2번, 점화와 덜컥에 카메라 흔들림, 컷마다 프레이밍 교대.
  - 안 들어간 것: 비행 중 Vera 다리(배기 구름에 가림), 하늘 샷 따로 조명 바꾸기.
  - 확인: 컷 앞뒤 0.2초 띠 전부, 첫 프레임, 대사 중 얼굴 선명, 자막 위치.
  - 영상 렌더 약 1268초(2422프레임, 작업자 3), 추가 유료 사용은 새 효과음 1개뿐.
- ElevenLabs: 대사 12줄 508자 + 새 효과음 sky_wind 1개(설명 112자, 8초). 나머지 효과음은 앞 편에서 복사.
