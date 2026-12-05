"""Score for Volt Labs 16 "3 AM Run": the Volt Labs band (tools/band.py, the same band as VL4-15), cued to the scene
(owner 11/13: music that fits and serves the scene, stops for punchlines, at most two or three hits).

Cue sheet (music under setups, silence under punchlines; the store's night air carries the rest):
  M1  "Behold" -> "Paper or plastic?"     the theme as she throws her arms up, cut dead before Rae's first line
  M2  Cleo walks over                     tiptoe while she crosses behind Vera, resolved as the cup reaches her
  M3  the march into the booth             a scurry under "Fine! I'll conquer it alone!", cut dead on the zap
  M4  the card                             the theme's tag after "...Plastic.", then the button under the end card
  .venv/bin/python tools/score.py            -> out/music.wav (active RMS -20 dBFS; the mix sets its level), out/music_cues.json
"""
import json, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio import SR, HERE
from band import Band

TL = json.load(open(os.path.join(HERE, "out", "timeline.json")))
V = {v["id"]: v for v in TL["VO"]}
end = lambda k: V[k]["t"] + V[k]["dur"]
DUR = TL["DUR"]
b = Band(DUR, bpm=TL["BPM"], seed=16)
B = b.B

b.cue(TL["POP"] - .05, V["L2"]["t"] - .05, "theme", end="cut", bars=["A1"], level=.7)
b.cue(TL["WALK0"] - .05, TL["SLIDE1"] + .2, "tiptoe", end="cadence", level=.55)
b.cue(TL["MARCH0"] - .1, TL["ZAP1"] - .02, "scurry", end="cut", level=.65)
hit = TL["BUTTON"] + .5                                         # the card is up
b.cue(hit - 1.92, hit - .5 * B, "tag", end="cadence", level=.85)
b.hit(hit, "button")

GP = os.path.join(HERE, "tools", "score_gain.json")             # the band's balance, dB per stem (band.py STEM_DB)
mus = b.render(json.load(open(GP)) if os.path.exists(GP) else None)
w = int(.1 * SR)
e = np.sqrt((mus[:len(mus) // w * w].reshape(-1, w, 2) ** 2).mean((1, 2)))
act = e[e > 1e-4]
mus *= 10 ** (-20 / 20) / np.sqrt((act ** 2).mean())             # active RMS -20 dBFS, like every effect; mix.json music_db sets the level
sf.write(os.path.join(HERE, "out", "music.wav"), mus.astype(np.float32), SR, subtype="FLOAT")
json.dump({"cues": b.cues, "hits": b.hits}, open(os.path.join(HERE, "out", "music_cues.json"), "w"), indent=1)
for c in b.cues:
    print(c)
print("music on (> -40 dBFS) in %.1f of %.1f s; hits: %d" % ((20 * np.log10(e + 1e-9) > -40 + 20 * np.log10(np.sqrt((act ** 2).mean()) / .1)).sum() * .1, DUR, b.hits))
