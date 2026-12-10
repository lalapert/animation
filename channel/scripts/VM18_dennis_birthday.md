# Void Mart 18화 *Dennis's Birthday* (12/11 금 10:00 KST, 미국 12/10 목 저녁 8시(동부). length_test: short, 목표 27초, 엔드 카드 2.5초 포함 25~30초)

한 줄: 단골 손님 민달팽이 Dennis의 생일. Pip과 Rae가 가게 물건(3번 통로)으로만 파티를 차렸다. 고깔모자는 "WET FLOOR" 노란 콘, 케이크는 우유팩 12개, 초는 야광봉. Dennis가 힘껏 불자 콘 모자가 날아가 Pip 머리에 씌워지고, 야광봉은 그대로 빛난다. "It's a glow stick." MAGS는 영수증을 뽑아 생일 주인공에게 청구하고, Rae가 무표정하게 "I got it." 하고 대신 낸다. 시즌 중간의 따뜻한 화.

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 7화, 14화, 16화, 17화: 첫 프레임에 읽히는 물건이 크게 있고 끝까지 그 물건이 중심. 이 편의 물건은 **가게 물건으로 만든 생일 파티**(콘 모자, 우유팩 케이크, 야광봉 초). 첫 프레임(12/10 규칙 12): Pip과 Dennis 미디엄 투샷. Dennis는 머리보다 큰 노란 "WET FLOOR" 콘을 고깔모자로 쓰고, 앞에 우유팩 12개 케이크와 야광봉. Pip이 0.1초에 파티 나팔을 분다(나팔이 펴짐). 뒤에 가격표 글자로 만든 "HAPPY BIRTHDAY DENNIS" 줄과 "AISLE 3" 통로 표지판.
- 짧은 길이 시험(length_test: short): 대사 7줄, 25~30초.
- 제목의 "aisle 3"은 첫 대사 "All from aisle three!"(0.4초 시작)와 0초 화면의 "AISLE 3" 표지판에, "birthday"는 첫 대사와 배너에 있다.
- 카메라·깊이·조명 업그레이드(CAMERA_LIGHTING.md): 핀홀 카메라 시차, 깊이 4층(뒤 벽 / 배너·풍선 / 인물과 계산대 / 흐린 앞쪽 파티 소품), 그림은 2프레임마다(12 fps), 카메라는 매 프레임. 테두리 빛, 키 감쇠, 접촉 그림자, 블룸(야광봉, 천장등), 비네트, 고정 시드 그레인.
- Look 2: `TL.LOOK = 2`, ACT 8개 이상, 몸이 화면을 가로지르는 움직임 2번(콘 모자가 Dennis 머리에서 날아 화면을 가로질러 Pip 머리로, 영수증이 MAGS에게서 화면을 세로로 가로질러 Dennis 위로).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 장면 약속 | 5 | 첫 프레임의 "가게 물건 생일 파티"가 끝까지 중심: 콘 모자 → 우유 케이크 → 야광봉 초 끄기 → 콘이 Pip에게 → 파티 영수증 → Rae가 계산. 말장난으로 갈아타지 않음 |
| 끝 버튼과 반복 재생 | 4 | 끝에 Dennis가 "Best birthday ever." 하고, 콘 모자를 쓴 Pip이 첫 프레임처럼 나팔을 분다. 첫 프레임과 같은 나팔로 이어짐. 약한 점: 그림이 첫 프레임과 완전히 같지는 않음 |
| 첫 2초 그림 훅 | 5 | 0초: 큰 노란 WET FLOOR 콘을 쓴 민달팽이, 우유팩 케이크, 0.1초 나팔. 0.4초에 "Happy birthday, Dennis!" |
| 설정이 한 줄로 이해되는가 | 5 | "편의점 직원들이 단골 손님 생일을 가게 물건으로 차렸다." |
| 공감 | 5 | 회사에서 급하게 차린 생일 파티, 주인공이 자기 파티 값을 내는 상황은 영미권 직장 공통 농담 |
| 웃음 밀도 | 5 | 1) 첫 프레임: 콘 모자(그림) 2) "Is the cake milk?" 3) 야광봉을 힘껏 불지만 안 꺼지고 콘 모자가 날아가 Pip 머리에(그림) 4) "It's a glow stick." 5) "Paid by the birthday boy!" 6) Rae의 무표정 "I got it." (따뜻한 반전) |
| 애니메이션 | 5 | LOOK 2, ACT 10개, 미디엄 투샷 / 클로즈업(Pip, Rae, Dennis, MAGS) / 인서트(야광봉) / 와이드, 가로지르는 움직임 2번, 시차 카메라, shotlint 0 |
| 영어가 자연스러운가 | 5 | "All from aisle three", "Make a wish", "It's a glow stick", "Paid by the birthday boy", "I got it" 모두 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 생일 케이크와 초, 고깔모자는 보편 |
| 댓글 거리 | 4 | "최고의 파티 vs 최악의 파티" 양자택일, 내 회사 생일 파티 경험, Dennis 나이 |
| 반복 금지와 움직임 | 5 | 결말 종류: 따뜻한 반전(Rae가 대신 냄). 17화는 물건이 돌아오는 반전. 장소 계산대(17화는 통로). 움직임: 나팔, 콘이 날아감, 영수증이 내려옴, 카드 결제 |

- 합계 53/55 (작가님 기준표 40점 환산 38.5). 4점 미만 없음. 진행.
- 미국·영국 둘 다 통함("aisle", "glow stick" 공통).
- 가장 큰 위험: 야광봉을 부는 개그가 소리 없이 안 읽힘. 대책: Rae가 딱 꺾는 소리와 함께 야광봉이 켜지는 인서트를 먼저 보여 주고, Dennis가 불 때 콘 모자는 날아가는데 빛은 그대로. Rae의 "It's a glow stick."이 확인.
- 썸네일 각도: Dennis가 크게(콘 모자, 감동한 눈), 옆에 Pip(활짝), Rae(무표정), 위에 MAGS. 문구는 yt-package로 확인(제목 단어와 겹치지 않게).
- 유튜브 제목 후보(제목 규칙: "aisle 3"과 "birthday"는 첫 대사 "Happy birthday, Dennis! All from aisle three!"와 0초 화면 "AISLE 3"에 있다):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never let your coworkers plan your birthday from aisle 3 | 81.4 STRONG (채택) |
  | 4 The Replacement | The $42 birthday party we built from aisle 3 | 80.8 STRONG |
  | 2 Negative Command | Never blow out a birthday candle from aisle 3 | 80.2 STRONG |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 미디엄 투샷: 계산대 위에 앉은 Dennis(노란 WET FLOOR 콘 고깔모자), 앞에 우유팩 12개 케이크와 꽂힌 야광봉, 왼쪽에 Pip. 0.1초에 Pip이 파티 나팔을 분다(펴짐, 뿌우). 뒤에 가격표 글자 배너 "HAPPY BIRTHDAY DENNIS", 왼쪽 위에 "AISLE 3" 표지판. 앞쪽에 흐린 풍선 |
| L1 | PIP | `[excited, sing-song]` | Happy birthday, Dennis! / All from aisle three! | Pip이 두 팔을 벌린다(ACT pop) |
| L2 | DENNIS | `[touched, slow, a little choked up]` | You guys... / Is the cake milk? | Dennis 클로즈업. 눈자루가 케이크로 내려간다 |
| L3 | PIP | `[proud, bouncy]` | Twelve cartons! / Make a wish! | Pip 클로즈업 |
| — | | | | 인서트: Rae의 손이 야광봉을 딱 꺾는다(딱 소리), 초록 빛이 번진다(블룸) |
| — | | | | 와이드: Dennis가 숨을 크게 들이쉬고(몸이 부풀고 눈자루가 뒤로) 훅 분다(바람 소리). 콘 모자가 날아가 화면을 가로질러 Pip 머리에 씌워진다. 야광봉은 그대로 빛난다 |
| L4 | RAE | `[flatly]` | It's a glow stick. | Rae 클로즈업. 음악 없이 |
| L5 | MAGS | `[bright, chirpy cashier]` | Party total: forty-two dollars! / Paid by the birthday boy! | MAGS 클로즈업에서 영수증이 출력되어 화면을 세로로 가로질러 내려가 Dennis 위로(프린터 소리) |
| L6 | RAE | `[flatly, quietly kind]` | I got it. | Rae가 카드를 계산대 단말기에 댄다(삑). MAGS 반짝 |
| L7 | DENNIS | `[sniffling, overwhelmed with joy]` | Best... birthday... ever. | 끝 장면(와이드, 얼굴 y 780 아래): Dennis 눈물, 콘 모자를 쓴 Pip이 나팔을 분다. 엔드 카드 2.5초와 "BEST PARTY OR WORST PARTY?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM18_dennis_birthday.md vm18-dennis-birthday`

## 3. 숨긴 장치와 줄기

- 배너의 가격표 글자에 모두 가격이 붙어 있다(멈춰서 보면 보임). 영수증 마지막 줄은 "WET FLOOR CONE (RENTAL)".
- Dennis의 모자 "D" 패치 대신 오늘은 콘. 콘에 붙은 "WET FLOOR" 글자가 그대로 보인다.
- 반복 장치: MAGS의 계산, Rae의 무표정 한마디, Pip의 감탄. Dennis는 9화 이후 다시.

## 4. 게시 문구 (`channel/ig/posts/vm18-dennis-birthday.txt`)

```
Best party or worst party? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. It's Dennis's birthday, and the whole party came from aisle 3.

Void Mart, episode 18.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: BEST PARTY OR WORST PARTY?
- 첫 댓글: Best party or worst party?
