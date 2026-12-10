"""Score for Void Mart 19 "Ugly Sweater" (natural-sound rules): the house trio (tools/band.py), F major / D minor. ~41 s.
  - frame 1: a bright holiday two (brushes, comp) under the sweaters ("Ugly sweater contest!" ... "Yes."), out before MAGS
  - MAGS: his glockenspiel jingle (with the sleigh bells) and a bouncy two under "Holiday contest! Totally optional!";
    out at Pip's press (the star's flight and the plop play on natural sound); "That was my coffee." dry
  - a drum roll under "And the winner is...", stopped dead on "me!" (the cozy's flump), then a bouncy two under the judge lines,
    stopped dead before "Yay..." (dry)
  - a soft sad pad under the frown and "That's why mine says no."; the button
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
b = Band(DUR, seed=19, bpm=120)

# 1. frame 1: a bright holiday two under the sweaters; out before MAGS lowers in
s1, e1 = .1, V["L5"]["t"] - .7
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7", "Gm7 C7"], vel=.36, skip=.2)
b.brushes(s1, e1, vel=.24, fade_in=.06, fade_out=.02, slap=False)
b.comp(s1 + .25, e1, ["Fmaj7", "Dm7", "Gm7 C7", "Fmaj7", "Dm7", "Gm7 C7"], vel=.22, density=.6)

# 2. MAGS: the jingle, a bouncy two under the contest; out at Pip's press
s2, e2 = V["L5"]["t"] - .45, TL["PRESS"] - .04
b.jingle(s2)
b.two(s2 + .35, e2, ["Bbmaj7", "Gm7 C7", "F6", "Bbmaj7", "Gm7 C7"], vel=.4, skip=.2)
b.brushes(s2 + .35, e2, vel=.28, fade_in=.1, fade_out=.01)
b.comp(s2 + .45, e2, ["Bbmaj7", "Gm7 C7", "F6", "Bbmaj7", "Gm7 C7"], vel=.26, density=.7)

# 3. the drum roll under "And the winner is...", dead on "me!"; a bouncy two under the judge lines, dead before "Yay..."
s3, e3 = W["L8:winner"] - .1, TL["DROP"] - .03
b.roll(s3, e3, vel=.4, cresc=True)
s4, e4 = TL["DROP"] + .25, V["L11"]["t"] - .2
b.chord_hit(TL["DROP"], "F69", 2, vel=.42)
b.two(s4, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Gm7 C7"], vel=.38, skip=.2)
b.brushes(s4, e4, vel=.26, fade_in=.1, fade_out=.01)
b.comp(s4 + .2, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Gm7 C7"], vel=.24, density=.65)

# 4. a soft sad pad under the frown and the last line; out just before the button
s5, e5 = TL["REARR"] - .1, TL["BUTTON"] - .04
b.pad(s5, e5, ["Dm7", "Bbmaj7", "Gm7", "Fmaj7"], vel=.26, motor=.15)

# 5. the button, into the tail
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e1, s2], [e2, s3], [e4, s5]]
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
json.dump({"tacet": TACET, "hits": [["drop", TL["DROP"]], ["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
