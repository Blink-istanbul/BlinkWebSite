from bl import *

def animate_mesh(o, build):
    """Rebuild vertex positions every frame: build(frame) -> flat list of coords."""
    def h(scene, dg=None):
        co = build(scene.frame_current + scene.frame_subframe)
        o.data.vertices.foreach_set("co", co); o.data.update()
    bpy.app.handlers.frame_change_pre.append(h)
    return h

def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# -------------------------------------------------------------- 02 BEYOND GRAVITY
def car_shroud(m, z0=.55, nu=900, nv=170):
    L, W = 4.9, 2.0
    def top(x, y):
        body = .62 + .22 * smooth(-2.5, -1.5, x) - .05 * smooth(.2, 2.4, x) - .28 * smooth(1.7, 2.6, x) - .2 * smooth(-2.0, -2.6, x)
        cab = smooth(-2.05, -.75, x) * (1 - smooth(.35, 1.65, x))
        side = 1 - smooth(.42, .96, abs(y))
        return body + .56 * cab * side - .10 * smooth(.6, 1.0, abs(y))
    def build(f):
        t = f / 24
        co = []
        for i in range(nu):
            u = i / nu; a = u * 2 * math.pi
            ca, sa = math.cos(a), math.sin(a)
            ex = 2 / 3.6
            px, py = L / 2 * math.copysign(abs(ca) ** ex, ca), W / 2 * math.copysign(abs(sa) ** ex, sa)
            s = u * 13.6
            fold = .55 * math.sin(s * 4.1 + .8 * math.sin(s * 1.3)) + .35 * math.sin(s * 7.7 + 1.1 + t * .8) + .25 * math.sin(s * 2.2 + 2.0 - t * .5)
            nl = math.hypot(px / L, py / W) or 1; nx, ny = px / L / nl, py / W / nl
            for j in range(nv):
                v = j / (nv - 1)
                if v < .5:
                    r = v / .5; x, y = px * r, py * r
                    z = top(x, y) + .008 * math.sin(x * 9 + y * 5) * r
                else:
                    k = (v - .5) / .5
                    drop = top(px, py) * k * 1.05
                    amp = .19 * k ** 1.15
                    out = .05 * math.sin(k * 1.5) + amp * (fold + .9) + .10 * k * k
                    x, y = px + nx * out, py + ny * out
                    z = top(px, py) - drop + .03 * k * math.sin(s * 3 + t)
                co += (x, y, z + z0)
        return co
    co = build(1); verts = [tuple(co[k:k + 3]) for k in range(0, len(co), 3)]
    faces = [(i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + j + 1, i * nv + j + 1) for i in range(nu) for j in range(nv - 1)]
    o = mesh(verts, faces, m, "Shroud"); return o, build

def car(mode):
    reset((.35, .36, .38), .5); look("Medium High Contrast")
    fl = mat("Floor", (.42, .425, .44), .32); bump(fl, 60, .03, 3, .004)
    cyc = [(-40 + 80 * i / 1, y, z) for i in range(2) for y, z in [(-14, 0), (5, 0)] + [(5 + 4 * math.sin(a / 12 * math.pi / 2), 4 - 4 * math.cos(a / 12 * math.pi / 2)) for a in range(1, 13)] + [(9, 12)]]
    n = len(cyc) // 2
    mesh(cyc, [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)], fl, "Cyc")
    satin = mat("Satin", (.74, .74, .76), .28, sheen=.4, aniso=.5, coat=.25, coat_rough=.25)
    o, build = car_shroud(satin)
    area((0, .4, 5.2), (0, 0, 0), 6.4, 520, (1, 1, 1), 1.1)
    area((-7, -3, 2.6), (0, 0, .8), 1, 260, (1, .93, .86), 5)
    area((9, 6, 6), (0, 0, .8), 2, 420, (.82, .9, 1), 5)
    glow = box((3.6, 1.1, .01), (0, 0, .5), emission("Under", (1, .16, .01), 5))
    cam, tgt = camera((-4.4, -11.5, 1.9), (.5, 0, 1.05), 62, 4, (0, -1, 1))
    if mode == "test": render("t_car", 768, 330, 40)
    elif mode == "still":
        render("car-hero", 2520, 1080, 200)
        cam.location = (-6.8, -4.6, 1.5); tgt.location = (-.9, 0, 1.15); cam.data.lens = 70; cam.data.dof.focus_distance = 6.6; render("car-detail", 1200, 1500, 180)
        cam.location = (0, -.6, 11); tgt.location = (0, 0, 0); cam.data.lens = 58; cam.data.dof.focus_distance = 9.6; render("car-top", 1400, 1400, 180)
    else:
        animate_mesh(o, build)
        key(cam, "location", [(1, (-7.2, -8.6, 1.5)), (84, (-4.6, -10.2, 1.9))], interp="LINEAR"); tgt.location = (0, 0, 1.1)
        key(glow, "scale", [(1, (1, 1, 1)), (84, (1.1, 1.1, 1))]); sequence("car", 84)

# -------------------------------------------------------------- 03 BORN TO MOVE
def track(mode):
    reset(); look("Medium High Contrast")
    sky_gradient((.62, .42, .30), (.16, .33, .56), 1.0, (.78, .66, .56), (.5, .74))
    red = mat("Track", (.40, .055, .02), .82); bump(red, 90, .5, 5, .02); noise_color(red, (.36, .045, .016), (.50, .085, .032), 1.2, 6)
    white = mat("Line", (.86, .84, .8), .6)
    R = 4.2
    def path(t):
        if t < .42: return Vector((0, -16 + t / .42 * 22, 0)), Vector((0, 0, 1)), 0
        if t < .86:
            a = (t - .42) / .44 * 2 * math.pi
            return Vector((0, 6 + R * math.sin(a), R - R * math.cos(a))), Vector((0, -math.sin(a), math.cos(a))), a / (2 * math.pi)
        return Vector((0, 6 + (t - .86) / .14 * 26, 0)), Vector((0, 0, 1)), 1
    def ribbon(x0, x1, lift, m, nm):
        def fn(u, v):
            p, nrm, k = path(v); sh = -5.6 * smooth(0, 1, k)
            x = x0 + (x1 - x0) * u + sh
            q = p + nrm * lift
            return (x, q.y, q.z)
        return grid_fn(fn, 14 if x1 - x0 > 1 else 2, 520, m, name=nm)
    w = 5.0
    ribbon(-w / 2, w / 2, 0, red, "Track"); 
    under = ribbon(-w / 2, w / 2, -.14, mat("Under", (.75, .70, .64), .7), "Under")
    for s in (-1, 1): 
        ribbon(s * w / 2 - .02, s * w / 2 + .02, -.07, mat("Edge", (.75, .70, .64), .7), "E")
    for i in range(6): 
        x = -w / 2 + .12 + i * (w - .24) / 5; ribbon(x - .035, x + .035, .008, white, "L")
    for i in range(5): text(str(i + 1), .62, (-w / 2 + .12 + (i + .5) * (w - .24) / 5, -7.3, .012), (0, 0, 0), white)
    box((w - .24, .07, .004), (0, -6.7, .012), white)
    g = mat("Ground", (.66, .52, .42), .95); bump(g, 3, .4, 6, .06); plane(400, (0, 0, -.34), g)
    sun((-.75, .38, -.34), 5.2, (1, .74, .5), .8)
    cam, tgt = camera((-1.5, -13.2, 1.05), (-1.0, 6, 3.9), 30, 5.6, (0, 0, 1))
    if mode == "test": render("t_track", 768, 432, 40)
    elif mode == "still":
        render("track-hero", 2400, 1350, 160)
        cam.location = (9, -4, 2.4); tgt.location = (-2.6, 5.6, 4.0); cam.data.lens = 34; render("track-tall", 1200, 1500, 160)
        cam.location = (.4, -9.2, .32); tgt.location = (0, -5, .2); cam.data.lens = 48; cam.data.dof.aperture_fstop = 1.8; cam.data.dof.focus_distance = 2.4; render("track-detail", 1400, 1400, 160)
    else:
        key(cam, "location", [(1, (-1.7, -15, .7)), (84, (-1.2, -9.5, 1.25))], interp="LINEAR"); sequence("track", 84)

# -------------------------------------------------------------- 06 FUTURE SKIN
def skin(mode):
    reset((.75, .60, .52), .55); look("Base Contrast")
    sk = mat("Skin", (.72, .40, .29), .36, sss=1, sss_radius=(1, .28, .14), sss_scale=.16, coat=.22, coat_rough=.24)
    bump(sk, 26, .10, 8, .02, "voronoi"); bump(sk, 70, .07, 4, .006)
    def hz(x, y): return .62 * math.exp(-((x + 1.9) ** 2 / 3.2 + (y - .6) ** 2 / 5)) + .5 * math.exp(-((x - 2.6) ** 2 / 2.6 + (y - 2.1) ** 2 / 3)) - .10 * math.exp(-(x ** 2 + y ** 2) / .9) + .05 * math.sin(x * 1.3 + y)
    grid_fn(lambda u, v: ((u - .5) * 12, (v - .4) * 10, hz((u - .5) * 12, (v - .4) * 10)), 420, 360, sk)
    gel = mat("Gel", (1, .95, .9), .0, trans=1, ior=1.38, coat=.4)
    def drop(x, y, r, sq=.62, m=gel):
        o = ball(r, (x, y, hz(x, y) + r * sq * .52), m, 96); o.scale = (1, 1, sq); o.visible_shadow = False; return o
    random.seed(5); d0 = drop(.15, .1, .5, .7)
    for i in range(46):
        x, y = random.gauss(.4, 1.5), random.gauss(.1, 1.0)
        if math.hypot(x - .15, y - .1) < .68: continue
        drop(x, y, random.random() ** 2.6 * .2 + .02, random.uniform(.5, .72))
    area((-4, 3.4, 4.4), (0, 0, 0), 1.6, 480, (1, .95, .9), 3)
    area((4.5, -1, 3), (0, 0, 0), 1.2, 150, (1, .72, .58), 3)
    area((0, 6, 2), (0, 0, .2), 5, 170, (1, .82, .76), 1)
    cam, tgt = camera((.3, -5.4, 2.0), (.75, .3, .32), 72, 2.0, (.15, -.2, .35))
    if mode == "test": render("t_skin", 768, 432, 40)
    elif mode == "still":
        render("skin-hero", 2400, 1350, 180)
        cam.location = (-.9, -2.7, 1.6); tgt.location = (.12, .1, .26); cam.data.lens = 80; cam.data.dof.focus_distance = 2.95; render("skin-detail", 1400, 1400, 180)
        cam.location = (1.6, -4.6, 3.3); tgt.location = (.2, .5, .1); cam.data.lens = 64; cam.data.dof.focus_distance = 5.4; render("skin-tall", 1200, 1500, 180)
    else:
        key(d0, "scale", [(1, (.25, .25, .2)), (30, (1.06, 1.06, .66)), (48, (1, 1, .72)), (84, (1.03, 1.03, .69))])
        key(cam, "location", [(1, (-.7, -5.0, 1.8)), (84, (.9, -4.6, 1.9))], interp="LINEAR"); tgt.location = (.3, .2, .3); sequence("skin", 84)

# -------------------------------------------------------------- 07 A SECOND FOREVER
def watch(mode):
    reset((.004, .007, .011)); look("High Contrast")
    st = mat("Steel", (.62, .64, .67), .13, metal=1); br = mat("Brushed", (.5, .52, .55), .3, metal=1, aniso=.8)
    dial = mat("Dial", (.012, .05, .075), .3, metal=.9, aniso=.85, coat=.7, coat_rough=.02)
    lum = mat("Lume", (.9, .88, .82), .4)
    cyl(2.0, .08, (0, 0, 0), dial, .005, 256)
    cyl(2.32, .5, (0, 0, -.22), br, .05, 256)
    lathe([(2.0, .04), (2.03, .2), (2.1, .26), (2.3, .28), (2.42, .2), (2.46, .02), (2.4, -.1)], m=st, steps=256)
    for i in range(60):
        a = math.radians(i * 6); big = i % 5 == 0
        if big:
            ln = .5 if i % 15 == 0 else .34
            r = 1.56 - (ln - .34) / 2
            box((.075, ln, .07), (r * math.sin(a), r * math.cos(a), .075), st, .012, (0, 0, -a), 3)
            box((.03, ln - .08, .01), (r * math.sin(a), r * math.cos(a), .113), lum, 0, (0, 0, -a))
        r = 1.87; box((.014 if not big else .03, .09, .006), (r * math.sin(a), r * math.cos(a), .044), lum, 0, (0, 0, -a))
    def hand(w, l, z, ang, m, tail=.3):
        o = mesh([(-w / 2, -tail, 0), (w / 2, -tail, 0), (w * .5, l * .86, 0), (0, l, 0), (-w * .5, l * .86, 0), (-w / 2, -tail, .025), (w / 2, -tail, .025), (w * .5, l * .86, .025), (0, l, .025), (-w * .5, l * .86, .025), (0, -tail, .05), (0, l * .93, .05)],
                 [(4, 3, 2, 1, 0), (0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9), (5, 6, 10), (6, 7, 11, 10), (7, 8, 11), (8, 9, 11), (9, 5, 10, 11)], m, "Hand", (0, 0, z), False)
        o.rotation_euler[2] = -math.radians(ang); return o
    hand(.16, 1.02, .13, 304, st); hand(.12, 1.52, .19, 48, st)
    sec = hand(.035, 1.78, .25, 168, mat("Sec", (1, .1, .0), .35, coat=.5), .5); cyl(.1, .14, (0, 0, .22), st, .02, 96); cyl(.045, .18, (0, 0, .24), mat("Pin", (1, .1, 0), .35), .01, 64)
    cyl(.24, .34, (2.62, 0, -.1), br, .04, 64, (0, math.radians(90), 0))
    area((-3.6, 3.2, 1.1), (0, 0, 0), .5, 170, (1, .72, .45), 3.5)
    area((3.5, 3.5, 3.4), (0, 0, 0), 1.6, 160, (.62, .82, 1), 3)
    area((0, -4, 4), (0, 0, 0), 3, 40, (.7, .85, 1), .5)
    cam, tgt = camera((-.3, -3.5, 1.5), (.35, .15, .05), 60, 2.8, (.1, -.35, .15))
    if mode == "test": render("t_watch", 768, 330, 48)
    elif mode == "still":
        render("watch-hero", 2520, 1080, 220)
        cam.location = (0, -.4, 8.6); tgt.location = (0, 0, 0); cam.data.lens = 62; cam.data.dof.focus_distance = 8.5; render("watch-top", 1400, 1400, 200)
        cam.location = (1.7, -2.6, .75); tgt.location = (.1, .5, .1); cam.data.lens = 72; cam.data.dof.focus_distance = 2.6; render("watch-tall", 1200, 1500, 200)
    else:
        key(sec, "rotation_euler", [(1, (0, 0, -math.radians(150))), (40, (0, 0, -math.radians(171))), (52, (0, 0, -math.radians(172))), (84, (0, 0, -math.radians(196)))])
        key(cam, "location", [(1, (-1.4, -3.3, 1.1)), (84, (.6, -3.6, 1.6))], interp="LINEAR"); sequence("watch", 84)

run({"car": car, "track": track, "skin": skin, "watch": watch})
