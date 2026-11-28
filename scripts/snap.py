#!/usr/bin/env python3
"""Snap rough clip ranges onto sentence pauses and trim dead air.

usage: snap.py silences.txt plans.json [source-video] > projects.json
       snap.py --test

plans.json: {"video_name": [[from, to], [from, to, "keep"], ...]}  (seconds)
  "keep" leaves the inside of a range untouched (a silence that is the joke).

Rules (learned the hard way, see SKILL.md):
  - an edge only moves into a pause of >= 0.9 s, and keeps 0.25 s of it
  - an edge with no such pause nearby is reported on stderr, never guessed
  - inside a range only dead air >= 2 s is trimmed, down to 0.6 s
Snapping is a first pass. Slice-transcribe every edge afterwards.
"""
import json, sys

EDGE_PAUSE, EDGE_KEEP, WINDOW = 0.9, 0.25, 6.0
DEAD_AIR, DEAD_KEEP = 2.0, 0.3


def load(path):
    out, cur = [], None
    for line in open(path):
        k, v = line.split()
        if k == "S":
            cur = float(v)
        elif cur is not None:
            out.append((cur, float(v)))
            cur = None
    return out


def snap(t, sil, start):
    """Nearest pause >= EDGE_PAUSE within WINDOW of t. Returns (time, found)."""
    c = [(s, e) for s, e in sil if e - s >= EDGE_PAUSE and s - WINDOW <= t <= e + WINDOW]
    if not c:
        return t, False
    s, e = min(c, key=lambda p: abs((p[1] if start else p[0]) - t))
    return (e - EDGE_KEEP if start else s + EDGE_KEEP), True


def tighten(a, b, sil):
    out = []
    for s, e in sil:
        if s > a and e < b and e - s >= DEAD_AIR:
            out.append([a, s + DEAD_KEEP])
            a = e - DEAD_KEEP
    return out + [[a, b]]


def build(plans, sil, warn=lambda m: print(m, file=sys.stderr)):
    res = {}
    for name, ranges in plans.items():
        clips = []
        for r in ranges:
            a, ok_a = snap(r[0], sil, True)
            b, ok_b = snap(r[1], sil, False)
            if not ok_a:
                warn(f"{name}: no sentence pause near start {r[0]}, check by hand")
            if not ok_b:
                warn(f"{name}: no sentence pause near end {r[1]}, check by hand")
            clips += [[a, b]] if len(r) > 2 else tighten(a, b, sil)
        res[name] = [[round(a, 3), round(b, 3)] for a, b in clips]
    return res


def test():
    sil = [(9.0, 10.0), (14.0, 14.5), (20.0, 23.0), (30.0, 31.2)]
    r = build({"v": [[10.3, 29.5]]}, sil, warn=lambda m: None)["v"]
    assert r == [[9.75, 20.3], [22.7, 30.25]], r      # edges in pauses, dead air cut to 0.6 s
    assert build({"v": [[10.3, 29.5, "keep"]]}, sil)["v"] == [[9.75, 30.25]]
    w = []
    build({"v": [[100, 200]]}, sil, warn=w.append)
    assert len(w) == 2                                 # both edges reported, not guessed
    print("ok")


if __name__ == "__main__":
    if sys.argv[1:] == ["--test"]:
        test()
    else:
        sil, plans = load(sys.argv[1]), json.load(open(sys.argv[2]))
        src = sys.argv[3] if len(sys.argv) > 3 else "SOURCE"
        out = {}
        for name, clips in build(plans, sil).items():
            t = sum(b - a for a, b in clips)
            print(f"{name}: {len(clips)} clips, {int(t // 60)}:{t % 60:04.1f}", file=sys.stderr)
            # mockingbird project.json: plain clips, no captions, look skipped
            out[name] = {"version": 1, "captions": None, "look": {"skipped": True},
                         "clips": [{"id": f"c{i + 1}", "path": src, "from": a, "to": b}
                                   for i, (a, b) in enumerate(clips)],
                         "texts": [], "inserts": [], "audio": []}
        json.dump(out, sys.stdout, indent=1)
