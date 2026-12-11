"""Score for Void Mart 20 "The Note" (natural-sound rules): the house trio (tools/band.py), F major. ~42 s.
  - frame 1: a soft, warm two under the happy tears and the note ("Rae, only two of us work here." ... "Then definitely not me."),
    out before "MAGS? Was it you?"
  - MAGS: his glockenspiel jingle and a bouncy two under the sale; out at the mug (the refilled coffee plays on natural sound)
  - a quick brushes two under "I'm writing back!" and the run; out dead before the knock (the knocks, the hatch and the paper
    plane play on natural sound); a chord hit on the catch, a bright two under "We have a pen pal!", dead before "trespasser"
  - a soft pad under the peel and "...Not me."; the button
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
b = Band(DUR, seed=20, bpm=TL["BPM"])

# 1. frame 1: a soft warm two under the note; out before "MAGS? Was it you?"
s1, e1 = .1, V["L5"]["t"] - .25
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7"], vel=.32, skip=.2)
b.brushes(s1, e1, vel=.2, fade_in=.06, fade_out=.02, slap=False)
b.comp(s1 + .25, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7"], vel=.2, density=.55)

# 2. MAGS: the jingle, a bouncy two under the sale; out at the mug
s2, e2 = V["L6"]["t"] - .3, TL["MUG"] - .04
b.jingle(s2)
b.two(s2 + .35, e2, ["Bbmaj7", "Gm7 C7", "F6"], vel=.38, skip=.2)
b.brushes(s2 + .35, e2, vel=.26, fade_in=.1, fade_out=.01)
b.comp(s2 + .45, e2, ["Bbmaj7", "Gm7 C7", "F6"], vel=.24, density=.7)

# 3. "I'm writing back!" and the run; dead before the knock
s3, e3 = V["L8"]["t"] - .1, TL["KNOCK"] - .05
b.two(s3, e3, ["Fmaj7", "Gm7 C7"], vel=.4, skip=.1)
b.brushes(s3, e3, vel=.3, fade_in=.05, fade_out=.01)

# 4. the catch: a chord hit, a bright two under "We have a pen pal!", dead before "We have a trespasser."
b.chord_hit(TL["CATCH"], "F69", 2, vel=.4)
s4, e4 = TL["CATCH"] + .3, V["L10"]["t"] - .1
b.two(s4, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7"], vel=.36, skip=.2)
b.brushes(s4, e4, vel=.24, fade_in=.1, fade_out=.01)
b.comp(s4 + .2, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7"], vel=.22, density=.6)

# 5. a soft pad under the peel and "...Not me."; out just before the button
s5, e5 = TL["PEEL"] - .1, TL["BUTTON"] - .04
b.pad(s5, e5, ["Bbmaj7", "Gm7", "Fmaj7"], vel=.24, motor=.15)

# 6. the button, into the tail
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e1, s2], [e2, s3], [e3, TL["CATCH"]], [e4, s5]]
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
json.dump({"tacet": TACET, "hits": [["catch", TL["CATCH"]], ["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
