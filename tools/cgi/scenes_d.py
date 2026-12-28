from scenes_lib import *
import scenes_c as C

def bottle(loc, sx, sy, h, col, m_glass, cap):
    x, y, z = loc; liq = mat("L", col, 0, trans=1, ior=1.36, emit=col, emit_strength=.10)
    prism(sx, sy, .04, z, z + h, m_glass, .015, 5, (x, y, 0)); prism(sx * .84, sy * .72, .03, z + .06, z + h * random.uniform(.55, .9), liq, .008, 5, (x, y, 0))
    cyl(sx * .16, .08, (x, y, z + h + .04), mat("Co", (.9, .6, .38), .15, metal=1), .004, 48)
    k = random.random()
    if k < .5: prism(sx * .46, sy * .5, .015, z + h + .08, z + h + .08 + sx * .5, cap, .006, 5, (x, y, 0))
    elif k < .8: cyl(sx * .24, sx * .62, (x, y, z + h + .08 + sx * .31), cap, .01, 64)
    else: ball(sx * .3, (x, y, z + h + .08 + sx * .26), cap, 48)

# 1 — gravity disappeared
def lab_gravity(mode):
    reset((.02, .022, .026)); look("Medium High Contrast")
    wall = mat("Wall", (.36, .37, .38), .9); bump(wall, 8, .08, 8, .02); wood = mat("Wood", (.16, .06, .022), .42, coat=.25); noise_color(wood, (.09, .032, .012), (.22, .085, .03), 2, 8, stretch=(1, 14, 1))
    flo = mat("FloorW", (.13, .055, .024), .35, coat=.3); noise_color(flo, (.08, .032, .014), (.19, .08, .035), 1.4, 8, stretch=(12, .7, 1))
    box((9, 9, .1), (0, 0, -.05), flo); box((9, .1, 6), (0, 4.5, 3), wall); box((.1, 9, 6), (4.5, 0, 3), wall); box((9, 9, .1), (0, 0, 6.05), wall)
    for z in (.55, 5.4): box((.1, 9, 1.1 if z < 1 else 1.4), (-4.5, 0, z), wall)
    for y in (-3.6, -.2, 3.6): box((.1, 1.2 if abs(y) > 1 else .4, 6), (-4.5, y, 3), wall)
    objs = []
    def grp(loc, rot, parts):
        r = empty(loc); r.rotation_euler = rot
        for p in parts: p.parent = r
        objs.append(r); return r
    leg = lambda x, y, h, z: cyl(.035, h, (x, y, z), wood, .006, 32)
    grp((-.2, 1.0, 2.35), (.32, .22, .5), [cyl(1.05, .06, (0, 0, .7), wood, .02)] + [leg(.6 * math.cos(a), .6 * math.sin(a), .74, .33) for a in (.8, 2.37, 3.94, 5.5)])
    def chair(): return [box((.5, .5, .05), (0, 0, .45), wood, .015), box((.5, .05, .34), (0, .23, .92), wood, .015)] + [leg(a, b, .45, .22) for a in (-.2, .2) for b in (-.2, .2)] + [leg(a, .23, .6, .75) for a in (-.2, .2)]
    grp((-2.0, 1.3, 1.5), (-.6, .5, .9), chair()); grp((1.9, 1.6, 3.4), (.9, -.7, 2.2), chair())
    ce = mat("Cer", (.86, .84, .80), .2, coat=.6)
    cup = lathe([(0, 0), (.16, 0), (.2, .05), (.24, .3), (.22, .3), (.18, .06), (0, .05)], m=ce, steps=96); grp((.5, .1, 3.55), (1.9, .4, 0), [cup, torus(.09, .022, (.27, 0, .17), ce, (math.radians(90), 0, 0), 64, 16)])
    cof = mat("Cof", (.035, .010, .003), .02, coat=1)
    for p, r in (((.62, -.22, 3.18), .13), ((.86, -.4, 2.98), .075), ((.44, -.42, 2.92), .05), ((1.02, -.2, 3.3), .04)):
        b = ball(r, p, cof, 64); displace(b, .16, r * .5); objs.append(b)
    wat = mat("Wat", (1, 1, 1), 0, trans=1, ior=1.33)
    for p, r in (((-1.0, -.3, 2.2), .24), ((-1.38, -.1, 2.62), .1), ((-.72, -.6, 1.85), .07), ((-1.2, -.7, 1.75), .045), ((.2, -.8, 1.6), .05)):
        b = ball(r, p, wat, 96); displace(b, .3, r * .55); objs.append(b)
    og = mat("Or", (1, .16, .008), .42, sss=.3, sss_scale=.05); bump(og, 40, .15, 2, .01, "voronoi")
    for p in ((1.35, .2, 2.0), (-.35, .2, 1.35), (-2.4, .4, 3.5)): objs.append(ball(.13, p, og, 48))
    pg = mat("Pg", (.86, .82, .74), .8)
    for i in range(9): 
        o = grid_fn(lambda u, v: ((u - .5) * .42, (v - .5) * .58, .06 * math.sin(u * 4 + i)), 12, 8, pg); o.location = (random.uniform(.9, 2.6), random.uniform(.2, 2.6), random.uniform(1.0, 4.4)); o.rotation_euler = [random.random() * 6 for _ in range(3)]; objs.append(o)
    area((-6.4, .6, 4.2), (0, 1.2, 1.8), 3.4, 3600, (1, .78, .54), 4.0); fog(.02, 9, (1, .92, .82), .4, (0, 0, 3), 6)
    area((1, -6, 4), (0, 1, 2.2), 3, 90, (.7, .82, 1))
    cam, tgt = camera((.6, -6.4, 2.3), (0, 1, 2.5), 27, 5, (0, .2, 2.5))
    if mode == "test": render("t_lab1", 640, 360, 32)
    elif mode == "still": render("lab-gravity", 2400, 1350, 180); cam.location = (.9, -2.9, 2.7); tgt.location = (.2, .8, 2.9); render("lab-gravity-tall", 1200, 1500, 160)
    else:
        for i, o in enumerate(objs):
            z = o.location[2]; r = tuple(o.rotation_euler); key(o, "location", [(1, z - .12), (84, z + .16)], 2, "LINEAR"); key(o, "rotation_euler", [(1, r), (84, tuple(a + .22 * (1 if (i + k) % 2 else -1) for k, a in enumerate(r)))], interp="LINEAR")
        key(cam, "location", [(1, (.2, -6.6, 2.2)), (84, (.9, -5.6, 2.5))], interp="LINEAR"); sequence("lab-gravity", 84)

# 2 — a perfume that built a city
def lab_city(mode):
    reset(); look("Medium High Contrast"); sky_gradient((.62, .17, .05), (.03, .035, .07), .55, (.26, .09, .07), (.5, .74)); random.seed(21)
    gl = mat("G", (1, .97, .94), .02, trans=1, ior=1.45); cap = mat("Cap", (.02, .02, .022), .15, coat=1)
    cols = [(1, .22, .04), (1, .42, .12), (1, .10, .03), (.95, .62, .35), (.85, .75, .62)]
    for i in range(-7, 8):
        for j in range(0, 11):
            if i == 0: continue
            d = math.hypot(i * .8, j - 4); h = max(.5, 3.6 * math.exp(-(d / 3.6) ** 2) * random.uniform(.55, 1.25) + random.uniform(.3, 1.0))
            bottle((i * 1.12 + random.uniform(-.12, .12), j * 1.5, 0), random.uniform(.55, .85), random.uniform(.45, .75), h, random.choice(cols), gl, cap)
    fl = mat("St", (.012, .012, .015), .12, coat=1); bump(fl, 3, .04, 4, .01); plane(200, (0, 0, 0), fl)
    for i in range(150):
        s = random.choice((-1, 1)); ball(.018, (s * .10 + random.uniform(-.02, .02), random.uniform(-4, 18), .05), emission("Car", (1, .72, .42) if s > 0 else (1, .05, .02), 60), 8)
    ball(3.0, (0, 60, 5.4), emission("Sn", (1, .26, .05), 9), 64); area((0, 22, 7), (0, 5, 1), 12, 5200, (1, .34, .12)); area((-9, -3, 7), (0, 5, 1), 5, 700, (.6, .75, 1))
    fog(.022, 80, (1, .72, .55), .5, (0, 25, 3), 9)
    cam, tgt = camera((0, -6.4, 1.5), (0, 8, 2.2), 34)
    if mode == "test": render("t_lab2", 640, 360, 32)
    elif mode == "still": render("lab-city", 2400, 1350, 180); cam.location = (1.9, -3.2, 3.2); tgt.location = (-.6, 6, 1.6); render("lab-city-tall", 1200, 1500, 160)

# 3 — chocolate had its own planet
def lab_planet(mode):
    reset((.0008, .0008, .0012)); look("High Contrast")
    ch = mat("Ch", (.040, .012, .0045), .26, coat=.5, coat_rough=.15); bump(ch, 3, .35, 8, .06)
    # molten rivers: emission in the cracks
    nt = ch.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); v = nt.nodes.new("ShaderNodeTexVoronoi"); v.feature = "DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value = .62; ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 1.6; mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "VECTOR"; mx.inputs[0].default_value = .22
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"]); nt.links.new(tc.outputs["Object"], mx.inputs[4]); nt.links.new(ns.outputs[1], mx.inputs[5]); nt.links.new(mx.outputs[1], v.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = 0; r.color_ramp.elements[0].color = (1, 1, 1, 1); r.color_ramp.elements[1].position = .05; r.color_ramp.elements[1].color = (0, 0, 0, 1); nt.links.new(v.outputs[0], r.inputs[0])
    ml = nt.nodes.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = 1.4; nt.links.new(r.outputs[0], ml.inputs[0]); bsdf(ch).inputs["Emission Color"].default_value = (1, .14, .008, 1); nt.links.new(ml.outputs[0], bsdf(ch).inputs["Emission Strength"])
    p = ball(8, (0, 6, -8.6), ch, 420); displace(p, 2.2, .7); displace(p, .6, .18)
    m = ball(1.15, (3.0, 9, 3.3), mat("Wh", (.78, .62, .42), .45, sss=.4), 128); displace(m, .6, .12); m2 = ball(.34, (-3.6, 7, 3.9), ch, 64)
    random.seed(2); st = emission("St", (1, .9, .8), 5)
    for i in range(240): ball(random.uniform(.02, .07), (random.uniform(-60, 60), 90, random.uniform(-10, 44)), st, 6)
    dust = mat("D", (.10, .032, .012), .5)
    for i in range(700):
        a = random.uniform(-1.3, 1.3); rr = random.gauss(11.2, .5); o = ball(random.random() ** 4 * .09 + .008, (rr * math.sin(a), 6 + rr * math.cos(a) * .5, 1.3 + rr * .10 * math.sin(a) + random.gauss(0, .05)), dust, 8)
    area((-9, 0, 7), (0, 4, 0), 3, 1500, (1, .84, .70)); area((9, 16, 5), (0, 5, 0), 5, 4200, (1, .30, .08))
    cam, tgt = camera((-.4, -6.0, 2.2), (.7, 6, .55), 32)
    if mode == "test": render("t_lab3", 640, 360, 32)
    elif mode == "still": render("lab-planet", 2400, 1350, 180); cam.location = (2.2, -4.4, 2.2); tgt.location = (1.9, 8, 1.7); render("lab-planet-tall", 1200, 1500, 160)

# 4 — sneakers that stop time: the splash stays, the runner is already gone
def lab_time(mode):
    reset((.003, .004, .006)); look("High Contrast"); random.seed(9)
    asp = mat("As", (.022, .024, .028), .32, coat=.7, coat_rough=.08); bump(asp, 22, .5, 6, .02); plane(80, (0, 0, 0), asp); wl = mat("WL", (.8, .78, .74), .5); box((.12, 60, .004), (-1.55, 10, .003), wl); box((.12, 60, .004), (2.2, 10, .003), wl)
    wat = mat("W", (1, 1, 1), 0, trans=1, ior=1.33)
    def crown(cx, cy, s, n=17):
        ph = random.random() * 6
        def fn(u, v):
            a = u * 2 * math.pi; l = .5 + .5 * math.cos(a * n + 1.1 * math.sin(a * 3 + ph)); ht = (.30 + .55 * l * (.6 + .4 * math.sin(a * 2 + ph))) * s; r = (.52 + .42 * v ** 1.5 + .06 * l * v) * s
            return (cx + r * math.cos(a) * 1.0, cy + r * math.sin(a) * 1.75, ht * v + .004)
        o = grid_fn(fn, 520, 40, wat, True); so = o.modifiers.new("S", "SOLIDIFY"); so.thickness = .05 * s; subsurf(o, 1); displace(o, .34 * s, .30 * s, depth=2); displace(o, .12 * s, .07 * s, depth=2)
        for q in range(n):
            a = (q + random.uniform(-.2, .2)) / n * 6.283; r = random.uniform(.96, 1.12) * s; hh = random.uniform(.55, 1.0) * s; ball(random.uniform(.035, .075) * s, (cx + r * math.cos(a), cy + r * math.sin(a) * 1.7, hh), wat, 32)
        for i in range(int(260 * s)):
            a = random.random() * 6.283; k = random.random(); r = (.95 + k * 1.2) * s; ball((random.random() ** 3 * .055 + .008) * s, (cx + r * math.cos(a), cy + r * math.sin(a) * 1.6, (.35 + random.gauss(.55, .35) * (1 - .4 * k)) * s + .05), wat, 24)
    crown(0, 0, 1.0); crown(.55, 3.6, .8, 15); crown(-.1, 7.6, .62, 13); crown(.5, 12, .45, 11)
    area((-4.5, 3, 3.6), (0, 1, .3), .8, 900, (.72, .86, 1), 4); area((4.5, 5, 2.6), (0, 1, .3), .6, 900, (1, .34, .10), 4); area((0, 20, 6), (0, 4, .4), 6, 2400, (.55, .72, 1), 2); area((0, -4, 3), (0, 0, .4), .5, 26, (1, 1, 1))
    fog(.014, 60, (.75, .85, 1), .4, (0, 20, 4), 12)
    cam, tgt = camera((-.7, -5.0, .62), (.35, 1.2, .72), 40, 2.8, (0, -.6, .5))
    if mode == "test": render("t_lab4", 640, 360, 32)
    elif mode == "still": render("lab-time", 2400, 1350, 200); cam.location = (.4, -4.2, .5); tgt.location = (.1, .4, .62); cam.data.lens = 48; render("lab-time-tall", 1200, 1500, 180)

# 5 — coffee woke up the world
def lab_coffee(mode):
    reset(); look("High Contrast"); sky_gradient((.95, .28, .05), (.02, .028, .05), .55, (.42, .12, .05), (.5, .72)); random.seed(14)
    bm = mat("Bean", (.055, .017, .006), .36, coat=.45, coat_rough=.22); bump(bm, 5, .28, 7, .03)
    def bean(loc, s, rot):
        def fn(u, v):
            a = u * 2 * math.pi; t = v * math.pi; x = math.sin(t) * math.cos(a); y = math.sin(t) * math.sin(a); z = math.cos(t)
            zz = y * .72 if y < 0 else y * .52; g = math.exp(-((x + .09 * math.sin(z * 3.2)) / .075) ** 2) * (1 if y > 0 else 0) * math.sin(t) ** .5
            return (x * .78, z * 1.12, zz - .26 * g)
        o = grid_fn(fn, 200, 120, bm, True, "Bean"); o.location = loc; o.scale = (s,) * 3; o.rotation_euler = rot; return o
    base = bean((0, 0, 0), 1, (0, 0, 0)); base.location = (0, 0, -90)
    def inst(loc, s, rot): o = bpy.data.objects.new("B", base.data); o.location = loc; o.scale = (s,) * 3; o.rotation_euler = rot; bpy.context.collection.objects.link(o)
    for i in range(520):
        y = random.uniform(-1.5, 44); x = random.uniform(-26, 26); 
        if abs(x - 1.2 * math.sin(y * .3)) < 1.0 + y * .03: continue
        s = random.uniform(.7, 1.25) * (1 + y * .035); inst((x, y, random.uniform(-.35, .2) * s), s, (random.uniform(-.5, .5), random.uniform(-.5, .5), random.random() * 6.28))
    inst((-3.6, 15, 1.0), 3.8, (.5, .35, .7)); inst((5.4, 22, 1.6), 5.0, (.3, -.3, -.5))
    for i in range(130):
        y = random.uniform(-3, 40); s = random.choice((-1, 1)); ball(.02 + y * .0012, (1.2 * math.sin(y * .3) + s * .16, y, .07), emission("Cr", (1, .75, .42) if s > 0 else (1, .06, .02), 70), 8)
    rd = mat("Rd", (.02, .012, .010), .5); plane(200, (0, 60, 0), rd)
    ball(4.2, (.6, 80, 7.0), emission("Sun", (1, .34, .07), 14), 64); area((0, 46, 10), (0, 8, 0), 16, 16000, (1, .42, .14)); area((-10, -6, 9), (0, 6, 0), 5, 700, (.6, .74, 1))
    fog(.016, 130, (1, .66, .42), .6, (0, 50, 4), 11)
    cam, tgt = camera((.3, -5.6, 2.3), (.3, 12, 1.9), 34, 8, (0, 3, 0))
    if mode == "test": render("t_lab5", 640, 360, 32)
    elif mode == "still": render("lab-coffee", 2400, 1350, 180); cam.location = (-1.6, -2.4, 1.5); tgt.location = (1.4, 12, 2.6); render("lab-coffee-tall", 1200, 1500, 160)

# 6 — water had a memory
def lab_water(mode):
    reset((.004, .006, .009)); look("High Contrast")
    wat = mat("W", (.90, .97, 1), 0, trans=1, ior=1.33); S = 1.0
    def top(x, y): r = math.hypot(x - .1, y); return S + .045 * math.sin(r * 17) * math.exp(-r * 1.5)
    n = 220
    def fn(u, v): return (-1 + 2 * u, -1 + 2 * v, top(-1 + 2 * u, -1 + 2 * v))
    N = n; verts = [fn(i / (N - 1), j / (N - 1)) for i in range(N) for j in range(N)]; faces = [(i * N + j, (i + 1) * N + j, (i + 1) * N + j + 1, i * N + j + 1) for i in range(N - 1) for j in range(N - 1)]
    rim = [i * N for i in range(N)] + [(N - 1) * N + j for j in range(1, N)] + [i * N + N - 1 for i in range(N - 2, -1, -1)] + [j for j in range(N - 2, 0, -1)]
    b0 = len(verts); verts += [(verts[k][0], verts[k][1], -1) for k in rim]; K = len(rim); faces += [(rim[k], b0 + k, b0 + (k + 1) % K, rim[(k + 1) % K]) for k in range(K)] + [tuple(b0 + k for k in range(K - 1, -1, -1))]
    c = mesh(verts, faces, wat, "Cube", (0, 0, 1.35), True); e = c.modifiers.new("E", "EDGE_SPLIT"); e.split_angle = math.radians(50)
    pap = mat("Paper", (.95, .88, .76), .8, sss=.3, sss_scale=.05, emit=(1, .60, .26), emit_strength=.35); b = paper_boat(pap); b.location = (.1, 0, 1.0); b.scale = (.55,) * 3; b.rotation_euler = (.15, -.3, .6)
    random.seed(3); air = mat("Air", (1, 1, 1), 0, trans=1, ior=.752)
    for i in range(60): ball(random.random() ** 2 * .035 + .006, (random.uniform(-.7, .7), random.uniform(-.7, .7), random.uniform(.6, 2.1)), air, 20)
    fl = mat("Fl", (.014, .017, .022), .05, coat=1); bump(fl, 1.6, .06, 4, .02); plane(80, (0, 0, 0), fl)
    area((-5, 1, 6), (0, 0, 1.3), .7, 420, (.66, .84, 1), 3); area((5.5, 1, 6), (0, 0, 1.3), .5, 330, (1, .46, .18), 3); halo((1.2, 7, 1.7), 16, (.03, .20, .55), 1.7, (.17, .30, .3)); area((0, 0, 6), (0, 0, 1), 1.5, 160, (.9, .95, 1))
    cam, tgt = camera((-2.6, -7.4, 2.5), (.55, 0, 1.35), 50, 4, (0, -.6, 1.4))
    if mode == "test": render("t_lab6", 640, 360, 48)
    elif mode == "still": render("lab-water", 2400, 1350, 220); cam.location = (-1.7, -5.6, 2.9); tgt.location = (.05, 0, 1.4); render("lab-water-tall", 1200, 1500, 200)

# 7 — fashion on Mars
def lab_mars(mode):
    reset(); look("Medium High Contrast"); sky_gradient((.46, .24, .16), (.07, .08, .12), .75, (.30, .22, .22), (.5, .80))
    sand = mat("Sand", (.34, .10, .035), .95); bump(sand, 1.6, .5, 3, .08, stretch=(1, 6, 1)); bump(sand, 50, .25, 3, .01); g = plane(220, (0, 60, 0), sand, cuts=320); displace(g, 9, 1.6); displace(g, 2.5, .25)
    cols = [(.80, .74, .66), (1, .13, .005), (.035, .035, .04), (.80, .74, .66), (1, .13, .005), (.035, .035, .04), (.80, .74, .66)]
    for i, c in enumerate(cols):
        m = mat("C%d" % i, c, .65, sheen=.5); r, up = cloaked((-3.9 + i * 1.55, i * 1.75, -.12), 1.95, m, train=4.2 if i == 1 else 0, turn=-.25 if i != 1 else 0); up(8 + i * 9)
    for i in range(16): o = ball(random.uniform(.15, .9), (random.uniform(-22, 26), random.uniform(9, 40), -.1), sand, 32); displace(o, .5, .5); o.scale[2] = .6
    ball(2.6, (15, 100, 15), emission("BS", (.55, .78, 1), 11), 64); halo((15.2, 106, 15.2), 60, (.20, .42, .85), 1.2, (.05, .05, .05), 2.6); sun((-.16, -.95, -.2), 3.0, (.72, .86, 1), 1); sun((.75, .5, -.35), 1.9, (1, .62, .40), 3)
    cam, tgt = camera((2.2, -9.0, 1.1), (1.2, 6, 1.9), 34)
    if mode == "test": render("t_lab7", 640, 360, 32)
    elif mode == "still": render("lab-mars", 2400, 1350, 170); cam.location = (-1.4, -5.0, 1.2); tgt.location = (-1.6, 5, 1.7); cam.data.lens = 40; render("lab-mars-tall", 1200, 1500, 160)

# 8 — a burger was a blockbuster
def lab_burger(mode):
    reset(); look("High Contrast"); sky_gradient((.10, .055, .06), (.008, .012, .026), .9, (.045, .035, .05), (.5, .72)); random.seed(17)
    burger((0, 26, 1.0), 4.0); blk = mat("Bd", (.012, .013, .017), .4)
    for i in range(150):
        y = random.uniform(5, 40); x = random.uniform(-32, 32); hgt = random.uniform(1.2, 5.2) * (1 if abs(x) > 8 else .42); w = random.uniform(.9, 2.2)
        if abs(x) < 7.4 and y > 18: continue
        if abs(x) < .9: continue
        box((w, w, hgt), (x, y, hgt / 2), blk)
        for _ in range(int(hgt * 5)):
            c = random.choice([(1, .55, .2), (1, .72, .42), (.7, .82, 1)]); box((.07, .02, .10), (x + random.uniform(-.45, .45) * w, y - w / 2 - .012, random.uniform(.2, hgt - .15)), emission("Win", c, random.uniform(3, 12)))
    plane(200, (0, 40, 0), mat("Str", (.012, .013, .016), .14, coat=1))
    for i in range(150):
        s = random.choice((-1, 1)); ball(.035, (s * .22 + random.uniform(-.06, .06), random.uniform(-4, 24), .08), emission("Car", (1, .8, .55) if s < 0 else (1, .05, .02), 40), 8)
    for x, t in ((-13, (-2, 26, 11)), (12, (3, 26, 10)), (-5.5, (1, 27, 13)), (6.5, (-1, 27, 12))): spot((x, 11, .5), t, 26000, 9, .25, (.80, .88, 1), .15)
    area((-14, 6, 5), (0, 26, 7), 5, 6500, (1, .48, .16)); area((14, 36, 16), (0, 26, 8), 8, 14000, (.42, .60, 1)); area((0, 10, 1), (0, 26, 6), 6, 2200, (1, .50, .2))
    fog(.010, 120, (.8, .85, 1), .35, (0, 45, 12), 30)
    cam, tgt = camera((0, -7.2, 1.0), (0, 26, 6.7), 31)
    if mode == "test": render("t_lab8", 640, 360, 32)
    elif mode == "still": render("lab-burger", 2400, 1350, 180); cam.location = (2.4, -1, .8); tgt.location = (-.6, 26, 7.6); cam.data.lens = 28; render("lab-burger-tall", 1200, 1500, 170)

run({"gravity": lab_gravity, "city": lab_city, "planet": lab_planet, "time": lab_time, "coffee": lab_coffee, "water": lab_water, "mars": lab_mars, "burger": lab_burger})
