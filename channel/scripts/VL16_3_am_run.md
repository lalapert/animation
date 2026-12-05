# Volt Labs 16화 *3 AM Run* (12/8 화 10:00 KST, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: Vera의 공중전화 부스 순간이동기가 고장 나 새벽 3시 Void Mart 계산대 뒤에 떨어진다. Vera는 계산대 위에 대자로 뻗어 있고, Rae는 커피를 홀짝이며 "Paper or plastic?" "나는 손님이 아니라 슈퍼빌런이야!" MAGS는 회원 가입을 권하고(악당은 할인 제외), 부스 문이 떨어져 나가며 Cleo가 끊어진 수화기를 들고 나온다. "The booth's broken." Rae가 공짜 커피를 밀어 주자 Cleo와 Rae가 똑같이 홀짝. "I live here now." Vera는 혼자 세계를 정복하겠다며 부스로 돌아가 사라졌다가, 1초 만에 다시 튕겨 나와 계산대 위를 미끄러져 1프레임과 같은 자세로 멈춘다. "Paper or plastic?" "...Plastic."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- 3초 유지율이 높은 편은 첫 프레임이 큰 개그 그림인 편(6화 78.9%, 7화 81.4%), 첫 2초가 약한 VL11·VL12는 46~57%. **첫 프레임은 개그 그림**: 번쩍 사그라드는 섬광, 연기 나는 공중전화 부스(간판 TELEPORTER), 부스 앞에서 머리 위로 별이 도는 어지러운 Vera(연기), 그 옆에서 눈 하나 깜짝 않고 커피를 홀짝이는 Rae, 벽시계 3:00 AM. 소리 없이도 "실험이 실패해서 편의점에 떨어졌다"가 읽힌다.
- 길이: **length_test: current** (PRODUCTION §2.2: VL15 short 다음 VL16 current). 40~42초(엔드 카드 2.5초 포함). timeline.py가 `40 <= DUR <= 42`를 확인한다.
- 제목 규칙(검토 세션 11/27): 제목의 단어와 숫자(teleporter, 3 AM)는 첫 2초 화면 글자(부스 간판 TELEPORTER, 벽시계 3:00 AM)에 있다.
- **Look 2**: `TL.LOOK = 2`, `TL.ACT` 8개 이상, SHOT2 클로즈업(RAE_CU, VERA_CU, CLEO_CU), 미디엄(OTS_RAE: Rae 어깨 너머로 찍으면 바로 옆의 Rae가 둘로 보여서 Cleo 미디엄으로 바꿨다), 개그 물건 인서트(INSERT: 끊어진 수화기를 든 Cleo의 손과 부스), 가장 큰 펀치라인 줌인(VERA_PUSH "Do members get a discount?", MAGS_PUSH "Evil excluded!"), 같은 프레이밍 연속 컷 2개 이하, shotlint 경고 0. 몸이 화면을 가로지르는 움직임 3번: Cleo가 부스에서 Vera 뒤를 지나 계산대 가운데까지 걸어온다, Vera가 씩씩대며 부스로 행진한다, 튕겨 나온 Vera가 Cleo 뒤를 지나 Rae에게 부딪히고 다시 Cleo 뒤를 지나 돌아온다.
- 교차 출연(LAB_SERIES §2: Void Mart). 무대는 Void Mart 매장(vmkit.js buildStore 그대로), 부스는 왼쪽 선반 앞 계산대 뒤에 서 있다. 칠판이 없으니 PAY RENT 동그라미는 이 편에서 보이지 않는다.
- 몸 규칙: 세 사람 모두 계산대 뒤, 허리 아래는 계산대 앞판에 가려진다. 다리는 한 번도 보이지 않는다. 손은 모두 팔째로(Cleo 수화기와 컵은 reachL, Rae 컵 밀기는 reachL, 커피는 mug).
- 댓글(작가님 11/16): 끝 화면 `TL.ASK` = `PAPER OR PLASTIC?`, 캡션 첫 줄도 같은 두 선택지 + "Tell me.", 첫 댓글 "Paper or plastic?". 끝 화면 동안 얼굴은 y 780 아래.
- 동물: 없음.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 2초 그림 훅 | 5 | 섬광, 연기 나는 부스, 별이 도는 어지러운 Vera, 아무렇지 않게 커피 마시는 Rae, 3:00 AM 시계. 소리 없이 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자의 순간이동기가 새벽 3시 편의점으로 데려다 놨다" |
| 공감 | 5 | 새벽 편의점, 무슨 일이 생겨도 무심한 야간 점원, 뭐든 회원 가입부터 권하는 가게. 누구나 본 장면 |
| 웃음 밀도 | 5 | 1) 1프레임 어지러운 Vera와 무심한 Rae(그림) 2) "Paper or plastic?" 3) "Join our rewards club!" 4) "Do members get a discount?" → "Evil excluded!" 5) 문이 떨어져 나가고 수화기 선이 끊어진다(그림) 6) Cleo와 Rae가 똑같이 홀짝(그림) 7) "I live here now." "Your shift starts at ten." 8) 사라졌다 곧바로 튕겨 나와 Rae에게 부딪히고 처음 자리로 착지(그림) 9) "...Plastic." current 기준(3번)보다 많다 |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, `TL.ACT` 12개 이상, CU·미디엄·인서트·줌인 각 1번 이상(ACT 14개), shotlint 경고 0, 몸이 화면을 가로지르는 움직임 3번 |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 고장 난 순간이동기와 "Paper or plastic?"이 처음과 끝을 묶는다. 끝 자세가 1프레임과 같다 |
| 영어가 자연스러운가 | 5 | 미국 편의점 말투: "Paper or plastic?", "Join our rewards club!", "Coffee's free after three.", "Your shift starts at ten." |
| 아는 사람만 아는 문화 코드 | 4 | 공중전화 부스 순간이동은 오래된 SF 이미지지만 특정 작품 이름은 없다. 부스는 그냥 낡은 공중전화 부스로 그린다(파란 경찰 박스 아님) |
| 끝 버튼과 반복 재생 | 5 | 끝 자세(별이 도는 어지러운 Vera, 홀짝이는 Rae)가 1프레임과 같다. 다시 보면 처음 장면이 사실은 몇 번째 착지인지 모른다 |
| 댓글 거리 | 5 | "PAPER OR PLASTIC?": 누구나 답할 수 있는 두 선택지. 따라 할 대사 "I live here now." |
| 반복 금지와 움직임 | 5 | 발명품: 공중전화 부스 순간이동기(처음. 15화 드론, 14화 날씨 기계, 13화 거울). 무대: 실험실 밖 Void Mart(교차 출연 처음). 결말: Vera가 결국 손님이 된다(15화 화해, 14화 눈놀이와 다름). 동물 없음. 움직임 3번 |

- 합계 54/55, 4점 미만 없음. 진행.
- 미국 중심("Paper or plastic?", rewards club), 영국도 통한다.
- 가장 큰 위험: 세 사람이 계산대 뒤에 서면 화면이 좁다. 대책: Vera x 330, Cleo x 580, Rae x 830, 부스는 왼쪽 끝(x 30~250). Cleo가 부스에 있을 때 Vera와 Rae만 앞에 있다.
- 썸네일 각도: Vera가 크게(fluster, 머리에서 연기), Cleo는 부스 앞에서 끊어진 수화기를 든 deadpan, 뒤에 TELEPORTER 간판. 글자 "VOLCANO / LAIR?!".
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never use a teleporter at 3 AM | 80.2 (채택: 숫자와 물건이 모두 첫 2초 화면 글자에 있다. title.py 100/100, 썸네일 글자와 겹치지 않는다) |
  | 26 Superlative | The only place my teleporter goes is a 3 AM gas station | 77.8 |
  | 21 Mid-Sentence Start | ...and my teleporter only goes to a store at 3 AM | 77.8 |
  - 94.8점 "Never teleport at 3 AM. The cashier doesn't care"는 cashier가 첫 2초 화면 글자나 첫 대사에 없어서 제목 규칙에 걸린다. 쓰지 않는다.

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (WIDE, Void Mart 계산대).** 흰 섬광이 사그라든다. 왼쪽 끝 공중전화 부스(간판 TELEPORTER)에서 연기와 불꽃, 유리 너머 Cleo가 수화기를 귀에 대고 서 있다(문에 OUT OF ORDER 쪽지). 부스 앞에 Vera가 어지러운 얼굴로 휘청이며 서 있다(머리 위로 별이 돌고 연기). Rae(deadpan)는 커피를 홀짝인다. STAFF ONLY 문 위 벽시계 3:00 AM. 지지직, 펑 |
| L1 | VERA | `[dazed, then triumphant]` | It worked! / Behold, my volcano lair! | OPEN. "It worked!"에 정신을 차리고(ACT pop) 두 팔을 번쩍(cheer, 웃음) |
| L2 | RAE | `[flat, bored]` | Paper or plastic? | RAE_CU. 머그를 내리며(ACT tilt) |
| L3 | VERA | `[offended, grand]` | I'm not a customer! / I'm a supervillain! | VERA_CU. 손가락으로 가리킨다(point, ACT shake) |
| L4 | MAGS | `[cheerful, chirpy]` | A supervillain? / Join our rewards club! | MAGS_CU. 천장의 MAGS가 반짝(띵동) |
| L5 | VERA | `[suddenly interested, quietly]` | Do members get a discount? | VERA_PUSH(줌인, ACT lean). 표정 scheme |
| L6 | MAGS | `[cheerful]` | Ten percent! / Evil excluded! | MAGS_PUSH(줌인). Vera 쪽으로 고개(ACT back) |
| — | | | | WIDE2. 쾅: 부스 문이 경첩에서 떨어져 옆으로 넘어가 계산대 뒤로 사라진다. Cleo가 수화기를 쥐고 나오다 코일 선이 뚝 끊어진다(hangup) |
| L7 | CLEO | `[deadpan]` | The booth's broken. | INSERT(수화기를 든 Cleo의 손과 부스, ACT nod) |
| — | | | | WIDE2. Cleo가 Vera 뒤를 지나 계산대 가운데까지 걸어온다(가로지르기 1). 수화기는 계산대에 툭 |
| L8 | RAE | `[flat]` | Coffee's free after three. | OTS_RAE(이름은 그대로, 실제는 Cleo 미디엄: Rae가 바로 옆에 서 있어 어깨 너머 숏이면 Rae가 둘로 보였다). Rae가 종이컵을 계산대 위로 밀어 Cleo 앞에 멈춘다 |
| — | | | | TWO_RC. Cleo와 Rae가 똑같은 박자로 컵을 들어 홀짝(시각 개그). 후루룩 두 번 |
| L9 | CLEO | `[deadpan, content]` | I live here now. | CLEO_CU(ACT tilt) |
| L10 | RAE | `[flat]` | Your shift starts at ten. | RAE_CU2(ACT nod) |
| L11 | VERA | `[indignant, shouting]` | Cleo! We have a world / to conquer! | VERA_CU2(ACT pop). 두 팔 번쩍 |
| L12 | VERA | `[huffy]` | Fine! I'll conquer it alone! | WIDE3. 홱 돌아서 씩씩대며 부스로 행진(가로지르기 2), 영웅 포즈(cheer). Cleo가 리모컨을 누르면 섬광과 함께 사라짐. Cleo와 Rae가 또 똑같이 홀짝. 다시 섬광, Vera가 로켓처럼 튀어나와 Cleo 뒤를 지나(가로지르기 3) Rae에게 부딪혀 튕기고(Rae annoyed) 다시 Cleo 뒤를 지나 1프레임과 같은 자리, 같은 어지러운 자세로 착지한다 |
| L13 | RAE | `[flat, bored]` | Paper or plastic? | END(셋, 얼굴은 y 780 아래, ACT tilt). Vera는 1프레임처럼 별이 돌고 눈을 감은 채 |
| L14 | VERA | `[muffled, defeated]` | ...Plastic. | END. 눈을 뜨고 체념(ACT slump). 엔드 카드, PAPER OR PLASTIC? |

- 목소리: Vera, Cleo(Volt Labs), Rae "Kar2", MAGS(Void Mart). 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: DAYS SINCE LAST INCIDENT 보드가 0. 부스 옆면에 작은 글씨 "OUT OF ORDER" 쪽지가 이미 붙어 있다(누가 먼저 알았다). 설명하지 않는다.
- 줄기: 시즌 1막(매 화 세계 정복 발명품이 실패한다)과 Void Mart 세계가 처음 만난다. Rae와 MAGS는 Volt Labs를 모른다. PAY RENT 동그라미는 이 편에서 보이지 않는다(실험실 밖).

## 4. 게시 문구

```
Supervillain at 3 AM: paper or plastic? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today her teleporter drops them behind a convenience store counter at 3 AM.

Volt Labs, episode 16.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: PAPER OR PLASTIC?
- 첫 댓글: Paper or plastic?
- 훅 카드: 없음
- 유튜브 제목: Never use a teleporter at 3 AM | Volt Labs Ep 16 #shorts

## 5. Sound and music

- 배경: Void Mart 밤 매장 store_tone(형광등, 냉장고), 부스의 지지직(teleport), 섬광 펑, 문 떨어짐 door_fall, 뻗을 때 flop, 커피 sip(두 번 겹쳐서 똑같이), 따르기 pour, MAGS 띵동 mags_blip과 서보 mags_servo, 수화기 끊김 hangup와 신호음 dial_tone, 발소리 steps, 옷 스침 cloth, 컵 미끄러짐 whoosh, 버튼 clank.
- 음악(tools/score.py): 테마 L1부터, MAGS 광고 동안 가벼운 리듬, Cleo 걸음 tiptoe, Vera 퇴장과 귀환 동안 끊었다가 착지 뒤 tag와 버튼.

## 6. 제작하며 고친 것

- 1프레임: 계산대 위에 뻗은 Vera는 허리 아래 처리가 어색해서, 부스 앞에 서서 별이 도는 어지러운 Vera로 바꿨다. 끝(착지 뒤)도 같은 자세로 고정(처음엔 L14부터 cheer로 돌아가 버렸다).
- 와이드 숏이 빈 계산대를 너무 많이 보여 줘서 cy와 줌을 올렸다. TELEPORTER 간판이 잘려서 OPEN x 440, 글자 36.
- 영웅 포즈의 가리키는 팔이 Cleo 얼굴을 가려서 cheer 포즈로 바꿨다.
- 연기가 클로버처럼 보여서 다섯 덩이 구름으로 바꿨다.
- OTS_RAE: 흐린 Rae 어깨와 진짜 Rae가 한 화면에 같이 보였다(21초). Cleo 미디엄으로 바꿨다.
- 표지: 제목 글자가 TELEPORTER 간판과 시계를 가려서 둘을 아래로 내렸다. 공중에 뜬 컵은 계산대 위로 옮겼다.
- asr_eleven.py: "super villain"과 "supervillain"을 같게 보도록 공백을 빼고 비교(precheck.py와 같은 방식).

## 7. 결과

- 41.42초(current), -13.9 LUFS, TP -2.6 dBTP, LRA 4.9, 검은 프레임 0, STT 14/14, 한국어 글자 0. final_check ALL PASS.
- look2_audit 1246프레임 0 실패, shotlint ok, ACT 14개. 몸 가로지르기: Cleo가 Vera 뒤로 걸어온다(19.3~20.7초), Vera가 Cleo 뒤로 튀어나가 Rae에게 부딪히고 다시 Cleo 뒤로 돌아온다(33.9~34.8초).
- 체크리스트 54/55, 제목 yt-package 98/100, 훅 80.2, postlint READY.
- 표지: channel/thumbs/vl16-3-am-run.jpg (VOLCANO / LAIR?!).
