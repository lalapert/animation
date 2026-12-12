# Volt Labs 20화 *The Death Satellite* (12/16 수 10:00 KST = 미국 화요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: 뒷마당. Vera가 빨간 발사 버튼에 손을 얹고 활짝 웃는다. 뒤에는 흰 로켓 "DEATH SAT". "Behold my death satellite! Zero testing! Launch!" 로켓이 연기 기둥을 남기고 솟는다. Cleo는 식빵 한 장을 들고 "Have you seen the toaster?" Vera: "Who needs toast? Soon I'll rule the world!" 궤도에서 로켓 코가 열리고 나온 건 크롬 토스터. 화면을 본 Vera: "Why does my death ray have a crumb tray?" "That's the toaster." "I launched the toaster?!" "With my bread in it." "Fine! Death ray... fire!" 토스터가 땡, 하늘에서 노릇한 토스트 두 장이 떨어져 Cleo 접시에 착. "Perfect toast." "...Can I have one?" "Incoming." 둘째 토스트가 Vera 머리 위에 착.

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- **첫 프레임(항목 14)**: Vera 얼굴이 크고 정면(laugh, 활짝), 오른팔째 손이 콘솔의 큰 빨간 버튼 위. 오른쪽 뒤에 Cleo(deadpan)가 식빵 한 장을 들고 있다: 광기 대 무표정의 대비. 둘 사이 뒤로 흰·빨강 로켓(초록 번개, "DEATH SAT")이 김을 뿜고 떨린다(0.1초부터 움직임). 뒤는 하늘과 벽돌 벽(로켓 흰·빨강, 버튼 빨강과 다른 색 계열). 아래 30%에 흐린 앞 소품 3개(정원 난쟁이, 물뿌리개, 플라밍고). 자막은 어두운 받침 상자. 첫 대사 0초 시작.
- **항목 17 (a)**: 첫 3초 안에 컷 하나(OPEN → BUTTON 인서트, 손이 버튼을 쾅) 그리고 로켓이 처음부터 흔들린다. **(b)**: Cleo 자막 상자도 Vera와 같은 어두운 판(film.js plates(), 화자 상관없이 같은 alpha .8).
- 길이: **length_test: current**. 40~42초(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`와 첫 단어 0.3초 이내를 확인한다.
- 제목 규칙: 제목의 단어(launch, death satellite, zero testing)는 첫 대사 "Behold my death satellite! Zero testing! Launch!"에 모두 있다.
- **항목 15**: 모든 펀치라인에서 주인공이나 개그 물건이 화면 높이 40% 이상. 궤도 장면은 토스터를 크게(ORBIT 인서트, 토스터 40% 이상). 와이드는 설정용 하나(LAUNCH, 로켓 이륙).
- **Look 2 + 카메라·조명(CAMERA_LIGHTING, VL19 엔진)**: `TL.LOOK = 2`, `TL.ACT` 8개 이상. 핀홀 카메라, 네 층(먼 하늘·지붕선 420, 중간 담장·빨랫줄·나무 140, 인물 0, 흐린 앞 소품 −300). 낮 햇빛 위쪽 따뜻한 림, 하늘색 그림자, 로켓 불꽃·토스터 열선만 블룸, 그레인. 같은 프레이밍 연속 최대 둘. 화면을 가로지르는 움직임 2번: 로켓 이륙(아래→위), 토스트 낙하(위→아래).
- 개그 물건 규칙: 로켓(첫 프레임 약 35%) → 크롬 토스터(궤도, 검은 우주와 다른 색, 40% 이상) → 노릇한 토스트(하늘색 위 갈색). 토스트가 끝까지(마지막 버튼은 Vera 머리 위 토스트).
- 몸 규칙(전신 리그 없음): 뒷마당 장면은 허리 아래가 긴 나무 작업대(발사 콘솔)에 가린다. 손은 모두 팔째로(버튼은 Vera reachR, 접시는 Cleo reachL).
- 다른 편과 겹치지 않게: 결말은 **무기가 아침 식사가 됨(조수가 수혜자)**: 14~19화 결말(바꿔치기, 실패가 놀이, 화해, 손님이 됨, 권력 이동, 방치된 반복)과 다름. 바깥: 뒷마당(처음).
- 21화 복선: 토스터 옆면에 Vera가 붙인 "PROPERTY OF VERA" 스티커(설명하지 않는다). 21화 *Rent Is Due*의 PAY RENT는 이번엔 안 보임.
- 동물: 없음(19화도 없음, 연속 동물 개그 아님).
- 그림체: 시즌 1 그대로(lab.js 리그). 뒷마당, 로켓, 우주, 토스터, 토스트는 film.js에서 그린다.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 버튼 위 손, 활짝 웃는 Vera, 무표정 Cleo, 김 뿜는 로켓. 0초에 "Behold my death satellite!". 소리 없이도 "저걸 쏜다"가 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자가 뒷마당에서 종말 위성을 쐈는데 궤도에 오른 건 토스터였다" |
| 공감 | 4 | 아침에 토스터 없어진 걸 아는 사람의 짜증("With my bread in it."). 직접 겪는 일은 아니라 4 |
| 웃음 밀도 | 5 | 1) 버튼 앞 광기 vs 식빵 든 무표정(그림) 2) "Zero testing!" 3) "Who needs toast?" 4) 로켓 코에서 나오는 토스터(그림) 5) "crumb tray" 6) "That's the toaster." 7) "I launched the toaster?!" 8) "With my bread in it." 9) 땡! 토스트 발사(그림) 10) "Perfect toast." 11) "...Can I have one?" 12) "Incoming." + 머리 위 토스트(그림) |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 14개 이상, CU·OTS·인서트·줌인·와이드, 네 층 깊이, 가로지름 2번, shotlint 경고 0 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 프레임의 식빵과 로켓이 결말의 토스트가 된다. L2 "toaster?" 질문이 L6에서 답이 된다 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Who needs toast?", "With my bread in it.", "Incoming." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 위성, 토스터, 토스트. 상표·작품 이름 없음 |
| 끝 버튼과 반복 재생 | 4 | 첫 대사의 "Zero testing!"이 토스터로 값을 치른다. 다시 보면 첫 프레임 Cleo가 이미 식빵을 들고 토스터를 찾고 있다. 루프 연결은 약해서 4 |
| 댓글 거리 | 5 | "DEATH RAY OR TOAST?": 어느 쪽이 더 쓸모 있나. 따라 할 대사 "Who needs toast?", "With my bread in it." |
| 반복 금지와 움직임 | 5 | 발명품: 종말 위성(처음). 결말: 무기가 아침 식사, 14~19화와 다름. 동물 없음. 가로지름 2번 |

- 합계 53/55, 4점 미만 없음. 진행.
- 미국·영국 모두 통한다(toast, toaster, back yard는 양쪽 다 쓰는 말).
- 가장 큰 위험: 궤도 장면에서 토스터가 작아 보이는 것(우주는 넓다). 대책: 궤도는 와이드 없이 인서트만, 토스터가 화면 높이 40% 이상, 지구 곡선은 뒤 작게. 둘째 위험: 떨어지는 토스트가 작아 웃음이 약함. 대책: 낙하는 하늘 CU(토스트 약 30%), 착지는 Cleo CU(접시와 토스트가 얼굴 옆).
- 썸네일 각도: Vera 크게(fluster, 화면 속 토스터를 보고 경악), 옆에 크롬 토스터. 글자 "I LAUNCHED / THE TOASTER?!"(TOASTER 강조). 최근 10개 표지와 안 겹침.
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command + 숫자 말 | Never launch a death satellite with zero testing | 80.2 (채택: launch, death satellite, zero testing 모두 첫 대사에) |
  | 2 Negative Command | Never launch a death satellite from your back yard | 52.2 (구체성 약함) |
  | 실수 고백 | I launched a death satellite from my back yard | 34.2 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (TWO, 뒷마당).** Vera(laugh) 왼쪽 크게, 팔째 손이 빨간 버튼 위. 오른쪽 Cleo(deadpan)가 식빵을 든다. 사이 뒤 로켓이 김을 뿜으며 떤다. 아래 흐린 난쟁이·물뿌리개·플라밍고. 자막은 어두운 받침 상자 |
| L1 | VERA | `[manic, triumphant shouting]` | Behold my death satellite! / Zero testing! Launch! | OPEN → "Launch"에 BUTTON 인서트(손이 버튼을 쾅, ACT pop) |
| — | | | | LAUNCH (WIDE). 로켓이 점화, 연기 기둥을 남기고 화면 위로(가로지름 1). 연기가 화면을 덮는 와이프 |
| L2 | CLEO | `[deadpan, flat]` | Have you seen the toaster? | CLEO_CU, 연기 걷히며 식빵 든 Cleo(ACT tilt) |
| L3 | VERA | `[dismissive, grand]` | Who needs toast? / Soon I'll rule the world! | VERA_CU(ACT lean), 두 팔 번쩍(cheer) |
| — | | | | ORBIT (INSERT, 우주). 지구 곡선 위 로켓 코가 열리고, 크롬 토스터가 천천히 돌며 나온다(40% 이상). 옆면 "PROPERTY OF VERA" 스티커 |
| L4 | VERA | `[excited, scheming]` | Satellite deployed! / Arming the death ray! | VERA_MED, 콘솔 앞 손을 비빈다(ACT pop) |
| L5 | VERA | `[confused, squinting]` | Why does my death ray / have a crumb tray? | SCREEN (INSERT). 콘솔 화면 속 토스터 아래 부스러기 받침이 덜렁(ACT tilt) |
| L6 | CLEO | `[deadpan, flat]` | That's the toaster. | OTS(Vera 어깨 너머 Cleo, ACT nod) |
| L7 | VERA | `[horrified, shrieking]` | I launched the toaster?! | VERA_PUSH(줌인, fluster, ACT shake) |
| L8 | CLEO | `[flat, a little annoyed]` | With my bread in it. | CLEO_CU2(웃음 동안 카메라 정지, ACT tilt) |
| L9 | VERA | `[furious, shouting]` | Fine! Death ray... fire! | BUTTON2. 버튼을 쾅(ACT pop) |
| — | | | | ORBIT2 (INSERT). 토스터 열선이 빨갛게, "땡!" 노릇한 토스트 두 장이 튀어 오른다 |
| — | | | | FALL (SKY CU). 구름 사이로 토스트 두 장이 빙글빙글 떨어진다(위→아래, 가로지름 2) |
| L10 | CLEO | `[deadpan, quietly pleased]` | Perfect toast. | CATCH (CLEO CU). 접시를 내민 Cleo, 토스트가 착(ACT nod) |
| L11 | VERA | `[small, hopeful]` | ...Can I have one? | VERA_CU2(ACT slump) |
| L12 | CLEO | `[deadpan]` | Incoming. | END (TWO MED). Cleo가 위를 가리키고, 둘째 토스트가 Vera 머리 위에 착(ACT back). 얼굴은 y 780 아래. 엔드 카드, DEATH RAY OR TOAST? |

- 목소리: Vera, Cleo. 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 토스터 옆면 "PROPERTY OF VERA" 스티커(Cleo 토스터인데 Vera 것이라 써 놓음).
- 줄기: 시즌 1막(매 화 발명품이 실패한다). 칠판이 나오지 않는 편이라 PAY RENT 동그라미는 이번엔 보이지 않는다.

## 4. 게시 문구

```
Death ray or perfect toast: which one would you launch? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she launches a death satellite from the back yard with zero testing.

Volt Labs, episode 20.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: DEATH RAY OR TOAST?
- 첫 댓글: Death ray or toast?
- 훅 카드: 없음
- 유튜브 제목: Never launch a death satellite with zero testing | Volt Labs Ep 20 #shorts

## 5. Sound and music

- 배경: 뒷마당 낮 거리(street_day), 하늘 장면 바람(sky_wind). 버튼 쾅(slam), 점화(ignite), 로켓(rocket), 발사(launch), 로켓 김(fizz), 토스터 튀어 오름(toaster_pop), 땡(desk_bell), 낙하 휘파람(fall), 접시·머리 착지(flop), 옷 스침(cloth), 휙(whoosh). 전부 앞 편에서 복사, 새 효과음 없음.
- 음악(tools/score.py, seed 20): 테마 0초~L3, 발사 위로 리프트, 궤도 아래 낮게, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- SCREEN 화면에서 부스러기 받침이 화면 밖으로 나갔다 → 토스터를 x 430으로, 받침 0.5까지만, 부스러기는 오른쪽에서 왼쪽으로.
- 빵이 Cleo 손보다 컸다 → 0.75배.
- "Fine! Death ray... fire!" 샷(SLAM)이 낮은 각도 탓에 와이드가 되어 Vera가 작았다(펀치라인 40% 미달) → Vera CU(fill .4)로 바꿈.
- SLAM, ORBIT2, FALL이 같은 프레이밍 셋 연속 → FALL을 와이드(1.2배)로.
- ORBIT2의 "DING!" 별이 오른쪽 끝에서 잘렸다 → 안쪽으로 옮김.
- Vera 기대기/뒤로 젖히기 ACT 일부를 Cleo 쪽과 고개 끄덕임으로 바꿔 팔 위치와 충돌하지 않게.
- 표지: Vera 손이 토스터를 가렸다 → 손을 낮추고(point .5) 토스터를 위로, 불꽃은 오른쪽 아래로.

## 7. 결과

- 길이 40.55초(엔드 카드 2.5초 포함, length_test: current), -13.9 LUFS, TP -2.8, LRA 6.6, 검은 프레임 없음, STT 12/12, 한국어 0, final_check ALL CHECKS PASS.
- look2_audit 1220프레임(리그-프레임 1964) 실패 0, shotlint ok, LOOK 2, 몸(물체)이 화면을 가로지르는 움직임: 로켓이 아래→위(LAUNCH 5.0초), 토스트 두 장이 위→아래(FALL 31.1~32.7초). 와이프 2번(발사 연기 → Cleo CU, 구름 → 하늘).
- 첫 3초: 2.28초에 버튼 인서트로 컷, 로켓 꼭대기 불빛 깜빡임과 김.
- 첫 프레임: Vera가 왼쪽에 크게 정면으로 활짝 웃고, 오른쪽 Cleo는 무표정, 가운데 빨간 DEATH SAT 로켓(화면 높이 약 45%, 하늘·초록과 다른 색), 어두운 판 자막, 아래 30%에 흐린 난쟁이 인형·물뿌리개·플라밍고와 체크 식탁보. 첫 줄 "Behold my death satellite! / Zero testing! Launch!" 0초 시작(제목 단어 death satellite, zero testing).
- 펀치라인마다 크기: L5 화면 토스터 약 40%(18~20초), L6 21.3초 Cleo OTS 약 50%, L7 22.1초 Vera CU 약 85%, L8 24.6초 Cleo CU, L9 26.4초 Vera CU 약 70%, 띵 인서트 토스터 약 45%, L10 33.2초 토스트+Cleo CU, L11 Vera CU, L12/머리 위 토스트 END 투샷 Cleo 약 55%.
- Cleo 자막 상자: plates()가 화자와 상관없이 같은 'rgba(18,10,42,.8)'. 밝은 배경(체크 식탁보, 하늘) 위 Cleo 줄(7.5, 21.3, 24.6, 33.5, 36.2초)에서 Vera와 같은 어두운 상자 확인.
- 표지 `channel/thumbs/vl20-death-satellite.jpg` "I LAUNCHED / THE TOASTER?!"(TOASTER 강조, 최근 10개와 안 겹침): 크게 당황한 Vera가 불꽃 타고 나는 토스터와 토스트를 가리킴. 게시 문구 `channel/ig/posts/vl20-death-satellite.txt`, postlint READY, hook 80.2 STRONG, yt-package 80/100(남은 것: 시리즈 꼬리표 포함 제목 길이, 모바일 잘림은 주제 보존), 첫 댓글 "Death ray or toast?".
- CAMERA_LIGHTING §5:
  - 들어간 것: 평면 카메라, 전경 흐림 소품, 불꽃·토스터 열선 블룸, 그레인, k2Shade 그림자와 테두리 빛, 와이프 2번, 점화·버튼·머리 착지에 카메라 흔들림, 컷마다 프레이밍 교대.
  - 안 들어간 것: 우주 장면 따로 조명 바꾸기.
  - 확인: 컷 앞뒤 프레임 전부(완성본 시트), 첫 프레임, 대사 중 얼굴 선명, 자막 위치.
- 다음 편으로 넘김: FALL 첫 순간 토스트 사이 빈 하늘 한 박자(31.25초), OTS 왼쪽 아래 흐린 어깨가 밝음.
