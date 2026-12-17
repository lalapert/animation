"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 21 "Rent Is Due" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
On the landing outside the landlord's door Vera wears big swirling goggles: "Rent is due. So I built hypno goggles!" "Or we could
just pay it." "Pay? Like a peasant?" Knock knock; the door swings open on the landlord. "Rent's due Friday. What's with the
goggles?" "Look deep into my goggles..." Spirals fill his glasses. "You will forget all the rent we owe!" "I forget... all the rent
you owe." "It works!" "Also, fix the hot water." "I fix... the hot water." "And bow to Queen Vera!" The goggles pop; he snaps awake.
"Queen who? Rent. Friday." "Just this month?" "What else would you owe?" "Nothing at all." Tail (under the end card): the lab board,
his cardigan arm draws PAY RENT circle 22, Cleo wipes the board and draws circle 1.
Script: channel/scripts/VL21_rent_is_due.md
Gaps are measured from the end of one line's speech to the start of the next one's (the takes' own lead and tail silences are
read from the word timings in voice/out/<id>.json).
"""
import json, os, re
TAGS = re.compile(r"\[[^\]]*\]\s*")              # eleven_v4 audio tags: direction, never shown

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BPM = 120.0
BEAT = 60.0 / BPM
cfg = json.load(open(os.path.join(HERE, "voice", "lines.json")))
lines = {l["id"]: l for l in cfg["lines"]}
order = [l["id"] for l in cfg["lines"]]
durs = json.load(open(os.path.join(HERE, "voice", "out", "durations.json")))
WORDS = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"] for k in order}
LEAD = {k: WORDS[k][0]["t0"] for k in order}
SPEND = {k: WORDS[k][-1]["t1"] for k in order}
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff", "LANDLORD": "#ffd29a"}
GAP = {"L1": None, "L2": .25, "L3": .15, "L4": None, "L5": .2, "L6": None, "L7": .25, "L8": .2, "L9": .25, "L10": .2,
       "L11": .3, "L12": None, "L13": .3, "L14": .3, "L15": .3}
# the action beats (s): the knock insert and the door swinging open, the spiral wipe, the goggles popping
KNOCK, HYP, POP = 1.1, .45, .55


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L4":                                   # knock knock (Vera's fist on the door), then the door swings open over the lens
        T["KNOCK0"] = round(send + .2, 3); T["KN1"] = round(T["KNOCK0"] + .2, 3); T["KN2"] = round(T["KNOCK0"] + .42, 3)
        T["DOOR"] = round(T["KNOCK0"] + .72, 3)     # the door wipe (.45 s) into the landlord
        sp0 = T["KNOCK0"] + KNOCK
    if k == "L6":                                   # the spiral grows out of the goggles and fills the screen: wipe into his CU
        T["HYP0"] = round(send + .05, 3)
        sp0 = T["HYP0"] + HYP
    if k == "L12":                                  # the goggles fizz and pop; he snaps awake
        T["POP"] = round(send + .15, 3)
        sp0 = T["POP"] + POP
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = 0.0                       # frame 1: the first word at the take's own lead (<= 0.3 s)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .1, 3)                   # "Nothing at all." Cleo's flat look; Vera sweats
ENDCARD = 2.5
DUR = round(send + .7 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "HYPNOTIZE OR PAY?"                      # owner 11/16: the two-choice question under the end card
# the tail (under the end card only): the lab board, circle 22 by the landlord's arm, the wipe, circle 1 (LAB_SERIES PAY RENT)
T["BOARD0"] = round(send + .45, 3)
T["C22"] = round(T["BOARD0"] + .15, 3)              # chalk: circle 22 drawn over .5 s, the arm leaves
T["WIPE0"] = round(T["BOARD0"] + 1.0, 3)            # Cleo's eraser: three strokes over .7 s
T["C1"] = round(T["BOARD0"] + 1.85, 3)              # chalk: circle 1 over .45 s
assert T["C1"] + .5 < DUR, (T["C1"], DUR)
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 42, DUR                         # length_test: current; Volt Labs <= 42 s with the card
assert VO[0]["t"] + LEAD["L1"] <= .3                # item 14: the first line starts within 0.3 s
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
W = {}
for k in order:                                     # word cues for film.js: "L1:five", "L4:me", "L4:me#2" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["FIZZ"] = round(w("L11", "vera") + .05, 3)        # the goggles start to spark on "Vera"
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["VERA", w("L1", "rent") - .05, "pop", .9, .7],         # "Rent is due."
       ["CLEO", w("L1", "goggles") + .1, "tilt", .4, 1.0],     # unimpressed
       ["CLEO", w("L2", "pay"), "tilt", .6, .9],               # "Or we could just pay it."
       ["VERA", w("L3", "peasant"), "back", .7, .7],           # "Like a peasant?"
       ["CLEO", T["DOOR"] + .1, "back", .4, .6],               # the door opens
       ["VERA", w("L5", "deep"), "lean", .9, 1.4],             # "Look deep into my goggles..."
       ["VERA", w("L8", "works"), "pop", 1.0, .7],             # "It works!"
       ["CLEO", w("L8", "works") + .2, "tilt", .4, .8],
       ["CLEO", w("L9", "hot"), "nod", .5, .6],                # "Also, fix the hot water."
       ["VERA", w("L9", "water") + .1, "turn", -.5, .8],       # Vera looks at Cleo
       ["VERA", w("L11", "queen"), "pop", 1.0, .6],            # "And bow to Queen Vera!"
       ["VERA", T["POP"], "shake", 1.1, .9],                   # the goggles pop
       ["VERA", w("L13", "just"), "slump", .8, 1.0],           # "Just this month?"
       ["CLEO", w("L15", "nothing"), "nod", .5, .6],           # "Nothing at all."
       ["VERA", w("L15", "all"), "back", .5, .8]]
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
T["CUT1"] = round(w("L1", "built") - .1, 3)         # review 12/17: the first cut well inside 3 s (onto the goggles)
assert T["CUT1"] < 3.0
SHOTS = [
    ["OPEN", 0.0, T["CUT1"]],                        # frame 1: Vera in hypno goggles, Cleo deadpan, the LANDLORD door, RENT DUE
    ["GOGGLES", T["CUT1"], V["L2"]["t"]],            # INSERT: "So I built hypno goggles!" the spirals spin
    ["CLEO_CU", V["L2"]["t"], V["L3"]["t"]],         # "Or we could just pay it."
    ["VERA_CU", V["L3"]["t"], T["KNOCK0"]],          # "Pay? Like a peasant?"
    ["KNOCK", T["KNOCK0"], T["DOOR"]],               # INSERT: Vera's fist knocks on the door (the door wipes open over the lens)
    ["LORD_MED", T["DOOR"], V["L5"]["t"]],           # "Rent's due Friday. What's with the goggles?"
    ["VERA_PUSH", V["L5"]["t"], T["HYP0"]],          # "Look deep into my goggles..." push-in, the spirals glow
    ["LORD_CU", T["HYP0"], V["L7"]["t"]],            # spiral wipe in; spirals in his glasses: "You will forget all the rent we owe!"
    ["LORD_ECU", V["L7"]["t"], V["L8"]["t"]],        # "I forget... all the rent you owe." (tighter, the spirals fill his lenses)
    ["TWO", V["L8"]["t"], V["L9"]["t"]],             # "It works!"
    ["CLEO_CU2", V["L9"]["t"], V["L10"]["t"]],       # "Also, fix the hot water."
    ["LORD_OTS", V["L10"]["t"], V["L11"]["t"]],      # "I fix... the hot water." past Vera's goggles
    ["VERA_CU2", V["L11"]["t"], V["L12"]["t"]],      # "And bow to Queen Vera!" the goggles pop
    ["LORD_CU2", V["L12"]["t"], V["L13"]["t"]],      # "Queen who? Rent. Friday."
    ["VERA_MED", V["L13"]["t"], V["L14"]["t"]],      # "Just this month?"
    ["LORD_MED2", V["L14"]["t"], V["L15"]["t"]],     # "What else would you owe?"
    ["END", V["L15"]["t"], T["BOARD0"]],             # "Nothing at all."
    ["BOARD", T["BOARD0"], DUR],                     # the tail under the end card: circle 22, the wipe, circle 1 (board below y 800)
]
SHOTS = [[n, round(a, 3), round(b, 3)] for n, a, b in SHOTS]
for a, b in zip(SHOTS, SHOTS[1:]):
    assert abs(a[2] - b[1]) < 1e-6 and a[2] > a[1], (a, b)
TL = {"BPM": BPM, "BEAT": BEAT, "BAR": 4 * BEAT, "DUR": DUR, "ENDCARD": ENDCARD, "VO": VO, "SHOTS": SHOTS, **T}
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(TL, open(os.path.join(HERE, "out", "timeline.json"), "w"), indent=1)
CH = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["chars"] for k in V}
open(os.path.join(HERE, "timeline.js"), "w").write("// generated by tools/timeline.py: do not edit\nwindow.TL = " + json.dumps(TL) + ";\nwindow.CHARS = " + json.dumps(CH) + ";\n")
print("DUR", DUR, {k: T[k] for k in T if k not in ("ACT", "W")})
for v in VO:
    print(f'{v["id"]:4} {v["who"]:9} {v["t"]:6.2f}-{v["t"] + v["dur"]:6.2f}  sub {v["s0"]:6.2f}-{v["s1"]:6.2f}  {v["sub"]!r}')
for s in SHOTS: print(f'  {s[0]:12s} {s[1]:6.2f}-{s[2]:6.2f}  {s[2] - s[1]:5.2f}')
