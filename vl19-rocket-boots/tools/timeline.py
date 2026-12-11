"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 19 "Rocket Boots" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
On the roof Vera holds up an orange rocket boot: "Rocket boots! Zero brakes! Brakes are for quitters!" "How do you land?"
"Landing is a future problem." The boots fire and she shoots into the sky. "I'm flying! Cleo, I'm flying!" A lap of the
neighborhood through a washing line (a pink sheet for a cape). "Cleo! How do I stop?!" "Sounds like a future problem." "When does
the fuel run out?!" "Tuesday." "It's Monday!" "Cleo! Throw me something!" Cleo throws a sandwich up; Vera catches it on the next
pass. "...Thanks." "See you Tuesday."
Script: channel/scripts/VL19_rocket_boots.md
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
GAP = {"L1": None, "L2": .35, "L3": .4, "L4": None, "L5": None, "L6": .3, "L7": .35, "L8": .6, "L9": .6, "L10": .35,
       "L11": None, "L12": .5}
# the action beats (s): the boots insert, the lift-off wide, the lap of the neighborhood, the toss and the catch
BOOTS, LIFT, LAP, TOSS = 2.3, 2.6, 3.4, 2.6


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L4":                                   # the boots insert (stomp, ignition, up out of frame), then the lift-off wide
        T["BOOT0"] = round(send + .35, 3); T["STOMP"] = round(T["BOOT0"] + .35, 3); T["IGN"] = round(T["BOOT0"] + .7, 3)
        T["UP"] = round(T["BOOT0"] + 1.45, 3); T["LIFT0"] = round(T["BOOT0"] + BOOTS, 3); T["RISE0"] = round(T["LIFT0"] + .25, 3)
        sp0 = T["LIFT0"] + LIFT
    if k == "L5":                                   # the lap: left to right over the roofs, through a washing line, one sputter
        T["LAP0"] = round(send + .3, 3); T["SNAG"] = round(T["LAP0"] + 1.5, 3); T["SPUT"] = round(T["LAP0"] + 2.2, 3)
        sp0 = T["LAP0"] + LAP
    if k == "L10":
        T["PASS0"] = round(sp0 - .25, 3)            # she comes in from the right as she shouts
    if k == "L11":                                  # Cleo throws a sandwich up; Vera comes back left to right and catches it
        T["TOSS"] = round(send + .35, 3); T["CATCH"] = round(T["TOSS"] + 1.2, 3); sp0 = T["TOSS"] + TOSS
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = 0.0                       # frame 1: the first word at the take's own lead (<= 0.3 s)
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
assert VO[0]["t"] + LEAD["L1"] <= .3                # item 14: the first line starts within 0.3 s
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
ACT = [["VERA", w("L1", "rocket") - .05, "pop", 1.0, .7],      # "Rocket boots!"
       ["VERA", w("L1", "quitters"), "lean", .8, .8],          # "... for quitters!"
       ["CLEO", w("L2", "land"), "tilt", .6, .9],              # "How do you land?"
       ["VERA", w("L3", "future"), "nod", .7, .7],             # "Landing is a future problem."
       ["CLEO", T["RISE0"] + .2, "back", .8, .8],              # the blast goes past her
       ["VERA", w("L4", "flying"), "pop", 1.1, .7],            # "I'm flying!"
       ["VERA", w("L4", "flying", 1), "lean", .8, .7],
       ["VERA", w("L5", "stop"), "shake", 1.2, .9],            # "How do I stop?!" (push-in)
       ["CLEO", w("L6", "future"), "nod", .5, .6],             # "Sounds like a future problem."
       ["VERA", w("L7", "fuel"), "shake", 1.0, .8],            # "When does the fuel run out?!"
       ["CLEO", w("L8", "tuesday") + .1, "tilt", .5, 1.0],     # "Tuesday." (held)
       ["VERA", w("L9", "monday"), "back", 1.1, .9],           # "It's Monday!"
       ["VERA", w("L10", "throw"), "shake", .9, .7],           # "Throw me something!"
       ["CLEO", T["TOSS"], "nod", .6, .5],                     # the throw
       ["VERA", T["CATCH"], "pop", .9, .6],                    # the catch
       ["VERA", w("L11", "thanks"), "slump", .8, 1.0],         # "...Thanks."
       ["CLEO", w("L12", "tuesday"), "nod", .5, .6]]           # "See you Tuesday."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"]],                    # frame 1: Vera's grin and the smoking boot; L1
    ["CLEO_CU", V["L2"]["t"], V["L3"]["t"]],        # "How do you land?"
    ["VERA_CU", V["L3"]["t"], T["BOOT0"]],          # "Landing is a future problem."
    ["BOOTS", T["BOOT0"], T["LIFT0"]],              # INSERT: the stomp, the ignition, up out of frame
    ["LIFTOFF", T["LIFT0"], V["L4"]["t"]],          # WIDE: she rises over the parapet on a column of smoke
    ["SKY_CU", V["L4"]["t"], T["LAP0"]],            # "I'm flying! Cleo, I'm flying!"
    ["LAP", T["LAP0"], V["L5"]["t"]],               # WIDE: the lap, left to right, through the washing line
    ["SKY_PUSH", V["L5"]["t"], V["L6"]["t"]],       # "Cleo! How do I stop?!" (the sheet for a cape, push-in)
    ["CLEO_UP", V["L6"]["t"], V["L7"]["t"]],        # "Sounds like a future problem."
    ["SKY_MED", V["L7"]["t"], V["L8"]["t"]],        # "When does the fuel run out?!"
    ["CLEO_CU2", V["L8"]["t"], V["L9"]["t"]],       # "Tuesday." (held)
    ["SKY_CU2", V["L9"]["t"], V["L10"]["t"]],       # "It's Monday!"
    ["PASS", V["L10"]["t"], V["L11"]["t"]],         # "Throw me something!" right to left; the sandwich; the catch left to right
    ["SKY_MED2", V["L11"]["t"], V["L12"]["t"]],     # "...Thanks."
    ["END", V["L12"]["t"], DUR],                    # "See you Tuesday." faces under y 780 for the card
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
