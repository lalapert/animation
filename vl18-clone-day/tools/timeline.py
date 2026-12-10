"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 18 "Clone Day" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
Vera's pink CLONE machine pops out five mini Veras. "Five clones of me! Finally, someone to fetch my coffee!" "Fetch your own
coffee!" They run to the coffee maker and do. "Which one is the real you?" "Me! Me! Me!" "I'm the real one! I'm the boss!"
"No, I'M the boss!" "They're exactly like you." They stampede to Vera; one sits on her head. "Cleo! Get rid of them! Keep one!"
Cleo turns the dial to KEEP 1 and presses the button; the machine sucks four of them back in. The last one, to Cleo: "Coffee,
boss?" "I'M the boss!" Cleo's thumb over the button. Vera: "...Coffee, boss?" Cleo: "Two sugars."
Script: channel/scripts/VL18_clone_day.md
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
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff", "MINIS": "#f2ffd0"}
GAP = {"L1": None, "L2": .3, "L3": None, "L4": .35, "L5": .35, "L6": .3, "L7": .35, "L8": None, "L9": None, "L10": .3,
       "L11": None, "L12": .4}
# the action beats (s): the coffee run, the stampede, the dial insert, the suction, Cleo's thumb
RUN, STAMP, DIAL, SUCK, THUMB = 3.1, 2.5, 1.6, 3.0, 1.3


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1":                                   # frame 1: the door is already rising, the minis pop out; she speaks at 0.3 s
        T["DOOR0"] = 0.0; T["POP0"] = 0.12; sp0 = 0.3
    if k == "L3":                                   # the minis run left to right to the coffee maker, pour, sip
        T["RUN0"] = round(send + .25, 3); T["RUN1"] = round(T["RUN0"] + 1.5, 3); T["BREW"] = round(T["RUN1"] + .1, 3)
        T["MUGS"] = round(T["BREW"] + .9, 3); T["SIP0"] = round(T["MUGS"] + .5, 3); sp0 = T["RUN0"] + RUN
    if k == "L8":                                   # they stampede right to left to her; one hops onto her head
        T["STAMP0"] = round(send + .3, 3); T["STAMP1"] = round(T["STAMP0"] + 1.5, 3); T["HEAD"] = round(T["STAMP1"] + .45, 3)
        sp0 = T["STAMP0"] + STAMP
    if k == "L9":                                   # the dial (5 -> 1), the button, the suction
        T["DIAL0"] = round(send + .2, 3); T["TURN"] = round(T["DIAL0"] + .35, 3); T["PRESS"] = round(T["DIAL0"] + 1.25, 3)
        T["SUCK0"] = round(T["DIAL0"] + DIAL, 3); T["SHUT"] = round(T["SUCK0"] + 2.3, 3)
        sp0 = T["SUCK0"] + SUCK
    if k == "L11":                                  # Cleo, silent, thumb over the button
        T["THUMB0"] = round(send + .2, 3); sp0 = T["THUMB0"] + THUMB
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = sp0 - LEAD[k]             # the first word at 0.3 s exactly
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send, 3)
ENDCARD = 2.5
DUR = round(send + .7 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "VERA OR CLEO?"                          # owner 11/16: the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 42, DUR                         # length_test: current; Volt Labs <= 42 s with the card
assert VO[0]["t"] + LEAD["L1"] <= 1.7               # the first line starts within 1.7 s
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
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["VERA", w("L1", "five") - .05, "pop", 1.0, .7],        # "Five clones of me!"
       ["VERA", w("L1", "coffee"), "lean", .8, .8],           # "... fetch my coffee!"
       ["MINIS", w("L2", "fetch"), "shake", .9, .7],          # "Fetch your own coffee!"
       ["VERA", T["MUGS"], "back", .8, .8],                   # they make their own
       ["CLEO", w("L3", "real"), "tilt", .6, .9],             # "Which one is the real you?"
       ["MINIS", w("L4", "me"), "pop", 1.0, .6],              # "Me! Me! Me!"
       ["VERA", w("L5", "real"), "shake", 1.0, .8],           # "I'm the real one!"
       ["VERA", w("L5", "boss"), "pop", .9, .6],
       ["MINIS", w("L6", "boss"), "pop", 1.0, .7],            # "No, I'M the boss!"
       ["CLEO", w("L7", "exactly"), "nod", .5, .6],           # "They're exactly like you."
       ["VERA", T["HEAD"], "back", 1.0, .8],                  # one lands on her head
       ["VERA", w("L8", "cleo"), "shake", 1.2, .9],           # "Cleo! Get rid of them!" (push-in)
       ["CLEO", T["PRESS"], "nod", .6, .5],                   # the button
       ["VERA", T["SUCK0"] + .4, "back", .9, .9],             # the suction
       ["MINIS", w("L9", "coffee"), "pop", .7, .6],           # "Coffee, boss?"
       ["VERA", w("L10", "boss"), "shake", 1.1, .8],          # "I'M the boss!"
       ["CLEO", T["THUMB0"] + .2, "tilt", .5, 1.0],           # the thumb over the button
       ["VERA", w("L11", "coffee"), "slump", .9, 1.0],        # "...Coffee, boss?"
       ["CLEO", w("L12", "sugars"), "nod", .5, .6]]           # "Two sugars."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, T["RUN0"]],                       # frame 1: the machine, x5, the minis pop out; L1, L2
    ["COFFEE", T["RUN0"], V["L3"]["t"]],            # they run left to right to the coffee maker and help themselves
    ["CLEO_CU", V["L3"]["t"], V["L4"]["t"]],        # "Which one is the real you?"
    ["GROUP", V["L4"]["t"], V["L5"]["t"]],          # "Me! Me! Me!"
    ["VERA_CU", V["L5"]["t"], V["L6"]["t"]],        # "I'm the real one! I'm the boss!"
    ["MINIS_MED", V["L6"]["t"], V["L7"]["t"]],      # "No, I'M the boss!"
    ["OTS_CLEO", V["L7"]["t"], T["STAMP0"] - .1],   # "They're exactly like you."
    ["STAMPEDE", T["STAMP0"] - .1, V["L8"]["t"]],   # right to left to Vera; one onto her head
    ["VERA_PUSH", V["L8"]["t"], T["DIAL0"]],        # "Cleo! Get rid of them! Keep one!" (push-in, the biggest punchline)
    ["DIAL", T["DIAL0"], T["SUCK0"]],               # INSERT: KEEP 5 -> 1, the red button
    ["SUCTION", T["SUCK0"], V["L9"]["t"]],          # the machine sucks four of them in
    ["MINI_MED", V["L9"]["t"], V["L10"]["t"]],      # "Coffee, boss?"
    ["VERA_CU2", V["L10"]["t"], T["THUMB0"]],       # "I'M the boss!"
    ["CLEO_CU2", T["THUMB0"], V["L11"]["t"]],       # the thumb over the button (held)
    ["VERA_MED", V["L11"]["t"], V["L12"]["t"]],     # "...Coffee, boss?"
    ["END", V["L12"]["t"], DUR],                    # "Two sugars." pull back; faces under y 780 for the card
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
