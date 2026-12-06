"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 17 "Giant Robot" (length_test: short, 25-30 s with the end card; Look 2): in the backyard Vera orders her giant robot
(DOOM-BOT, 50 FT on its chest, a tiny pink watering can in its claw): "Fifty-foot doom robot! Crush their flowers!" It strides off
across the street and gently waters a wilted pot; the flower blooms. "Not water! CRUSH!" It blooms the whole row. "It's very gentle."
"I said DESTROY!" It walks back, pours the can over Vera and sets a giant flower pot down in front of her. "It thinks you're wilting."
"...I am wilting." It pokes a plant tag into her pot: VERA: WATER DAILY.
Script: channel/scripts/VL17_giant_robot.md
Gaps are measured from the end of one line's speech to the start of the next one's (the takes' own lead and tail silences are
read from the word timings in voice/out/<id>.json).
"""
import json, os, re
TAGS = re.compile(r"\[[^\]]*\]\s*")              # eleven_v4 audio tags: direction, never shown

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BPM = 126.0
BEAT = 60.0 / BPM
cfg = json.load(open(os.path.join(HERE, "voice", "lines.json")))
lines = {l["id"]: l for l in cfg["lines"]}
order = [l["id"] for l in cfg["lines"]]
durs = json.load(open(os.path.join(HERE, "voice", "out", "durations.json")))
WORDS = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"] for k in order}
LEAD = {k: WORDS[k][0]["t0"] for k in order}
SPEND = {k: WORDS[k][-1]["t1"] for k in order}
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff"}
GAP = {"L1": .25, "L2": None, "L3": None, "L4": .3, "L5": None, "L6": .35}


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L2":                                   # the robot turns, strides across the street and waters one pot; the insert of the bloom
        T["TURN"] = round(send + .1, 3); T["WALK0"] = round(send + .4, 3); T["WALK1"] = round(T["WALK0"] + 1.7, 3)
        T["WATER0"] = round(T["WALK1"] + .15, 3); T["BLOOM"] = round(T["WATER0"] + .75, 3)
        T["INS0"] = round(T["BLOOM"] - .3, 3); T["INS1"] = round(T["INS0"] + 1.1, 3); sp0 = T["INS1"] + .1
    if k == "L3":                                   # it blooms the whole row, happily
        T["ROW0"] = round(send + .15, 3); T["ROW1"] = round(T["ROW0"] + 1.75, 3); sp0 = T["ROW1"] + .05
    if k == "L5":                                   # it walks back across the yard, pours the can over Vera, then sets a giant pot down
        T["BACK0"] = round(send + .15, 3); T["BACK1"] = round(T["BACK0"] + 1.45, 3)
        T["SPLASH"] = round(T["BACK1"] + .5, 3); T["POT0"] = round(T["SPLASH"] + .8, 3); T["POT1"] = round(T["POT0"] + .85, 3)
        sp0 = T["POT1"] + .4
    start = sp0 - min(LEAD[k], .3)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    if k == "L1":
        T["CRUSH"] = round(start + word("L1", "crush")["t0"], 3)                    # the robot's eyes flash red
    send = start + SPEND[k]
T["TAG0"] = round(send + .15, 3); T["TAG1"] = round(T["TAG0"] + .75, 3)          # the claw pokes the plant tag into her pot
send = T["TAG1"]
T["BUTTON"] = round(send, 3)
ENDCARD = 2.5
DUR = round(send + .6 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "DOOM OR FLOWERS?"                # owner 11/16: the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 25 <= DUR <= 30, DUR                         # length_test: short (review 11/26): 25-30 s with the card
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["VERA", w("L1", "fifty") - .05, "lean", .8, .8],         # "Fifty-foot doom robot!"
       ["VERA", T["CRUSH"], "pop", 1.0, .7],                # "Crush their flowers!"
       ["CLEO", T["TURN"] + .1, "tilt", .6, .9],             # Cleo watches it stomp off
       ["VERA", w("L2", "not") - .05, "shake", 1.0, .8],    # "Not water!"
       ["VERA", w("L2", "crush"), "pop", .9, .6],           # "CRUSH!"
       ["CLEO", w("L3", "gentle"), "nod", .5, .6],          # "It's very gentle."
       ["VERA", w("L4", "destroy"), "pop", 1.3, .8],        # "I said DESTROY!" (push-in)
       ["VERA", T["SPLASH"], "back", 1.1, .8],              # the can, over her head
       ["CLEO", T["SPLASH"] + .15, "tilt", -.5, .9],
       ["VERA", T["POT1"], "back", .6, .6],                 # the pot lands in front of her
       ["CLEO", w("L5", "wilting"), "nod", .6, .6],         # "It thinks you're wilting."
       ["VERA", w("L6", "wilting"), "slump", .9, 1.0],      # "...I am wilting."
       ["CLEO", T["TAG1"], "nod", .4, .6]]                  # the plant tag
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, T["WALK0"]],                      # frame 1: DOOM-BOT 50 FT with a tiny pink watering can; "Crush their flowers!"
    ["STREET", T["WALK0"], T["INS0"]],              # it strides across the street (left to right) and waters one pot
    ["INSERT", T["INS0"], V["L2"]["t"]],            # the wilted flower perks up and blooms
    ["VERA_CU", V["L2"]["t"], T["ROW0"]],           # "Not water! CRUSH!"
    ["STREET2", T["ROW0"], V["L3"]["t"]],           # the whole row blooms
    ["CLEO_CU", V["L3"]["t"], V["L4"]["t"]],        # "It's very gentle."
    ["VERA_PUSH", V["L4"]["t"], T["BACK0"]],        # "I said DESTROY!" (push-in, the biggest punchline)
    ["WIDE_BACK", T["BACK0"], V["L5"]["t"]],        # it walks back (right to left), pours the can over her, sets the giant pot down
    ["OTS_VERA", V["L5"]["t"], V["L6"]["t"]],       # "It thinks you're wilting." over Vera's wet shoulder
    ["VERA_MED", V["L6"]["t"], T["TAG0"] - .1],     # "...I am wilting."
    ["END", T["TAG0"] - .1, DUR],                   # the plant tag; faces under y 780 for the card
]
SHOTS = [[n, round(a, 3), round(b, 3)] for n, a, b in SHOTS]
for a, b in zip(SHOTS, SHOTS[1:]):
    assert abs(a[2] - b[1]) < 1e-6 and a[2] > a[1], (a, b)
TL = {"BPM": BPM, "BEAT": BEAT, "BAR": 4 * BEAT, "DUR": DUR, "ENDCARD": ENDCARD, "VO": VO, "SHOTS": SHOTS, **T}
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(TL, open(os.path.join(HERE, "out", "timeline.json"), "w"), indent=1)
CH = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["chars"] for k in V}
open(os.path.join(HERE, "timeline.js"), "w").write("// generated by tools/timeline.py: do not edit\nwindow.TL = " + json.dumps(TL) + ";\nwindow.CHARS = " + json.dumps(CH) + ";\n")
print("DUR", DUR, {k: T[k] for k in T if k != "ACT"})
for v in VO:
    print(f'{v["id"]:4} {v["who"]:9} {v["t"]:6.2f}-{v["t"] + v["dur"]:6.2f}  sub {v["s0"]:6.2f}-{v["s1"]:6.2f}  {v["sub"]!r}')
for s in SHOTS: print(f'  {s[0]:12s} {s[1]:6.2f}-{s[2]:6.2f}')
