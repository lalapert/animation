# Volt Labs 23화 *On the News* (12/23 수 10:00 KST = 미국 화요일 저녁, length_test: current, 목표 40~42초, 엔드 카드 2.5초 포함)

한 줄: 옥상. Vera가 TV 안테나 기둥을 비틀어 돌리며 뛰어오른다. "Antenna hacked! Tonight, I'm on the news!" 그런데 화면에는 모두가 사랑하는 Sterling Bright("Good evening. I'm Sterling Bright."). "Nobody even likes him." "My mom kisses the TV." Vera가 안테나를 더 돌리자 화면에 나오긴 하는데 구석의 작은 상자다("Why am I tiny?" "That's the box for lost dogs."). "More power!" 번개가 안테나에 꽂히고 이번엔 Vera가 화면 가득, Bright가 작은 상자. 그런데 작은 Bright가 "Love you, Vera." 하고 윙크하자 하트가 그쪽으로만 쏟아진다. "Why are they hearting HIM?!" "He winked." "Fine. I can wink too." Vera가 두 눈을 다 질끈 감는다. "That's a sneeze."

## 0. 지금까지 통한 것과 이 편에서 쓰는 법

- **첫 프레임**: 0프레임부터 Vera가 안테나 기둥을 잡고 뛰어오르며 비튼다(화면에서 가장 큰 Vera 몸과 안테나가 0.5초 안에 움직임). 오른쪽 Cleo, 가운데 난간 위 작은 TV(지지직). 뒤 노을 도시. 아래 1/4은 난간 벽돌의 스텐실 "ROOF: TENANTS ONLY"와 작은 글씨 "(the antenna is not yours, Vera)". 첫 대사 0초.
- **VL22/VM23 메모 반영**: (1) 와이프는 대사 사이에만(지지직 와이프는 L5 자막이 끝난 뒤, 번개 와이프는 L8 자막이 끝난 뒤). (2) 클로즈업에서 난간 글씨는 완전히 안에 있거나 완전히 밖에 있다(signsIn으로 확인, 걸치면 그리지 않음). (3) 한 샷에 시선 물건 하나: OPEN과 안테나 샷은 안테나, TV 인서트는 TV만, 인물 CU에는 TV를 넣지 않음. (4) 끝 장면은 팔을 쉬게 둔다(reach 없음, 포즈 유지). (5) OTS 어깨는 그린 뒷머리와 실험복 어깨(머리카락, 귀, 옷깃). (6) 인서트(TV)는 얼굴 전체(Bright, 작은 Vera) 아니면 얼굴 없음.
- 길이: length_test: current, 40~42초. timeline.py가 확인.
- Look 2 + CAMERA_LIGHTING: `TL.LOOK = 2`, `TL.ACT` 8개 이상, 네 층(하늘과 도시 420, 물탱크와 전선 140, 인물과 난간 0, 흐린 환기구 −300). 노을 쪽 따뜻한 키, 차가운 하늘 림, TV와 번개만 블룸.
- 개그 물건: 옥상 TV 안테나(가지 달린 기둥) + 난간 위 작은 TV. TV 안은 film.js가 그린다(Bright는 lab.js `drawBright`, 'public'과 'wink').
- 반복 금지: 발명품이 아니라 해킹한 안테나(처음). 결말은 질투에 진 Vera의 실패한 윙크(17~22화 결말과 다름). 장소: 옥상(바깥, 22화 실험실 다음). 동물 개그 없음("lost dogs"는 말뿐, 그림 없음).
- PAY RENT: 옥상에는 칠판이 없어 이 편은 동그라미를 보이지 않는다(다음 실험실 편에 3개).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 공감 | 4 | 잘난 사람만 주목받는 질투는 누구나 겪는다. 다만 안테나 해킹은 직접 겪는 일이 아니라 4 |
| 첫 2초 그림 훅 | 5 | 0프레임부터 옥상에서 안테나를 비트는 Vera, 불꽃, 지지직 TV. 소리 없이도 "TV에 나가려는구나"가 읽힌다 |
| 설정이 한 줄로 이해되는가 | 5 | "미친 과학자가 뉴스에 나가려고 안테나를 해킹한다" |
| 웃음 밀도 | 5 | 1) "Nobody even likes him." 2) "My mom kisses the TV." 3) 구석 작은 상자 Vera(그림) 4) "the box for lost dogs" 5) 번개 맞고 크게 나옴(그림) 6) 작은 Bright 윙크에 하트 폭우(그림) 7) "He winked." 8) 두 눈 질끈 윙크 + "That's a sneeze."(그림) |
| 애니메이션 (Look 2) | 5 | `TL.LOOK = 2`, ACT 12개 이상, CU·OTS·인서트(TV 셋)·줌인, 네 층, 와이프 둘(지지직, 번개), 몸 움직임 둘(안테나로 뛰어 비틀기 두 번, 번개에 튕김) |
| 첫 장면 약속을 끝까지 지키는가 | 5 | 안테나와 TV가 처음부터 끝까지 중심. 개그 절반 이상이 TV 화면 그림 |
| 영어가 자연스러운가 | 5 | "Nobody even likes him.", "My mom kisses the TV.", "That's a sneeze." 짧은 미국 말투 |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 뉴스 앵커, 화면 속 작은 상자, 하트 반응은 만국 공통 |
| 끝 버튼과 반복 재생 | 5 | 윙크 실패가 Bright의 윙크와 짝. 다시 보면 0프레임 TV 지지직 속 Bright 실루엣 |
| 댓글 거리 | 5 | "VERA OR STERLING?" 누구 편인지, 윙크 할 줄 아는지 |
| 반복 금지와 움직임 | 5 | 안테나 해킹(처음), 결말 다름, 바깥(옥상), 동물 개그 아님, 움직임 둘 이상 |

- 합계 54/55, 4점 미만 없음. 진행.
- 미국·영국 모두 통한다.
- 가장 큰 위험: Bright가 누구인지 모름(26화 전 첫 등장). 대책: TV 하단 자막 "STERLING BRIGHT / LOVED BY EVERYONE", Cleo의 "My mom kisses the TV."
- 둘째 위험: 작은 상자 Vera가 폰에서 안 읽힘. 대책: TV 인서트는 TV가 화면 폭 80% 이상, 작은 상자는 TV 폭의 30%.
- 썸네일 각도: 질투로 입을 크게 벌린 Vera가 크게, 뒤 TV에 윙크하는 Bright와 하트.
- 유튜브 제목 후보 (`hookscore.py`):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never hack your roof antenna to beat a billionaire on the news | /yt-package |
  | 2 Negative Command | Never get on the news next to the man everyone loves | /yt-package |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초. OPEN (TWO, 옥상 노을).** Vera가 왼쪽 안테나 기둥을 잡고 뛰어올라 비튼다(안테나 가지가 돌고 불꽃). 오른쪽 Cleo. 가운데 난간 위 TV 지지직. 앞 난간 "ROOF: TENANTS ONLY" |
| L1 | VERA | `[excited, loud]` | Antenna hacked! / Tonight, I'm on the news! | "Tonight"에서 VERA_CU(laugh) |
| L2 | BRIGHT | `[warm, charming, smooth]` | Good evening. / I'm Sterling Bright. | TV1 인서트: TV 화면에 Bright(public 미소, 이 반짝), 하단 STERLING BRIGHT / LOVED BY EVERYONE |
| L3 | VERA | `[scoffing, dismissive]` | Sterling Bright? / Nobody even likes him. | VERA_MED(scheme, ACT shrug) |
| L4 | CLEO | `[deadpan, flat]` | My mom kisses the TV. | CLEO_CU(ACT tilt) |
| L5 | VERA | `[disgusted, then furious]` | Ew. / Move over, Sterling! | ANT: Vera가 안테나로 달려들어 크게 비틈(몸이 화면을 가로지름). 대사 뒤 지지직 와이프 |
| L6 | VERA | `[thrilled, then confused]` | I'm on TV! / Why am I tiny? | TV2 인서트: Bright 크게, 오른쪽 아래 작은 상자에 Vera(LIVE) |
| L7 | CLEO | `[deadpan, flat]` | That's the box / for lost dogs. | CLEO_OTS(Vera 뒷머리와 어깨 너머 Cleo) |
| L8 | VERA | `[shrill, furious]` | I'm not a lost dog! / More power! | ZAPW(TWO): Vera가 안테나를 끝까지 비틀고, 대사 뒤 하늘에서 번개가 안테나에 꽂힘(화면 높이 전체 와이프), 둘이 튕김 |
| L9 | VERA | `[triumphant, cackling]` | Ha! Big Vera! / Tiny Sterling! | TV3 인서트: Vera가 화면 가득(머리 부스스, 연기), Bright가 작은 상자 |
| L10 | BRIGHT | `[warm, charming, soft]` | Love you, Vera. | TV3 유지: 작은 Bright가 윙크, 하트가 그의 상자에서 쏟아져 화면을 채움 |
| L11 | VERA | `[jealous, outraged wail]` | Why are they / hearting HIM?! | VERA_PUSH(fluster, 줌인, ACT shake) |
| L12 | CLEO | `[deadpan, flat]` | He winked. | CLEO_CU2(ACT nod) |
| L13 | VERA | `[determined, confident]` | Fine. / I can wink too. | END (TWO): Vera가 두 눈을 다 질끈 감고 얼굴을 찡그림(윙크 실패) |
| L14 | CLEO | `[deadpan, flat]` | That's a sneeze. | END 유지: 팔은 쉬고 포즈 유지. 엔드 카드, VERA OR STERLING? |

- 목소리: Vera, Cleo, Sterling Bright(LAB Sterling Bright, 이 쇼의 디자인 목소리). 새 목소리 없음.

## 3. 숨긴 장치와 줄기

- 이스터에그: 난간 스텐실 아래 작은 글씨 "(the antenna is not yours, Vera)". 0프레임 TV 지지직 속 Bright 실루엣.
- 줄기: Sterling Bright 첫 등장(26화 악당 예고). PAY RENT 동그라미는 이 편 화면에 없음(실험실 칠판이 안 나옴).

## 4. 게시 문구

```
Vera or Sterling Bright: who wins the news? Tell me.
Volt Labs is an animated sitcom about a broke mad scientist and her deadpan assistant. Today she hacks the rooftop TV antenna to get on the evening news.

Volt Labs, episode 23.

#animation #cartoon #comedy #madscientist
```

- 검색어 2개: animated sitcom, mad scientist
- 끝 화면 `TL.ASK`: VERA OR STERLING?
- 첫 댓글: Vera or Sterling?
- 훅 카드: 없음
- 유튜브 제목: /yt-package로 정한다
- 표지 문구: /yt-package로 정한다

## 5. Sound and music

- 배경: 옥상 바깥 소리(street_day, 바람 조금). 안테나 비틀기(servo, clank), 불꽃(fizz), TV(tv_on), 번개(zap), 연기(puff), 하트(sparkle), 착지(flop), 옷(cloth), 놀람(boing). 모두 앞 편에서 복사, 새 효과음 없음.
- 음악(tools/score.py, seed 23): 테마 0초~L5, 와이프에서 끊음, 작은 상자 동안 tiptoe, 번개 전 build, 끝 tag와 버튼.

## 6. 제작하며 고친 것

- TV 화면 글자가 화면 끝에서 잘림 → signsIn 캐시 키가 CAST_SIGNS와 TV_SIGNS에서 겹침. 키에 상자 첫 좌표를 넣어 TV 글자도 잘리면 숨김.
- TV 인서트 가장자리에 Vera의 흰 팔이 큰 덩어리로 보임 → 인서트(TV1/2/3)에서는 출연진 몸을 그리지 않음(얼굴 전체 아니면 얼굴 없음).
- 재채기 윙크가 웃는 얼굴처럼 보임 → 'fluster' 표정, 눈 감고 입 없음, 분사 점을 키움.
- 엔드 카드 "TOMORROW" 약속 대신 TL.NEXTLINE으로 "NEXT: VOID MART"(vmkit endCard, 기존 편은 그대로).

## 7. 결과

- 길이 41.87초(length_test: current), -13.9 LUFS, TP -2.8, LRA 2.9, 검은 프레임 없음, STT 14/14, 한국어 0, final_check ALL CHECKS PASS.
- look2_audit 1259프레임 실패 0, shotlint ok, LOOK 2. 와이프: 잡음(14.82초), 번개(24.55초), 자막과 겹치지 않음(timeline.py assert).
- 첫 3초: 0~0.5초에 Vera가 뛰고 TV가 잡음에서 Sterling Bright로 켜지며 안테나에 불꽃. 1.44초에 Vera CU로 컷(두 팔 만세).
- 첫 프레임: 웃는 Vera, 잡음 TV, 리모컨 든 Cleo, 안테나와 노을 스카이라인. 아래 25%에 "ROOF: TENANTS ONLY (the antenna is not yours, Vera)" 표지(읽힘)와 흐린 환기구. 첫 줄 0.5초 전 시작.
- Cleo 자막 상자: Vera와 같은 어두운 상자.
- 웃음 셋 이상: "My mom kisses the TV." / "Ew.", LOST DOGS 상자 속 작은 Vera(보이는 웃음), "Big Vera! Tiny Sterling!" 뒤 Sterling 윙크로 하트가 그에게, 윙크 대신 재채기(보이는 웃음).
- 엔드 카드 "NEXT: VOID MART", 질문 "VERA OR STERLING?": 얼굴은 카드 아래에 보임.
- 표지 `channel/thumbs/vl23-on-the-news.jpg` "I'M / TINY?!"(TINY 강조, 최근 10개와 안 겹침): 당황한 Vera 크게, 불꽃 튀는 안테나, Sterling이 크고 Vera가 LOST DOGS 상자에 작은 TV. 게시 문구 `channel/ig/posts/vl23-on-the-news.txt`, postlint READY, 첫 댓글 "Vera or Sterling?".
- 다음 편으로 넘김: 19~21초 Cleo OTS 앞 어깨가 흐린 금발과 흰 덩어리로 읽힘, TV3 인서트가 약 5.6초로 김, 재채기가 감은 눈 위주라 작게 읽힘, Cleo가 이번에도 빨간 버튼 리모컨을 들고 있음(TV와 시선 경쟁).
