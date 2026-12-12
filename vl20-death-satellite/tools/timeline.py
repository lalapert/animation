"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 20 "The Death Satellite" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
In the back yard Vera has her hand over a big red button, a rocket behind her: "Behold my death satellite! Zero testing! Launch!"
The rocket goes up. Cleo, with a slice of bread: "Have you seen the toaster?" "Who needs toast? Soon I'll rule the world!" In orbit
the nose opens: a chrome toaster. "Satellite deployed! Arming the death ray!" "Why does my death ray have a crumb tray?" "That's the
toaster." "I launched the toaster?!" "With my bread in it." "Fine! Death ray... fire!" Ding: two slices of toast fall from the sky,
one onto Cleo's plate. "Perfect toast." "...Can I have one?" "Incoming." The second lands on Vera's head.
Script: channel/scripts/VL20_death_satellite.md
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
GAP = {"L1": None, "L2": None, "L3": .35, "L4": None, "L5": .25, "L6": .3, "L7": .3, "L8": .55, "L9": .5, "L10": None,
       "L11": .4, "L12": .35}
# the action beats (s): the launch wide, the orbit insert, the ding-and-pop insert, the fall
LAUNCH, ORBIT, ORBIT2, FALL = 2.5, 2.3, 1.4, 1.6


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L2":                                   # the launch wide: ignition, lift-off, up out of the top of the frame
        T["LAUNCH0"] = round(send + .3, 3); T["IGN"] = round(T["LAUNCH0"] + .15, 3); T["LIFT"] = round(T["LAUNCH0"] + .55, 3)
        sp0 = T["LAUNCH0"] + LAUNCH
    if k == "L4":                                   # orbit: the nose cone opens, a chrome toaster drifts out
        T["ORB0"] = round(send + .3, 3); T["NOSE"] = round(T["ORB0"] + .35, 3); T["DEPLOY"] = round(T["ORB0"] + .7, 3)
        sp0 = T["ORB0"] + ORBIT
    if k == "L10":                                  # the toaster dings, two slices pop; they fall; one lands on Cleo's plate
        T["ORB2"] = round(send + .2, 3); T["DING"] = round(T["ORB2"] + .45, 3); T["POP"] = round(T["ORB2"] + .6, 3)
        T["FALL0"] = round(T["ORB2"] + ORBIT2, 3); T["CATCH0"] = round(T["FALL0"] + FALL, 3); T["LAND"] = round(T["CATCH0"] + .3, 3)
        sp0 = T["LAND"] + .35
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = 0.0                       # frame 1: the first word at the take's own lead (<= 0.3 s)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BONK"] = round(send + .45, 3)                    # the second slice lands on Vera's head
T["BUTTON"] = round(T["BONK"] + .2, 3)
ENDCARD = 2.5
DUR = round(send + .7 + ENDCARD, 2)                 # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "DEATH RAY OR TOAST?"                          # owner 11/16: the two-choice question under the end card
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
ACT = [["VERA", w("L1", "behold") - .05, "pop", 1.0, .7],      # "Behold my death satellite!"
       ["CLEO", w("L1", "satellite") + .2, "tilt", .4, 1.0],   # unimpressed, bread in hand
       ["CLEO", w("L1", "launch") + .05, "back", .5, .6],      # the slam makes her flinch
       ["CLEO", w("L2", "toaster"), "tilt", .6, .9],           # "Have you seen the toaster?"
       ["VERA", w("L3", "toast"), "back", .7, .7],             # "Who needs toast?"
       ["VERA", w("L3", "world"), "pop", 1.0, .7],             # "... rule the world!"
       ["VERA", w("L4", "deployed"), "pop", .8, .6],           # "Satellite deployed!"
       ["VERA", w("L4", "arming"), "lean", .8, .7],
       ["VERA", w("L5", "crumb"), "tilt", .7, .9],             # "... a crumb tray?"
       ["CLEO", w("L6", "toaster"), "nod", .5, .6],            # "That's the toaster."
       ["VERA", w("L7", "toaster"), "shake", 1.2, .9],         # "I launched the toaster?!"
       ["CLEO", w("L8", "bread") + .1, "tilt", .5, 1.0],       # "With my bread in it." (held)
       ["VERA", w("L9", "fire"), "nod", 1.0, .6],              # "fire!" (the slam: head only, the hand stays on the button)
       ["CLEO", T["LAND"], "nod", .6, .6],                     # the toast lands on her plate
       ["VERA", w("L11", "can"), "slump", .8, 1.0],            # "...Can I have one?"
       ["CLEO", w("L12", "incoming"), "nod", .5, .6],          # "Incoming."
       ["CLEO", T["BONK"] + .15, "tilt", .6, 1.0]]             # the toast on Vera's head
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
T["CUT1"] = round(w("L1", "zero") - .12, 3)         # item 17a: the first cut inside 3 s (onto the button)
SHOTS = [
    ["OPEN", 0.0, T["CUT1"]],                        # frame 1: Vera's grin, the hand over the button, the rocket, Cleo with bread
    ["BUTTON", T["CUT1"], T["LAUNCH0"]],             # INSERT: "Zero testing! Launch!" the slam
    ["LAUNCH", T["LAUNCH0"], V["L2"]["t"]],          # WIDE: ignition, up out of the top of the frame
    ["CLEO_CU", V["L2"]["t"], V["L3"]["t"]],         # "Have you seen the toaster?"
    ["VERA_CU", V["L3"]["t"], T["ORB0"]],            # "Who needs toast? Soon I'll rule the world!"
    ["ORBIT", T["ORB0"], V["L4"]["t"]],              # INSERT: orbit, the nose opens, a chrome toaster
    ["VERA_MED", V["L4"]["t"], V["L5"]["t"]],        # "Satellite deployed! Arming the death ray!"
    ["SCREEN", V["L5"]["t"], V["L6"]["t"]],          # INSERT: the console screen, the crumb tray
    ["OTS", V["L6"]["t"], V["L7"]["t"]],             # "That's the toaster." over Vera's shoulder
    ["VERA_PUSH", V["L7"]["t"], V["L8"]["t"]],       # "I launched the toaster?!" push-in
    ["CLEO_CU2", V["L8"]["t"], V["L9"]["t"]],        # "With my bread in it." (held)
    ["SLAM", V["L9"]["t"], T["ORB2"]],               # "Fine! Death ray... fire!" the slam
    ["ORBIT2", T["ORB2"], T["FALL0"]],               # INSERT: the toaster glows, ding, two slices pop
    ["FALL", T["FALL0"], T["CATCH0"]],               # the sky: two slices tumble down through the clouds
    ["CATCH", T["CATCH0"], V["L11"]["t"]],           # Cleo CU: one lands on her plate. "Perfect toast."
    ["VERA_CU2", V["L11"]["t"], V["L12"]["t"]],      # "...Can I have one?"
    ["END", V["L12"]["t"], DUR],                     # "Incoming." the second slice lands on Vera's head; faces under y 780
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
