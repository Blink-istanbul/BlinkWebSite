from bl import *

def rounded_rect(w, d, r, n=10):
    pts = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def prism(w, d, r, z0, z1, m, bev=0.02, n=10, loc=(0, 0, 0)):
    p = rounded_rect(w, d, r, n); k = len(p)
    v = [(x, y, z0) for x, y in p] + [(x, y, z1) for x, y in p]
    f = [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [tuple(reversed(range(k))), tuple(range(k, 2 * k))]
    o = mesh(v, f, m, "Prism", loc)
    if bev: bevel(o, bev, 5, 40)
    return o

def figure(loc, h, m):
    """Tiny human silhouette for scale."""
    x, y, z = loc
    b = lathe([(0, 0), (.09, 0), (.10, .25), (.15, .48), (.19, .70), (.17, .80), (.06, .84), (.05, .87), (0, .88)], m=m, steps=16)
    b.location = loc; b.scale = (h, h * .7, h); ball(.075 * h, (x, y, z + .93 * h), m, 12)

def burger(loc, scale=1.0, seed=3):
    random.seed(seed); root = empty(loc, "Burger"); objs = []
    bun = mat("Bun", (.62, .235, .05), .38, sss=.35, sss_radius=(1, .4, .15), sss_scale=.12, coat=.35, coat_rough=.2); noise_color(bun, (.44, .125, .022), (.74, .32, .08), 1.1, 6, .3, .7); bump(bun, 24, .06, 6, .01)
    crumb = mat("Crumb", (.86, .62, .34), .9, sss=.4, sss_scale=.05); patty = mat("Patty", (.085, .026, .010), .45, coat=.35, coat_rough=.3); bump(patty, 7, .9, 8, .09); bump(patty, 30, .5, 4, .02)
    cheese = mat("Cheese", (1, .36, .02), .28, sss=.7, sss_radius=(1, .5, .1), sss_scale=.15, coat=.3)
    let = mat("Lettuce", (.20, .42, .05), .4, sss=.5, sss_radius=(.4, 1, .2), sss_scale=.05, coat=.3); tom = mat("Tomato", (.72, .035, .012), .16, sss=.5, sss_radius=(1, .2, .1), sss_scale=.1, coat=.8); on = mat("Onion", (.86, .72, .82), .2, trans=.4, coat=.5)
    objs.append(lathe([(0, 0), (1.3, 0), (1.46, .08), (1.5, .24), (1.44, .38), (1.36, .42), (0, .42)], m=bun, steps=200))
    def disc(r, z, th, m, wob, nw, droop=0.0, ruff=0.0):
        ph = random.random() * 6
        def fn(u, v):
            a = u * 2 * math.pi; k = v; rr = r * (1 + wob * math.sin(a * 3 + ph) * .6 + wob * .5 * math.sin(a * 7 + ph * 2)) * k
            return (rr * math.cos(a), rr * math.sin(a), z - droop * max(0, k - .8) / .2 * (.6 + .4 * math.sin(a * 4 + ph)) + ruff * max(0, k - .62) / .38 * math.sin(a * nw + 2.2 * math.sin(a * 5 + ph)))
        o = grid_fn(fn, 420, 60, m, True); s = o.modifiers.new("So", "SOLIDIFY"); s.thickness = th; objs.append(o); return o
    disc(1.62, .52, .02, let, .04, 23, .06, .10); disc(1.55, .57, .02, let, .05, 19, 0, .09)
    def pat(z):
        o = lathe([(0, z), (1.3, z), (1.5, z + .07), (1.54, z + .2), (1.48, z + .34), (1.3, z + .40), (0, z + .40)], m=patty, steps=240); subsurf(o, 1); displace(o, .16, .10); displace(o, .5, .08); objs.append(o)
    def che(z):
        def fn(u, v):
            x, y = (u - .5) * 2.75, (v - .5) * 2.75; r = math.hypot(x, y); dr = max(0, r - 1.42); return (x * (1 - .12 * dr), y * (1 - .12 * dr), z - min(.62, dr * 1.15))
        o = grid_fn(fn, 90, 90, cheese); s = o.modifiers.new("So", "SOLIDIFY"); s.thickness = .05; subsurf(o, 1); o.rotation_euler[2] = random.random(); objs.append(o)
    pat(.62); che(1.07); pat(1.12); che(1.57)
    for i in range(4):
        a = i * 1.57 + .5; objs.append(cyl(.74, .11, (.72 * math.cos(a), .72 * math.sin(a), 1.68), tom, .03, 96))
    for i in range(3): objs.append(torus(.72 - i * .1, .04, (.5 * math.cos(i * 2.1), .5 * math.sin(i * 2.1), 1.79), on))
    disc(1.6, 1.86, .02, let, .05, 21, .02, .09)
    objs.append(lathe([(0, 1.9), (1.4, 1.9), (1.52, 1.97), (1.6, 2.12), (1.58, 2.34), (1.42, 2.66), (1.1, 2.92), (.7, 3.07), (.3, 3.13), (0, 3.14)], m=bun, steps=200))
    seed_m = mat("Seed", (.92, .78, .52), .4, sss=.3, sss_scale=.02)
    for i in range(190):
        a = random.random() * 6.283; t = random.random() ** .62 * 1.18; rr = 1.55 * math.sin(t); zz = 2.12 + 1.02 * math.cos(t) 
        o = ball(.045, (rr * math.cos(a), rr * math.sin(a), zz + .0), seed_m, 12); o.scale = (.75, 1.35, .5); n = Vector((rr * math.cos(a) / 2.4, rr * math.sin(a) / 2.4, math.cos(t) / 1.05)); o.rotation_euler = n.to_track_quat("Z", "Y").to_euler(); o.rotation_euler.rotate_axis("Z", random.random() * 6); objs.append(o)
    for o in objs: o.parent = root
    root.scale = (scale,) * 3; return root

def cloaked(loc, h, m, train=6.0, ground=None, turn=0.0):
    """Hooded figure seen from behind, with an optional wind-blown train. Returns (root, update(frame))."""
    root = empty(loc, "Cloak"); root.rotation_euler[2] = turn
    prof = [(0, .40), (.06, .375), (.14, .345), (.25, .31), (.40, .275), (.58, .25), (.72, .235), (.79, .205), (.835, .135), (.87, .118), (.91, .128), (.95, .108), (.98, .062), (1.0, 0)]
    def rad(t):
        for (a, ra), (b, rb) in zip(prof, prof[1:]):
            if a <= t <= b: k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return ra + (rb - ra) * k
        return 0
    def fn(u, v):
        a = u * 2 * math.pi; f = max(0, 1 - v / .85); fold = f * (.045 * math.sin(a * 9 + 1.9 * math.sin(a * 2 + 1)) + .035 * math.sin(a * 16 + 2.4 * math.sin(a * 3))); r = (rad(v) + fold * .8) * h * .62
        lean = .05 * h * v; return (r * math.cos(a) * 1.08 + lean * .3, r * math.sin(a) * .86 - .02 * h, v * h)
    b = grid_fn(fn, 260, 160, m, True); b.parent = root
    if not train: return root, (lambda f: None)
    NU, NV = 220, 60
    def pos(f):
        t = f / 24; co = []
        for i in range(NU):
            u = i / (NU - 1); s = u * train; wv = u ** .8
            for j in range(NV):
                v = j / (NV - 1) - .5; w = h * (.20 + .26 * u) * v * 2 * .7
                x = .12 + s * .92 ; y = .06 + .55 * wv * math.sin(s * .55 - t * 1.6) + w * .45
                z = h * .80 - s * .02 + 1.05 * wv * math.sin(s * .62 - t * 2.1 + .4) * .55 + w * .85 + .13 * wv * math.sin(s * 2.6 - t * 5 + v * 7) + .5 * wv
                z -= .30 * (1 - math.exp(-s * .9)) ; co += (x, y, z)
        return co
    co = pos(20); v = [tuple(co[k:k + 3]) for k in range(0, len(co), 3)]
    tr = mesh(v, [(i * NV + j, (i + 1) * NV + j, (i + 1) * NV + j + 1, i * NV + j + 1) for i in range(NU - 1) for j in range(NV - 1)], m, "Train"); tr.parent = root
    def upd(f): tr.data.vertices.foreach_set("co", pos(f)); tr.data.update()
    return root, upd

def paper_boat(m):
    L, B, H = 1.0, .30, .34
    v = [(-L, 0, H * 1.25), (L, 0, H * 1.25), (0, -B, H * .82), (0, B, H * .82), (-L * .52, 0, 0), (L * .52, 0, 0), (0, 0, H * 2.35), (-.40, 0, H * .72), (.40, 0, H * .72), (0, -B * .42, H * .5), (0, B * .42, H * .5)]
    f = [(0, 2, 4), (2, 5, 4), (2, 1, 5), (0, 4, 3), (3, 4, 5), (3, 5, 1), (6, 7, 9), (6, 9, 8), (6, 10, 7), (6, 8, 10)]
    o = mesh(v, f, m, "Boat", smooth=False); s = o.modifiers.new("So", "SOLIDIFY"); s.thickness = .012; return o
