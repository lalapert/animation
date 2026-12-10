"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 18 "Dennis's Birthday" (length_test: short, 25-30 s with the end card): a birthday party for Dennis made only from
aisle 3: a WET FLOOR cone for a party hat, a cake of twelve milk cartons, a glow stick for a candle. He blows; the cone flies onto
Pip; the glow stick keeps glowing. MAGS bills the birthday boy; Rae pays. "Best... birthday... ever."
Script: channel/scripts/VM18_dennis_birthday.md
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c", "CUST": "#ffd08a", "DENNIS": "#b8f07a"}
W = lambda k: json.load(open(os.path.join(HERE, "voice", "out", k + ".json")))["words"]
word = lambda k, w: [x for x in W(k) if x["w"].lower().strip(".,:!?").startswith(w)][0]
# pause before each line (comic timing): L1 right after the horn toot (first line inside 1.7 s, PRODUCTION.md item 12);
# L4 waits for the crack, the inhale, the blow and the cone landing on Pip; L7 for the card reader's beep
BLOWBEAT = 3.05
GAP = {"L1": 0.4, "L2": 0.45, "L3": 0.35, "L4": BLOWBEAT, "L5": 0.4, "L6": 0.45, "L7": 0.55}
VO, t, T = [], 0.0, {}
for k in order:
    start = t + GAP[k]
    d = durs[k]
    v = {"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
         "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)}
    VO.append(v)
    t = start + d
END_BEAT = 1.6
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
assert VO[0]["t"] <= 1.7                        # PRODUCTION.md item 12: the first line starts within 1.7 s
V = {v["id"]: v for v in VO}
end = lambda k: V[k]["t"] + V[k]["dur"]
w = lambda k, x: V[k]["t"] + word(k, x)["t0"]
T["HORN0"] = 0.06                                                                              # frame 1: Pip's party horn unrolls
T["CRACK"] = round(end("L3") + 0.35, 3)                                                         # insert: Rae snaps the glow stick
T["INH"] = round(T["CRACK"] + 1.0, 3)                                                           # Dennis breathes in (anticipation)
T["BLOW"] = round(T["INH"] + 0.55, 3)                                                           # ... and blows (smear)
T["LAND"] = round(T["BLOW"] + 0.62, 3)                                                          # the cone lands on Pip's head
T["PRINT"] = round(w("L5", "total") + 0.1, 3)                                                   # MAGS prints the receipt
T["DROP"] = round(w("L5", "birthday") + 0.15, 3)                                                # its end reaches the counter by Dennis
T["CARD"] = round(w("L6", "got") + 0.05, 3)                                                     # Rae taps her card on the register
T["PAID"] = round(T["CARD"] + 0.35, 3)                                                          # beep: PAID
T["HORN1"] = round(end("L7") + 0.3, 3)                                                          # the button: Pip, in the cone, toots
T["BUTTON"] = T["HORN1"]
assert T["LAND"] < V["L4"]["t"] - 0.3, (T["LAND"], V["L4"]["t"])
assert T["PAID"] < V["L7"]["t"] - 0.1, (T["PAID"], V["L7"]["t"])
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["W"] = {"L2:is": round(w("L2", "is"), 3), "L3:make": round(w("L3", "make"), 3), "L5:paid": round(w("L5", "paid"), 3), "L7:ever": round(w("L7", "ever"), 3)}   # word cues for film.js
T["ASK"] = "BEST PARTY OR WORST PARTY?"         # owner 11/16: the two-choice question under the end card
T["LOOK"] = 2                                   # Look 2 (vmkit.js how-to)
ACT = [["PIP", V["L1"]["t"] + .05, "pop", 1.0, .8],          # "Happy birthday, Dennis!"
       ["PIP", w("L1", "all") - .05, "lean", .7, 1.2],         # "All from aisle three!" (presents the party)
       ["DENNIS", V["L2"]["t"] + .1, "tilt", .8, 1.4],         # "You guys..." (touched)
       ["PIP", V["L3"]["t"] + .02, "pop", 1.1, .8],            # "Twelve cartons!"
       ["PIP", T["LAND"] + .02, "back", .9, .9],               # the cone lands on her head
       ["RAE", V["L4"]["t"] + .05, "nod", .5, .6],             # "It's a glow stick."
       ["MAGS", V["L5"]["t"] + .02, "pop", 1.0, .8],           # "Party total!"
       ["DENNIS", T["DROP"] + .05, "slump", .8, .9],           # billed on his birthday
       ["RAE", V["L6"]["t"] + .02, "tilt", .5, .8],            # "I got it."
       ["DENNIS", w("L7", "best") - .05, "pop", .9, .8],       # "Best... birthday... ever."
       ["PIP", T["HORN1"], "pop", 1.0, .8]]                    # the toot
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, V["L2"]["t"] - 0.1],                                                          # frame 1: Pip and Dennis, the cone, the cake, the horn
    ["DEN_CU", V["L2"]["t"] - 0.1, V["L3"]["t"] - 0.1],                                         # "You guys... Is the cake milk?"
    ["PIP_CU", V["L3"]["t"] - 0.1, T["CRACK"] - 0.25],                                          # "Twelve cartons! Make a wish!"
    ["CRACK", T["CRACK"] - 0.25, T["INH"] - 0.15],                                              # insert: the glow stick snaps and glows
    ["BLOW", T["INH"] - 0.15, V["L4"]["t"] - 0.12],                                             # the blow; the cone flies onto Pip
    ["RAE_CU", V["L4"]["t"] - 0.12, V["L5"]["t"] - 0.12],                                       # "It's a glow stick."
    ["RECEIPT", V["L5"]["t"] - 0.12, V["L6"]["t"] - 0.12],                                      # MAGS; the receipt runs down to Dennis
    ["RAE_PAY", V["L6"]["t"] - 0.12, V["L7"]["t"] - 0.12],                                      # "I got it." The card, the beep
    ["END", V["L7"]["t"] - 0.12, DUR],                                                          # "Best... birthday... ever." The toot; the card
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
