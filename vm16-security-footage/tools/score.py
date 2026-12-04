"""Score for Void Mart 16 "Security Footage" (natural-sound rules, 11/13): the house trio (tools/band.py), D minor / F major. 25-30 s.
  - frame 1: a quiet, sneaky minor two-feel (brushes, low comp) under Pip's "Rae! Why are there three employees on the security
    camera?"; out before "There are two of us." (dry)
  - the mop going by, "it's right behind you", the pour and "I know. It refills my coffee." play on natural sound (the monitor's
    hum, the mop bucket's wheels, the pour, the sip)
  - MAGS: his glockenspiel jingle and a bright two under "No pay, no breaks? Employee of the month!"; stopped dead before "Wait."
  - one warm chord under "Welcome to the team!"; out before "Don't encourage it." (dry); the button on STAFF ON SHIFT 2 -> 3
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
b = Band(DUR, seed=16, bpm=112)

# 1. frame 1: a sneaky minor two-feel under Pip's discovery; out before "There are two of us."
s1, e1 = .1, V["L2"]["t"] - .1
b.prev_bass = 38
b.two(s1, e1, ["Dm7", "Bbmaj7", "Gm7 A7", "Dm7"], vel=.32, skip=.3)
b.brushes(s1, e1, vel=.22, fade_in=.15, fade_out=.04, slap=False)
b.comp(s1 + .3, e1, ["Dm7", "Bbmaj7", "Gm7 A7"], vel=.2, density=.55)

# 2. MAGS: the jingle, a bright two under "Employee of the month!"; stopped dead before "Wait."
s2, e2 = V["L5"]["t"] - .45, V["L6"]["t"] - .06
b.jingle(s2)
b.two(s2 + .35, e2, ["Fmaj7", "Gm7 C7", "F6"], vel=.42, skip=.2)
b.brushes(s2 + .35, e2, vel=.3, fade_in=.1, fade_out=.01)
b.comp(s2 + .45, e2, ["Fmaj7", "Gm7 C7", "F6"], vel=.28, density=.75)

# 3. one warm chord under "Welcome to the team!"; out before "Don't encourage it."
s3, e3 = V["L7"]["t"] - .1, V["L8"]["t"] - .12
b.last_voicing = None
b.chord_hit(s3, "Fmaj9", 2.4, .22, roll=.06, release=.4)
b.bass_note(s3, "F1", 2.2, .3, release=.4)

# 4. the button on the flip (STAFF ON SHIFT: 3), into the tail
en = TL["BUTTON"]
b.button(en)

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
