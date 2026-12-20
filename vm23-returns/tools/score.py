"""Score for Void Mart 23 "Returns" (natural-sound rules): the house trio (tools/band.py), F major. ~41 s.
  - frame 1: a tired, walking two under "I want to return this Tuesday." and Pip's "Ooh, a whole Tuesday!", dead before "Receipt?"
  - a soft pad under the receipt and "Yeah. I haven't bought it yet."
  - MAGS: his jingle and a bouncy two under "Store credit, valid yesterday!"
  - a two under "Let me check the condition!", dead at the pop; the cloud, the rain and the lid play on natural sound
  - a chord hit on the lid landing, a two under "How about a Friday?" / "Yes! How much?", dead before "Two Mondays."
  - the button on the alarms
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
b = Band(DUR, seed=23, bpm=TL["BPM"])

# 1. frame 1: a walking two; dead before "Receipt?"
s1, e1 = .1, V["L4"]["t"] - .06
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7"], vel=.34, skip=.2)
b.brushes(s1, e1, vel=.22, fade_in=.06, fade_out=.01, slap=False)
b.comp(s1 + .25, e1, ["Fmaj7", "Dm7", "Gm7 C7"], vel=.22, density=.6)

# 2. a soft pad under the receipt and "I haven't bought it yet."; out before MAGS
s2, e2 = TL["RECEIPT"] + .1, V["L7"]["t"] - .45
b.pad(s2, e2, ["Bbmaj7", "Fmaj7"], vel=.2, motor=.15)

# 3. MAGS: the jingle, a bouncy two under the coupon and "Let me check the condition!"; dead at the pop
s3, e3 = V["L7"]["t"] - .3, TL["POP"] - .03
b.jingle(s3)
b.two(s3 + .35, e3, ["Bbmaj7", "Gm7 C7", "Fmaj7", "Gm7 C7"], vel=.38, skip=.2)
b.brushes(s3 + .35, e3, vel=.26, fade_in=.1, fade_out=.01)

# 4. the lid lands: a chord hit; a two under "How about a Friday?" and "Yes! How much?"; dead before "Two Mondays."
b.chord_hit(TL["LIDON"], "F69", 1, vel=.4)
s4, e4 = TL["LIDON"] + .3, V["L13"]["t"] - .06
b.two(s4, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7"], vel=.36, skip=.2)
b.brushes(s4, e4, vel=.24, fade_in=.1, fade_out=.01)
b.comp(s4 + .2, e4, ["Fmaj7", "Bbmaj7", "Gm7 C7", "Fmaj7"], vel=.22, density=.6)

# 5. the button, on the alarms
en = TL["BUTTON"]
b.button(en, chord_sym="F69", bass="F2")

TACET = [[e1, s2], [e2, s3], [e3, s4], [e4, en]]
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
json.dump({"tacet": TACET, "hits": [["lid", TL["LIDON"]], ["button", en]], "instruments": sorted(b.used), "fills": b.log},
          open(os.path.join(HERE, "out", "score.json"), "w"), indent=1)
json.dump(sorted(b.used), open(os.path.join(HERE, "out", "instruments_used.json"), "w"))
print("instruments:", ", ".join(sorted(b.used)))
print("tacet:", ", ".join(f"{a:.2f}-{z:.2f}" for a, z in TACET))
print("per 1 s dB:", " ".join(f"{i}:{20 * np.log10(np.sqrt(np.mean(music[i * SR:(i + 1) * SR] ** 2)) + 1e-12):.0f}" for i in range(int(DUR) + 1)))
