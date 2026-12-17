"""Score for Volt Labs 21 "Rent Is Due": the Volt Labs band (tools/band.py, the same band as VL4-20), cued to the scene
(music under setups, silence under punchlines, at most two or three hits).

Cue sheet:
  M1  0.00 -> the knock          the theme under the plan, cut dead at the knock
  M2  the hypnosis               tiptoe from "Look deep" to "I forget... all the rent you owe."
  M3  the greed                  a build under "Also, fix the hot water" to the goggles popping (cut dead at the pop)
  (nothing under "Queen who? Rent. Friday.", "Just this month?" or "Nothing at all.")
  M4  the card                   the theme's tag, then the button under the end card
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
b = Band(DUR, bpm=TL["BPM"], seed=json.load(open(os.path.join(HERE, "mix.json")))["seed"])
B = b.B

b.cue(0.0, TL["KNOCK0"] - .04, "theme", end="cut", bars=["A1", "A2"], level=.7)      # the plan on the landing
b.cue(V["L5"]["t"] - .05, end("L7") + .1, "tiptoe", end="cadence", level=.55)        # the hypnosis
b.cue(V["L9"]["t"] - .05, TL["POP"] - .03, "build", end="cut", rise=(TL["FIZZ"] - 1.2, TL["POP"] - .03), level=.6)   # the greed, to the pop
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
