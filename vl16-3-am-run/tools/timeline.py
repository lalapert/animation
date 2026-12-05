"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 16 "3 AM Run" (length_test: current, 40-42 s with the end card; Look 2; Void Mart crossover): Vera's phone-booth
teleporter breaks and drops her and Cleo behind the Void Mart counter at 3 AM. Vera stands dizzy in the smoke, stars round her head; Rae sips. "It worked!
Behold, my volcano lair!" "Paper or plastic?" "I'm not a customer! I'm a supervillain!" MAGS: "A supervillain? Join our rewards
club!" "Do members get a discount?" "Ten percent! Evil excluded!" The booth door falls off; Cleo steps out with the snapped
receiver. "The booth's broken." She walks over. "Coffee's free after three." Rae slides her a cup; they sip in sync. "I live here
now." "Your shift starts at ten." "Cleo! We have a world to conquer!" "Fine! I'll conquer it alone!" She marches into the booth,
zap, gone; they sip in sync again; zap, she shoots back out and shoots out along the counter behind Cleo, bounces off Rae and lands back in the frame-1 pose. "Paper or plastic?"
"...Plastic."
Script: channel/scripts/VL16_3_am_run.md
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
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff", "RAE": "#ffd27a", "MAGS": "#7ef0ff"}
GAP = {"L1": None, "L2": .28, "L3": .28, "L4": .3, "L5": .32, "L6": .28, "L7": None, "L8": None, "L9": None, "L10": .28, "L11": .3, "L12": .28, "L13": None, "L14": .4}


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1":                                   # frame 1: the flash fades on Vera dizzy in the smoke, Rae sipping
        sp0 = .75
    if k == "L7":                                   # the booth door falls off; Cleo steps out with the snapped receiver
        T["DOOR"] = round(send + .3, 3); T["OUT0"] = round(T["DOOR"] + .35, 3); T["OUT1"] = round(T["OUT0"] + .45, 3); sp0 = T["OUT1"] + .05
    if k == "L8":                                   # Cleo walks across behind Vera to the middle of the counter, puts the receiver down
        T["WALK0"] = round(send + .2, 3); T["WALK1"] = round(T["WALK0"] + 1.45, 3); sp0 = T["WALK1"] - .25
    if k == "L9":                                   # Cleo picks the cup up; Cleo and Rae sip in sync
        T["SIP"] = round(send + .55, 3); sp0 = T["SIP"] + 1.0
    if k == "L13":                                  # zap, gone; the sync sip again; zap, she shoots out behind Cleo, bounces off Rae, back into the frame-1 pose
        T["PRESS"] = round(T["MARCH1"] + .2, 3); T["ZAP1"] = round(T["PRESS"] + .08, 3)
        T["SIP2"] = round(T["ZAP1"] + .5, 3); T["ZAP2"] = round(T["SIP2"] + .95, 3); T["BUMP"] = round(T["ZAP2"] + .36, 3); T["LAND"] = round(T["ZAP2"] + .9, 3)   # out past Cleo, off Rae, back
        sp0 = T["LAND"] + .35
    start = sp0 - min(LEAD[k], .3)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    if k == "L1":
        T["POP"] = round(start + word("L1", "behold")["t0"] - .15, 3)              # she snaps out of the daze: "Behold"
    if k == "L8":
        T["SLIDE0"] = round(start + word("L8", "free")["t0"], 3); T["SLIDE1"] = round(T["SLIDE0"] + .55, 3)   # the cup slides to Cleo
    if k == "L12":
        T["MARCH0"] = round(start + word("L12", "conquer")["t0"], 3); T["MARCH1"] = round(T["MARCH0"] + 1.2, 3)  # into the booth
    send = start + SPEND[k]
T["BUTTON"] = round(send, 3)
ENDCARD = 2.5
DUR = round(send + .6 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "PAPER OR PLASTIC?"                      # owner 11/16: the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 42, DUR                         # length_test: current (PRODUCTION 2.2): 40-42 s with the card (Volt Labs cap 42)
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["VERA", T["POP"], "pop", 1.2, .8],             # "Behold": out of the daze
       ["RAE", w("L2", "paper") - .1, "tilt", .6, .9],      # "Paper or plastic?"
       ["VERA", w("L3", "supervillain"), "shake", .9, .7],   # "I'm a supervillain!"
       ["VERA", w("L5", "members") - .1, "lean", .8, 1.0],   # "Do members get a discount?"
       ["VERA", w("L6", "evil"), "back", .8, .8],           # "Evil excluded!"
       ["CLEO", w("L7", "broken"), "nod", .5, .6],          # "The booth's broken."
       ["RAE", T["SLIDE0"] - .1, "nod", .5, .6],            # she slides the cup over
       ["CLEO", w("L9", "live"), "tilt", .5, .9],           # "I live here now."
       ["RAE", w("L10", "ten"), "nod", .6, .6],             # "Your shift starts at ten."
       ["VERA", w("L11", "cleo"), "pop", 1.0, .7],          # "Cleo!"
       ["VERA", w("L12", "fine"), "shake", .8, .6],         # "Fine!"
       ["RAE", T["BUMP"], "back", .6, .5],                 # Vera bounces off her
       ["RAE", w("L13", "paper") - .1, "tilt", .6, .9],     # "Paper or plastic?" again
       ["VERA", w("L14", "plastic"), "slump", .8, 1.0]]     # "...Plastic."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"]],                    # frame 1: the flash, TELEPORTER, 3:00 AM, Vera dizzy, Rae sipping
    ["RAE_CU", V["L2"]["t"], V["L3"]["t"]],         # "Paper or plastic?"
    ["VERA_CU", V["L3"]["t"], V["L4"]["t"]],        # "I'm not a customer! I'm a supervillain!"
    ["MAGS_CU", V["L4"]["t"], V["L5"]["t"]],        # "Join our rewards club!"
    ["VERA_PUSH", V["L5"]["t"], V["L6"]["t"]],      # "Do members get a discount?" (push-in)
    ["MAGS_PUSH", V["L6"]["t"], T["DOOR"] - .1],    # "Ten percent! Evil excluded!" (push-in)
    ["WIDE2", T["DOOR"] - .1, V["L7"]["t"]],        # the door falls off; Cleo steps out
    ["INSERT", V["L7"]["t"], T["WALK0"]],           # the snapped receiver in her hand: "The booth's broken."
    ["WALK", T["WALK0"], V["L8"]["t"] + .3],        # she walks across behind Vera
    ["OTS_RAE", V["L8"]["t"] + .3, T["SLIDE1"] + .35],  # over Rae's shoulder: the cup slides to Cleo
    ["TWO_RC", T["SLIDE1"] + .35, V["L9"]["t"]],    # the sync sip
    ["CLEO_CU", V["L9"]["t"], V["L10"]["t"]],       # "I live here now."
    ["RAE_CU2", V["L10"]["t"], V["L11"]["t"]],      # "Your shift starts at ten."
    ["VERA_CU2", V["L11"]["t"], V["L12"]["t"]],     # "Cleo! We have a world to conquer!"
    ["WIDE3", V["L12"]["t"], T["ZAP1"] + .25],      # "Fine! I'll conquer it alone!" into the booth: zap, gone
    ["TWO_RC2", T["ZAP1"] + .25, T["ZAP2"] - .12],  # the sync sip again
    ["WIDE4", T["ZAP2"] - .12, V["L13"]["t"]],      # zap: she shoots out and slides along the counter
    ["END", V["L13"]["t"], DUR],                    # "Paper or plastic?" "...Plastic." (faces under y 780 for the card)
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
