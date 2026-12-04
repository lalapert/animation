"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 16 "Security Footage" (length_test: short, 25-30 s with the end card): the security monitor over the counter shows a third
employee nobody hired. It waves at the camera, then stands right behind Rae and refills her coffee; the real store is empty.
MAGS: employee of the month! ...Wait. No. That's me. Pip waves: "Welcome to the team!" STAFF ON SHIFT: 2 -> 3.
Script: channel/scripts/VM16_security_footage.md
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
# pause before each line (comic timing): L3 is quick ("Nope."); L7 waits for the tape to tear and PLEASE STAND BY; L9 for the sip;
# L10 for the musical number to come up; L11 for the eject, the flying tape and Pip coming back up
# pause before each line (comic timing): L3 waits for Pip's look back and the mop going by; L4 for the pour on the monitor;
# L5 for the sip; L7 for MAGS's silence
GAP = {"L1": 0.15, "L2": 0.3, "L3": 2.0, "L4": 0.75, "L5": 1.0, "L6": 0.35, "L7": 0.6, "L8": 0.3}
VO, t, T = [], 0.0, {}
for k in order:
    start = t + GAP[k]
    d = durs[k]
    v = {"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
         "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)}
    VO.append(v)
    t = start + d
END_BEAT = 2.7
ENDCARD = 2.5                                   # owner 11/13: the end card holds 2.5 s; the extra 1.25 s is a held tail after the button
DUR = round(t + END_BEAT + (ENDCARD - 1.25), 2)
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] - 0.08), 3)
    nxt = VO[i + 1]["t"] - 0.12 if i + 1 < len(VO) else DUR - 0.3
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.45, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + v["dur"] - 0.05, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 25 <= DUR <= 30, DUR                     # length_test: short (PRODUCTION.md 2.2): 25-30 s with the end card
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + V[k]["dur"]
w = lambda k, x: V[k]["t"] + word(k, x)["t0"]
T["TURN"] = round(end("L2") + 0.15, 3)                                                          # Pip spins round to the aisle
T["MOP0"] = round(T["TURN"] + 0.2, 3)                                                          # the mop handle glides by behind them, alone
T["MOP1"] = round(T["MOP0"] + 1.3, 3)
T["SHINE"] = round(T["MOP0"] + 0.6, 3)                                                          # the floor sparkles where it went
T["BACK"] = round(V["L3"]["t"] - 0.55, 3)                                                       # Pip turns back to the monitor
T["GLIDE0"] = round(V["L3"]["t"] - 0.35, 3)                                                     # on the monitor: the third clerk glides behind Rae
T["GLIDE1"] = round(T["GLIDE0"] + 0.8, 3)
T["POUR0"] = round(w("L3", "behind") + 0.15, 3)                                                 # ... and pours coffee into her mug
T["POUR1"] = round(V["L4"]["t"] + 0.1, 3)
T["SIP"] = round(end("L4") + 0.2, 3)
T["GLOW"] = round(w("L5", "employee"), 3)                                                       # MAGS lights up
T["WAVE0"] = round(V["L7"]["t"] - 0.2, 3)                                                       # Pip waves up at the camera, hops
T["WAVE1"] = round(end("L7") + 0.5, 3)
T["SIP2"] = round(end("L8") + 0.05, 3)
T["EXIT0"] = round(end("L2") - 0.3, 3)                                                          # on the monitor: it slips out to the right
T["EXIT1"] = round(T["EXIT0"] + 0.7, 3)
T["FLIP"] = round(end("L8") + 0.75, 3)                                                           # STAFF ON SHIFT: 2 -> 3 (the button)
T["BUTTON"] = T["FLIP"]
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "WELCOME IT OR RUN?"                 # owner 11/16: the two-choice question under the end card
T["LOOK"] = 2                                   # Look 2 (vmkit.js how-to)
ACT = [["PIP", w("L1", "rae") + .05, "pop", 1.2, .8],         # "Rae!"
       ["RAE", w("L1", "security"), "tilt", .4, .8],          # she does not look up
       ["RAE", w("L2", "two"), "nod", .5, .6],                # "There are two of us."
       ["PIP", T["TURN"], "turn", -.6, 1.6],                  # looks round at the aisle
       ["PIP", V["L3"]["t"] + .05, "back", .7, 1.0],          # "it's right behind you"
       ["RAE", w("L4", "know"), "nod", .4, .6],               # "I know."
       ["MAGS", V["L5"]["t"] + .05, "pop", 1.0, .8],          # "No pay, no breaks?"
       ["PIP", T["GLOW"] + .1, "tilt", .6, .8],               # Pip listens
       ["MAGS", V["L6"]["t"] + .05, "back", .8, 1.0],         # "Wait. No."
       ["RAE", w("L6", "me"), "shrug", .4, .6],               # Rae listens
       ["PIP", V["L7"]["t"] + .05, "pop", 1.0, .8],           # "Welcome to the team!"
       ["RAE", V["L8"]["t"] + .05, "shake", .5, .6],          # "Don't encourage it."
       ["PIP", T["FLIP"] + .1, "pop", .8, .8]]                # 3!
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, w("L1", "three") - 0.05],                                                    # frame 1: the monitor fills the width
    ["PIP_CU", w("L1", "three") - 0.05, V["L2"]["t"] - 0.1],                                    # Pip points at it
    ["RAE_CU", V["L2"]["t"] - 0.1, T["TURN"] - 0.1],                                            # "There are two of us."
    ["WIDE", T["TURN"] - 0.1, T["GLIDE0"] - 0.1],                                               # Pip looks round; the mop goes by
    ["OTS_TV", T["GLIDE0"] - 0.1, V["L4"]["t"] - 0.15],                                         # over Pip: on the monitor, right behind Rae
    ["RAE_CU2", V["L4"]["t"] - 0.15, V["L5"]["t"] - 0.2],                                       # "I know. It refills my coffee." push, sip
    ["MAGS_CU", V["L5"]["t"] - 0.2, V["L6"]["t"] - 0.15],                                       # "Employee of the month!"
    ["MAGS_PUSH", V["L6"]["t"] - 0.15, V["L7"]["t"] - 0.25],                                    # "Wait. No. That's me."
    ["PIP_CU2", V["L7"]["t"] - 0.25, V["L8"]["t"] - 0.12],                                      # "Welcome to the team!"
    ["OTS_RAE", V["L8"]["t"] - 0.12, end("L8") + 0.5],                                          # "Don't encourage it."
    ["END", end("L8") + 0.5, DUR],                                                              # the monitor: 2 -> 3, the card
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
