"""Score for Void Mart 18 "Dennis's Birthday" (natural-sound rules): the house trio (tools/band.py), F major / D minor. 27.6 s.
  - frame 1: a bright party two (brushes, comp) under "Happy birthday, Dennis!", "Is the cake milk?" and "Make a wish!";
    out at the snap of the glow stick (the crack, the inhale, the blow and the cone's flight play on natural sound),
    "It's a glow stick." dry
  - MAGS: his glockenspiel jingle and a bouncy two under "Party total: forty-two dollars!"; stopped dead before "I got it." (dry)
  - a soft ballad pad under "Best... birthday... ever."; the button on the horn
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
b = Band(DUR, seed=18, bpm=120)

# 1. frame 1: a bright party two; out at the snap of the glow stick
s1, e1 = .12, TL["CRACK"] - .04
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7", "Gm7 C7"], vel=.36, skip=.2)
b.brushes(s1, e1, vel=.24, fade_in=.08, fade_out=.02, slap=False)
b.comp(s1 + .25, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7", "Gm7 C7"], vel=.22, density=.6)

# 2. MAGS: the jingle, a bouncy two under the party total; stopped dead before "I got it."
s2, e2 = V["L5"]["t"] - .45, V["L6"]["t"] - .06
b.jingle(s2)
b.two(s2 + .35, e2, ["Bbmaj7", "Gm7 C7", "F6"], vel=.4, skip=.2)
b.brushes(s2 + .35, e2, vel=.28, fade_in=.1, fade_out=.01)
b.comp(s2 + .45, e2, ["Bbmaj7", "Gm7 C7", "F6"], vel=.26, density=.7)

# 3. a soft pad under "Best... birthday... ever." (touched); out just before the horn
s3, e3 = V["L7"]["t"] - .2, TL["BUTTON"] - .04
b.pad(s3, e3, ["Fmaj7", "Bbmaj7", "Fmaj7"], vel=.26, motor=.15)

# 4. the button on the horn, into the tail
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e1, s2], [e2, s3]]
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
