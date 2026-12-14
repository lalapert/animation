"""Score for Void Mart 21 "Shift Swap" (natural-sound rules): the house trio (tools/band.py), F major. ~42 s.
  - frame 1: a bright, bouncy two under happy Rae ("Hi, Rae! ... Wanna swap shifts?"), dead before "No."
  - a bright two again under Pip's pop-up and "I love this job!", dead before "In mine, I have this job."
  - MAGS: his glockenspiel jingle and a bouncy two under the photo; out at the coffee grab (natural sound)
  - the drain plays on natural sound (gulp, fizzle, slide whistle); a chord hit on the snap back, a fast two under the dash,
    dead at the portal; a soft pad under "Experience."; the button on the third Rae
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
b = Band(DUR, seed=21, bpm=TL["BPM"])

# 1. frame 1: a bright two under happy Rae; dead before "No."
s1, e1 = .1, V["L2"]["t"] - .06
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7"], vel=.36, skip=.2)
b.brushes(s1, e1, vel=.24, fade_in=.06, fade_out=.01, slap=False)
b.comp(s1 + .25, e1, ["Fmaj7", "Dm7", "Gm7 C7"], vel=.24, density=.7)

# 2. Pip pops up, "I love this job!"; dead before "In mine, I have this job."
s2, e2 = TL["POP"] - .02, V["L5"]["t"] - .06
b.chord_hit(TL["POP"], "F69", 1, vel=.36)
b.two(s2 + .3, e2, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7"], vel=.36, skip=.2)
b.brushes(s2 + .3, e2, vel=.24, fade_in=.1, fade_out=.01)
b.comp(s2 + .4, e2, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7"], vel=.22, density=.6)

# 3. MAGS: the jingle, a bouncy two under the photo; out at the grab
s3, e3 = V["L8"]["t"] - .3, TL["SIP"] - 1.2
b.jingle(s3)
b.two(s3 + .35, e3, ["Bbmaj7", "Gm7 C7", "F6"], vel=.38, skip=.2)
b.brushes(s3 + .35, e3, vel=.26, fade_in=.1, fade_out=.01)

# 4. the snap back: a chord hit, a fast two under "Never mind! Bye!" and the dash; dead at the portal
b.chord_hit(TL["SNAP"], "F69", 2, vel=.42)
s4, e4 = TL["SNAP"] + .25, TL["SHUT"] - .02
b.two(s4, e4, ["Fmaj7", "Gm7 C7"], vel=.4, skip=.1)
b.brushes(s4, e4, vel=.3, fade_in=.05, fade_out=.01)

# 5. a soft pad under "Experience."; out before the portal reopens
s5, e5 = V["L13"]["t"] - .2, TL["OPEN2"] - .05
b.pad(s5, e5, ["Bbmaj7", "Fmaj7"], vel=.22, motor=.15)

# 6. the button, into the tail
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e1, s2], [e2, s3], [e3, TL["SNAP"]], [e4, s5], [e5, en]]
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
json.dump({"tacet": TACET, "hits": [["snap", TL["SNAP"]], ["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
