"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 15 "Training Video" (length_test: current, 40-45 s with the end card): MAGS plays the old store training video on the
TV over the counter. The host is a beaming rookie Rae. Three rules; the aisle 7 door; PLEASE STAND BY; "Week two." The musical
number: present Rae presses EJECT and the tape flies across the store. "Good thing I made copies!" Script: channel/scripts/VM15_training_video.md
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "CUST": "#ffd08a", "TVRAE": "#fff27a"}   # rookie Rae (the tape): bright yellow
W = lambda k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"]
word = lambda k, w: [x for x in W(k) if x["w"].lower().strip(".,:!?").startswith(w)][0]
# pause before each line (comic timing): L3 is quick ("Nope."); L7 waits for the tape to tear and PLEASE STAND BY; L9 for the sip;
# L10 for the musical number to come up; L11 for the eject, the flying tape and Pip coming back up
GAP = {"L1": 0.35, "L2": 0.3, "L3": 0.15, "L4": 0.55, "L5": 0.45, "L6": 0.45, "L7": 1.45, "L8": 0.35, "L9": 1.45, "L10": 0.55,
       "L11": 1.6, "L12": 0.4, "L13": 0.55}
VO, t, T = [], 0.0, {}
for k in order:
    start = t + GAP[k]
    d = durs[k]
    v = {"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
         "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0), **({"fx": "speaker"} if lines[k]["who"] == "TVRAE" else {})}
    if k == "L10":                                   # "Void Mart, Void Mart, open all-": cut where Rae presses EJECT
        al = word("L10", "all")
        cut = round(al["t1"] + 0.06, 3)
        v.update({"cut": cut, "dur": cut, "sub": "Void Mart, Void Mart,\nopen all\u2014", "asr_final": "Void Mart, Void Mart, open all"})
        d = cut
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
T["SLIDE"] = round(V["L4"]["t"] - 0.1, 3)                                                       # rookie Rae slides across the tape frame
T["SLIDE1"] = round(T["SLIDE"] + 0.95, 3)
T["FRIEND"] = round(w("L4", "friend"), 3)                                                        # best friend: she waves, hearts
T["SMILE"] = round(w("L5", "smile"), 3)                                                          # her smile gets bigger (sparkles)
T["DOOR"] = round(w("L6", "door"), 3)                                                            # the aisle 7 door creaks open behind her
T["EYES"] = round(w("L6", "seven") - 0.05, 3)                                                    # eyes in the dark; her smile strains
T["GLITCH"] = round(end("L6") + 0.15, 3)                                                         # tracking noise, the picture tears
T["STANDBY"] = round(T["GLITCH"] + 0.85, 3)                                                      # PLEASE STAND BY
T["SIP"] = round(end("L8") + 0.3, 3)                                                             # "Week two." sip
T["MUSICAL"] = round(w("L9", "musical") + 0.2, 3)                                                # the tape comes back: the musical number
T["EJECT"] = round(V["L10"]["t"] + V["L10"]["cut"] - 0.04, 3)                                    # Rae presses EJECT (the song stops)
T["PRESS0"] = round(T["EJECT"] - 0.7, 3)                                                         # her left hand goes to the button
T["FLY"] = round(T["EJECT"] + 0.12, 3)                                                           # the tape shoots out, across the store
T["HIT"] = round(T["FLY"] + 0.72, 3)                                                             # it hits the shelf on the left
T["DUCK"] = round(T["FLY"] + 0.02, 3)                                                            # Pip ducks
T["UP"] = round(V["L11"]["t"] - 0.45, 3)                                                         # and comes back up
T["SIP2"] = round(end("L12") + 0.25, 3)
T["POPON"] = round(w("L13", "copies") + 0.1, 3)                                                  # the TV pops back on: rookie Rae again
T["BUTTON"] = round(end("L13") + 0.45, 3)
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "OLD RAE OR NEW RAE?"                # owner 11/16: the two-choice question under the end card
T["LOOK"] = 2                                   # Look 2 (vmkit.js how-to)
ACT = [["TVRAE", V["L1"]["t"] + .1, "pop", 1, .8],         # "Hi!"
       ["RAE", w("L1", "love"), "slump", .5, 1.0],         # present Rae, under the TV
       ["PIP", w("L2", "is"), "pop", 1.2, .8],             # "Is that you?!"
       ["RAE", V["L3"]["t"] + .05, "shake", .6, .6],        # "Nope."
       ["TVRAE", w("L4", "friend"), "nod", .8, .6],        # best friend
       ["TVRAE", T["SMILE"], "pop", 1, .8],                # always smile!
       ["TVRAE", T["EYES"] + .2, "back", .8, 1.0],         # the eyes in the door
       ["PIP", V["L7"]["t"] + .1, "lean", .8, 1.0],        # "What happened...?"
       ["RAE", w("L8", "two"), "nod", .5, .6],             # "Week two."
       ["MAGS", V["L9"]["t"] + .05, "pop", .8, .8],        # the musical!
       ["TVRAE", V["L10"]["t"] + .1, "lean", .8, 1.0],     # she sings
       ["PIP", V["L11"]["t"] + .15, "slump", .8, 1.0],     # "I liked her!"
       ["RAE", w("L12", "did"), "shrug", .5, .6],          # "Everyone did."
       ["MAGS", V["L13"]["t"] + .05, "pop", .8, .8],       # copies!
       ["RAE", T["POPON"] + .25, "slump", .7, 1.2]]        # the TV is back
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"] - 0.1],                                                          # frame 1: the TV (rookie Rae) over present Rae
    ["PIP_CU", V["L2"]["t"] - 0.1, V["L3"]["t"] - 0.08],                                        # "Rae! Is that you?!"
    ["RAE_CU", V["L3"]["t"] - 0.08, V["L4"]["t"] - 0.2],                                        # "Nope."
    ["TV_INS", V["L4"]["t"] - 0.2, V["L6"]["t"] - 0.15],                                        # rules one and two, on the tape
    ["OTS_TV", V["L6"]["t"] - 0.15, T["STANDBY"] + 0.25],                                        # rule three, the door, the tear
    ["PIP_CU2", T["STANDBY"] + 0.25, V["L8"]["t"] - 0.12],                                       # "What happened in aisle seven?"
    ["OTS_RAE", V["L8"]["t"] - 0.12, V["L9"]["t"] - 0.2],                                        # "Week two." push-in, the sip
    ["MAGS_CU", V["L9"]["t"] - 0.2, V["L10"]["t"] - 0.3],                                        # "Ooh! Next is the musical number!"
    ["WIDE", V["L10"]["t"] - 0.3, V["L12"]["t"] - 0.15],                                         # the song, EJECT, the tape flies, Pip ducks
    ["RAE_CU2", V["L12"]["t"] - 0.15, V["L13"]["t"] - 0.2],                                      # "Everyone did."
    ["END", V["L13"]["t"] - 0.2, DUR],                                                           # "Good thing I made copies!" The TV, the card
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
