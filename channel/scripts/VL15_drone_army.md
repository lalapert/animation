# Volt Labs 15화 *Drone Army* (12/6 일 10:00 KST = 미국 토요일 저녁, length_test: short, 목표 25~30초, 엔드 카드 2.5초 포함)

한 줄: Vera가 옥상에서 장난감 드론 12대로 "드론 군대"를 훈련한다. 명령하자 드론들은 서로 부딪히고 한 대가 Vera 이마를 들이받는다. 옆에서 Cleo가 심드렁하게 "Guys. Line up." 하자 12대가 순식간에 Cleo 앞에 한 줄로 서서 경례한다. "They're MY drones!" Cleo: "Get her a coffee." 드론들이 날아가 커피를 가져와 Vera 손에 쥐여 준다. 한 모금 마신 Vera: "Fine. They can stay." 드론 한 대가 Vera 머리 위에 살포시 내려앉는다(1프레임과 같은 자리). "That one likes you."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- 인스타 3초 유지율이 가장 높은 편은 큰 얼굴이나 큰 개그 물건으로 시작한 편(6화 78.9%, 7화 81.4%), VL11·VL12는 첫 2초가 약해서 3초 유지 46~57%(12/3 성적). **첫 프레임은 개그 그림**: 옥상, 현수막 DRONE ARMY: 12 UNITS, 공중에서 엉망으로 흩어진 드론들, Vera 머리 위에 드론 한 대가 얹혀 있고(머리카락에 걸림), Vera는 그래도 당당하게 손가락으로 지휘한다. 옆에서 Cleo는 무표정. 소리 없이도 "군대라면서 엉망"이 읽힌다. 드론이 끝까지 중심이다(혼란 → Cleo에게 복종 → 커피 배달 → Vera 머리 위).
- 길이: **length_test: short** (PRODUCTION §2.2: Volt Labs 14 current, 15 short). 25~30초(엔드 카드 2.5초 포함). timeline.py가 `25 <= DUR <= 30`을 확인한다. 설정 대사는 빼고 개그는 모두 남겼다.
- 제목 규칙(검토 세션 11/27): 제목의 숫자와 단어(12, drone army)는 첫 2초 화면 글자(현수막 DRONE ARMY: 12 UNITS)와 첫 대사("Drone army! All twelve units...")에 있다.
- **Look 2**: `TL.LOOK = 2`, `TL.ACT` 8개 이상, SHOT2 클로즈업(CLEO_CU, VERA_CU), 어깨 너머(OTS_VERA: Vera 어깨 너머로 Cleo), 개그 물건 인서트(INSERT: 한 줄로 선 드론들의 화면에 하트), 가장 큰 펀치라인 줌인(VERA_PUSH: "They're MY drones!"), shotlint 경고 0. 몸이 화면을 가로지르는 움직임 3번: 드론 떼가 화면을 가로질러 Cleo 앞으로 날아가 줄 선다, 드론 넷이 머그를 들고 화면 오른쪽 밖에서 날아 들어와 Vera 손까지 간다, 드론 한 대가 화면을 가로질러 Vera 머리 위에 내려앉는다.
- 댓글(작가님 11/16): 끝 화면 `TL.ASK` = `TEAM VERA OR TEAM CLEO?`, 캡션 첫 줄도 같은 두 선택지 + "Tell me.", 첫 댓글 "Team Vera or Team Cleo?". 끝 화면 동안 얼굴은 y 780 아래.
- 바깥 편(LAB_SERIES §2: 옥상). 14화도 옥상이었지만 계획표대로 옥상 훈련장이다. 칠판은 나오지 않는다 → PAY RENT 동그라미는 이 편에서 보이지 않는다.
- 몸 규칙: 둘 다 옥상 난간(벽돌 파라펫) 뒤, 허리 아래는 난간에 가려진다. 다리는 한 번도 보이지 않는다. 손은 모두 팔째로(Vera는 point와 reachR, Cleo는 두 손 앞).
- 동물: 없음(14화도 없음).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 현수막 DRONE ARMY: 12 UNITS 아래 엉망으로 흩어진 드론들, Vera 머리 위에 걸린 드론 한 대, 그런데도 당당한 지휘 포즈. 소리 없이 읽힌다. 길이 short 25~30초 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자의 드론 군대가 조수 말만 듣는다" |
| 공감 | 5 | 상사보다 신입 말을 더 잘 듣는 팀, 주인보다 다른 사람을 따르는 강아지 같은 기계. 직장·가정 어디서나 겪는 일 |
| 웃음 밀도 | 5 | 1) 1프레임 머리 위 드론(그림) 2) "ATTACK!"에 드론끼리 충돌, 한 대가 이마를 들이받음 "Ow! Formation!"(그림) 3) "Guys. Line up." 한마디에 12대가 순식간에 줄 서서 경례(그림) 4) "They're MY drones!" 5) "Get her a coffee." → 커피 배달(그림) 6) "Fine. They can stay." 7) 머리 위 드론 + "That one likes you." short 기준(2번)보다 많다 |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 10개 이상, CU·OTS·인서트·줌인 각 1번 이상, shotlint 경고 0, 몸이 화면을 가로지르는 움직임 3번(드론 떼, 커피 배달, 머리 위 착지) |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 프레임의 드론 군대가 끝까지 중심. 말장난으로 갈아타지 않고 개그의 대부분이 그림 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Guys. Line up.", "Get her a coffee.", "Fine. They can stay.", "That one likes you." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 장난감 드론, 커피. 상표·작품 이름 없음 |
| 끝 버튼과 반복 재생 | 5 | 끝에 드론이 Vera 머리 위에 앉는 자리가 1프레임과 같다. 다시 보면 1프레임의 그 드론이 처음부터 Vera를 좋아했던 것 |
| 댓글 거리 | 4 | "TEAM VERA OR TEAM CLEO?": 누구 편인가. 따라 할 대사 "Guys. Line up." |
| 반복 금지와 움직임 | 5 | 발명품: 장난감 드론 부대(처음. 14화 날씨 기계, 13화 거울, 12화 조수 로봇). 결말: 화해와 애정(드론이 Vera를 좋아함), 10~14화 결말(바꿔치기, 협상, 폭로, 눈놀이)과 다름. 동물 없음. 움직임 3번 |

- 합계 54/55, 4점 미만 없음. 진행.
- 미국 중심("Guys.", coffee), 영국도 통한다.
- 가장 큰 위험: 25~30초 안에 드론 12대의 움직임이 작아서 폰에서 안 읽히는 것. 대책: 드론은 굵은 외곽선, 밝은 노랑·주황 몸통, 큰 프로펠러 원, 앞면 작은 화면 얼굴. 줄 서기는 WIDE에서 크게, INSERT에서 하트 화면을 가까이.
- 썸네일 각도: Vera가 크게(fluster, 이마에 드론 자국), 뒤에서 드론들이 Cleo에게 경례. 글자 "MY DRONES?!"
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never build a 12-drone army if your assistant is cooler than you | 80.0 (채택: 숫자와 물건, 반전이 다 있다. 현수막과 첫 대사에 12와 drone army가 나온다) |
  | 26 Superlative | The only person my 12 drones obey is my assistant | 77.8 |
  | 21 Mid-Sentence Start | ...and all 12 of my drones only listen to my assistant | 77.8 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (WIDE, 옥상).** 맑은 하늘, 도시 지붕. 위에 현수막 DRONE ARMY: 12 UNITS. 공중에 노랑·주황 장난감 드론 12대가 제멋대로 흔들린다. Vera 머리 위에 드론 한 대가 걸려 있다(프로펠러가 머리카락에). Vera(scheme)는 오른팔로 하늘을 가리키며 지휘, Cleo(deadpan)는 오른쪽에서 두 손을 앞에. 둘 다 벽돌 난간 뒤. 드론 윙윙 소리, 바람 |
| L1 | VERA | `[commanding, shouting]` | Drone army! All twelve units... / ATTACK! | OPEN. "ATTACK"에 드론들이 서로 부딪혀 튕기고, 한 대가 Vera 이마를 들이받는다(ACT back). 머리 위 드론은 날아간다 |
| L2 | VERA | `[pained, then furious]` | Ow! / Formation! | VERA_CU. 이마에 빨간 자국. 다시 가리키지만 드론 두 대가 화면 앞을 휘청 지나간다(ACT shake) |
| L3 | CLEO | `[bored, deadpan]` | Guys. Line up. | CLEO_CU. 손짓 없이 말만(ACT tilt) |
| — | | | | WIDE. 드론 12대가 한꺼번에 화면을 가로질러 Cleo 앞으로 날아가 4대씩 세 줄로 반듯하게 선다. 삑 소리 12번이 한 줄로. 경례하듯 앞으로 까딱 |
| — | | | | INSERT. 줄 선 드론들의 앞 화면이 모두 하트. Cleo 쪽으로 기울어 있다 |
| L4 | VERA | `[outraged, shrill]` | They're MY drones! | VERA_PUSH(클로즈업, 줌인, 가장 큰 펀치라인. ACT pop) |
| L5 | CLEO | `[deadpan]` | Get her a coffee. | OTS_VERA. Vera 어깨 너머로 Cleo(ACT nod). 드론 넷이 줄에서 빠져 화면 오른쪽 밖으로 휙 |
| — | | | | WIDE. 드론 넷이 머그 하나를 매달고 오른쪽에서 화면을 가로질러 날아와 Vera 오른손에 쥐여 준다(Vera reachR). 쿵 소리 대신 손에 닿는 작은 톡 |
| L6 | VERA | `[grudging, quietly]` | Fine. / They can stay. | VERA_MED. 한 모금 홀짝(sip, ACT slump) 뒤에 마지못해. 표정 cool |
| — | | | | VERA_MED 그대로. 드론 한 대가 왼쪽 위에서 화면을 가로질러 내려와 Vera 머리 위에 살포시 앉는다(1프레임과 같은 자리), 화면에 하트. 작은 삑 |
| L7 | CLEO | `[deadpan]` | That one likes you. | END(투샷, 얼굴은 y 780 아래, ACT nod). Vera는 위를 슬쩍 본다. 엔드 카드, TEAM VERA OR TEAM CLEO? |

- 목소리: Vera, Cleo. 새 스톡 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 드론 한 대의 옆면에 "No. 13"(12대라더니 13번이 있다: Vera 머리 위에 앉는 그 드론). 설명하지 않는다.
- 줄기: 시즌 1막(매 화 세계 정복 발명품이 실패한다). 드론은 이후 실험실 선반 소품으로 나온다. PAY RENT 동그라미는 이 편에서 보이지 않는다(실험실 밖).

## 4. 게시 문구

```
Drone army: Team Vera or Team Cleo? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today her drone army only listens to her assistant.

Volt Labs, episode 15.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: TEAM VERA OR TEAM CLEO?
- 첫 댓글: Team Vera or Team Cleo?
- 훅 카드: 없음
- 유튜브 제목: Never build a 12-drone army if your assistant is cooler than you | Volt Labs Ep 15 #shorts

## 5. Sound and music

- 배경: 옥상 street_day 바람(0~25.93초). 드론 떼 윙윙 루프(-33 dB), ATTACK 충돌 clack, 이마 bonk, 줄 서기 zip과 삑 12번(chirps), 커피 배달 whoosh, 한 모금 sip, 머리 위 착지 blip, 옷 스침 cloth.
- 음악(tools/score.py, seed 15): 테마 0초~ATTACK에서 끊김, 줄 서기 동안 scurry(LINE0~INS0), 커피 배달 tiptoe(FETCH0~GIVE+.2), 끝 tag와 버튼.

## 6. 제작하며 고친 것

- 넓은 샷의 인물이 작았다 → 줌 1.2~1.3.
- 이마 자국이 보석처럼 보였다 → 작고 분홍(#ff8a8a), 왼쪽으로.
- 머그와 손이 겹쳤다 → 손잡이를 오른쪽에, 머그를 Vera 뒤에 그리고 1.35배.
- 머그 나르는 드론과 머그 경로가 얼굴을 가로질렀다 → 경로를 위로 올림.
- 어지러운 드론들이 얼굴 위에 있었다 → 얼굴 띠(FACES) 밖으로.
- 표지: Vera의 가리키는 팔이 Cleo 머리를 가로질렀다 → 팔 내림.

## 7. 결과

- 길이 25.93초(엔드 카드 2.5초 포함, length_test: short), -13.8 LUFS, TP -2.6, 검은 프레임 없음, STT 7/7, final_check ALL CHECKS PASS.
- look2_audit 781프레임 실패 0, shotlint ok, ACT 12개.
- 표지 `channel/thumbs/vl15-drone-army.jpg` "MY / DRONES?!"(DRONES?! 강조), 게시 문구 `channel/ig/posts/vl15-drone-army.txt`, postlint READY, 첫 댓글 "Team Vera or Team Cleo?".
