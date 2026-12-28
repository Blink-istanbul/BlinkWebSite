from bl import *
from scenes_lib import *

# -------------------------------------------------------------- 08 BIGGER THAN HUNGER
def hunger(mode):
    reset(); look("Medium High Contrast")
    sky_gradient((.95, .42, .08), (.30, .10, .05), .75, (.98, .55, .16), (.5, .70))
    g = mat("Sand", (.40, .17, .06), .95); bump(g, 1.2, .5, 8, .2); o = plane(300, (0, 0, 0), g, cuts=200); displace(o, 6, .9); 
    burger((0, 6, -.15), 2.3)
    sun((.25, -.9, -.22), 4.2, (1, .62, .28), .8)
    area((-9, -6, 6), (0, 6, 4), 6, 2600, (1, .75, .5))
    area((0, 16, 6), (0, 6, 3), 8, 5200, (1, .5, .16))
    random.seed(8); dark = mat("Fig", (.02, .012, .01), .8)
    for i in range(34):
        x = random.gauss(0, 5.2); y = random.uniform(-7.5, -1.5); figure((x, y, .02), .33 * random.uniform(.88, 1.06), dark)
    fog(.012, 90, (1, .62, .32), .55, (0, 20, 5), 24)
    cam, tgt = camera((0, -17.5, 1.0), (0, 6, 3.5), 44)
    if mode == "test": render("t_hunger", 768, 432, 40)
    elif mode == "still":
        render("hunger-hero", 2400, 1350, 160)
        cam.location = (-6, -9, .8); tgt.location = (0, 6, 4.1); cam.data.lens = 34; render("hunger-tall", 1200, 1500, 160)
        cam.location = (3.4, -6.0, 5.2); tgt.location = (.4, 6, 3.5); cam.data.lens = 62; render("hunger-detail", 1400, 1400, 160)
    else:
        key(cam, "location", [(1, (-1.6, -19.5, .7)), (84, (1.0, -16.0, 1.5))], interp="LINEAR"); sequence("hunger", 84)

# -------------------------------------------------------------- 09 AFTER EARTH
def dunes(m, seed=2, amp=3.0):
    random.seed(seed); ph = [random.random() * 6.28 for _ in range(9)]
    def h(x, y):
        a = .55 * math.sin(.10 * x + .16 * y + ph[0] + 1.1 * math.sin(.05 * x + ph[1])) + .30 * math.sin(.21 * x - .13 * y + ph[2] + .7 * math.sin(.1 * y + ph[3])) + .16 * math.sin(.35 * y + .12 * x + ph[4])
        ridge = max(0.0, 1 - abs(a)); return amp * (ridge ** 2.2) - .9
    grid_fn(lambda u, v: ((u - .5) * 130, -16 + v * 130, h((u - .5) * 130, -16 + v * 130)), 620, 620, m)
    return h

def afterearth(mode):
    reset(); look("Medium High Contrast")
    sky_gradient((.50, .25, .15), (.06, .07, .11), .8, (.34, .25, .25), (.5, .80))
    sand = mat("Sand", (.36, .11, .038), .95); bump(sand, 1.6, .5, 3, .08, stretch=(1, 6, 1)); bump(sand, 55, .25, 3, .01)
    g = plane(260, (0, 70, 0), sand, cuts=420); displace(g, 11, 2.6); displace(g, 3, .3)
    sun((-.10, -.95, -.17), 3.2, (.72, .86, 1), 1.0); sun((.8, .5, -.35), 2.0, (1, .60, .38), 3)
    bs = ball(2.8, (17, 110, 17), emission("BlueSun", (.55, .78, 1), 11), 64); halo((17.2, 116, 17.4), 60, (.20, .42, .85), 1.2, (.045, .045, .045), 2.6)
    cl = mat("Cloak", (.82, .75, .66), .7, sheen=.6); bump(cl, 60, .1, 3, .003)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    def gz(x, y): hit = bpy.context.scene.ray_cast(dg, Vector((x, y, 30)), Vector((0, 0, -1))); return hit[1].z if hit[0] else 0
    px, py = -1.3, 1.0; z = gz(px, py)
    root, train = cloaked((px, py, z - .08), 1.95, cl, train=8.0)
    def at(x, y, up): return (x, y, max(gz(x, y) + up, z + up * .6))
    cam, tgt = camera(at(.2, -9.6, 1.0), (.9, 6, z + 1.75), 40, 5.6, (px, py, z + 1))
    if mode == "test": train(20); render("t_afterearth", 768, 330, 40)
    elif mode == "still":
        train(20); render("afterearth-hero", 2520, 1080, 180)
        cam.location = at(px - 2.0, py - 12.5, 1.2); tgt.location = (px + 1.5, py, z + 2.3); cam.data.lens = 56; cam.data.dof.focus_distance = 12.6; render("afterearth-tall", 1200, 1500, 180)
        cam.location = (px + 7, py - 9, z + 6.0); tgt.location = (px + 2.2, py + 1, z + .3); cam.data.lens = 46; cam.data.dof.focus_distance = 12; render("afterearth-wide", 1920, 1080, 160)
    else:
        bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: train(sc.frame_current))
        key(cam, "location", [(1, at(2.2, -10.6, .9)), (84, at(-.6, -8.8, 1.2))], interp="LINEAR"); sequence("afterearth", 84)

# -------------------------------------------------------------- 10 TOMORROW IN YOUR HANDS
def device(mode):
    reset((.004, .0045, .006)); look("High Contrast")
    fl = mat("Mirror", (.012, .012, .014), .07, coat=1, coat_rough=.04); bump(fl, 2.2, .05, 4, .02); plane(60, (0, 0, 0), fl)
    fr = mat("Ti", (.36, .35, .34), .24, metal=1); glass = mat("ScreenG", (.004, .004, .005), .03, coat=1)
    root = empty((0, 0, 1.62), "Dev")
    def slab(w, h, r, y0, y1, m, bev):
        o = prism(w, h, r, y0, y1, m, bev, 16); o.rotation_euler = (math.radians(90), 0, 0); o.parent = root; return o
    slab(1.5, 3.1, .24, -.055, .055, fr, .022); slab(1.45, 3.05, .215, .05, .062, glass, .006)
    # screen: an eye opening — two arcs with a horizon of light
    em = bpy.data.materials.new("Scr"); em.use_nodes = True; nt = em.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sp.inputs[0])
    def M(op, a, b=None):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = op
        for k, q in enumerate((a, b)):
            if q is None: continue
            if isinstance(q, (int, float)): n.inputs[k].default_value = q
            else: nt.links.new(q, n.inputs[k])
        return n.outputs[0]
    X, Y = sp.outputs[0], sp.outputs[1]
    x2 = M("MULTIPLY", X, X); lid = M("SUBTRACT", .52, M("MULTIPLY", x2, 1.05)); d = M("SUBTRACT", M("ABSOLUTE", Y), lid)
    line = M("POWER", M("SUBTRACT", 1, M("MINIMUM", M("MULTIPLY", M("ABSOLUTE", d), 1.15), 1)), 34)
    ins = M("MULTIPLY", M("LESS_THAN", d, 0), M("POWER", M("SUBTRACT", 1, M("MINIMUM", M("MULTIPLY", M("SQRT", M("ADD", x2, M("MULTIPLY", Y, Y))), 1.5), 1)), 2.6))
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (1, .06, 0, 1); ramp.color_ramp.elements[1].color = (1, .82, .62, 1); ramp.color_ramp.elements[1].position = .85
    tot = M("ADD", line, M("MULTIPLY", ins, 1.2)); nt.links.new(tot, ramp.inputs[0])
    e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(ramp.outputs[0], e.inputs[0]); nt.links.new(M("MULTIPLY", tot, 3.2), e.inputs[1])
    ou = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], ou.inputs[0])
    slab(1.40, 3.0, .195, .0625, .0632, em, 0)
    root.rotation_euler = (0, 0, math.radians(-24))
    area((-4.2, 1.5, 3), (0, 0, 1.6), .35, 210, (.82, .9, 1), 5); area((3.6, 1.8, 2.4), (0, 0, 1.6), .25, 200, (1, .92, .84), 5); area((0, -2, 6), (0, 0, 1.6), 2.4, 60, (.8, .88, 1), .6)
    fog(.0022, 40, (.8, .86, 1), .3, (0, 10, 5), 14)
    cam, tgt = camera((-.6, -13.6, 1.35), (1.75, 0, 1.55), 56, 2.8, (0, 0, 1.6))
    if mode == "test": render("t_device", 768, 330, 48)
    elif mode == "still":
        render("device-hero", 2520, 1080, 200)
        cam.location = (.4, -8.4, 1.0); tgt.location = (0, 0, 1.6); cam.data.lens = 58; cam.data.dof.focus_distance = 8.4; render("device-tall", 1200, 1500, 200)
        root.rotation_euler = (0, 0, math.radians(-62)); cam.location = (-1.8, -3.6, 2.4); tgt.location = (.1, 0, 2.3); cam.data.lens = 72; cam.data.dof.focus_distance = 4.0; render("device-detail", 1400, 1400, 200)
    else:
        key(root, "rotation_euler", [(1, (0, 0, math.radians(-78))), (84, (0, 0, math.radians(12)))]); key(cam, "location", [(1, (0, -8.6, 1.2)), (84, (0, -7.6, 1.45))], interp="LINEAR"); tgt.location = (0, 0, 1.58)
        sequence("device", 84)

# -------------------------------------------------------------- 11 SOMEWHERE ELSE
def elsewhere(mode):
    reset(); look("Medium High Contrast")
    sky_gradient((.98, .52, .30), (.16, .34, .62), .62, (.86, .62, .50), (.5, .80))
    pl = mat("Plaster", (.80, .48, .34), .9); bump(pl, 5, .12, 8, .03); bump(pl, 70, .08, 3, .004)
    pl2 = mat("Plaster2", (.90, .74, .62), .9); bump(pl2, 6, .1, 8, .03)
    def arch_wall(y, w, h, aw, ah, d, m, x=0):
        n = 40; pts = [(-aw / 2, 0)] + [(-aw / 2 * math.cos(math.pi * i / n), ah - aw / 2 + aw / 2 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(aw / 2, 0)]
        out = [(-w / 2, 0)] + [(-w / 2 + w * i / n, h) for i in range(n + 1)] + [(w / 2, 0)]
        k = len(pts); v = [(x + a, y, b) for a, b in pts] + [(x + a, y, b) for a, b in out] + [(x + a, y + d, b) for a, b in pts] + [(x + a, y + d, b) for a, b in out]
        f = []
        for i in range(k - 1):
            f += [(i, i + 1, k + i + 1, k + i), (2 * k + i, 3 * k + i, 3 * k + i + 1, 2 * k + i + 1), (i, 2 * k + i, 2 * k + i + 1, i + 1), (k + i, k + i + 1, 3 * k + i + 1, 3 * k + i)]
        f += [(k, 3 * k, 2 * k, 0), (k - 1, 3 * k - 1, 4 * k - 1, 2 * k - 1)]
        return mesh(v, f, m, "Arch", smooth=False)
    for i in range(5): arch_wall(1.5 + i * 3.1, 26 if i == 0 else 9.2 - i * .1, 5.6 - i * .28, 4.2 - i * .34, 4.6 - i * .32, .75, pl if i % 2 == 0 else pl2)
    wat = mat("Water", (.12, .52, .60), .015, trans=.72, ior=1.33); bump(wat, 1.5, .10, 3, .05); 
    pool = plane(240, (0, 100, .0), wat); floor = plane(240, (0, 100, -1.1), mat("Bed", (.16, .50, .54), .9))
    for s in (-1, 1): box((3.0, 22, .5), (s * 4.0, 5, .05), pl2, .03)
    st = []
    for i in range(7): st.append(box((2.6 - i * .02, .42, .2 + i * .2), (2.0, 21 + i * .42, (.2 + i * .2) / 2 - .1), pl2, .012))
    for q in st: q.hide_render = True
    moon = ball(5.0, (.6, 88, 9.4), mat("Moon", (.95, .88, .80), .95, emit=(1, .82, .68), emit_strength=1.6), 128); bump(moon.data.materials[0], 1.2, .4, 8, .3); noise_color(moon.data.materials[0], (.80, .66, .56), (.98, .92, .85), .28, 8, .4, .62)
    ball(.42, (-.95, 6.2, .3), mat("Orb", (1, .16, .01), .35, sss=.2), 96)
    sun((.62, .62, -.42), 6.2, (1, .66, .40), .7)
    cam, tgt = camera((-.35, -7.8, 1.45), (.2, 6, 2.25), 32)
    if mode == "test": render("t_elsewhere", 768, 432, 40)
    elif mode == "still":
        render("elsewhere-hero", 2400, 1350, 170)
        cam.location = (-1.1, -2.2, 1.2); tgt.location = (.5, 9, 2.5); cam.data.lens = 34; render("elsewhere-tall", 1200, 1500, 170)
        
        for q in st: q.hide_render = False
        cam.location = (.0, 12.4, 1.3); tgt.location = (1.2, 30, 3.4); cam.data.lens = 38; render("elsewhere-square", 1400, 1400, 170)
    else:
        key(cam, "location", [(1, (-.6, -8.4, 1.3)), (84, (-.1, -4.6, 1.5))], interp="LINEAR"); sequence("elsewhere", 84)

# -------------------------------------------------------------- 12 THE LITTLE THINGS
def little(mode):
    reset((.006, .010, .018)); look("High Contrast")
    asp = mat("Asphalt", (.018, .02, .024), .5); bump(asp, 26, .7, 6, .03); plane(60, (0, 0, -.06), asp, cuts=4)
    wt = mat("Puddle", (.006, .008, .012), .02, coat=1, coat_rough=.0, spec=.8)
    T = [0.0]
    def wz(x, y, t):
        r = math.hypot(x - .25, y + .05); z = .010 * math.sin(r * 22 - t * 6.5) * math.exp(-r * 1.15)
        for cx, cy, p in ((1.7, 1.2, 0), (-1.8, .7, 2.1), (.9, -1.1, 4.0), (-1.0, 2.4, 1.0)):
            q = math.hypot(x - cx, y - cy); ph = (t * 1.5 + p) % 3.2; z += .008 * math.sin(q * 40 - ph * 26) * math.exp(-((q - ph * .5) / .16) ** 2) * math.exp(-ph * .8)
        return z
    NU, NV = 420, 420
    def pos(t): 
        co = []
        for i in range(NU):
            for j in range(NV):
                a = i / NU * 2 * math.pi; rr = (j / (NV - 1)) ** .8 * (3.6 + .5 * math.sin(a * 3 + 1) + .3 * math.sin(a * 5)); x, y = rr * math.cos(a), rr * math.sin(a) * .9 + .5; co += (x, y, wz(x, y, t))
        return co
    co = pos(1); v = [tuple(co[k:k + 3]) for k in range(0, len(co), 3)]
    pud = mesh(v, [(i * NV + j, ((i + 1) % NU) * NV + j, ((i + 1) % NU) * NV + j + 1, i * NV + j + 1) for i in range(NU) for j in range(NV - 1)], wt, "Pud")
    pap = mat("Paper", (.92, .87, .78), .8, sss=.35, sss_radius=(1, .7, .4), sss_scale=.05); bump(pap, 30, .06, 4, .004)
    boat = paper_boat(pap); boat.location = (.25, -.05, .02); boat.scale = (.62,) * 3; boat.rotation_euler = (0, .05, math.radians(28))
    candle = bpy.data.lights.new("C", "POINT"); candle.energy = 13; candle.color = (1, .50, .16); candle.shadow_soft_size = .05; co_ = bpy.data.objects.new("C", candle); co_.location = (.25, -.05, .24); bpy.context.collection.objects.link(co_)
    random.seed(12)
    for i in range(95):
        c = random.choice([(1, .36, .06), (1, .55, .2), (1, .72, .42), (.42, .62, 1), (1, .12, .04)]); ball(random.uniform(.03, .09), (random.gauss(0, 7), random.uniform(10, 24), abs(random.gauss(1.7, 1.9)) + .15), emission("B", c, random.uniform(18, 70)), 16)
    area((-2.6, 2.6, 3), (0, 0, 0), .6, 60, (.5, .7, 1), 3); area((2, -3, 2.4), (0, 0, .1), .8, 14, (1, .6, .3))
    cam, tgt = camera((-.35, -3.3, .46), (.45, .2, .36), 62, 1.6, (.25, -.12, .15))
    if mode == "test": render("t_little", 768, 432, 48)
    elif mode == "still":
        render("little-hero", 2400, 1350, 200)
        cam.location = (1.3, -2.1, 1.7); tgt.location = (.25, .05, .06); cam.data.lens = 56; cam.data.dof.focus_distance = 2.9; render("little-square", 1400, 1400, 180)
        cam.location = (.1, -2.5, .30); tgt.location = (.26, .2, .40); cam.data.lens = 60; cam.data.dof.focus_distance = 2.4; render("little-tall", 1200, 1500, 180)
    else:
        def h(sc, dg=None):
            t = sc.frame_current / 24; pud.data.vertices.foreach_set("co", pos(t + 1)); pud.data.update(); boat.location[2] = .02 + .012 * math.sin(t * 2.2); boat.rotation_euler[1] = .05 * math.sin(t * 1.8)
        bpy.app.handlers.frame_change_pre.append(h)
        key(cam, "location", [(1, (-.7, -3.5, .42)), (84, (.1, -3.0, .5))], interp="LINEAR"); sequence("little", 84)

if __name__ == "__main__":
    run({"hunger": hunger, "afterearth": afterearth, "device": device, "elsewhere": elsewhere, "little": little})
