"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 23 "Returns" (length_test: current, 40-45 s with the end card): a tired office worker slams a jar on the counter. Inside, a
little rain cloud: "I want to return this Tuesday. I bought it yesterday." The receipt is dated tomorrow. Pip opens the jar, the cloud
gets out and rains on him; Rae caps it with a flicked lid. "Exchanges only." Pip offers a Friday. "Two Mondays." The button: he
already has two MONDAY jars and slams them down.
Script: channel/scripts/VM23_returns.md
Gaps are measured from the end of speech to the first word (LEAD/SPEND from the word timings).
"""
import json, os, re
TAGS = re.compile(r"\[[^\]]*\]\s*")              # eleven_v4 audio tags: direction, never shown
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BPM = 112.0
BEAT = 60.0 / BPM
cfg = json.load(open(os.path.join(HERE, "voice", "lines.json")))
lines = {l["id"]: l for l in cfg["lines"]}
order = [l["id"] for l in cfg["lines"]]
durs = json.load(open(os.path.join(HERE, "voice", "out", "durations.json")))
WORDS = {k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"] for k in order}
LEAD = {k: WORDS[k][0]["t0"] for k in order}
SPEND = {k: WORDS[k][-1]["t1"] for k in order}
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "CUST": "#c9d4ff"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": 1.12, "L3": .4, "L4": .5, "L5": None, "L6": .75, "L7": .55, "L8": .45, "L9": None, "L10": .35,
       "L11": None, "L12": .5, "L13": .7}


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: the customer slams the TUESDAY jar on the counter; first word at ~0.1 s
    if k == "L5":                                   # the receipt comes up into frame
        T["RECEIPT"] = round(send + .2, 3); sp0 = T["RECEIPT"] + .55
    if k == "L9":                                   # Pip twists the lid: it pops, the cloud gets out, crosses the frame, settles on him
        T["TWIST"] = round(send + .1, 3); T["POP"] = round(T["TWIST"] + .5, 3); T["SETTLE"] = round(T["POP"] + 1.0, 3)
        sp0 = T["SETTLE"] + .75
    if k == "L11":                                  # Rae flicks a lid across the frame; the cloud is sucked back in, the lid lands
        T["TOSS"] = round(send + .1, 3); T["SUCK"] = round(T["TOSS"] + .1, 3); T["LIDON"] = round(T["TOSS"] + .62, 3)
        sp0 = T["LIDON"] + .8
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["MON1"] = round(send + .45, 3)                    # the button: the first MONDAY jar slammed down ...
T["MON2"] = round(T["MON1"] + .42, 3)               # ... and the second
T["BUTTON"] = round(T["MON2"] + .2, 3)
ENDCARD = 2.5
DUR = round(T["BUTTON"] + 1.4 + ENDCARD, 2)         # the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "WORSE: MONDAY OR TUESDAY?"              # the two-choice question under the end card
for i, v in enumerate(VO):
    v["s0"] = round(max(0.0, v["t"] + LEAD[v["id"]] - 0.1), 3)
    nxt = VO[i + 1]["t"] + LEAD[VO[i + 1]["id"]] - 0.14 if i + 1 < len(VO) else DUR - ENDCARD + .4
    v["s1"] = round(min(nxt, max(v["t"] + v["dur"] + 0.4, v["s0"] + 1.0)), 3)
    assert v["s1"] >= v["t"] + SPEND[v["id"]] - 0.02, v["id"]
for a, b in zip(VO, VO[1:]):
    assert a["s1"] < b["s0"], (a["id"], b["id"])
assert 40 <= DUR <= 45, DUR                         # length_test: current (PRODUCTION.md 2.2): 40-45 s with the card
assert VO[0]["t"] >= 0 and VO[0]["t"] + LEAD["L1"] <= .3   # item 14: the first line starts within 0.3 s
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
fw = lambda k: V[k]["t"] + LEAD[k] - .12        # a cut just before the line's first word
W = {}
for k in order:                                     # word cues for film.js: "L1:black", "L13:briefly" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
T["JARCUT"] = round(w("L1", "tuesday") - .12, 3)    # a clear cut before 3.0 s (to the jar insert, no faces)
assert T["JARCUT"] < 3.0, T["JARCUT"]
T["BOSS"] = round(w("L3", "boss") - .1, 3)          # the tiny boss pops up inside the jar
T["CIRCLE"] = round(w("L5", "tomorrow"), 3)         # the red circle round DATE: TOMORROW
ACT = [["PIP", .06, "back", 1.1, .35],                            # frame 1: the slam makes him jump back
       ["PIP", w("L2", "ooh") - .1, "pop", 1.2, .8],              # "Ooh, a whole Tuesday!"
       ["PIP", T["BOSS"] + .05, "back", .7, .5],                  # the boss in the jar
       ["RAE", w("L4", "receipt") - .05, "lean", .6, .7],         # "Receipt?"
       ["RAE", w("L5", "tomorrow") - .05, "tilt", .5, .8],        # "This is dated tomorrow."
       ["PIP", w("L6", "yeah") - .05, "tilt", .6, .9],            # "Yeah. I haven't bought it yet."
       ["MAGS", w("L7", "no") - .08, "pop", 1.0, .8],             # "No problem! Store credit, valid yesterday!"
       ["PIP", w("L8", "let") - .05, "lean", .8, .7],             # "Let me check the condition!"
       ["PIP", T["POP"], "back", 1.2, .5],                        # the lid pops
       ["RAE", w("L10", "exchanges") - .05, "nod", .5, .6],       # "Exchanges only."
       ["PIP", T["LIDON"] + .05, "back", .6, .4],                 # the lid lands on his jar
       ["PIP", w("L11", "how") - .05, "pop", 1.2, .8],            # "How about a Friday?"
       ["RAE", w("L13", "two") - .05, "nod", .5, .7],             # "Two Mondays."
       ["PIP", T["MON1"] + .02, "back", .8, .5]]                  # clunk
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, T["JARCUT"]],                     # frame 1: the slam; Pip jumps back; RETURNS sign below
    ["JAR", T["JARCUT"], w("L1", "i", 1) - .14],     # INSERT (no faces): the TUESDAY jar, its rain cloud and lightning
    ["CUST_CU", w("L1", "i", 1) - .14, V["L2"]["t"] - .05],   # "I bought it yesterday."
    ["PIP_OTS", V["L2"]["t"] - .05, fw("L3")],      # OVER THE CUSTOMER'S SHOULDER: "Ooh, a whole Tuesday! What's wrong with it?"
    ["CUST_MED", fw("L3"), fw("L4")],               # "It rained all day. And my boss was in it." (the boss pops up)
    ["RAE_CU", fw("L4"), T["RECEIPT"] - .05],       # "Receipt?"
    ["RECEIPT", T["RECEIPT"] - .05, fw("L6")],      # INSERT (no faces): "This is dated tomorrow." DATE: TOMORROW circled
    ["CUST_CU2", fw("L6"), fw("L7")],               # "Yeah. I haven't bought it yet." (push in)
    ["MAGS_CU", fw("L7"), fw("L8")],                # "No problem! Store credit, valid yesterday!"
    ["PIP_CU", fw("L8"), T["POP"] - .1],            # "Let me check the condition!" (he twists the lid)
    ["BURST", T["POP"] - .1, fw("L9")],             # WIDE: the lid pops, the cloud crosses the frame and settles on the customer
    ["CUST_RAIN", fw("L9"), fw("L10")],             # "It's doing it again."
    ["RAE_TOSS", fw("L10"), T["TOSS"] + .08],       # "Exchanges only." (the flick)
    ["LIDIN", T["TOSS"] + .08, fw("L11")],          # WIDE: the lid crosses the frame; the cloud is sucked back in; it lands
    ["PIP_CU2", fw("L11"), fw("L12")],              # "How about a Friday? It's sparkly!"
    ["CUST_CU3", fw("L12"), fw("L13")],             # "Yes! How much?"
    ["RAE_CU2", fw("L13"), T["MON1"] - .3],         # "Two Mondays."
    ["END", T["MON1"] - .3, DUR],                   # WIDE: two MONDAY jars slammed down; pull back for the card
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
    print(f'{v["id"]:4} {v["who"]:6} {v["t"]:6.2f}-{v["t"] + v["dur"]:6.2f}  sub {v["s0"]:6.2f}-{v["s1"]:6.2f}  {v["sub"]!r}')
for s in SHOTS: print(f'  {s[0]:12s} {s[1]:6.2f}-{s[2]:6.2f}  {s[2] - s[1]:5.2f}')
