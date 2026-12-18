"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 22 "Gift Wrap" (length_test: current, 40-45 s with the end card): Dennis asks Pip to gift-wrap a black hole for his ex.
The paper, the big roll, MAGS's premium paper and nearly Pip go in. Rae tosses a box over it; it crumples into a glowing cube, Pip
sticks a bow on it. "He's gonna love it!" "Briefly." The button: the DAYS SINCE LAST INCIDENT sign flies off the wall into the gift.
Script: channel/scripts/VM22_gift_wrap.md
Gaps are measured from the end of speech to the first word (LEAD/SPEND from the word timings), as in Volt Labs 18.
"""
import json, os, re
TAGS = re.compile(r"\[[^\]]*\]\s*")              # eleven_v4 audio tags: direction, never shown
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BPM = 112.0
BEAT = 60.0 / BPM
cfg = json.load(open(os.path.join(HERE, "voice", "lines.json")))
lines = {l["id"]: l for l in cfg["lines"]}
order = [l["id"] for l in cfg["lines"]]
durs = json.load(open(os.path.join(HERE, "voice", "out", "durations.json")))
WORDS = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"] for k in order}
LEAD = {k: WORDS[k][0]["t0"] for k in order}
SPEND = {k: WORDS[k][-1]["t1"] for k in order}
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "DENNIS": "#b6f27a"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": .45, "L3": .4, "L4": None, "L5": None, "L6": .5, "L7": .55, "L8": .75, "L9": None, "L10": .3,
       "L11": None, "L12": .45, "L13": .6}


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: Pip in a tug-of-war with the black hole over a sheet of paper; first word at ~0.1 s
    if k == "L4":                                   # Pip drapes a sheet over the hole: it is slurped in whole (the visual gag)
        T["COVER"] = round(send + .3, 3); T["SLURP"] = round(T["COVER"] + .75, 3); sp0 = T["SLURP"] + .55
    if k == "L5":                                   # the big roll: thrown, it unrolls across the frame and spirals in
        T["THROW"] = round(send + .15, 3); T["ROLLIN"] = round(T["THROW"] + 1.25, 3); sp0 = T["ROLLIN"] + .45
    if k == "L9":                                   # Pip leans in with a bow and slides toward the hole, hair streaming
        T["SLIDE"] = round(send + .45, 3); sp0 = T["SLIDE"] + .55
    if k == "L11":                                  # Rae's box flies across onto the hole, crumples into a glowing cube, the bow goes on
        T["TOSS"] = round(send + .15, 3); T["LAND"] = round(T["TOSS"] + .6, 3); T["CRUMPLE"] = round(T["LAND"] + .3, 3)
        T["BOW"] = round(T["CRUMPLE"] + .95, 3); sp0 = T["BOW"] + .45
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["FLY"] = round(send + .45, 3)                     # the button: the incident sign comes off the wall ...
T["BUTTON"] = round(T["FLY"] + .75, 3)              # ... and is gone into the gift
ENDCARD = 2.5
DUR = round(T["BUTTON"] + 1.0 + ENDCARD, 2)         # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "SWEET GIFT OR REVENGE?"                 # owner 11/16: the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 45, DUR                         # length_test: current (PRODUCTION.md 2.2): 40-45 s with the card
assert VO[0]["t"] >= 0 and VO[0]["t"] + LEAD["L1"] <= .3   # item 14: the first line starts within 0.3 s
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
fw = lambda k: V[k]["t"] + LEAD[k] - .12        # a cut just before the line's first word
W = {}
for k in order:                                     # word cues for film.js: "L1:black", "L13:briefly" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
T["HOLECUT"] = round(w("L1", "black") - .25, 3)     # review 12/18: a clear cut before 3.0 s (to the black hole insert)
assert T["HOLECUT"] < 3.0, T["HOLECUT"]
ACT = [["PIP", .04, "lean", 1.0, .25],                           # frame 1: yanked toward the hole ...
       ["PIP", .36, "back", 1.0, .3],                            # ... and he yanks back
       ["DENNIS", w("L1", "it's") - .08, "nod", .6, .7],         # "It's for my ex."
       ["PIP", w("L2", "ooh") - .1, "pop", 1.3, .9],             # "Ooh! I've never wrapped a black hole!"
       ["RAE", w("L3", "they're") - .05, "tilt", .5, .9],        # "They're all in there."
       ["PIP", T["SLURP"], "pop", 1.0, .6],                      # the sheet is gone
       ["PIP", w("L4", "more") - .08, "lean", .8, .7],           # "More paper!"
       ["MAGS", w("L5", "it") - .05, "pop", 1.0, .8],            # "It also disappears!"
       ["PIP", w("L6", "does") - .05, "tilt", .6, 1.0],          # "Does he like space?"
       ["DENNIS", w("L7", "needed") - .05, "lean", .7, 1.0],     # "He said he needed space."
       ["RAE", w("L8", "respect") - .05, "nod", .6, .6],         # "Respect."
       ["PIP", w("L9", "rae") - .08, "pop", 1.3, .8],            # "Rae! It's pulling me in!"
       ["RAE", w("L10", "use") - .05, "shrug", .5, .6],          # "Use a box."
       ["PIP", T["LAND"] + .05, "back", 1.0, .7],                # let go: he falls back
       ["PIP", w("L11", "ta-da") - .08, "pop", 1.2, .8],          # "Ta-da! Free gift wrap!"
       ["DENNIS", w("L12", "love") - .05, "pop", 1.0, .8],       # "He's gonna love it!"
       ["RAE", w("L13", "briefly") - .05, "nod", .5, .7],        # "Briefly."
       ["PIP", T["FLY"] + .3, "pop", 1.0, .7]]                   # the sign flies past him into the gift
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, T["HOLECUT"]],                    # frame 1: Pip's tug-of-war with the black hole; Dennis on the counter
    ["HOLE", T["HOLECUT"], w("L1", "it's") - .15],  # INSERT: the black hole eats the paper in a spiral
    ["DENNIS_CU", w("L1", "it's") - .15, fw("L2")], # "It's for my ex."
    ["PIP_CU", fw("L2"), fw("L3")],                 # "Ooh! I've never wrapped a black hole!"
    ["RAE_CU", fw("L3"), T["COVER"] - .1],          # "Nobody has. They're all in there."
    ["COVER", T["COVER"] - .1, T["THROW"] - .1],    # MEDIUM: the sheet over the hole, slurped; "Okay! More paper!"
    ["ROLL", T["THROW"] - .1, fw("L5")],            # WIDE: the roll unrolls across the frame and spirals in
    ["MAGS_CU", fw("L5"), fw("L6")],                # "Premium paper, nine ninety-nine! It also disappears!"
    ["PIP_OTS", fw("L6"), fw("L7")],                # OVER RAE'S SHOULDER: "Aw. Does he like space?"
    ["DENNIS_CU2", fw("L7"), fw("L8")],             # "He said he needed space." (push in)
    ["RAE_CU2", fw("L8"), T["SLIDE"] - .1],         # "Respect."
    ["PULL", T["SLIDE"] - .1, fw("L10")],           # MEDIUM: Pip slides toward the hole, hair streaming: "Rae! It's pulling me in!"
    ["RAE_CU3", fw("L10"), T["TOSS"] + .1],         # "Use a box." (the toss)
    ["BOXIN", T["TOSS"] + .1, T["CRUMPLE"] - .05],  # MEDIUM: the box flies in across the frame and lands on the hole
    ["BOX", T["CRUMPLE"] - .05, fw("L11")],         # INSERT: it crumples into a glowing cube; Pip's hand sticks the bow on
    ["PIP_CU2", fw("L11"), fw("L12")],              # "Ta-da! Free gift wrap!"
    ["DENNIS_CU3", fw("L12"), fw("L13")],           # "He's gonna love it!"
    ["RAE_CU4", fw("L13"), T["FLY"] - .25],         # "Briefly."
    ["END", T["FLY"] - .25, DUR],                   # WIDE: the incident sign flies off the wall into the gift; pull back for the card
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
    print(f'{v["id"]:4} {v["who"]:6} {v["t"]:6.2f}-{v["t"] + v["dur"]:6.2f}  sub {v["s0"]:6.2f}-{v["s1"]:6.2f}  {v["sub"]!r}')
for s in SHOTS: print(f'  {s[0]:12s} {s[1]:6.2f}-{s[2]:6.2f}  {s[2] - s[1]:5.2f}')
