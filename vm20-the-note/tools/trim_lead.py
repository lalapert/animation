"""Cut the silence before the first word of a take so the episode's first word lands early (PRODUCTION.md item 14: within 0.3 s).
  python3 tools/trim_lead.py L1 0.12      # keep 0.12 s before the first word; once per take (the json records it)
Shifts the take's character and word timings and updates durations.json.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "voice", "out")
k, keep = sys.argv[1], float(sys.argv[2])
jp, mp = os.path.join(OUT, k + ".json"), os.path.join(OUT, k + ".mp3")
d = json.load(open(jp))
cut = round(d["words"][0]["t0"] - keep, 3)
if d.get("trimmed") or cut <= 0.01:
    print(k, "already trimmed" if d.get("trimmed") else "nothing to trim"); sys.exit(0)
tmp = mp + ".tmp.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(cut), "-i", mp, "-c:a", "libmp3lame", "-b:a", "192k", tmp], check=True)
os.replace(tmp, mp)
d["chars"] = [[c, round(max(0, a - cut), 3), round(max(0, b - cut), 3)] for c, a, b in d["chars"]]
d["words"] = [{**w, "t0": round(w["t0"] - cut, 3), "t1": round(w["t1"] - cut, 3)} for w in d["words"]]
d["trimmed"] = cut
json.dump(d, open(jp, "w"), ensure_ascii=False)
dp = os.path.join(OUT, "durations.json"); du = json.load(open(dp))
du[k] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp], capture_output=True, text=True, check=True).stdout)
json.dump(du, open(dp, "w"), indent=1)
print(k, "trimmed", cut, "s; first word now at", d["words"][0]["t0"])
