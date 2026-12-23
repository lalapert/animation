"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 24 "Stakeout" (length_test: current, 40-45 s with the end card): Pip and Rae stay after their shift to photograph whoever
cleans the store at night. Pip: "I won't even blink." and is out at once; Rae falls asleep mid-sip. They wake under blankets, the
floor is a mirror, and the camera's picture is of the two of them asleep: "NICE TRY!" Nobody else is ever seen.
Script: channel/scripts/VM23_returns.md
Gaps are measured from the end of speech to the first word (LEAD/SPEND from the word timings).
"""
import json, os, re
TAGS = re.compile(r"\[[^\]]*\]\s*")              # eleven_v4 audio tags: direction, never shown
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BPM = 108.0
BEAT = 60.0 / BPM
cfg = json.load(open(os.path.join(HERE, "voice", "lines.json")))
lines = {l["id"]: l for l in cfg["lines"]}
order = [l["id"] for l in cfg["lines"]]
durs = json.load(open(os.path.join(HERE, "voice", "out", "durations.json")))
WORDS = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"] for k in order}
LEAD = {k: WORDS[k][0]["t0"] for k in order}
SPEND = {k: WORDS[k][-1]["t1"] for k in order}
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "CUST": "#c9d4ff"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": .45, "L3": .4, "L4": .5, "L5": .5, "L6": None, "L7": None, "L8": .6, "L9": None, "L10": .4,
       "L11": .7, "L12": .6, "L13": None, "L14": .75}


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: Pip pops up with the camera, the flash at .2 s
    if k == "L6":                                   # "I won't even blink." and he is out: face down on the camera, a snore
        T["DROP"] = round(send + .22, 3); sp0 = T["DROP"] + 1.5
    if k == "L7":                                   # Rae falls asleep mid-sip; the night; the camera goes off by itself
        T["RSIP"] = round(send + .2, 3); T["RNAP"] = round(T["RSIP"] + .75, 3); T["NIGHT"] = round(T["RNAP"] + .95, 3)
        T["BLANKET"] = round(T["NIGHT"] + 1.45, 3); T["SNAP"] = round(T["NIGHT"] + 2.8, 3); T["WAKE"] = round(T["SNAP"] + .3, 3)
        sp0 = T["WAKE"] + .2
    if k == "L9":                                   # the floor: a wide mirror
        T["FLOOR"] = round(send + .25, 3); sp0 = T["FLOOR"] + .6
    if k == "L13":                                  # the picture comes up out of the camera
        T["PHOTO"] = round(send + .15, 3); sp0 = T["PHOTO"] + 1.1
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .75, 3)                  # the button: the camera on the counter goes off by itself again
ENDCARD = 2.5
DUR = round(T["BUTTON"] + 1.4 + ENDCARD, 2)         # the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "STAY AWAKE OR NAP?"              # the two-choice question under the end card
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
T["CUT1"] = round(w("L1", "cleans") - .1, 3)        # a clear cut before 3.0 s
assert T["CUT1"] < 3.0, T["CUT1"]
T["DROOL"] = round(end("L10") + .15, 3)             # a drop of drool lands on the mirror floor
ACT = [["PIP", .02, "pop", 1.2, .6],
       ["RAE", .24, "back", .6, .4],                               # the flash in her face
       ["PIP", w("L1", "cleans") - .05, "lean", .7, .7],
       ["RAE", w("L2", "our") - .05, "slump", .6, .9],
       ["PIP", w("L3", "the") - .05, "pop", .9, .8],
       ["RAE", w("L3", "itself"), "tilt", .5, .7],
       ["MAGS", w("L4", "stakeout") - .08, "pop", 1.0, .8],
       ["PIP", w("L5", "i'm") - .05, "nod", .6, .6],
       ["RAE", w("L6", "eleven") - .05, "tilt", .5, .7],
       ["RAE", w("L6", "amateur") - .05, "shake", .5, .6],
       ["PIP", T["WAKE"] + .02, "pop", 1.4, .7],
       ["RAE", w("L8", "look") - .05, "lean", .7, .8],
       ["PIP", w("L12", "wait") - .05, "pop", 1.2, .8],
       ["RAE", w("L14", "i") - .05, "nod", .6, .7],
       ["PIP", T["BUTTON"] + .03, "back", 1.1, .7],
       ["RAE", T["BUTTON"] + .05, "back", .8, .6]]
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, T["CUT1"]],                       # frame 1: Pip pops up with the camera, flash
    ["PIP_CU", T["CUT1"], fw("L2")],                # "...cleans our store every night!"
    ["RAE_CU", fw("L2"), fw("L3")],                 # "Our shift ended an hour ago."
    ["TWO", fw("L3"), fw("L4")],                    # "The third clerk won't catch itself, Rae!"
    ["MAGS_CU", fw("L4"), fw("L5")],                # "Stakeout coffee!"
    ["PIP_NAP", fw("L5"), fw("L6")],                # "I won't even blink." and he is out
    ["RAE_NAP", fw("L6"), T["NIGHT"]],              # "Eleven seconds. Amateur." and she is out mid-sip
    ["NIGHT", T["NIGHT"], T["WAKE"]],               # the lights go out; a gleam crosses; blankets settle; the flash. Nobody is seen
    ["WAKE", T["WAKE"], fw("L8")],                  # "I blinked!"
    ["RAE_LOOK", fw("L8"), T["FLOOR"]],             # "Pip, look at the floor."
    ["FLOOR", T["FLOOR"], fw("L10")],               # WIDE: the mirror floor
    ["MIRROR", fw("L10"), fw("L12")],               # INSERT (whole face): Pip's reflection; the drool
    ["PIP_CAM", fw("L12"), T["PHOTO"]],             # "Wait! The camera took a picture!"
    ["PHOTO", T["PHOTO"], fw("L14")],               # INSERT (whole faces): the two of them asleep, NICE TRY!
    ["RAE_END", fw("L14"), T["BUTTON"] - .3],       # "I look rested."
    ["END", T["BUTTON"] - .3, DUR],                 # the camera goes off by itself; pull back for the card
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
