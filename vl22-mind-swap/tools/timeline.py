"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 22 "Mind Swap" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
In the lab a helmet drops onto Vera's head: "Mind swap helmets! Let's trade brains!" "Hard pass." "Okay. Just don't press the big
red button." Cleo's thumb presses it; a bolt splits the screen; both jolt and the two minds (lime, lavender) trade heads. Now Vera's
mind is in Cleo's body (flat voice) and Cleo's in Vera's (shouting): "It worked. Yay." "Why do I sound so bored?" "That's my voice.
You're welcome." "This is me screaming." "I'm whispering." (the shout blows the hair) "Mwah. Ha. Ha." "Terrifying. Also, your back
hurts." "Swap us back. Now." Second bolt. "Yes! My body! My voice!" But the hair colours stayed swapped: "My hair is purple! Swap it
back!" Blonde Cleo, thumb on the button: "Hard pass."
Script: channel/scripts/VL22_mind_swap.md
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
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff"}
GAP = {"L1": None, "L2": .25, "L3": .2, "L4": None, "L5": .25, "L6": .2, "L7": .25, "L8": .2, "L9": .3, "L10": .25,
       "L11": .25, "L12": None, "L13": None, "L14": .35}
# the action beats (s): the button insert, the bolt wipe and the jolt (twice), the hair reveal
PRESS, ZAP, BLAST, REVEAL = .75, .45, .75, .45


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L4":                                   # Cleo's thumb on the red button (insert), the bolt wipe, the jolt: minds swap
        T["PRESS1"] = round(send + .2, 3)
        T["ZAP1"] = round(T["PRESS1"] + PRESS, 3)   # the bolt wipe (.45 s) into the two-shot
        T["BLAST1"] = round(T["ZAP1"] + ZAP, 3)
        sp0 = T["BLAST1"] + BLAST
    if k == "L12":                                  # "Now." she presses again: the second bolt, the jolt, minds go home
        T["PRESS2"] = round(send + .15, 3)
        T["ZAP2"] = round(T["PRESS2"] + .35, 3)
        T["BLAST2"] = round(T["ZAP2"] + ZAP, 3)
        sp0 = T["BLAST2"] + BLAST
    if k == "L13":                                  # Vera catches a lavender lock in the corner of her eye
        T["REVEAL"] = round(send + .1, 3)
        sp0 = T["REVEAL"] + REVEAL
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = 0.0                       # frame 1: the first word at the take's own lead (<= 0.3 s)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .1, 3)                   # "Hard pass." blonde Cleo smug, thumb back on the button; lavender Vera aghast
ENDCARD = 2.5
DUR = round(send + 1.0 + ENDCARD, 2)                # the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "SWAP OR STAY?"                          # the two-choice question under the end card
T["SWAPPED"] = round(T["ZAP2"] - T["ZAP1"], 2)      # the title's "for 20 seconds"
assert 17 <= T["SWAPPED"] <= 23, T["SWAPPED"]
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
for k in order:                                     # word cues for film.js: "L1:trade", "L9:ha", "L9:ha#2" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["WIND0"] = round(w("L8", "i'm") - .02, 3)         # the shout blows the hair, the flasks rattle
T["WIND1"] = round(end("L8") + .25, 3)
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["VERA", 0.0, "pop", 1.0, .6],                       # frame 0: the helmet clamps, she hops
       ["VERA", w("L1", "trade"), "pop", .8, .6],           # "Let's trade brains!"
       ["CLEO", w("L2", "hard"), "tilt", .5, 1.0],          # "Hard pass."
       ["VERA", w("L3", "okay"), "turn", -.6, 1.2],         # turns away, sly
       ["VERA", T["BLAST1"], "shake", 1.1, .7],             # the jolt
       ["CLEO", T["BLAST1"], "shake", 1.0, .7],
       ["CLEO", w("L5", "bored"), "tilt", .6, .9],          # "Why do I sound so bored?"
       ["VERA", w("L6", "welcome"), "nod", .5, .6],         # "You're welcome."
       ["CLEO", w("L7", "screaming"), "pop", .7, .6],       # "This is me screaming."
       ["CLEO", T["WIND0"], "back", .9, 1.0],               # blown back by "I'm whispering."
       ["VERA", w("L10", "also"), "lean", .6, 1.0],         # "Also, your back hurts."
       ["CLEO", w("L11", "now"), "lean", .8, .6],           # "Now."
       ["VERA", T["BLAST2"], "shake", 1.1, .7],
       ["CLEO", T["BLAST2"], "shake", 1.0, .7],
       ["VERA", w("L12", "yes"), "pop", 1.0, .7],           # "Yes! My body!"
       ["VERA", w("L13", "purple"), "shake", .9, .9],       # "My hair is purple!"
       ["CLEO", w("L14", "hard"), "tilt", .5, 1.0],         # "Hard pass."
       ["VERA", w("L14", "pass") + .15, "slump", .8, 1.0]]
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
T["CUT1"] = round(w("L1", "trade") - .08, 3)        # the first cut well inside 3 s (Vera CU on "trade brains")
assert T["CUT1"] < 3.0
SHOTS = [
    ["OPEN", 0.0, T["CUT1"]],                        # frame 1: the helmet drops on Vera, Cleo helmeted and deadpan, the board, VOLT LABS
    ["VERA_CU", T["CUT1"], V["L2"]["t"]],            # "Let's trade brains!" the antenna sparks
    ["CLEO_CU", V["L2"]["t"], V["L3"]["t"]],         # "Hard pass."
    ["VERA_MED", V["L3"]["t"], T["PRESS1"]],         # "Okay. Just don't press the big red button."
    ["BUTTON", T["PRESS1"], T["ZAP1"]],              # INSERT: Cleo's thumb on the red button, press (the bolt wipes over the lens)
    ["BLAST", T["ZAP1"], V["L5"]["t"]],              # the jolt, the minds cross; "It worked. Yay."
    ["CLEO_CU2", V["L5"]["t"], V["L6"]["t"]],        # "Why do I sound so bored?"
    ["VERA_PUSH", V["L6"]["t"], V["L7"]["t"]],       # "That's my voice. You're welcome." push-in
    ["CLEO_MED", V["L7"]["t"], V["L8"]["t"]],        # "This is me screaming." arms flailing
    ["WIND", V["L8"]["t"], V["L9"]["t"]],            # "I'm whispering." the shout blows Cleo's hair, the flasks rattle
    ["CLEO_MED2", V["L9"]["t"], V["L10"]["t"]],      # "Mwah. Ha. Ha." the fist
    ["VERA_OTS", V["L10"]["t"], V["L11"]["t"]],      # "Terrifying. Also, your back hurts." past Cleo's shoulder
    ["CLEO_PUSH", V["L11"]["t"], T["ZAP2"]],         # "Swap us back. Now." press
    ["BACK", T["ZAP2"], V["L12"]["t"] + .4],         # the second bolt, the jolt, minds home
    ["VERA_CU2", V["L12"]["t"] + .4, T["REVEAL"]],   # "Yes! My body! My voice!"
    ["VERA_MED2", T["REVEAL"], V["L14"]["t"]],       # "My hair is purple! Swap it back!"
    ["END", V["L14"]["t"], DUR],                     # "Hard pass." blonde Cleo, thumb on the button; under the end card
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
