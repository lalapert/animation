"""Single source of truth for timing: writes timeline.js (for the page) and out/timeline.json (for score, mix, srt).
  .venv/bin/python tools/timeline.py
Void Mart 20 "The Note" (length_test: current, 40-45 s with the end card): only two people work at Void Mart, yet Pip finds a
yellow sticky note: "YOU'RE DOING GREAT." Rae: "Not me." MAGS: "I have no hands." Rae's coffee has been refilled, with a note.
Pip writes back on the STAFF ONLY door; a paper-plane reply comes out of the mail slot. The last note is on Rae's back.
Script: channel/scripts/VM20_the_note.md
Gaps are measured from the end of speech to the first word (LEAD/SPEND from the word timings), as in Volt Labs 18.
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
SUBCOL = {"PIP": "#5fe3cc", "RAE": "#ffb066", "MAGS": "#ff7d8c"}
# pause before each line's first word (comic timing); None = set by an action beat below
GAP = {"L1": None, "L2": .45, "L3": .35, "L4": .4, "L5": .55, "L6": .75, "L7": None, "L8": .45, "L9": None, "L10": .4,
       "L11": .6, "L12": None}                        # L6: MAGS lowers in on his arm
MUGBEAT, RUN, PLANE, PEEL = 1.05, 1.0, 1.25, 1.0


def word(k, w, i=0):
    """the i-th word of line k that starts with w (inside the take)"""
    return [x for x in WORDS[k] if x["w"].lower().strip(".,:!?").startswith(w)][i]


VO, T = [], {}
send = 0.0
for k in order:
    sp0 = send + (GAP[k] if GAP[k] is not None else 0)
    if k == "L1": sp0 = LEAD["L1"]                  # frame 1: Pip in tears with the note, Rae deadpan; first word at ~0.12 s (item 14)
    if k == "L7":                                   # Rae lifts her mug: full again, and a note on it
        T["MUG"] = round(send + .2, 3); sp0 = T["MUG"] + MUGBEAT
    if k == "L9":                                   # the run to the STAFF ONLY door, the knock, the paper-plane reply
        T["RUN"] = round(send + .15, 3); T["ARRIVE"] = round(T["RUN"] + RUN, 3); T["SLAP"] = round(T["ARRIVE"] + .1, 3)
        T["KNOCK"] = round(T["SLAP"] + .3, 3); T["PLANE"] = round(T["KNOCK"] + .55, 3); T["CATCH"] = round(T["PLANE"] + PLANE, 3)
        sp0 = T["CATCH"] + 1.6                     # the unfolded reply (insert) before "We have a pen pal!"
    if k == "L12":                                  # Pip peels the note off Rae's back; insert: YOU TOO, RAE.
        T["PEEL"] = round(send + .3, 3); sp0 = T["PEEL"] + PEEL + 1.25
    start = sp0 - LEAD[k]
    d = durs[k]
    VO.append({"id": k, "who": lines[k]["who"], "t": round(start, 3), "dur": d, "sub": lines[k].get("sub", TAGS.sub("", lines[k]["text"]).strip()),
               "col": SUBCOL[lines[k]["who"]], "gain_db": lines[k].get("gain_db", 0)})
    send = start + SPEND[k]
T["BUTTON"] = round(send + .3, 3)                   # the button: Rae sticks the note on her mug and sips
ENDCARD = 2.5
DUR = round(send + 1.5 + ENDCARD, 2)                # owner 11/13: the card holds 2.5 s after the button lands
assert T["BUTTON"] < DUR - ENDCARD, (T["BUTTON"], DUR - ENDCARD)
T["ASK"] = "PEN PAL OR INTRUDER?"                   # owner 11/16: the two-choice question under the end card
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
V["L5"]["asr_final"] = "MAGS, was it you?"           # the same take: alone it transcribes as "Max", in the film as "Mags"
end = lambda k: V[k]["t"] + SPEND[k]
w = lambda k, x, i=0: V[k]["t"] + word(k, x, i)["t0"]
fw = lambda k: V[k]["t"] + LEAD[k] - .12        # a cut just before the line's first word
W = {}
for k in order:                                     # word cues for film.js: "L1:note", "L12:me" ...
    seen = {}
    for x in WORDS[k]:
        key = re.sub(r"[^a-z']", "", x["w"].lower()); n = seen.get(key, 0); seen[key] = n + 1
        W[f"{k}:{key}" + (f"#{n + 1}" if n else "")] = round(V[k]["t"] + x["t0"], 3)
T["W"] = W
T["LOOK"] = 2                                       # Look 2 (vmkit.js how-to)
ACT = [["PIP", w("L1", "so") - .08, "pop", 1.0, .8],           # "So who left me this note?" (holds it up)
       ["RAE", w("L2", "not") - .05, "nod", .5, .6],           # "Not me."
       ["PIP", w("L3", "great") - .1, "pop", 1.1, .8],         # "... doing great!"
       ["RAE", w("L4", "definitely") - .05, "tilt", .5, .9],   # "Then definitely not me."
       ["PIP", w("L5", "was") - .05, "lean", .8, 1.0],         # "MAGS? Was it you?"
       ["MAGS", w("L6", "but") - .05, "pop", 1.0, .8],         # "But sticky notes are on sale!"
       ["RAE", T["MUG"] + .35, "back", .6, .7],                # the mug is full again
       ["RAE", w("L7", "note") - .05, "tilt", .5, .9],         # "The note says drink water."
       ["PIP", w("L8", "writing") - .05, "pop", 1.2, .8],      # "I'm writing back!"
       ["PIP", T["CATCH"], "back", .9, .7],                    # she catches the paper plane
       ["PIP", w("L9", "pen") - .05, "pop", 1.2, .9],          # "We have a pen pal!"
       ["RAE", w("L10", "trespasser") - .05, "nod", .6, .6],   # "We have a trespasser."
       ["PIP", w("L11", "rae") - .05, "shake", 1.0, .8],       # "Rae! There's one on your back!"
       ["RAE", w("L12", "not") - .05, "nod", .4, .7]]          # "...Not me."
T["ACT"] = [[a, round(b, 3), c, d, e] for a, b, c, d, e in ACT]
SHOTS = [
    ["OPEN", 0.0, fw("L2")],                    # frame 1: Pip (tears, the note) and Rae (deadpan, mug), faces large
    ["RAE_CU", fw("L2"), fw("L3")],         # "Not me."
    ["NOTE", fw("L3"), fw("L4")],           # INSERT: the note in Pip's hands. "It says I'm doing great!"
    ["RAE_OTS", fw("L4"), fw("L5")],        # OVER PIP'S SHOULDER: "Then definitely not me."
    ["PIP_CU", fw("L5"), fw("L6")],         # "MAGS? Was it you?" (looks up)
    ["MAGS_CU", fw("L6"), T["MUG"]],            # "I have no hands. But sticky notes are on sale!"
    ["MUG", T["MUG"], w("L7", "the") - .12],        # INSERT: the mug, full again, a note on it. "Someone refilled my coffee."
    ["RAE_MUG", w("L7", "the") - .12, fw("L8")],   # "The note says drink water." (Rae, the mug up by her face)
    ["PIP_CU2", fw("L8"), T["RUN"]],            # "I'm writing back!" THANK YOU! in her hands
    ["RUN", T["RUN"], T["CATCH"] + .3],             # wide: the run across to the STAFF ONLY door, the knock, the plane back across
    ["NOTE2", T["CATCH"] + .3, fw("L9")],  # INSERT: the unfolded reply, YOU'RE WELCOME :)
    ["PIP_CU3", fw("L9"), fw("L10")],  # "We have a pen pal!"
    ["RAE_CU2", fw("L10"), fw("L11")],      # "We have a trespasser."
    ["PIP_MED", fw("L11"), T["PEEL"]],          # "Rae! There's one on your back!" (Rae's shoulder and the note in frame)
    ["PEEL", T["PEEL"], T["PEEL"] + PEEL],          # two-shot: Pip peels it off
    ["NOTE3", T["PEEL"] + PEEL, fw("L12") + .25],  # INSERT: YOU TOO, RAE.
    ["END", fw("L12") + .25, DUR],               # "...Not me." the frame-0 two-shot, Rae with the note; pull back for the card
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
