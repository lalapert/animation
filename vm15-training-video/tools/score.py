"""Score for Void Mart 15 "Training Video" (natural-sound rules, 11/13): the house trio (tools/band.py), F major. 40-45 s.
  - frame 1: the training tape's bright two-feel (brushes, comp) under "Hi! I'm Rae! And I love this job so much!" and Pip's
    "Rae! Is that you?!"; out before "Nope." (dry)
  - the three rules on the tape: the same bright feel, MAGS-style jingle on "Rule one"; out at the eyes in the aisle 7 door (dry:
    the door, the tear, PLEASE STAND BY and "Week two." play on natural sound and tape hiss)
  - the musical number on the tape: a fast two under "Void Mart, Void Mart, open all-", stopped dead by EJECT
  - after the tape flies: one soft chord under "I liked her!"; out before "Everyone did." (dry); the button after the copies line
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
b = Band(DUR, seed=15, bpm=126)

# 1. the tape: a bright two-feel under the intro and Pip's discovery; out before "Nope."
s1, e1 = .15, V["L3"]["t"] - .1
b.prev_bass = 41
b.two(s1, e1, ["Fmaj7", "Dm7", "Gm7 C7", "F6"], vel=.4, skip=.3)
b.brushes(s1, e1, vel=.28, fade_in=.2, fade_out=.04)
b.comp(s1 + .2, e1, ["Fmaj7", "Dm7", "Gm7 C7"], vel=.26, density=.7)

# 2. the three rules: the same bright feel, a jingle into rule one; out at the eyes in the door
s2, e2 = V["L4"]["t"] - .35, TL["EYES"] - .05
b.jingle(s2)
b.two(s2 + .3, e2, ["Fmaj7", "Gm7 C7", "Am7 D7", "Gm7 C7", "F6"], vel=.38, skip=.3)
b.brushes(s2 + .3, e2, vel=.26, fade_in=.2, fade_out=.04)
b.comp(s2 + .5, e2, ["Fmaj7", "Gm7 C7", "F6"], vel=.24, density=.65)

# 3. the musical number on the tape: stopped dead by EJECT
s3, e3 = TL["MUSICAL"] + .3, TL["EJECT"] + .01
b.two(s3, e3, ["F6", "Bb7", "F6", "C7"], vel=.46, skip=.2)
b.brushes(s3, e3, vel=.32, fade_in=.1, fade_out=.01)
b.comp(s3, e3, ["F6", "Bb7", "C7"], vel=.3, density=.8)

# 4. a soft chord under "I liked her!"; out before "Everyone did."
s4, e4 = V["L11"]["t"] - .1, V["L12"]["t"] - .12
b.last_voicing = None
b.chord_hit(s4, "Bbmaj7", 2.4, .2, roll=.06, release=.4)
b.bass_note(s4, "Bb1", 2.2, .28, release=.4)

# 5. the button after the copies line, into the tail
en = TL["BUTTON"]
b.button(en)

TACET = [[e1, s2], [e2, s3], [e3, s4], [e4, en - .02]]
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
