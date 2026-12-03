"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 15 "Drone Army" (length_test: short, 25-30 s with the end card; Look 2): on the roof, Vera drills her toy drone army
(DRONE ARMY: 12 UNITS). "ATTACK!": they crash into each other and one bonks her forehead. "Ow! Formation!" Cleo: "Guys. Line up."
All twelve line up in front of Cleo. "They're MY drones!" "Get her a coffee." Four drones fly in a mug to Vera's hand. Sip.
"Fine. They can stay." One drone lands on her head (where one sat in frame 1). "That one likes you."
Script: channel/scripts/VL15_drone_army.md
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
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff"}
GAP = {"L1": .25, "L2": None, "L3": .35, "L4": None, "L5": .3, "L6": None, "L7": None}


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L2":                                   # the crash after ATTACK; the bonk on her forehead, then "Ow!"
        sp0 = T["BONK"] + .3
    if k == "L4":                                   # all twelve fly across to Cleo and line up; the insert of their heart screens
        T["LINE0"] = round(send + .15, 3); T["LINE1"] = round(T["LINE0"] + 1.25, 3)
        T["INS0"] = round(T["LINE1"] + .25, 3); T["INS1"] = round(T["INS0"] + 1.15, 3); sp0 = T["INS1"] + .05
    if k == "L6":                                   # four drones fly a mug in from the right to her hand; she sips
        T["FETCH0"] = round(send + .3, 3); T["GIVE"] = round(T["FETCH0"] + 1.5, 3)
        T["SIP"] = round(T["GIVE"] + .55, 3); sp0 = T["SIP"] + 1.0
    if k == "L7":                                   # one drone flies across and lands on her head
        T["PERCH0"] = round(send + .25, 3); T["PERCH1"] = round(T["PERCH0"] + 1.1, 3); sp0 = T["PERCH1"] + .35
    start = sp0 - min(LEAD[k], .3)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    if k == "L1":
        T["ATTACK"] = round(start + word("L1", "attack")["t0"], 3)                   # the drones lunge and crash
        T["BONK"] = round(start + SPEND[k] + .45, 3)                                 # one hits her forehead
    if k == "L2":
        T["FORM"] = round(start + word("L2", "formation")["t0"], 3)                  # she points again; two wobble past
    if k == "L5":
        T["GO"] = round(start + SPEND[k] + .05, 3)                                   # four peel off to the right
    send = start + SPEND[k]
T["BUTTON"] = round(send, 3)
ENDCARD = 2.5
DUR = round(send + .6 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "TEAM VERA OR TEAM CLEO?"                # owner 11/16: the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 25 <= DUR <= 30, DUR                         # length_test: short (review 11/26): 25-30 s with the card
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["CLEO", w("L1", "twelve"), "tilt", .7, .9],         # Cleo, listening: twelve units
       ["VERA", T["BONK"], "back", 1.1, .7],                # the bonk
       ["VERA", T["FORM"] - .05, "shake", .8, .7],          # "Formation!"
       ["CLEO", w("L3", "guys"), "tilt", -.5, .9],          # "Guys. Line up."
       ["VERA", T["LINE0"] + .3, "pop", 1.0, .8],           # they all fly to Cleo
       ["CLEO", T["LINE1"] - .1, "nod", .5, .6],
       ["VERA", w("L4", "my"), "pop", 1.2, .7],             # "They're MY drones!" (push-in)
       ["CLEO", w("L5", "coffee"), "nod", .6, .6],          # "Get her a coffee."
       ["VERA", T["GIVE"] - .1, "back", .6, .6],            # the mug lands in her hand
       ["VERA", T["SIP"] + .55, "slump", .7, .8],           # the sip: she gives in
       ["VERA", T["PERCH1"] - .05, "tilt", .5, 1.0],        # one lands on her head
       ["CLEO", w("L7", "likes"), "nod", .5, .6]]           # "That one likes you."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"]],                    # frame 1: DRONE ARMY: 12 UNITS, a drone in Vera's hair, chaos; ATTACK, the crash, the bonk
    ["VERA_CU", V["L2"]["t"], V["L3"]["t"]],        # "Ow! Formation!" (a red mark on her forehead)
    ["CLEO_CU", V["L3"]["t"], T["LINE0"]],          # "Guys. Line up."
    ["WIDE", T["LINE0"], T["INS0"]],                # all twelve fly across to Cleo and line up
    ["INSERT", T["INS0"], V["L4"]["t"]],            # their screens: hearts, tipped toward Cleo
    ["VERA_PUSH", V["L4"]["t"], V["L5"]["t"]],      # "They're MY drones!" (push-in, the biggest punchline)
    ["OTS_VERA", V["L5"]["t"], T["FETCH0"]],        # "Get her a coffee." over Vera's shoulder; four peel off
    ["WIDE2", T["FETCH0"], T["GIVE"] + .25],        # the mug flies in from the right to her hand
    ["VERA_MED", T["GIVE"] + .25, V["L7"]["t"]],    # the sip; "Fine. They can stay."; a drone lands on her head
    ["END", V["L7"]["t"], DUR],                     # "That one likes you." (faces under y 780 for the card)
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
