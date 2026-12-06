"""Score for Void Mart 17 "Inventory Night" (natural-sound rules, 11/13): the house trio (tools/band.py), C minor / Eb major. 40-45 s.
  - frame 1: a dazed, looping minor two-feel (brushes, low comp) under Pip's counting; out before "Pip. It's one shelf." (dry)
  - "One very deep shelf!", the throw and the can falling forever play on natural sound (the whoosh, the long falling whistle,
    no landing), then "It's still falling." dry
  - MAGS: his glockenspiel jingle and a bright two under "Infinite stock! We'll never sell out!"; stopped dead before
    "We'll never finish counting." (dry)
  - a marching two under "Don't worry! I'll count from the inside!" and Pip's walk off; out at the cut inside the shelf (the
    scanners' beeps and "There's more of me in here!" on natural sound); "Great. Count them too." dry; the button on 4,000,014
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
end = lambda k: V[k]["t"] + V[k]["dur"]
b = Band(DUR, seed=17, bpm=116)

# 1. frame 1: a dazed minor two-feel under Pip's counting; out before "Pip. It's one shelf."
s1, e1 = .1, V["L2"]["t"] - .1
b.prev_bass = 36
b.two(s1, e1, ["Cm7", "Abmaj7", "Fm7 G7"], vel=.32, skip=.3)
b.brushes(s1, e1, vel=.22, fade_in=.15, fade_out=.04, slap=False)
b.comp(s1 + .3, e1, ["Cm7", "Abmaj7", "Fm7 G7"], vel=.2, density=.55)

# 2. MAGS: the jingle, a bright two under "Infinite stock! We'll never sell out!"; stopped dead before "We'll never finish counting."
s2, e2 = V["L6"]["t"] - .45, V["L7"]["t"] - .06
b.jingle(s2)
b.two(s2 + .35, e2, ["Ebmaj7", "Fm7 Bb7", "Eb6"], vel=.42, skip=.2)
b.brushes(s2 + .35, e2, vel=.3, fade_in=.1, fade_out=.01)
b.comp(s2 + .45, e2, ["Ebmaj7", "Fm7 Bb7", "Eb6"], vel=.28, density=.75)

# 3. a marching two under "Don't worry! I'll count from the inside!" and the walk off; out at the cut inside the shelf
s3, e3 = V["L9"]["t"] - .1, TL["ENTER"] + .1
b.two(s3, e3, ["Ebmaj7", "Cm7", "Fm7 Bb7", "Eb6"], vel=.38, skip=.2)
b.brushes(s3, e3, vel=.28, fade_in=.05, fade_out=.02)
b.comp(s3 + .1, e3, ["Ebmaj7", "Cm7", "Fm7 Bb7"], vel=.24, density=.7)

# 4. the button on the flip (COUNTED: 4,000,014), into the tail
en = TL["BUTTON"]
b.button(en, chord_sym="Eb69", bass="Eb2")

TACET = [[e1, s2], [e2, s3], [e3, en - .02]]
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
json.dump({"tacet": TACET, "hits": [["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
