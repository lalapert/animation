# Void Mart 15화 *Training Video* (12/5 토 10:00 KST, 미국 12/4 금 저녁 8시(동부). length_test: current, 목표 42초, 엔드 카드 2.5초 포함 40~45초)

한 줄: MAGS가 계산대 위 낡은 TV로 옛날 직원 교육 비디오를 튼다. 화면 속 진행자는 눈이 반짝이는 신입 Rae. "Rule two: always smile! The void can smell fear!" 지금의 Rae는 머그를 든 채 무표정. 7번 통로 이야기에서 테이프가 끊기고, 뮤지컬 넘버가 시작되자 Rae가 EJECT를 누른다. 테이프가 화면을 가로질러 날아간다. MAGS: "Good thing I made copies!"

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 7화 *Tip Jar*, 14화 *Best Before*: 첫 프레임에 읽히는 물건이 크게 있고 끝까지 그 물건이 중심. 이 편의 물건은 **TV 속 신입 Rae**. 첫 프레임 위쪽 절반은 TV 화면(배너 "VOID MART TRAINING VIDEO", 활짝 웃으며 손 흔드는 신입 Rae, 이름표 "RAE / TRAINEE"), 아래쪽은 머그를 든 지금의 무표정 Rae. 소리 없이 0초에 읽히는 그림 대비가 첫 개그.
- 시즌 첫 Rae 과거 공개(SEASON1.md 15화). 설명하지 않는다: "Week two."와 끊긴 테이프만 남긴다.
- length_test: current(40~45초). 짧은 편보다 대사가 많으니 줄마다 그림이 바뀌게: TV 인서트 / 클로즈업 / 어깨 너머 / 줌인을 번갈아.
- Look 2: `TL.LOOK = 2`, ACT 10개 이상, 몸이 화면을 가로지르는 순간 2번(비디오 속 신입 Rae가 프레임을 미끄러져 가로지름, EJECT로 튀어나온 테이프가 가게를 가로질러 날아가고 Pip가 몸을 숙임).
- 비디오 안은 레트로 룩(VHS 색 번짐, 주사선, 트래킹 노이즈, "PLAY" 표시, "PLEASE STAND BY" 화면). 전부 film.js 코드로, 영어만.

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 반복 금지와 움직임 | 5 | 결말 종류: 되감기 반전(MAGS가 복사본을 틀어 TV가 다시 켜짐; 14화는 무표정 한마디, 13화는 판 뒤집기). 동물 없음. 장소는 계산대지만 절반이 TV 속 다른 세트(옛 가게, 밝은 색). 움직임: 신입 Rae가 화면을 미끄러져 가로지름, 7번 통로 문이 열리며 눈이 빛남, 화면이 찌그러지고 꺼짐, Rae가 팔째로 EJECT를 누르고 테이프가 날아감, Pip가 숙였다 올라옴 |
| 첫 2초 그림 훅 | 5 | 0초: TV 속 활짝 웃는 신입 Rae와 그 아래 무표정한 지금의 Rae, 배너 "VOID MART TRAINING VIDEO". 0.3초에 신입 Rae "Hi! I'm Rae! And I love this job so much!" |
| 설정이 한 줄로 이해되는가 | 5 | "무뚝뚝한 동료의 옛날 교육 비디오에서 그녀가 너무 해맑다." |
| 공감 | 5 | 누구나 본 회사 교육 비디오, 신입 때의 나와 지금의 나. 미국·영국 모두 "training video"가 일상어 |
| 웃음 밀도 | 5 | 1) 첫 프레임 대비(그림) 2) "Is that you?!" / "Nope." 3) "Always smile! The void can smell fear!" 4) 7번 통로 문이 열리고 눈이 빛나는데 웃음이 굳음, 트래킹 노이즈, "PLEASE STAND BY"(그림) 5) "What happened in aisle seven?" / "Week two." 후루룩 6) 뮤지컬 넘버에 EJECT, 테이프가 날아가고 Pip가 숙임(그림) 7) "I liked her!" / "Everyone did." 8) "Good thing I made copies!" TV가 다시 켜짐(그림) |
| 애니메이션 | 5 | LOOK 2, ACT 12개, 인서트(TV) / 클로즈업(Pip, Rae, MAGS) / Pip 어깨 너머 Rae / "Week two." 줌인, 가로지르는 몸 2번, shotlint 0. TV 속 비디오도 Look 2 캔버스에 그린다 |
| 첫 장면 약속 | 5 | 첫 프레임의 TV 속 신입 Rae가 끝까지 중심: 규칙 → 7번 통로 → 끊김 → 뮤지컬 → EJECT → 복사본으로 다시 같은 얼굴. 개그 절반이 그림 |
| 영어가 자연스러운가 | 5 | "training video", "best friend", "can smell fear", "made copies" 모두 일상 말. 신입 Rae의 말투는 교육 비디오 진행자 그대로 |
| 아는 사람만 아는 문화 코드 | 5 | VHS와 교육 비디오는 세대 공통 밈. 몰라도 "옛날 영상 속 동료"로 통한다 |
| 끝 버튼과 반복 재생 | 4 | 마지막 그림이 첫 프레임과 같다(TV 속 웃는 신입 Rae, 그 아래 Rae). 질문 "OLD RAE OR NEW RAE?" |
| 댓글 거리 | 4 | "옛날 Rae vs 지금 Rae" 양자택일, 7번 통로에서 무슨 일이 있었는지 추측, 내 첫 출근 영상 |

- 합계 53/55. 1~3점 없음. 진행.
- 미국·영국 둘 다 통함.
- 가장 큰 위험: 신입 Rae와 지금 Rae가 같은 목소리라 구분이 안 됨. 대책: 신입은 같은 Kar2 목소리에 [bright, bubbly] 태그, 안정성 낮추고 스타일·속도 올림, 피치 내리지 않음, TV 스피커 소리(대역 제한)로. 지금 Rae는 평소대로 낮고 느리게. 자막 색도 다르게(신입 노랑).
- 두 번째 위험: TV 화면 안 글씨가 폰에서 안 읽힘. 대책: 배너 글씨는 TV 안에서 화면 폭의 80%, Bungee 굵게, 첫 장면은 TV를 화면 위쪽 절반 크기로.
- 썸네일 각도: 신입 Rae가 크게(TV 화면 속, 가장 해맑은 얼굴) + 앞에 지금 Rae의 무표정 반쪽 얼굴과 머그. 문구는 /yt-package로.
- 유튜브 제목 후보(제목 규칙: "training video"와 "3"은 0~2초 화면의 배너 "VOID MART / TRAINING VIDEO"와 띠 "3 RULES FOR NEW STAFF"에 있다):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never break the 3 rules in the old training video | 80.2 STRONG (채택: 숫자, 첫 화면 글씨와 같은 말) |
  | 2 Negative Command | Never show your coworker her old training video | 52.2 OK |
  | 3 Nobody Tells You | Nobody tells you what happened after the training video | 52.2 OK |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN: 천장 브래킷에 매달린 낡은 TV(화면 위쪽 절반). 배너 "VOID MART / TRAINING VIDEO"와 아래 띠 "3 RULES FOR NEW STAFF", 신입 Rae가 활짝 웃으며 손을 흔든다. 그 아래 지금의 Rae(머그, 반쯤 감은 눈). VHS 웅웅 소리 |
| L1 | TVRAE | `[bright, bubbly, very excited]` | Hi! I'm Rae! / And I love this job so much! | TV 속 신입 Rae가 두 손을 번쩍(TV 스피커 소리). 지금의 Rae는 눈만 천천히 감았다 뜬다 |
| L2 | PIP | `[gasps, delighted]` | Rae! Is that you?! | Pip 클로즈업, 눈이 반짝(ACT pop). 손으로 TV를 가리킨다 |
| L3 | RAE | `[flatly]` | Nope. | Rae 클로즈업. 머그를 든 채 미동 없음. 음악 없이 |
| L4 | TVRAE | `[cheerful, bouncy]` | Rule one: every customer / is my best friend! | INSERT(TV): 신입 Rae가 화면 왼쪽에서 오른쪽으로 미끄러져 가로지르며(몸이 프레임을 지남) 촉수 손님에게 엄지척 |
| L5 | TVRAE | `[beaming, sing-song]` | Rule two: always smile! / The void can smell fear! | INSERT(TV) 줌인: 신입 Rae의 웃음이 더 커진다, 반짝이 |
| L6 | TVRAE | `[cheerful]` | Rule three: never open / the door in aisle seven. | 어깨 너머(Pip 어깨 너머 TV): 신입 Rae 뒤 "AISLE 7" 문이 삐걱 열리고 어둠 속 눈 두 개가 빛난다. 신입의 웃음이 굳는다. 트래킹 노이즈, 화면이 찌그러지고 "PLEASE STAND BY" |
| L7 | PIP | `[small, nervous]` | What happened / in aisle seven? | Pip 클로즈업(ACT turn, Rae 쪽으로) |
| L8 | RAE | `[deadpan]` | Week two. | Pip 어깨 너머 Rae, 줌인. 음악 없이. 대사 후 머그를 들어 후루룩 |
| L9 | MAGS | `[bright, excited]` | Ooh! Next is the / musical number! | MAGS 클로즈업. TV가 다시 켜지고 무지개 배경, 신입 Rae가 마이크를 든다. 글로켄슈필 |
| L10 | TVRAE | `[singing, joyful]` | Void Mart, Void Mart, / open all night! | WIDE: 신입 Rae가 노래. 지금의 Rae가 왼팔째로 계산대 위 비디오 플레이어의 EJECT를 누른다(찰칵). 노래가 "open all—"에서 끊긴다(테이크는 끝까지 녹음, 믹스에서 자름; lines.json spoken = "Void Mart, Void Mart, open all—", 의도적으로 자른 줄) |
| — | | | | 테이프가 튀어나와 가게를 가로질러 날아간다(휙). Pip가 몸을 숙이고 테이프가 머리 위를 지난다, 뒤쪽 선반에 툭. TV는 파란 화면 |
| L11 | PIP | `[pouting]` | I liked her! | WIDE, Pip가 몸을 일으키며 입을 삐죽(ACT back) |
| L12 | RAE | `[flatly]` | Everyone did. | Rae 미디엄. 한 모금. 음악 없이 |
| L13 | MAGS | `[proud, cheerful]` | Good thing / I made copies! | 끝 장면(Rae 미디엄, 얼굴 y 780 아래): TV가 탁 켜지며 다시 웃는 신입 Rae(첫 프레임과 같은 그림). Rae가 천천히 TV를 올려다본다(ACT turn). 버튼: 실로폰과 트리오 마지막 화음. 엔드 카드 2.5초와 "OLD RAE OR NEW RAE?" |

## 3. 숨긴 장치와 줄기

- 시즌 줄기: Rae의 과거 첫 공개(SEASON1.md 15화). "AISLE 7" 문과 "Week two."는 설명 없이 남긴다(뒤 편에서 다시 쓸 수 있는 떡밥).
- 비디오 속 옛 가게의 이달의 직원 액자에 신입 Rae 사진(지금 가게 액자와 같은 자리).
- 반복 장치: MAGS의 글로켄슈필, Rae의 커피 머그, Pip의 감탄.
- 비디오 구석 날짜 표시는 숫자 대신 "REC ● TAPE 1"(제목 규칙: 제목에 숫자 없음).

## 4. 게시 문구 (`channel/ig/posts/vm15-training-video.txt`)

```
Old Rae or new Rae? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. Pip finds the old store training video, and the host is a very happy rookie Rae.

Void Mart, episode 15.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: OLD RAE OR NEW RAE?
- 첫 댓글: Old Rae or new Rae?
- `channel/tools/postlint.sh` 결과: 사람 말투 고침 0건, 캡션 항목 모두 PASS(묻는 말 1개, 이모지 0, 검색어 2/2), VERDICT READY. 제목 훅 점수 80.2 STRONG
- 유튜브 제목: Never break the 3 rules in the old training video | Void Mart Ep 15 #shorts (title.py 98/100, 표지 문구와 단어 겹침 없음). 제목의 "3"과 "training video"는 0초 화면 "3 RULES FOR NEW STAFF / VOID MART TRAINING VIDEO"에 있다
- 표지 문구 "SHE WAS / HAPPY?!"(그린 표지: 테이프 속 활짝 웃는 신입 Rae가 크게, 아래에 무표정 현재 Rae와 머그)
- 태그: Void Mart, Odd Shift, animated sitcom, convenience store, animation, cartoon, comedy, sci-fi comedy, training video, VHS, retro training video, first day at work, employee training, short animation
