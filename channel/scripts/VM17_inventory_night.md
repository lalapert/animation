# Void Mart 17화 *Inventory Night* (12/9 수 10:00 KST, 미국 12/8 화 저녁 8시(동부). length_test: current, 목표 42초, 엔드 카드 2.5초 포함 40~45초)

한 줄: 재고 조사 날 밤, 남은 진열대는 하나. 그런데 그 진열대는 끝이 없다. Pip은 스캐너로 4백만 개째 세고 있고, Rae가 캔을 하나 던져 넣자 캔은 계속 떨어진다. MAGS는 "재고가 무한하다!"며 기뻐하고, Pip은 "안에서 세겠다"며 들어간다. 안에는 스캐너를 든 Pip이 잔뜩. 마지막에 캔이 진열대에서 튀어나오고 Rae가 보지도 않고 받는다. "Four million and fourteen."

## 0. 지금까지 잘 된 것과 이 편에서 쓰는 법

- 7화 *Tip Jar*, 14화 *Best Before*, 16화 *Security Footage*: 첫 프레임에 읽히는 물건이 크게 있고 끝까지 그 물건이 중심. 이 편의 물건은 **끝없는 진열대 하나**. 첫 프레임: 통로 뒤 벽의 진열대 한 칸이 별빛 소실점까지 끝없이 이어지는 터널, 위에 걸린 판 "SHELF 1 OF 1"과 숫자판 "COUNTED: 4,000,012", 천장 간판 "INVENTORY NIGHT". 그 앞에서 스캐너를 든 Pip이 눈이 풀린 채 삑삑 센다. 소리 없이 0초에 읽히는 그림 개그.
- 13화는 시청 지속은 좋았지만 유튜브 조회가 낮았다: 제목과 표지를 더 세게. 16화 제목(훅 점수 87)처럼 숫자와 금지형. 제목의 "1", "shelf", "inventory night"는 0초 화면 글씨에, "no end"는 첫 대사에 있다.
- 장소는 통로(12화 이후 처음). 앞 선반이 허리 아래를 가린다(sets.js). 다리는 그리지 않는다.
- Look 2: `TL.LOOK = 2`, ACT 10개 이상, 몸이 화면을 가로지르는 움직임 3번(Rae가 던진 캔이 화면을 가로질러 터널로 날아가 작아짐, Pip이 허리 위 걸음으로 화면을 가로질러 나감, 캔이 터널에서 날아 나와 Rae 손에).

## 1. 영미권 관객 점검

| 항목 | 점수 | 근거와 고칠 점 |
|---|---|---|
| 첫 장면 약속 | 4 | 첫 프레임의 끝없는 진열대가 끝까지 중심: 세기 → 캔 던지기 → 무한 재고 → 안으로 들어가기 → 안의 Pip들 → 캔이 돌아옴. 말장난으로 갈아타지 않음. 약한 점: Pip이 들어간 뒤 몇 초는 터널 인서트만 보인다. 대책: 인서트 안에 작은 Pip들이 움직이고 스캐너 빛이 깜박여 그림이 계속 바뀐다 |
| 끝 버튼과 반복 재생 | 4 | 캔이 돌아오고 숫자판이 4,000,014로 넘어간다. 첫 프레임의 숫자(4,000,012)와 이어져 다시 보면 숫자가 맞는다. 약한 점: 첫 프레임과 완전히 같은 그림은 아님. 대책: 끝 장면을 첫 장면과 같은 구도의 와이드로 |
| 첫 2초 그림 훅 | 5 | 0초: 끝없이 뻗은 진열대 터널, "SHELF 1 OF 1", "COUNTED: 4,000,012", 눈이 풀린 Pip이 스캐너로 삑. 0.2초에 "Four million and twelve..." |
| 설정이 한 줄로 이해되는가 | 5 | "재고 조사 날, 마지막 진열대 하나가 끝이 없다." |
| 공감 | 5 | 소매업 재고 조사(inventory night, stocktake)는 미국·영국 알바 공통의 악몽. "끝이 안 난다"는 느낌을 그대로 그림으로 |
| 웃음 밀도 | 5 | 1) 첫 프레임: 끝없는 진열대 앞의 Pip(그림) 2) "It's one shelf." / "One very deep shelf!" 3) 캔을 던짐, 착지 소리 없이 작아지고 휘파람만 길게, "It's still falling."(그림) 4) "Infinite stock! We'll never sell out!" / "We'll never finish counting." 5) "Then count faster!" 6) 안에 스캐너 든 Pip이 잔뜩(그림), "There's more of me in here!" / "Great. Count them too." 7) 캔이 돌아오고 Rae가 보지도 않고 받음(그림), "Four million and fourteen." |
| 애니메이션 | 5 | LOOK 2, ACT 12개, 인서트(터널) / 클로즈업(Pip, Rae, MAGS) / Rae 어깨 너머 Pip / 펀치라인 줌인, 가로지르는 움직임 3번, shotlint 0 |
| 영어가 자연스러운가 | 5 | "It's one shelf.", "a very deep shelf", "We'll never sell out", "count faster", "Count them too" 모두 일상 말 |
| 아는 사람만 아는 문화 코드 | 5 | 없음. 무한 공간은 만화의 보편 개그 |
| 댓글 거리 | 4 | "계속 센다 vs 도망간다" 양자택일, 안에 Pip이 몇 명인지 세기, 내 재고 조사 경험 |
| 반복 금지와 움직임 | 5 | 결말 종류: 물건이 돌아오는 반전(16화는 숫자판 2→3, 15화는 복사본). 동물 없음. 장소 통로(12화 이후 처음). 움직임: 캔이 날아감, Pip의 걸음, 캔이 돌아옴, Rae가 받음 |

- 합계 52/55 (작가님 기준표 40점 환산 37.8). 4점 미만 없음. 진행.
- 미국·영국 둘 다 통함("inventory"는 미국, "stocktake"는 영국이지만 "inventory"는 영국에서도 통한다).
- 가장 큰 위험: 캔이 떨어지는 개그가 소리 없이 안 읽힘. 대책: 캔이 터널 안으로 작아지는 동안 카메라가 터널에 붙어 있고, 떨어지는 휘파람이 길게 이어지다 착지 소리 없이 끝난다. Pip의 속삭임 "It's still falling."이 확인.
- 두 번째 위험: 숫자판 글씨가 폰에서 안 읽힘. 대책: 숫자판을 Bungee 굵게, 터널 바로 위에 크게. 첫 장면 와이드에서 화면 폭의 절반.
- 썸네일 각도: Pip이 크게(땀, 놀란 눈, 스캐너), 뒤에 끝없는 진열대 터널. 문구 "IT KEEPS / GOING"(yt-package로 확인).
- 유튜브 제목 후보(제목 규칙: "1", "shelf", "inventory night"는 0~2초 화면의 "SHELF 1 OF 1"과 "INVENTORY NIGHT"에, "no end"는 첫 대사 "This shelf has no end!"에 있다):
  | 공식 | 제목 | 점수 |
  |---|---|---|
  | 2 Negative Command | Never count the 1 shelf with no end on inventory night | 85.8 STRONG (채택: 숫자, 첫 화면 글씨와 첫 대사) |
  | 2 Negative Command | Never count the last shelf on inventory night | 51.0 OK |
  | 숫자 결과 | We counted 4 million cans on one shelf | 54.8 OK |

## 2. 대본

| id | 누가 | 감정 지시 (오디오 태그) | 대사 (영어) | 행동 지시 (그림, 카메라, 소리) |
|---|---|---|---|---|
| — | | | | **0초.** OPEN 와이드: 통로. 뒤 벽 가운데 진열대 한 칸이 끝없는 터널(선반이 별빛 소실점까지). 위에 "SHELF 1 OF 1" 판과 숫자판 "COUNTED: 4,000,012". 천장에 "INVENTORY NIGHT" 간판. Pip(오른쪽)이 두 손으로 스캐너를 들고 터널을 향해 삑삑, 눈이 풀림. Rae(왼쪽)는 무표정. 삑마다 숫자판이 하나씩 오른다 |
| L1 | PIP | `[dazed, counting fast, a little loopy]` | Four million and twelve... / This shelf has no end! | 스캐너 삑, 숫자판 4,000,013. Pip 미디엄으로 컷, 땀 |
| L2 | RAE | `[flatly]` | Pip. It's one shelf. | Rae 클로즈업. 음악 없이 |
| L3 | PIP | `[proud, delighted]` | One very deep shelf! | Pip 클로즈업(ACT pop), 스캐너를 가슴에 꼭 |
| L4 | RAE | `[bored]` | Watch. | 와이드. Rae가 오른팔째로 앞 선반의 캔을 집어 터널로 던진다. 캔이 화면을 가로질러 터널 입구로, 터널 안으로 점점 작아짐(휙, 떨어지는 휘파람이 길게, 착지 소리 없음) |
| L5 | PIP | `[awed whisper]` | It's still falling. | 인서트(터널): 캔이 점이 되어 사라진다. 휘파람이 계속. Pip 목소리만 |
| L6 | MAGS | `[gasps, thrilled]` | Infinite stock! / We'll never sell out! | MAGS 클로즈업, 빛이 번쩍, 반짝이 |
| L7 | RAE | `[deadpan]` | We'll never finish counting. | Rae 클로즈업 줌인. 음악 없이 |
| L8 | MAGS | `[bright, bossy]` | Then count faster! | MAGS 줌인 |
| L9 | PIP | `[determined, heroic]` | Don't worry! / I'll count from the inside! | Rae 어깨 너머 Pip. Pip이 스캐너를 들고 허리 위 걸음으로 오른쪽으로 화면을 가로질러 나간다(발소리) |
| L10 | PIP | `[delighted gasp, echoing]` | Rae! There's more of me / in here! | 인서트(터널): 안쪽 선반 사이에 스캐너를 든 작은 Pip이 다섯, 여섯, 손을 흔들고 스캐너 빛이 깜박. 스캐너 삑이 여러 겹 |
| L11 | RAE | `[flatly]` | Great. Count them too. | Rae 미디엄. ACT shake |
| — | | | | 터널에서 캔이 휙 날아 나와 화면을 가로지른다. Rae가 보지도 않고 오른팔을 뻗어 받는다(캔 소리) |
| L12 | RAE | `[flatly, unimpressed]` | Four million and fourteen. | 끝 장면(와이드, 얼굴 y 780 아래): Rae가 캔을 든 채 무표정. 숫자판이 4,000,014로 딸깍. 엔드 카드 2.5초와 "KEEP COUNTING OR RUN?" |

`python3 channel/tools/script_to_lines.py channel/scripts/VM17_inventory_night.md vm17-inventory-night`

## 3. 숨긴 장치와 줄기

- 터널 안 작은 Pip은 모두 8명(멈춰서 세어 보면 보임, 댓글 거리: "몇 명이야?"). 맨 앞의 Pip만 스캐너 없이 손을 흔든다(들어간 본인).
- 숫자판: 첫 프레임 4,000,012, 첫 삑에 013, 마지막에 014. Pip이 안에서 센 게 아니라 Rae가 캔 하나를 다시 받은 것만 늘었다.
- 반복 장치: MAGS의 반짝이, Rae의 무표정 한마디, Pip의 감탄.

## 4. 게시 문구 (`channel/ig/posts/vm17-inventory-night.txt`)

```
Keep counting or run? Tell me.
Void Mart is an animated sitcom about the night shift at the last convenience store in the universe. It's inventory night, and the last shelf has no end.

Void Mart, episode 17.

#animation #cartoon #comedy #retail
```

- 검색어 2개: animated sitcom, convenience store
- 끝 화면 질문 `TL.ASK`: KEEP COUNTING OR RUN?
- 첫 댓글: Keep counting or run?
- `channel/tools/postlint.sh` 결과: VERDICT READY (훅 점수 85.8 STRONG)
- 표지 문구: "IT NEVER / ENDS"는 제목의 "never"와 겹쳐(yt-package duplicate) "IT KEEPS / GOING"으로 바꿈. 제목+표지 80/100(남은 감점은 정해진 제목 길이 80자).
