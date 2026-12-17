# Volt Labs 21화 *Rent Is Due* (12/18 금 10:00 KST = 미국 목요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: 집주인 문 앞 층계참. Vera가 초록 렌즈 고글을 쓰고 활짝 웃는다. "Rent is due. So I built hypno goggles!" Cleo: "Or we could just pay it." "Pay? Like a peasant?" 똑똑, 문이 열리고 동그란 안경의 집주인. "Look deep into my goggles..." 그의 안경알에 소용돌이가 돈다. "You will forget all the rent we owe!" "I forget... all the rent you owe." Cleo가 슬쩍 "Also, fix the hot water." "I fix... the hot water." 욕심낸 Vera: "And bow to Queen Vera!" 고글이 펑. 깨어난 집주인: "Queen who? Rent. Friday." "Just this month?" "What else would you owe?" Cleo: "Nothing at all." 끝 꼬리: 실험실 칠판, 집주인 팔이 PAY RENT 22번째 동그라미를 그리고, Cleo가 지우개로 싹 지운 뒤 동그라미 하나.

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- **첫 프레임(항목 14)**: Vera 얼굴이 크고 정면(scheme, 활짝), 머리에 큰 초록 소용돌이 렌즈 고글(처음부터 소용돌이가 돈다, 0.1초부터 움직임). 오른쪽 Cleo(deadpan). 둘 사이 뒤에 집주인 문(진한 나무, 놋쇠 "LANDLORD" 명판). 아래쪽은 난간 위에 올린 두 사람의 손(팔째)과 난간 앞에 붙은 선명한 "RENT DUE $1,200" 고지서. 자막은 어두운 받침 상자. 첫 대사 0초 시작.
- **리뷰 메모 반영**: (1) 3.0초 전에 첫 컷(OPEN → GOGGLES 인서트, "built"에서). (2) 아래 1/4은 흐린 소품만이 아니라 손, 고지서, 난간 위 고글 리모컨처럼 읽히는 것. (3) 0프레임 아래 20%가 비지 않게(손·고지서·난간). (4) 전환 박자에서 주인공 40% 이상, 흰 연기 반쪽 화면 없음(와이프는 문짝과 소용돌이).
- 길이: **length_test: current**. 40~42초(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`와 첫 단어 0.3초 이내를 확인한다.
- 제목 규칙: 제목의 단어(hypnotize, landlord, rent is due) 중 "rent is due"는 첫 대사, "LANDLORD"는 0프레임 문 명판, 최면은 첫 줄의 "hypno goggles".
- **항목 15**: 펀치라인마다 주인공이나 개그 물건(고글, 소용돌이 안경)이 화면 높이 40% 이상. 와이드는 설정용 하나(문이 열리는 LORD_MED 앞)뿐.
- **Look 2 + 카메라·조명(CAMERA_LIGHTING, VL19/20 엔진)**: `TL.LOOK = 2`, `TL.ACT` 8개 이상. 네 층(먼 층계 창과 저녁 도시 420, 중간 벽지 벽·문 140, 인물 0, 흐린 앞 난간 기둥 −300). 저녁 복도 따뜻한 전구 키, 창 쪽 차가운 림, 고글 소용돌이만 블룸, 그레인. 같은 프레이밍 연속 최대 둘. 와이프 2번: 문짝이 렌즈를 가로지름, 소용돌이가 화면을 채움.
- 개그 물건: 초록 소용돌이 고글(첫 프레임부터 끝까지) → 집주인 안경알 속 소용돌이 → 펑 터진 고글(연기 작은 퍼프, 얼굴은 보임).
- 몸 규칙: 층계참 난간(반벽)이 허리 아래를 가린다. 손은 모두 팔째로. 집주인 손은 문틀 뒤, 꼬리의 분필 팔은 화면 밖에서 들어오는 소매째.
- **PAY RENT 줄기(LAB_SERIES 107행)**: 최면에서 깬 집주인이 자기 손으로 22번째 동그라미를 그리고 떠난다. Cleo가 칠판을 싹 지우고 PAY RENT에 동그라미 하나로 다시 시작(22화는 2개). 칠판 컷은 엔드 카드와 겹치는 꼬리에만, 시간을 늘리지 않는다.
- 다른 편과 겹치지 않게: 결말은 **악당 계획이 오히려 빚을 지움(조수가 한 줄로 정리)**: 14~20화 결말(바꿔치기, 실패가 놀이, 화해, 손님이 됨, 권력 이동, 방치된 반복, 무기가 아침 식사)과 다름. 장소: 집주인 문 앞 층계참(처음).
- 동물: 없음.
- 그림체: 시즌 1 그대로(lab.js 리그). 층계참, 문, 집주인, 고글 소용돌이는 film.js에서 그린다. 집주인은 4·7화와 같은 사람(빗어 넘긴 머리, 겨자색 카디건, 같은 목소리).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 소용돌이 고글 쓴 Vera, 무표정 Cleo, 뒤에 LANDLORD 문, 앞에 RENT DUE 고지서. 0초에 "Rent is due." 소리 없이도 "집주인을 홀리려 한다"가 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "월세가 밀린 미친 과학자가 최면 고글로 집주인을 홀린다" |
| 공감 | 5 | 월세 날의 공포와 안 고쳐 주는 온수. 세입자라면 누구나 |
| 웃음 밀도 | 5 | 1) 고글 쓴 0프레임(그림) 2) "Or we could just pay it." 3) "Like a peasant?" 4) 소용돌이 안경 집주인(그림) 5) "I forget... all the rent you owe." 6) "Also, fix the hot water." 7) "I fix... the hot water." 8) "Bow to Queen Vera!" + 고글 펑(그림) 9) "Queen who? Rent. Friday." 10) "What else would you owe?" 11) "Nothing at all." 12) 칠판 리셋(그림) |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 12개 이상, CU·인서트·줌인·OTS 느낌 집주인 샷, 네 층 깊이, 와이프 2번, shotlint 경고 0 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 첫 줄 "Rent is due"가 마지막 "Rent. Friday."와 칠판 PAY RENT로 닫힌다. 고글이 처음부터 끝까지 |
| 영어가 자연스러운가 | 5 | 짧은 미국 말투: "Or we could just pay it.", "Like a peasant?", "Rent. Friday." |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 월세, 집주인, 최면 소용돌이(만국 공통 만화 기호) |
| 끝 버튼과 반복 재생 | 4 | 칠판 동그라미 리셋은 시리즈 팬에게 보상. 루프 연결(마지막 "Nothing at all." → 첫 "Rent is due.")은 약해서 4 |
| 댓글 거리 | 5 | "HYPNOTIZE OR PAY?": 어느 쪽? 집주인에게 시킬 한 가지(온수처럼) 댓글로 |
| 반복 금지와 움직임 | 5 | 발명품: 최면 고글(처음). 결말: 빚이 지워짐, 14~20화와 다름. 장소 처음. 동물 없음. 문이 렌즈를 가로지름 |

- 합계 54/55, 4점 미만 없음. 진행.
- 미국·영국 모두 통한다(rent, landlord, hot water 양쪽 다 쓰는 말).
- 가장 큰 위험: 집주인이 중간 층(문간)이라 작아 보이는 것. 대책: 집주인 샷은 그의 얼굴에 맞춘 CU/MED(얼굴과 안경 40% 이상). 둘째 위험: 고글 펑 연기가 얼굴을 가림. 대책: 작은 퍼프 두 개, 얼굴 위가 아니라 머리 위와 옆.
- 썸네일 각도: Vera 크게(scheme, 소용돌이 고글), 옆에 안경에 소용돌이 돈 집주인, Cleo 무표정. 글자는 /yt-package로 정한다(최근 10개 표지와 안 겹치게).
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never hypnotize your landlord when rent is due | 81.4 (채택: rent is due는 첫 대사, LANDLORD는 0프레임 명판) |
  | 2 Negative Command | Never hypnotize your landlord with zero testing | 81.4 (20화 꼬리표와 겹침) |
  | 이유 고백 | Rent is due, so I built hypno goggles | 51.8 |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (TWO, 층계참).** Vera(scheme) 왼쪽 크게, 소용돌이 고글이 돈다. 오른쪽 Cleo(deadpan). 둘 사이 뒤 LANDLORD 문. 아래 난간 위 두 사람의 손, 난간 앞 RENT DUE 고지서. 자막은 어두운 받침 상자 |
| L1 | VERA | `[excited, scheming whisper-shout]` | Rent is due. / So I built hypno goggles! | OPEN → "built"에서 GOGGLES 인서트(고글 소용돌이 줌인, ACT pop) |
| L2 | CLEO | `[deadpan, flat]` | Or we could just pay it. | CLEO_CU(ACT tilt) |
| L3 | VERA | `[scoffing, grand]` | Pay? Like a peasant? | VERA_CU(ACT lean). 이어서 KNOCK 인서트: Vera 주먹(팔째)이 문을 똑똑 |
| — | | | | 문이 렌즈 쪽으로 열리며 화면을 가로지르는 와이프 → 문간의 집주인 |
| L4 | LANDLORD | `[gruff, suspicious]` | Rent's due Friday. / What's with the goggles? | LORD_MED, 동그란 안경, 눈을 가늘게(ACT tilt) |
| L5 | VERA | `[slow, spooky hypnotist voice]` | Look deep / into my goggles... | VERA_PUSH. 고글이 빛나며 소용돌이가 빨라짐(블룸, ACT lean) |
| — | | | | 소용돌이가 화면을 채우는 와이프 |
| L6 | VERA | `[spooky, commanding]` | You will forget / all the rent we owe! | LORD_CU. 집주인 안경알에 소용돌이가 돈다(ACT sway) |
| L7 | LANDLORD | `[monotone, dazed, slow]` | I forget... / all the rent you owe. | LORD_CU 유지, 입만 멍하게 |
| L8 | VERA | `[giddy whisper]` | It works! | TWO(둘이 몸을 붙이고, ACT pop) |
| L9 | CLEO | `[deadpan, quick]` | Also, fix the hot water. | CLEO_CU2(ACT nod) |
| L10 | LANDLORD | `[monotone, dazed]` | I fix... the hot water. | OTS 느낌 집주인 샷(Vera 고글 너머, ACT sway) |
| L11 | VERA | `[greedy, grand]` | And bow to Queen Vera! | VERA_CU2(cheer). 고글이 지지직, 펑! 머리 위 작은 연기 둘(ACT shake) |
| L12 | LANDLORD | `[snapping awake, gruff]` | Queen who? / Rent. Friday. | LORD_CU2. 안경 소용돌이가 사라지고 번쩍 깸(ACT pop) |
| L13 | VERA | `[small, hopeful]` | Just this month? | VERA_MED(fluster, 그을린 고글, ACT slump) |
| L14 | LANDLORD | `[puzzled, gruff]` | What else would you owe? | LORD_MED2(ACT tilt) |
| L15 | CLEO | `[deadpan]` | Nothing at all. | END (TWO). Cleo 정면, Vera 땀. 엔드 카드, HYPNOTIZE OR PAY? |
| — | | | | 꼬리(엔드 카드와 겹침): BOARD. 실험실 칠판 PAY RENT 21개 동그라미, 카디건 소매 팔이 22번째를 그리고 빠진다. Cleo 팔이 지우개로 싹 지우고 동그라미 하나. 분필, 지우개 소리 |

- 목소리: Vera, Cleo, 집주인(4·7화와 같은 목소리). 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 문 옆 우편함에 "VOLT, V. — UNIT 2B"(세입자 표시), 고지서 "FINAL NOTICE" 도장.
- 줄기: PAY RENT 동그라미가 21개에서 22개가 되었다가 1개로 리셋(LAB_SERIES 107행). 22화부터 2개.

## 4. 게시 문구

```
Hypno goggles or just pay the rent: which would you try? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she tries to hypnotize the landlord when rent is due.

Volt Labs, episode 21.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: HYPNOTIZE OR PAY?
- 첫 댓글: Hypnotize or pay?
- 훅 카드: 없음
- 유튜브 제목: Never hypnotize your landlord when rent is due | Volt Labs Ep 21 #shorts (yt-package 80/100, 훅 81.4 STRONG)
- 표지 문구: BOW / TO ME! (BOW 강조; 최근 10개와 안 겹침)

## 5. Sound and music

- 배경: 층계참 실내 공기(stairwell, 새로 만듦), 칠판 꼬리는 실험실 웅웅(lab_hum). 노크(knock), 문 열림(door_open), 고글 윙(whir), 최면 소리(hypno, 새로 만듦), 펑(zap, puff), 전원 꺼짐(powerdown), 분필(chalk), 지우개(eraser, 새로 만듦), 옷 스침(cloth), 휙(whoosh, swish). 새 효과음 셋, 나머지는 앞 편에서 복사.
- 음악(tools/score.py, seed 21): 테마 0초~L3, 최면 동안 낮게 흔들림, 펑에서 멈춤, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- 전경 고사리가 RENT DUE 고지서를 가렸다 → 고사리를 오른쪽 끝(x 1075)으로, 고지서는 (640,1418), VOLT LABS 표지판은 왼쪽으로.
- 집주인 안경의 보라 소용돌이가 흐려 보였다 → 색을 '#6a2fc0', 선 굵기 5, 빛 번짐을 더함.
- 고글이 터질 때 튀어나온 렌즈가 볼과 HYPNO 3000 상자를 덮었다 → 렌즈를 오른쪽 위로 날림.
- OTS 샷 앞쪽의 흐린 머리가 얼룩처럼 보였다 → 뺌.
- 칠판 마지막 장면의 동그라미 21개가 구분되지 않았다 → 크기와 위치를 하나씩 다르게, 22번째는 더 크게.
- Cleo가 든 손이 화면 끝에서 잘렸다 → 손 위치를 안쪽으로.
- 노크 주먹 인서트가 작았다 → 4.4배. 터질 때 연기가 얼굴 절반을 덮었다 → 연기를 작고 위쪽으로.
- 빌드가 mix 단계에서 멈춤(cloth 소리 파일 없음) → VL20의 cloth 효과음을 복사하고 prompts.json에 추가, mix부터 다시 돌림(전체 렌더는 한 번).
- 제목 "I hypnotized my landlord"가 훅 31.8 WEAK → "Never hypnotize your landlord when rent is due"(81.4 STRONG). 표지 "WHAT RENT?!"이 제목과 rent가 겹침 → "BOW / TO ME!".
- 표지: HYPNO 3000 전선이 연기처럼 보였다 → 전선을 뺌.

## 7. 결과

- 길이 41.68초(엔드 카드 2.5초 포함, length_test: current), -13.9 LUFS, TP -2.9, LRA 2.9, 검은 프레임 없음, STT 15/15, 한국어 0, final_check ALL CHECKS PASS. STT의 "Ha, pay?"의 Ha는 L3 태그 [scoffing]의 코웃음 소리(군말 아님).
- look2_audit 1253프레임(리그-프레임 1484) 실패 0, shotlint ok, LOOK 2. 와이프: 집주인 최면 순간 소용돌이 와이프(약 16초), 고글 폭발 연기(약 31초).
- 첫 3초: 2.06초에 고글 인서트(Vera CU)로 컷. 첫 프레임부터 고글 소용돌이가 돌고 HYPNO 3000 불빛이 깜빡임.
- 첫 프레임: 왼쪽 Vera(빛나는 소용돌이 고글, 활짝 웃음), 오른쪽 무표정 Cleo, 뒤에 LANDLORD 문, 아래 25%에 난간과 VOLT LABS 표지판·RENT DUE $1,200 FRIDAY 고지서(읽힘), 전경 기둥과 고사리. 첫 줄 "Rent is due. So I built hypno goggles!" 0초 시작.
- 펀치라인마다 크기: L3 "Pay? Like a peasant?" Vera CU 약 60%, 노크 인서트, L7 "You will forget..." 집주인 약 55%, L8 "I forget... all the rent you owe." 집주인 약 60%, L10 "Also, fix the hot water." Cleo CU 약 70%, L12 "And bow to Queen Vera!" Vera CU 약 75%, 폭발 후 Vera 약 65%, "Queen who? Rent. Friday." 집주인 약 55%, END 셋 샷, 칠판 꼬리 동그라미 22개.
- Cleo 자막 상자: plates()가 화자와 상관없이 같은 어두운 상자. Cleo 줄(4.3, 24.3, 34.3, 37.3초)에서 Vera와 같은 어두운 상자 확인.
- 웃음 셋 이상: Cleo의 "Or we could just pay it." 대 "Like a peasant?", Cleo가 끼워 넣은 "fix the hot water", 과욕의 "bow to Queen Vera"에 고글 폭발(보이는 웃음), "Just this month?", 칠판의 PAY RENT 동그라미 22번째(보이는 웃음).
- 표지 `channel/thumbs/vl21-rent-is-due.jpg` "BOW / TO ME!"(BOW 강조, 최근 10개와 안 겹침): 소용돌이 고글로 크게 웃는 Vera가 HYPNO 3000을 들고, 옆에 무표정 Cleo와 고지서. 게시 문구 `channel/ig/posts/vl21-rent-is-due.txt`, postlint READY, hook 81.4 STRONG, yt-package 80/100, 첫 댓글 "Hypnotize or pay?".
- CAMERA_LIGHTING §5:
  - 들어간 것: 평면 카메라, 전경 흐림 소품(기둥, 고사리), 고글·안경 렌즈 블룸, 그레인, 그림자와 테두리 빛, 와이프 2번, 노크와 폭발에 카메라 흔들림, 컷마다 프레이밍 교대.
  - 안 들어간 것: 최면 순간 복도 조명 바꾸기.
  - 확인: 완성본 시트 전부, 첫 3초 시트, 첫 프레임, 대사 중 얼굴 선명, 자막 위치, 손이 팔에 붙어 있음.
- 다음 편으로 넘김: 고글 과부하(29.5~30.5초) 렌즈 빛 번짐이 Vera 얼굴 왼쪽을 노랗게 덮음(이목구비는 읽힘), "And bow to Queen Vera!" 자막이 밝은 소매 위에서 첫 순간 흐림.
