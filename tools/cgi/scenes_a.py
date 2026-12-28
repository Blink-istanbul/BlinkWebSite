from bl import *

ORANGE = (1.0, 0.13, 0.0)

def rounded_rect(w, d, r, n=10):
    pts = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def prism(w, d, r, z0, z1, m, bev=0.02, n=10, loc=(0, 0, 0)):
    p = rounded_rect(w, d, r, n)
    k = len(p)
    v = [(x, y, z0) for x, y in p] + [(x, y, z1) for x, y in p]
    f = [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [tuple(reversed(range(k))), tuple(range(k, 2 * k))]
    o = mesh(v, f, m, "Prism", loc)
    if bev:
        bevel(o, bev, 5, 40)
    return o

# -------------------------------------------------------------- 01 PERFUME
def bottle(loc=(0, 0, 0), scale=1.0, liquid=(1.0, 0.16, 0.02), cap=(0.008, 0.008, 0.009), label=True):
    glass = mat("Glass", (1, 1, 1), 0.0, trans=1, ior=1.46)
    liq = mat("Liquid", liquid, 0.0, trans=1, ior=1.36)
    capm = mat("Cap", cap, 0.12, coat=1)
    gold = mat("Collar", (0.9, 0.55, 0.32), 0.14, metal=1)
    objs = []
    objs.append(prism(1.5, .62, .10, 0, 2.0, glass, .03))
    objs.append(prism(1.22, .36, .05, .22, 1.62, liq, .02))
    objs.append(cyl(.2, .16, (0, 0, 2.08), gold, .012))
    objs.append(cyl(.022, 1.5, (0, 0, 1.2), mat("Tube", (1, 1, 1), .1, trans=.8), .002, 24))
    objs.append(prism(.62, .62, .02, 2.15, 3.0, capm, .015))
    if label:
        t = text("DESIR", .15, (0, -.316, .95), (math.radians(90), 0, 0), mat("Lbl", (.9, .85, .78), .3, metal=1), .003, spacing=1.7)
        objs.append(t)
    root = empty(loc, "Bottle")
    for o in objs:
        o.parent = root
    root.scale = (scale,) * 3
    return root

def silk(m, w=9, d=7, amp=.35, z=0, seed=0, freq=1.0, nu=380, nv=300):
    random.seed(seed)
    ph = [random.random() * 6.28 for _ in range(12)]
    def fn(u, v):
        x, y = (u - .5) * w, (v - .5) * d
        r = math.sqrt(x * x + y * y)
        flat = 1 - math.exp(-(r / 1.3) ** 4)
        a = 0
        a += .9 * math.sin(freq * (1.1 * x + 1.7 * y) + ph[0] + .9 * math.sin(.8 * y + ph[1]))
        a += .55 * math.sin(freq * (2.3 * x - 1.2 * y) + ph[2] + 1.2 * math.sin(.6 * x + ph[3]))
        a += .35 * math.sin(freq * (3.1 * y + 1.9 * x) + ph[4] + .8 * math.sin(1.3 * x + ph[5]))
        s = math.copysign(abs(a) ** .8, a)
        return (x, y, z + flat * amp * s * .55 + .05 * flat * r * .3)
    return grid_fn(fn, nu, nv, m, name="Silk")

def perfume(mode):
    s = reset((.002, .001, .001))
    look("High Contrast")
    sm = mat("Silk", (.42, .012, .004), .32, sheen=.6, aniso=.6, coat=.15)
    silk(sm, 14, 11, .62, -.02, 3, .85)
    b = bottle((0, 0, .02))
    area((-3.2, 1.6, 3.2), (0, 0, 1.2), 1.0, 320, (1, .62, .42), 4)
    area((3.4, .6, 2.2), (0, 0, 1.2), .5, 260, (1, .3, .12), 4)
    area((0, 4.2, 3.0), (0, 0, 1.0), 3.4, 420, (1, .22, .06), 2.2)
    area((-1.5, -4, 4.8), (0, 0, .6), 1.2, 70, (1, .9, .82))
    halo = plane(9, (0, 5.2, 2.2), rot=(math.radians(90), 0, 0))
    hm = emission("Halo", (1, .06, .004), 1); nt = hm.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.32, .42, .4)
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 2.2
    ml = nt.nodes.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = 1.7
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs[1], pw.inputs[0]); nt.links.new(pw.outputs[0], ml.inputs[0])
    nt.links.new(ml.outputs[0], [n for n in nt.nodes if n.type == "EMISSION"][0].inputs[1]); setmat(halo, hm)
    sg = {"hero": ((-.2, -11.8, 2.0), (1.25, 0, 1.5), 62), "detail": ((-1.7, -3.4, 2.7), (.05, 0, 1.75), 62), "tall": ((.5, -8.2, 3.6), (0, 0, 1.45), 60)}
    cam, tgt = camera(*sg["hero"], fstop=2.2, focus=(0, 0, 1))
    if mode == "process":
        # One frame, seven states: the picture grows up from a line to a world.
        cam.location, tgt.location, cam.data.lens = (-.2, -11.0, 2.1), (.9, 0, 1.55), 56
        vl = bpy.context.view_layer; lights = [o for o in bpy.data.objects if o.type == "LIGHT"]
        cam.data.dof.use_dof = False
        nm = bpy.data.materials.new("Nrm"); nm.use_nodes = True; nt = nm.node_tree; nt.nodes.clear()
        ge = nt.nodes.new("ShaderNodeNewGeometry"); vt = nt.nodes.new("ShaderNodeVectorTransform"); vt.vector_type = "NORMAL"; vt.convert_from = "WORLD"; vt.convert_to = "CAMERA"
        ad = nt.nodes.new("ShaderNodeVectorMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = (.5, .5, .5); ad.inputs[2].default_value = (.5, .5, .5)
        em = nt.nodes.new("ShaderNodeEmission"); ou = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(ge.outputs["Normal"], vt.inputs[0]); nt.links.new(vt.outputs[0], ad.inputs[0]); nt.links.new(ad.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0])
        halo.hide_render = True; vl.material_override = nm; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"
        render("process-normal", 1920, 1080, 32)
        wm = bpy.data.materials.new("Wire"); wm.use_nodes = True; nt = wm.node_tree; nt.nodes.clear()
        wf = nt.nodes.new("ShaderNodeWireframe"); wf.use_pixel_size = True; wf.inputs[0].default_value = .7; em = nt.nodes.new("ShaderNodeEmission"); mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
        mx.inputs[6].default_value = (.010, .010, .011, 1); mx.inputs[7].default_value = (.42, .40, .37, 1); ou = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(wf.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0]); vl.material_override = wm
        render("process-wire", 1920, 1080, 64)
        vl.material_override = mat("Clay", (.62, .60, .57), .85); s.view_settings.view_transform = "AgX"; look("Base Contrast")
        keep = [(l, tuple(l.data.color), l.data.energy) for l in lights]
        for l in lights: l.data.color = (1, .98, .95); l.data.energy *= 1.1
        s.world.node_tree.nodes["Background"].inputs[0].default_value = (.32, .32, .33, 1)
        render("process-clay", 1920, 1080, 96)
        s.world.node_tree.nodes["Background"].inputs[0].default_value = (.002, .001, .001, 1)
        for l, c, e in keep: l.data.color = c; l.data.energy = e
        vl.material_override = None; halo.hide_render = False; cam.data.dof.use_dof = True; look("Very Low Contrast")
        s.view_settings.exposure = .55; render("process-raw", 1920, 1080, 160)
        s.view_settings.exposure = 0; look("High Contrast"); render("process-final", 1920, 1080, 220)
    elif mode == "test":
        render("t_perfume", 768, 330, 48)
    elif mode == "still":
        render("perfume-hero", 2520, 1080, 220)
        cam.location, tgt.location, cam.data.lens = *sg["tall"][:2], sg["tall"][2]; cam.data.dof.focus_distance = 8.4
        render("perfume-tall", 1200, 1500, 200)
        cam.location, tgt.location, cam.data.lens = *sg["detail"][:2], sg["detail"][2]; cam.data.dof.focus_distance = 4.0; cam.data.dof.aperture_fstop = 1.6
        render("perfume-detail", 1400, 1400, 200)
    else:
        key(cam, "location", [(1, (-1.6, -7.6, 1.5)), (84, (1.4, -7.4, 2.1))], interp="LINEAR")
        tgt.location = (0, 0, 1.4)
        key(b, "rotation_euler", [(1, (0, 0, -.35)), (84, (0, 0, .3))], interp="LINEAR")
        sequence("perfume", 84)

# -------------------------------------------------------------- 04 DARK MATTER
def dark_matter(mode):
    s = reset((.0012, .001, .0012))
    look("High Contrast")
    choc = mat("Choc", (.032, .0095, .0035), .3, sss=.12, sss_radius=(.6, .2, .08), sss_scale=.05, coat=.45, coat_rough=.18)
    bump(choc, 14, .18, 8, .02); bump(choc, 90, .06, 4, .004)
    p = ball(1.5, m=choc, seg=256); 
    displace(p, .7, .16, "VORONOI"); displace(p, .25, .05)
    p.modifiers.new("X", "WEIGHTED_NORMAL")
    random.seed(11)
    # shard belt
    shard = mat("Shard", (.028, .008, .003), .22, coat=.6, coat_rough=.1); bump(shard, 9, .2, 6, .03)
    belt = empty((0, 0, 0)); belt.rotation_euler = (math.radians(14), math.radians(-13), 0)
    for i in range(420):
        a = random.random() * 6.283; r = random.gauss(3.1, .34)
        if r < 2.1: continue
        sz = random.random() ** 5 * .26 + .018
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1 if sz < .08 else 2, radius=sz, location=(r * math.cos(a), r * math.sin(a), random.gauss(0, .06)), rotation=[random.random() * 6 for _ in range(3)])
        o = bpy.context.object; o.scale = (1, random.uniform(.4, 1), random.uniform(.25, .8)); setmat(o, shard, False); o.parent = belt
        if sz > .08: displace(o, .1, .06)
    area((-5, -3, 3.4), (0, 0, 0), 2.6, 640, (1, .86, .74))
    area((4, 4.5, .5), (0, 0, 0), 2, 900, (1, .28, .07), 5)
    area((0, 5, 5), (0, 0, 0), 3, 260, (.7, .8, 1))
    cam, tgt = camera((.6, -10.6, 1.5), (1.35, 0, .05), 58, 2.8, (0, -1.3, 0))
    if mode == "test":
        render("t_darkmatter", 768, 330, 40)
        cam.location = (2.6, -5.2, .8); tgt.location = (.45, -.6, .05); cam.data.lens = 70; cam.data.dof.focus_distance = 4.4
        render("t_darkmatter2", 400, 500, 40)
    elif mode == "still":
        render("darkmatter-hero", 2520, 1080, 200)
        cam.location = (2.6, -5.2, .8); tgt.location = (.45, -.6, .05); cam.data.lens = 70; cam.data.dof.focus_distance = 4.4
        render("darkmatter-detail", 1200, 1500, 200)
        cam.location = (-1.2, -9, 5.4); tgt.location = (0, 0, 0); cam.data.lens = 52; cam.data.dof.focus_distance = 9
        render("darkmatter-square", 1400, 1400, 180)
    else:
        key(belt, "rotation_euler", [(1, (math.radians(14), math.radians(-13), 0)), (84, (math.radians(14), math.radians(-13), .32))], interp="LINEAR")
        key(cam, "location", [(1, (-.6, -8.6, .8)), (84, (1.6, -7.2, 1.2))], interp="LINEAR"); tgt.location = (0, 0, 0)
        sequence("darkmatter", 84)

# -------------------------------------------------------------- 05 WAKE THE WORLD
def coffee(mode):
    s = reset((.001, .001, .001))
    look("High Contrast")
    sky_gradient((.004, .001, .0005), (.0006, .0006, .0012), 1, (.22, .028, .003), (.492, .56))
    cer = mat("Cup", (.012, .011, .011), .28, coat=.6, coat_rough=.15); bump(cer, 40, .04, 3, .004)
    prof = [(0, -1.5), (.95, -1.5), (1.05, -1.42), (1.35, -.9), (1.62, -.1), (1.72, .32), (1.70, .36), (1.64, .32), (1.55, -.05), (1.3, -.8), (0, -1.2)]
    c = lathe(prof, m=cer, steps=256); subsurf(c, 2)
    cof = mat("Coffee", (.012, .0025, .0006), .03, spec=.6, coat=1, coat_rough=.01)
    def surf(u, v):
        a, r = u * 2 * math.pi, 1.62 * v
        rip = .012 * math.sin(r * 26) * math.exp(-((r - .55) / .4) ** 2)
        return (r * math.cos(a), r * math.sin(a), .12 + rip + .02 * max(0, (r - 1.5) / .1))
    grid_fn(surf, 360, 200, cof, True)
    # crema bubbles
    random.seed(4); bub = mat("Bub", (.55, .2, .05), .05, trans=.75, ior=1.2)
    for i in range(260):
        a = random.gauss(2.1, .75); r = 1.555 - abs(random.gauss(0, .055)); sz = random.random() ** 3 * .035 + .007
        ball(sz, (r * math.cos(a), r * math.sin(a), .135), bub, 20)
    # sun rising behind the rim
    sunm = emission("Sun", (1, .2, .015), 26)
    sn = ball(1.05, (.0, 9.5, .62), sunm, 96)
    area((0, 8, 2.4), (0, 0, 0), 2.6, 520, (1, .33, .08))
    area((-4, 2, 3), (0, 0, .1), .6, 90, (1, .55, .3), 4)
    area((4, 1, 2), (0, 0, .1), .4, 50, (.6, .7, 1), 4)
    fog(.012, 26, (1, .6, .4), .5, (0, 3, 3), 10, 2.2)
    cam, tgt = camera((0, -4.4, 1.18), (0, 1.5, .34), 46, 2.4, (0, -.4, .1))
    if mode == "test":
        ball(.62, (.25, 1.75, 7), emission("Sun2", (1, .26, .03), 14), 64); area((-3.2, 2.5, 4), (0, 0, 0), 1.6, 260, (1, .45, .2)); area((3.5, 1, 3), (0, 0, 0), 1.2, 160, (1, .8, .65))
        cam.location = (.0, -1.2, 5.6); tgt.location = (0, .05, .1); cam.data.lens = 50; cam.data.dof.focus_distance = 5.6
        render("t_coffee", 500, 500, 48)
    elif mode == "still":
        render("coffee-hero", 2520, 1080, 220)
        ball(.62, (.25, 1.75, 7), emission("Sun2", (1, .26, .03), 14), 64); area((-3.2, 2.5, 4), (0, 0, 0), 1.6, 260, (1, .45, .2)); area((3.5, 1, 3), (0, 0, 0), 1.2, 160, (1, .8, .65))
        cam.location = (.0, -1.2, 5.6); tgt.location = (0, .05, .1); cam.data.lens = 50; cam.data.dof.focus_distance = 5.6
        render("coffee-top", 1400, 1400, 200)
        cam.location = (-.9, -3.4, .9); tgt.location = (.15, .8, .28); cam.data.lens = 58; cam.data.dof.focus_distance = 3.2
        render("coffee-tall", 1200, 1500, 200)
    else:
        key(sn, "location", [(1, (0, 9.5, -.75)), (84, (0, 9.5, .75))], interp="LINEAR")
        key(cam, "location", [(1, (0, -4.6, .95)), (84, (0, -4.0, 1.2))], interp="LINEAR")
        sequence("coffee", 84)

run({"perfume": perfume, "darkmatter": dark_matter, "coffee": coffee})
