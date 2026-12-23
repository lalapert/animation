"""Score for Void Mart 24 "Stakeout" (natural-sound rules): the house trio (tools/band.py), F major.
  - a tiptoe two under the plan, dead before "I won't even blink."; MAGS's jingle on the way
  - the naps on natural sound; a soft pad under the night; dead at the flash
  - a chord hit on the mirror floor, a bright two, dead at the drool; a two under the camera line, dead at the picture; the button
CC0 samples (VSCO 2 CE, VCSL, FreePats).
  .venv/bin/python tools/score.py            -> out/music.wav, out/score.json
"""
import json, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio import SR, HERE
from band import Band

TL = json.load(open(os.path.join(HERE, "out", "timeline.json")))
DUR = TL["DUR"]
V = {v["id"]: v for v in TL["VO"]}
W = TL["W"]
end = lambda k: V[k]["t"] + V[k]["dur"]
b = Band(DUR, seed=24, bpm=TL["BPM"])

s1, e1 = .1, V["L4"]["t"] - .35
b.prev_bass = 41
b.two(s1, e1, ["Dm7", "Gm7 C7", "Fmaj7", "Dm7"], vel=.34, skip=.25)
b.brushes(s1, e1, vel=.22, fade_in=.06, fade_out=.05, slap=False)
b.comp(s1 + .25, e1, ["Dm7", "Gm7 C7", "Fmaj7", "Dm7"], vel=.2, density=.5)
b.jingle(V["L4"]["t"] - .3)
s2, e2 = V["L4"]["t"] + .05, TL["DROP"] - .03
b.two(s2, e2, ["Bbmaj7", "Gm7 C7", "Fmaj7", "Gm7 C7"], vel=.36, skip=.2)
b.brushes(s2, e2, vel=.24, fade_in=.1, fade_out=.01)
s3, e3 = TL["NIGHT"] + .15, TL["SNAP"] - .05
b.pad(s3, e3, ["Bbmaj7", "Fmaj7"], vel=.24, motor=.15)
b.chord_hit(TL["FLOOR"], "F69", 1, vel=.42)
s4, e4 = TL["FLOOR"] + .35, TL["DROOL"] - .05
b.two(s4, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7"], vel=.34, skip=.2)
b.brushes(s4, e4, vel=.24, fade_in=.1, fade_out=.01)
s5, e5 = V["L12"]["t"], TL["PHOTO"] + .5
b.two(s5, e5, ["Dm7", "Gm7 C7", "Fmaj7"], vel=.36, skip=.2)
b.brushes(s5, e5, vel=.24, fade_in=.1, fade_out=.01)
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e2, s3], [e3, TL["FLOOR"] - .02], [e4, s5], [e5, en]]
music, stems = b.render(json.load(open(os.path.join(HERE, "tools", "score_gain.json"))))
env = np.ones(len(music), np.float32)
for a, z in TACET:
    i, j = int(a * SR), int(z * SR)
    kk = int(.03 * SR)                                                         # punchlines: the band stops at once
    env[i:j] = 0
    env[max(0, i - kk):i] = np.minimum(env[max(0, i - kk):i], np.linspace(1, 0, i - max(0, i - kk)))
    env[j:j + int(.03 * SR)] = np.minimum(env[j:j + int(.03 * SR)], np.linspace(0, 1, len(env[j:j + int(.03 * SR)])))
music *= env[:, None]
music[int((DUR - .05) * SR):] = 0
music = music[:int(DUR * SR)]
act = np.abs(music).max(1) > 1e-4
music *= 10 ** (-24 / 20) / np.sqrt(np.mean(music[act] ** 2))
sf.write(os.path.join(HERE, "out", "music.wav"), music.astype(np.float32), SR, subtype="FLOAT")
json.dump({"tacet": TACET, "hits": [["floor", TL["FLOOR"]], ["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
