"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Volt Labs 23 "On the News" (length_test: current, 40-42 s with the end card; Look 2 + the CAMERA_LIGHTING camera, depth and light):
On the roof Vera twists the TV antenna: "Antenna hacked! Tonight, I'm on the news!" The little TV shows Sterling Bright ("Good
evening. I'm Sterling Bright."). "Nobody even likes him." "My mom kisses the TV." She cranks it (static wipe): she is on, in the
tiny corner box ("Why am I tiny?" "That's the box for lost dogs."). "I'm not a lost dog! More power!" Lightning hits the antenna:
now Vera fills the screen, Bright is tiny ("Ha! Big Vera! Tiny Sterling!"), but tiny Bright winks ("Love you, Vera.") and the
hearts pour to him. "Why are they hearting HIM?!" "He winked." "Fine. I can wink too." (both eyes) "That's a sneeze."
Script: channel/scripts/VL23_on_the_news.md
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
SUBCOL = {"VERA": "#d8ff7a", "CLEO": "#c9b8ff", "BRIGHT": "#ffe7a3"}
GAP = {"L1": None, "L2": .2, "L3": .25, "L4": .25, "L5": .25, "L6": None, "L7": .3, "L8": .25, "L9": None, "L10": .25,
       "L11": None, "L12": .25, "L13": .25, "L14": None}
# the action beats (s): the static wipe into the tiny box, the bolt wipe and the jolt, the hearts, the double-eye "wink"
STATIC, ZAP, BLAST, HEARTS, WINK = .45, .45, .5, .85, .5


def word(k, w, i=0):
    """time of the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L6":                                   # the static wipe after "Move over, Sterling!": she is on, in the tiny box
        T["STATIC"] = round(send + .55, 3)   # the wipe runs STATIC..STATIC+.45, after the caption is gone
        sp0 = T["STATIC"] + STATIC + .15
    if k == "L9":                                   # "More power!" the bolt from the sky into the antenna, the jolt
        T["ZAP"] = round(send + .45, 3)         # the bolt wipe runs ZAP..ZAP+.45, after the caption
        T["BLAST"] = round(T["ZAP"] + ZAP, 3)
        sp0 = T["BLAST"] + BLAST
    if k == "L11":                                  # tiny Bright winks; the hearts pour into his box
        T["WINK0"] = round(send + .05, 3)
        sp0 = T["WINK0"] + HEARTS
    if k == "L14":                                  # Vera's "wink": both eyes squeezed shut
        T["SQUEEZE"] = round(send + .1, 3)
        sp0 = T["SQUEEZE"] + WINK
    start = sp0 - min(LEAD[k], .3)
    if k == "L1": start = 0.0                       # frame 1: the first word at the take's own lead (<= 0.3 s)
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .1, 3)                   # "That's a sneeze." lands; poses held for the card
ENDCARD = 2.5
DUR = round(send + 1.0 + ENDCARD, 2)
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "VERA OR STERLING?"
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
T["LOOK"] = 2
ACT = [["VERA", 0.0, "pop", 1.0, .6],                       # frame 0: she hops and twists the antenna
       ["VERA", w("L1", "tonight"), "pop", .8, .6],         # "Tonight, I'm on the news!"
       ["VERA", w("L3", "nobody"), "shrug", .8, 1.0],       # "Nobody even likes him."
       ["CLEO", w("L4", "kisses"), "tilt", .5, 1.0],        # "My mom kisses the TV."
       ["VERA", w("L5", "ew"), "back", .7, .5],             # "Ew."
       ["VERA", w("L5", "move"), "lean", .9, .8],           # "Move over, Sterling!"
       ["CLEO", w("L7", "lost"), "nod", .4, .6],            # "for lost dogs."
       ["VERA", w("L8", "more"), "pop", 1.0, .6],           # "More power!"
       ["VERA", T["BLAST"], "shake", 1.1, .7],              # the jolt
       ["CLEO", T["BLAST"], "back", .8, .8],
       ["VERA", w("L11", "why"), "shake", .9, .9],          # "Why are they hearting HIM?!"
       ["CLEO", w("L12", "he"), "nod", .5, .6],             # "He winked."
       ["VERA", w("L13", "fine"), "nod", .6, .6],           # "Fine."
       ["VERA", T["SQUEEZE"], "pop", .6, .5],               # the squeeze
       ["CLEO", w("L14", "that's"), "tilt", .5, 1.0]]       # "That's a sneeze."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
T["CUT1"] = round(w("L1", "tonight") - .08, 3)
assert T["CUT1"] < 3.0
SHOTS = [
    ["OPEN", 0.0, T["CUT1"]],                        # frame 1: Vera hops and twists the antenna; the TV fizzes; ROOF: TENANTS ONLY
    ["VERA_CU", T["CUT1"], V["L2"]["t"]],            # "Tonight, I'm on the news!"
    ["TV1", V["L2"]["t"], V["L3"]["t"]],             # INSERT: Sterling Bright on the TV
    ["VERA_MED", V["L3"]["t"], V["L4"]["t"]],        # "Sterling Bright? Nobody even likes him."
    ["CLEO_CU", V["L4"]["t"], V["L5"]["t"]],         # "My mom kisses the TV."
    ["ANT", V["L5"]["t"], T["STATIC"] + .22],        # "Ew. Move over, Sterling!" she lunges at the antenna; the static wipe
    ["TV2", T["STATIC"] + .22, V["L7"]["t"]],        # INSERT: Bright big, tiny Vera in the corner box
    ["CLEO_OTS", V["L7"]["t"], V["L8"]["t"]],        # "That's the box for lost dogs." past Vera's head and shoulder
    ["ZAPW", V["L8"]["t"], T["ZAP"] + .22],          # "I'm not a lost dog! More power!" the bolt
    ["BLASTW", T["ZAP"] + .22, V["L9"]["t"]],        # the jolt, smoke
    ["TV3", V["L9"]["t"], V["L11"]["t"]],            # INSERT: big Vera, tiny Bright; "Love you, Vera." wink, the hearts
    ["VERA_PUSH", V["L11"]["t"], V["L12"]["t"]],     # "Why are they hearting HIM?!" push-in
    ["CLEO_CU2", V["L12"]["t"], V["L13"]["t"]],      # "He winked."
    ["END", V["L13"]["t"], DUR],                     # "Fine. I can wink too." both eyes; "That's a sneeze." under the card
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
for b in (TL["STATIC"], TL["ZAP"]):                 # no wipe over a caption (VM23 note): each wipe sits between two lines
    for v in VO:
        assert v["s1"] <= b or v["s0"] >= b + .45, ("wipe over caption", v["id"], b)
