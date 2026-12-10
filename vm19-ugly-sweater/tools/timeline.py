"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 19 "Ugly Sweater" (length_test: current, 40-45 s with the end card): the holiday ugly sweater contest. Pip's sweater has
two hundred real stars; Rae's says NO. MAGS: "Totally optional! I'm taking names." Pip launches a shooting star off her sweater;
it lands in Rae's coffee. The judge wins (a BOSS cozy drops onto MAGS). Second place works Christmas Eve. "Yay..." Pip's stars
slide into a frown. Rae: "That's why mine says no."
Script: channel/scripts/VM19_ugly_sweater.md
Gaps are measured from the end of speech to the first word (LEAD/SPEND from the word timings), as in Volt Labs 18.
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": .55, "L3": .45, "L4": .45, "L5": 1.3, "L6": .6, "L7": None, "L8": .8, "L9": None, "L10": .55,
       "L11": 1.1, "L12": None}                       # L5: MAGS lowers in, jingling; L11: Pip's smile has to be built
STAR, MUGBEAT, BOSSBEAT, FROWN = 1.45, 1.8, 1.2, 2.1   # the shooting star's flight; Rae's stare at the mug; the cozy; the frown


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: Pip, beaming, the sweater twinkling; her first word at ~0.12 s (item 14)
    if k == "L7":                                   # Pip presses the big star; it shoots across the frame into Rae's mug
        T["PRESS"] = round(send + .2, 3); T["LAUNCH"] = round(T["PRESS"] + .3, 3); T["SPLASH"] = round(T["LAUNCH"] + STAR, 3)
        sp0 = T["SPLASH"] + MUGBEAT
    if k == "L9":                                   # "... me!": the BOSS cozy drops onto MAGS
        T["DROP"] = round(VO[-1]["t"] + word("L8", "me")["t0"] + .08, 3); sp0 = max(send + .5, T["DROP"] + BOSSBEAT)
    if k == "L12":                                  # "Yay...": the stars slide into a frown (insert)
        T["REARR"] = round(send + .3, 3); sp0 = T["REARR"] + FROWN
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .3, 3)                   # the button: Pip sniffs; the frown's last star blinks
ENDCARD = 2.5
DUR = round(send + 1.5 + ENDCARD, 2)                # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "SPARKLE OR NO?"                         # owner 11/16: the two-choice question under the end card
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
W = {}
for k in order:                                     # word cues for film.js: "L1:mine", "L12:no" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["NAMES"] = round(w("L5", "taking") - .05, 3)      # MAGS's hologram: NAUGHTY LIST: RAE
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["PIP", w("L1", "ugly") - .08, "pop", 1.0, .8],         # "Ugly sweater contest!"
       ["PIP", w("L1", "mine") - .05, "lean", .8, 1.2],        # "Mine has two hundred real stars!" (shows it off)
       ["RAE", w("L2", "mine") - .05, "nod", .5, .6],          # "Mine says no."
       ["PIP", w("L3", "no") - .05, "tilt", .8, 1.0],          # "No to what?"
       ["RAE", w("L4", "yes") - .02, "nod", .6, .5],           # "Yes."
       ["MAGS", w("L5", "holiday") - .05, "pop", 1.0, .8],     # "Holiday contest!"
       ["PIP", w("L6", "pick") - .05, "pop", 1.2, .8],         # "Pick me!"
       ["PIP", T["LAUNCH"], "back", .8, .7],                   # the star shoots off her chest
       ["RAE", T["SPLASH"] + .05, "back", .7, .8],             # ... into her coffee
       ["RAE", w("L7", "coffee") - .05, "tilt", .5, .9],       # "That was my coffee."
       ["MAGS", T["DROP"], "pop", 1.2, .9],                    # "... me!" the cozy lands
       ["PIP", w("L9", "judge") - .1, "shake", 1.0, .8],       # "But you're the judge!"
       ["MAGS", w("L10", "christmas") - .05, "pop", .9, .8],   # "Second place works Christmas Eve!" (push-in)
       ["PIP", w("L11", "yay") - .05, "slump", .9, 1.2],       # "Yay..."
       ["RAE", w("L12", "mine") - .05, "nod", .5, .6]]         # "That's why mine says no."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"]],                    # frame 1: Pip (beaming, the stars) and Rae (deadpan, NO), faces large
    ["RAE_CU", V["L2"]["t"], V["L3"]["t"]],         # "Mine says no."
    ["PIP_CU", V["L3"]["t"], V["L4"]["t"]],         # "No to what?"
    ["RAE_MED", V["L4"]["t"], V["L5"]["t"]],        # "Yes."
    ["MAGS_CU", V["L5"]["t"], V["L6"]["t"]],        # "Holiday contest! Totally optional! I'm taking names." NAUGHTY LIST: RAE
    ["PIP_MED", V["L6"]["t"], T["PRESS"] - .1],     # "Pick me! Watch this!"
    ["STAR", T["PRESS"] - .1, T["SPLASH"] + .4],    # wide: the star crosses the frame into Rae's mug
    ["MUG", T["SPLASH"] + .4, V["L7"]["t"] + .1],   # INSERT: the mug, the star fizzing in the coffee
    ["RAE_MUG", V["L7"]["t"] + .1, V["L8"]["t"]],   # "That was my coffee."
    ["MAGS_WIN", V["L8"]["t"], V["L9"]["t"]],       # "And the winner is... me!" the BOSS cozy drops
    ["PIP_MED2", V["L9"]["t"], V["L10"]["t"]],      # "But you're the judge!"
    ["MAGS_PUSH", V["L10"]["t"], V["L11"]["t"]],    # "And the judge loves it! Second place works Christmas Eve!" (push-in)
    ["PIP_CU2", V["L11"]["t"], T["REARR"] - .15],   # "Yay..." the forced grin, the tears
    ["SWEATER", T["REARR"] - .15, V["L12"]["t"]],   # INSERT: the stars slide into a frown
    ["END", V["L12"]["t"], DUR],                    # "That's why mine says no." Pull back; faces under y 780 for the card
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
