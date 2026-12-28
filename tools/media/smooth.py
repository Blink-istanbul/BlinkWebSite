#!/usr/bin/env python3
"""
Evens out the motion of a generated film and closes its loop.
  python3 tools/media/smooth.py <in.mp4> <out.mp4> [--even] [--light] [--loop first:last]
  python3 tools/media/smooth.py --poster <picture> <film.mp4> <out.png>
Needs ffmpeg and opencv-python (only on the computer that prepares the media, not for the site).

--even  Seedance 2.5 sometimes shows every fourth frame twice, and the frames after it come late. Slow light hides
        that, moving things stutter. The tool measures where in time each frame really stands, puts it there and draws
        the missing moment from its two neighbours.
--light Seedance 2.5 also lets the light rise in stairs, one step for every four frames. A sunrise flickers that way. The
        tool spreads each step over the frames around it. Only the broad light changes, what moves stays as it is.
--loop  Films made with the same first and last picture often jump into that picture in the last moment and out of it
        in the first. The loop keeps only the frames first…last (counted from 0). Over the last second and a quarter
        the picture drifts, too slowly to notice, to where the first frame will pick it up, and in the last frames it
        turns into that frame. The film still starts with it, so the poster fits.
        The first frame is added once more at the end: build.mjs drops it.
The result has 24 even frames a second, 1920 × 1080, 10 bit.

--poster  Moves the main picture onto the first frame of its film, so nothing jumps when the film starts. Place and
          light come from the film, the detail stays that of the picture. 2560 × 1440, for stills.mjs.
"""
import subprocess
import sys
import threading
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

W, H, FPS = 1920, 1080, 24
DRIFT, TURN = 30, 14  # frames before the end of a loop: the picture drifts home, then turns into the first frame
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
own = threading.local()  # OpenCV's flow object can't be shared between threads


def read(path, most=100000):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-frames:v", str(most), "-vf", f"setpts=N/{FPS}/TB,scale={W}:{H}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709", "-r", str(FPS), "-f", "rawvideo", "-pix_fmt", "rgb48le", "-"]
    p, size, out = subprocess.Popen(cmd, stdout=subprocess.PIPE), W * H * 6, []
    while len(b := p.stdout.read(size)) == size:
        out.append(np.frombuffer(b, np.uint16).reshape(H, W, 3))
    p.wait()
    return out


def write(path, frames):
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv", "-an",
           "-c:v", "libx264", "-crf", "9", "-preset", "fast", "-pix_fmt", "yuv420p10le", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.tobytes())
    p.stdin.close()
    assert p.wait() == 0


grey = lambda f: cv2.cvtColor((f >> 8).astype(np.uint8), cv2.COLOR_RGB2GRAY)
at = lambda img, x, y, how=cv2.INTER_LINEAR: cv2.remap(img, x, y, how, borderMode=cv2.BORDER_REFLECT_101)
length = lambda v: np.sqrt((v ** 2).sum(2))
soft = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def flow(a, b):
    if not hasattr(own, "dis"):
        own.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        own.dis.setFinestScale(1)
    return own.dis.calc(a, b, None)


def motion(a, b, *sizes):
    """Motion between two frames, there and back, once for each size of neighbourhood. Only points that can be trusted
    count: those with structure that lead there and back again. They speak for their surroundings."""
    a, b = grey(a), grey(b)
    there, back = flow(a, b), flow(b, a)
    small = lambda x: cv2.resize(x, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    def settle(img, f, r):
        miss = length(f + at(r, XX + f[..., 0], YY + f[..., 1]))
        g = cv2.GaussianBlur(img.astype(np.float32), (0, 0), 1.2)
        edge = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1))
        trust = np.exp(-(miss / 1.2) ** 2) * np.clip(edge / 24, .02, 1)
        t, tv = small(trust), small(f * trust[..., None])
        out = []
        for size in sizes:
            near, far = (cv2.GaussianBlur(t, (0, 0), size * k / 2) for k in (1, 5))
            v, wide = (cv2.GaussianBlur(tv, (0, 0), size * k / 2) for k in (1, 5))
            out.append(cv2.resize((v + .03 * wide / (far + 1e-6)[..., None]) / (near + .03)[..., None], (W, H), interpolation=cv2.INTER_CUBIC))
        return out
    return settle(a, there, back), settle(b, back, there)


def move(img, v, u):
    """The frame with everything carried the share u of the way along v."""
    x, y = XX, YY
    for _ in range(4):
        w = at(v, x, y)
        x, y = XX - u * w[..., 0], YY - u * w[..., 1]
    return at(img, x, y, cv2.INTER_CUBIC).astype(np.float32)


def quarrel(one, two):
    """0…1: where two pictures of the same moment tell different stories, with a soft surround."""
    m = soft(cv2.GaussianBlur(np.abs(one - two).max(2) / 257, (0, 0), 2.5), 9, 20).astype(np.float32)
    return np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((21, 21), np.uint8)), (0, 0), 9), 0, 1)[..., None]


whole = lambda x: np.clip(x, 0, 65535).astype(np.uint16)


def between(a, b, u):
    """The moment u (0…1) between two frames: the nearer one, moved on, in the light of both. Where layers slide over
    each other or something new comes in, the two don't agree. There it moves as one piece, so edges stay whole."""
    ab, ba = motion(a, b, 4, 24)
    ia, ib = move(a, ab[0], u), move(b, ba[0], 1 - u)
    m = quarrel(ia, ib)
    near, (fine, wide), t, far = (a, ab, u, ib) if u < .5 else (b, ba, 1 - u, ia)
    img = move(near, fine * (1 - m) + wide * m, t)
    return whole(img + t * (1 - m) * cv2.GaussianBlur(far - img, (0, 0), 4))


def even(f):
    g = [cv2.resize(grey(x), (W // 2, H // 2), interpolation=cv2.INTER_AREA) for x in f]
    n = len(f)
    d = np.array([cv2.absdiff(a, b).astype(np.float32).mean() for a, b in zip(g, g[1:])])
    around = lambda k: np.median(np.r_[d[max(0, k - 3):k], d[k + 1:k + 4]])
    twice = [k + 1 for k in range(1, n - 2) if around(k) > .12 and d[k] < .45 * around(k)]
    twice = [k for k in twice if any(3 <= abs(k - j) <= 5 for j in twice)]
    steps = lambda a, b: flow(g[a], g[b])
    groups = []
    for i, k in enumerate(twice):
        nxt = twice[i + 1] if i + 1 < len(twice) else k + 4
        a, e = k - 1, min((nxt if 3 <= nxt - k <= 5 else k + 4) - 1, n - 1)
        if e - a < 3:
            continue
        way = steps(a, e)
        size = length(way)
        m = size > np.percentile(size, 70)
        if np.percentile(size, 98) * 2 < .8:
            continue  # nothing moves here
        s = [float((steps(a, j)[m] * way[m]).sum() / (way[m] ** 2).sum()) for j in range(k + 1, e)]
        groups.append((k, a, e, s))
    out, draw = list(f), {}
    for k, a, e, s in groups:
        # One reading alone is noisy: take the middle of the neighbours that stutter in the same rhythm.
        like = [q[3] for q in groups if len(q[3]) == len(s) and q[0] % 4 == k % 4 and abs(q[0] - k) <= 16]
        ok = [q for q in like if all(.03 < v < .97 for v in q) and all(y - x > .12 for x, y in zip(q, q[1:]))]
        s = [float(np.median([q[i] for q in ok])) for i in range(len(s))] if ok else [(i + .9) / (len(s) + 1.9) for i in range(len(s))]
        stand = [(0., a)] + [(v, k + 1 + i) for i, v in enumerate(s)] + [(1., e)]
        for slot in range(a + 1, e):
            t = (slot - a) / (e - a)
            (ta, fa), (tb, fb) = next((p, q) for p, q in zip(stand, stand[1:]) if p[0] <= t <= q[0])
            u = (t - ta) / (tb - ta)
            if u < .12 or u > .88:
                out[slot] = f[fa if u < .12 else fb]
            else:
                draw[slot] = (f[fa], f[fb], u)
    with ThreadPoolExecutor(4) as pool:
        for slot, img in zip(draw, pool.map(lambda q: between(*q), draw.values())):
            out[slot] = img
    print(f"  {len(twice)} repeated frames in {n}, {len(groups)} places evened, {len(draw)} moments drawn")
    return out


def light(f):
    broad = [cv2.GaussianBlur(cv2.resize(x, (W // 4, H // 4), interpolation=cv2.INTER_AREA).astype(np.float32), (0, 0), 7) for x in f]
    def one(k):
        # These weights add up to nothing for anything that repeats every four frames, and leave a steady rise alone.
        d = sum(w * broad[min(max(k + j, 0), len(f) - 1)] for j, w in zip(range(-2, 3), (1, 2, 2, 2, 1))) / 8 - broad[k]
        # More than that is no stair but something passing by. It and its surroundings stay untouched, or it leaves a ghost.
        m = cv2.dilate(soft(np.abs(d).max(2) / 257, 2.5, 4), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (81, 81)))
        d *= 1 - np.clip(cv2.GaussianBlur(m, (0, 0), 12), 0, 1)[..., None]
        return whole(f[k] + cv2.resize(d, (W, H), interpolation=cv2.INTER_CUBIC)), float(np.abs(d).mean() / 257)
    with ThreadPoolExecutor(4) as pool:
        out, by = zip(*pool.map(one, range(len(f))))
    print(f"  light evened by {np.mean(by):.2f} of 255 on average, {max(by):.2f} at most")
    return list(out)


def close(f):
    n = len(f)
    leave = motion(f[0], f[1], 6)[0][0]
    def before(j):
        """What the film would have shown j frames before its first one, so that it arrives in motion."""
        return whole(move(f[0], leave, float(-4 * (1 - np.exp(-j / 4)))))
    with ThreadPoolExecutor(4) as pool:
        last, first = n - 1, n - DRIFT
        # How far the end stands from there, in large pieces: small ones would fold cloth. Then back through the drift step by step.
        away = motion(f[last], before(1), 24)[0][0]
        far = np.percentile(length(away), 98)
        ways, steps = {last: away}, pool.map(lambda i: motion(f[i], f[i + 1], 24)[0][0], range(last - 1, first - 1, -1))
        for i, v in zip(range(last - 1, first - 1, -1), steps):
            away = ways[i] = at(away, XX + v[..., 0], YY + v[..., 1])
        def seam(i):
            img = whole(move(f[i], ways[i], float(soft((i - first + 1) / (DRIFT + 1), 0, 1))))
            t = (i - (n - TURN) + 1) / (TURN + 1)
            if t <= 0:
                return img, 0
            new = before(n - i)
            there, back = motion(img, new, 8)
            w = float(soft(t, 0, 1))
            ia, ib = move(img, there[0], w), move(new, back[0], 1 - w)
            m = quarrel(ia, ib)  # what doesn't fit changes as late as it can, when both are closest
            w = w * (1 - m) + float(soft(t, .6, 1)) * m
            return whole(ia * (1 - w) + ib * w), float(m.mean() * 100)
        end = list(pool.map(seam, range(first, n)))
    print(f"  loop of {n} frames ({n / FPS:.2f} s); the end stood {far:.1f} px away, at most {max(e[1] for e in end):.1f} % of the picture did not fit")
    return f[:first] + [e[0] for e in end] + [f[0]]


def poster(picture, film, out, w=2560, h=1440):
    img, first = cv2.imdecode(np.fromfile(picture, np.uint8), cv2.IMREAD_COLOR)[..., ::-1], read(film, 1)[0]
    a, b = img.shape[:2]
    cw, ch = min(b, round(a * 16 / 9)), min(a, round(b * 9 / 16))  # the same crop as in stills.mjs
    img = cv2.resize(img[(a - ch) // 2:(a + ch) // 2, (b - cw) // 2:(b + cw) // 2], (w, h), interpolation=cv2.INTER_AREA if cw > w else cv2.INTER_CUBIC).astype(np.float32)
    small = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_AREA)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    way, now = np.zeros((H, W, 2), np.float32), img
    for size in (40, 16, 6):
        v = motion(first, whole(small(now) * 257), size)[0][0]
        way = v + at(way, XX + v[..., 0], YY + v[..., 1])
        big = cv2.resize(way, (w, h), interpolation=cv2.INTER_CUBIC) * (w / W)
        now = at(img, x + big[..., 0], y + big[..., 1], cv2.INTER_CUBIC)
    broad = lambda q: cv2.GaussianBlur(q, (0, 0), 14)
    goal = first.astype(np.float32) / 257
    now = np.clip(now + cv2.resize(broad(goal) - broad(small(now)), (w, h), interpolation=cv2.INTER_CUBIC), 0, 255)
    cv2.imencode(".png", np.round(now[..., ::-1]).astype(np.uint8))[1].tofile(out)
    print(f"{out}: mean difference to the first frame {np.abs(small(img) - goal).mean():.2f} → {np.abs(small(now) - goal).mean():.2f}")


if __name__ == "__main__":
    if sys.argv[1] == "--poster":
        sys.exit(poster(*sys.argv[2:5]))
    src, dst = sys.argv[1:3]
    frames = read(src)
    print(f"{src.split('/')[-1]}: {len(frames)} frames")
    loop = [int(v) for v in sys.argv[sys.argv.index("--loop") + 1].split(":")] if "--loop" in sys.argv else None
    if loop:
        frames = frames[loop[0]:loop[1] + 1]
    if "--even" in sys.argv:
        frames = even(frames)
    if "--light" in sys.argv:
        frames = light(frames)
    if loop:
        frames = close(frames)
    write(dst, frames)
