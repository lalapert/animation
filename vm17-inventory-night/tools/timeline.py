"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 17 "Inventory Night" (length_test: current, 40-45 s with the end card): inventory night, one shelf left, and the shelf has
no end. Pip scans can 4,000,013; Rae throws a can in and it never lands; MAGS: infinite stock! Pip goes in to count from the inside
and finds more of herself. The can flies back out and Rae catches it without looking: "Four million and fourteen."
Script: channel/scripts/VM17_inventory_night.md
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "CUST": "#ffd08a"}
W = lambda k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"]
word = lambda k, w: [x for x in W(k) if x["w"].lower().strip(".,:!?").startswith(w)][0]
# pause before each line (comic timing): L1 after the first beep; L5 waits for the can to vanish into the shelf; L10 for Pip to walk off
# and the cut into the shelf; L12 for the can flying back out and the catch
GAP = {"L1": 0.55, "L2": 0.4, "L3": 0.45, "L4": 0.5, "L5": 1.75, "L6": 0.9, "L7": 0.55, "L8": 0.35, "L9": 0.5, "L10": 2.0, "L11": 0.45, "L12": 2.2}
VO, t, T = [], 0.0, {}
for k in order:
    start = t + GAP[k]
    d = durs[k]
    v = {"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
         "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)}
    VO.append(v)
    t = start + d
END_BEAT = 2.6
ENDCARD = 2.5                                   # owner 11/13: the end card holds 2.5 s; the extra 1.25 s is a held tail after the button
DUR = round(t + END_BEAT + (ENDCARD - 1.25), 2)
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] - 0.08), 3)
    nxt = VO[i + 1]["t"] - 0.12 if i + 1 < len(VO) else DUR - 0.3
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.45, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + v["dur"] - 0.05, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 45, DUR                     # length_test: current (PRODUCTION.md 2.2): 40-45 s with the end card
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + V[k]["dur"]
w = lambda k, x: V[k]["t"] + word(k, x)["t0"]
T["BEEP0"] = 0.12                                                                               # frame 1: the scanner beeps (board 4,000,012)
T["BEEP1"] = round(w("L1", "this") - 0.3, 3)                                                    # after "twelve": beep, 4,000,013
T["PICK"] = round(V["L4"]["t"] - 0.35, 3)                                                       # Rae takes a can off the shelf top
T["RAISE"] = round(T["PICK"] + 0.4, 3)
T["REL"] = round(end("L4") + 0.15, 3)                                                           # ... and throws it into the shelf
T["IN"] = round(T["REL"] + 0.6, 3)                                                              # it reaches the mouth of the shelf
T["WALK0"] = round(w("L9", "i'll") + 0.25, 3)                                                   # Pip walks off to the right, to go in
T["ENTER"] = round(V["L10"]["t"] - 0.4, 3)                                                      # from here she (and more of her) is inside
T["RET0"] = round(end("L11") + 0.25, 3)                                                         # the can comes back out of the depths
T["OUT"] = round(T["RET0"] + 0.75, 3)                                                           # out of the mouth
T["CATCH"] = round(T["OUT"] + 0.5, 3)                                                           # Rae catches it without looking
T["FLIP"] = round(w("L12", "fourteen") + 0.1, 3)                                                # COUNTED: 4,000,014 (the button)
T["BUTTON"] = T["FLIP"]
assert T["CATCH"] < V["L12"]["t"] - 0.2, (T["CATCH"], V["L12"]["t"])
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "KEEP COUNTING OR RUN?"              # owner 11/16: the two-choice question under the end card
T["LOOK"] = 2                                   # Look 2 (vmkit.js how-to)
ACT = [["PIP", V["L1"]["t"] + .1, "tilt", .6, 1.0],          # dazed, counting
       ["RAE", V["L2"]["t"] + .05, "nod", .4, .6],            # "Pip. It's one shelf."
       ["PIP", V["L3"]["t"] + .05, "pop", 1.1, .8],           # "One very deep shelf!"
       ["RAE", T["RAISE"], "lean", .5, .7],                   # the throw
       ["PIP", T["REL"] + .3, "back", .7, 1.0],               # Pip watches it go
       ["MAGS", V["L6"]["t"] + .05, "pop", 1.0, .8],          # "Infinite stock!"
       ["RAE", V["L7"]["t"] + .05, "slump", .5, .8],          # "We'll never finish counting."
       ["MAGS", V["L8"]["t"] + .05, "lean", .8, .8],          # "Then count faster!"
       ["PIP", V["L9"]["t"] + .05, "pop", 1.0, .8],           # "Don't worry!"
       ["RAE", T["WALK0"] + .3, "turn", .4, 1.2],             # Rae watches her go
       ["RAE", V["L11"]["t"] + .05, "shake", .5, .6],         # "Great. Count them too."
       ["RAE", V["L12"]["t"] + .05, "tilt", .4, .8]]          # "Four million and fourteen."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, w("L1", "this") - 0.1],                                                       # frame 1: the endless shelf, Pip scanning
    ["PIP_MED", w("L1", "this") - 0.1, V["L2"]["t"] - 0.1],                                     # "This shelf has no end!"
    ["RAE_CU", V["L2"]["t"] - 0.1, V["L3"]["t"] - 0.1],                                         # "Pip. It's one shelf."
    ["PIP_CU", V["L3"]["t"] - 0.1, T["PICK"] - 0.1],                                            # "One very deep shelf!"
    ["THROW", T["PICK"] - 0.1, T["IN"] + 0.15],                                                 # Rae throws the can across the frame
    ["TUNNEL", T["IN"] + 0.15, V["L6"]["t"] - 0.15],                                            # it shrinks into the depths
    ["MAGS_CU", V["L6"]["t"] - 0.15, V["L7"]["t"] - 0.15],                                      # "Infinite stock!"
    ["RAE_CU2", V["L7"]["t"] - 0.15, V["L8"]["t"] - 0.1],                                       # "We'll never finish counting."
    ["MAGS_PUSH", V["L8"]["t"] - 0.1, V["L9"]["t"] - 0.15],                                     # "Then count faster!"
    ["OTS_PIP", V["L9"]["t"] - 0.15, T["WALK0"] + 0.9],                                         # over Rae: "I'll count from the inside!"
    ["WALK", T["WALK0"] + 0.9, T["ENTER"] + 0.1],                                               # Pip walks off across the frame
    ["TUNNEL2", T["ENTER"] + 0.1, V["L11"]["t"] - 0.12],                                        # inside: more of her
    ["RAE_MED", V["L11"]["t"] - 0.12, T["RET0"] + 0.1],                                         # "Great. Count them too."
    ["END", T["RET0"] + 0.1, DUR],                                                              # the can flies back; the catch; 14; the card
]
SHOTS = [[n, round(a, 3), round(b, 3)] for n, a, b in SHOTS]
for a, b in zip(SHOTS, SHOTS[1:]):
    assert abs(a[2] - b[1]) < 1e-6 and a[2] > a[1], (a, b)
TL = {"BPM": BPM, "BEAT": BEAT, "BAR": 4 * BEAT, "DUR": DUR, "ENDCARD": ENDCARD, "VO": VO, "SHOTS": SHOTS, **T}
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(TL, open(os.path.join(HERE, "out", "timeline.json"), "w"), indent=1)
CH = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["chars"] for k in V}
open(os.path.join(HERE, "timeline.js"), "w").write("// generated by tools/timeline.py: do not edit\nwindow.TL = " + json.dumps(TL) + ";\nwindow.CHARS = " + json.dumps(CH) + ";\n")
print("DUR", DUR, T)
for v in VO:
    print(f'{v["id"]:4} {v["who"]:6} {v["t"]:6.2f}-{v["t"] + v["dur"]:6.2f}  sub {v["s0"]:6.2f}-{v["s1"]:6.2f}  {v["sub"]!r}')
for s in SHOTS: print(f'  {s[0]:12s} {s[1]:6.2f}-{s[2]:6.2f}')
