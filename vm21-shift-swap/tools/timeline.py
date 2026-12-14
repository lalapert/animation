"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 21 "Shift Swap" (length_test: current, 40-45 s with the end card): a rainbow portal opens by the counter and a much happier
Rae from another universe (pink hoodie, sparkles, a SHIFT SWAP clipboard) asks to swap shifts. Our Rae: "No." She sips Rae's coffee,
fades into our Rae ("...Oh. I see."), tosses the mug back and flees. The button: a third, gloomier Rae with a SWAP? sheet. "No."
Script: channel/scripts/VM21_shift_swap.md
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "SUNNY": "#ff9ad5"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": .5, "L3": None, "L4": .4, "L5": .45, "L6": .5, "L7": .4, "L8": .6, "L9": .5, "L10": None,
       "L11": None, "L12": None, "L13": .5, "L14": None}
POPUP, DRAIN, DASH = .3, 1.35, .85


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: happy Rae (clipboard) beside our Rae (mug); first word at ~0.12 s (item 14)
    if k == "L3":                                   # Pip pops up from behind the counter
        T["POP"] = round(send + .3, 3); sp0 = T["POP"] + POPUP
    if k == "L10":                                  # she sips Rae's coffee and fades into our Rae (the visual gag)
        T["SIP"] = round(send + .15, 3); T["DRAIN"] = round(T["SIP"] + .55, 3); sp0 = T["DRAIN"] + DRAIN
    if k == "L11":                                  # she snaps back to pink
        T["SNAP"] = round(send + .45, 3); sp0 = T["SNAP"] + .2
    if k == "L12":                                  # the toss, the dash into the portal, the portal shuts
        T["GONE"] = round(T["DASH"] + DASH, 3); T["SHUT"] = round(T["GONE"] + .25, 3); sp0 = T["SHUT"] + .45
    if k == "L14":                                  # the portal opens again: a third, gloomier Rae with a SWAP? sheet
        T["SIP2"] = round(send + .1, 3); T["OPEN2"] = round(send + .75, 3); T["GOTH"] = round(T["OPEN2"] + .3, 3); sp0 = T["GOTH"] + .9
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    if k == "L11":
        T["TOSS"] = round(start + word(k, "bye")["t0"] - .1, 3); T["CATCH"] = round(T["TOSS"] + .6, 3); T["DASH"] = round(T["TOSS"] + .2, 3)
    send = start + SPEND[k]
T["BUTTON"] = round(send + .3, 3)                   # the button: the portal snaps shut on the third Rae
ENDCARD = 2.5
DUR = round(send + 1.4 + ENDCARD, 2)                # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "HAPPY RAE OR OUR RAE?"                  # owner 11/16: the two-choice question under the end card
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
V["L3"]["asr_final"] = "Two Rays? And one of them is smiling!"   # the same take: the transcriber spells the plural "Raes" as "Rays"
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
fw = lambda k: V[k]["t"] + LEAD[k] - .12        # a cut just before the line's first word
W = {}
for k in order:                                     # word cues for film.js: "L1:swap", "L14:no" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["SUNNY", w("L1", "wanna") - .08, "pop", 1.0, .8],      # "Wanna swap shifts?" (the clipboard out)
       ["RAE", w("L2", "no") - .05, "nod", .5, .6],             # "No."
       ["PIP", T["POP"] + .05, "pop", 1.3, .9],                  # she pops up from behind the counter
       ["PIP", w("L3", "smiling") - .1, "lean", .8, .8],         # "... one of them is smiling!"
       ["SUNNY", w("L4", "love") - .08, "pop", 1.2, .9],         # "I love this job!"
       ["RAE", w("L5", "have") - .05, "tilt", .5, .9],           # "In mine, I have this job."
       ["PIP", w("L6", "were") - .05, "lean", .7, 1.0],          # "Rae, were you ever like that?"
       ["RAE", w("L7", "then") - .05, "slump", .5, .9],          # "Then I met a customer."
       ["MAGS", w("L8", "frames") - .05, "pop", 1.0, .8],        # "Frames are on sale!"
       ["SUNNY", w("L9", "coffee") - .08, "pop", 1.0, .7],       # "Ooh, coffee!"
       ["SUNNY", T["DRAIN"] + .5, "slump", 1.0, 1.2],            # the coffee hits
       ["SUNNY", T["SNAP"], "pop", 1.4, .7],                     # snaps back to pink
       ["RAE", T["CATCH"], "nod", .4, .5],                       # catches the mug without looking
       ["PIP", w("L12", "what") - .05, "back", .8, .8],          # "What was in that coffee?"
       ["RAE", w("L13", "experience") - .05, "nod", .5, .7],     # "Experience."
       ["RAE", w("L14", "no") - .05, "nod", .4, .6]]             # "No."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, fw("L2")],                        # frame 1: happy Rae (clipboard) and our Rae (mug), faces large
    ["RAE_CU", fw("L2"), T["POP"] - .1],            # "No."
    ["THREE", T["POP"] - .1, fw("L4")],             # Pip pops up between them: "Two Raes?! And one of them is smiling!"
    ["SUNNY_CU", fw("L4"), fw("L5")],               # "In my universe, I love this job!"
    ["RAE_CU2", fw("L5"), fw("L6")],                # "In mine, I have this job."
    ["PIP_OTS", fw("L6"), fw("L7")],                # OVER RAE'S SHOULDER: "Rae, were you ever like that?"
    ["RAE_CU3", fw("L7"), fw("L8")],                # "Week one. Then I met a customer." (push in)
    ["MAGS_CU", fw("L8"), fw("L9")],                # "I kept her photo! Frames are on sale!" (the week-one hologram)
    ["GRAB", fw("L9"), w("L9", "i'll") - .12],      # INSERT: a pink sleeve snatches Rae's mug. "Ooh, coffee!"
    ["SUNNY_CU2", w("L9", "i'll") - .12, T["SNAP"]],  # "I'll start your shift!" the sip, the fade: "...Oh. I see." (push in)
    ["DASH", T["SNAP"], T["SHUT"] + .2],            # MEDIUM WIDE: "Never mind! Bye!" the toss, the dash into the portal
    ["PIP_CU", T["SHUT"] + .2, fw("L13")],          # "What was in that coffee?"
    ["RAE_CU4", fw("L13"), T["OPEN2"] - .1],        # "Experience." (sip)
    ["END", T["OPEN2"] - .1, DUR],                  # the portal again: a third Rae, SWAP?  "No."  pull back for the card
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
