"""BLINK CGI kit — small helpers around Blender's Python module (Cycles)."""
import bpy, math, os, sys, random
from mathutils import Vector

OUT = os.environ.get("BLINK_CGI_OUT", os.path.abspath("./out"))

# ---------------------------------------------------------------- scene setup
def reset(world=(0.004, 0.004, 0.005), strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type = "METAL"
    p.get_devices()
    for d in p.devices:
        d.use = d.type == "METAL"
    c = s.cycles
    c.device = "GPU"
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.max_bounces = 12
    c.transmission_bounces = 12
    c.transparent_max_bounces = 12
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.view_settings.view_transform = "AgX"
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            s.view_settings.look = look
            break
        except TypeError:
            pass
    w = bpy.data.worlds.new("W")
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    out = w.node_tree.nodes.get("World Output") or w.node_tree.nodes.new("ShaderNodeOutputWorld")
    w.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = (*world, 1)
    bg.inputs[1].default_value = strength
    return s


def look(name):
    s = bpy.context.scene
    try:
        s.view_settings.look = name
    except TypeError:
        s.view_settings.look = "AgX - " + name


def sky_gradient(low, high, strength=1.0, mid=None, pos=(0.45, 0.62), sun=None):
    """Vertical gradient world. Colours are linear RGB tuples."""
    w = bpy.context.scene.world
    nt = w.node_tree
    bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mp = nt.nodes.new("ShaderNodeMapRange")
    mp.inputs[1].default_value = -1
    mp.inputs[2].default_value = 1
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = pos[0]
    r.color_ramp.elements[0].color = (*low, 1)
    r.color_ramp.elements[1].position = pos[1]
    r.color_ramp.elements[1].color = (*high, 1)
    if mid:
        e = r.color_ramp.elements.new((pos[0] + pos[1]) / 2)
        e.color = (*mid, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs[2], mp.inputs[0])
    nt.links.new(mp.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = strength


def camera(loc, target=(0, 0, 0), lens=50, fstop=None, focus=None, roll=0):
    cam = bpy.data.cameras.new("Cam")
    o = bpy.data.objects.new("Cam", cam)
    bpy.context.collection.objects.link(o)
    o.location = loc
    cam.lens = lens
    e = empty(target, "Target")
    c = o.constraints.new("TRACK_TO")
    c.target = e
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    if fstop:
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = fstop
        cam.dof.aperture_blades = 0
        if focus is not None:
            cam.dof.focus_distance = focus if not isinstance(focus, (tuple, Vector)) else (Vector(focus) - Vector(loc)).length
        else:
            cam.dof.focus_object = e
    bpy.context.scene.camera = o
    return o, e


def empty(loc, name="E"):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    bpy.context.collection.objects.link(e)
    return e


def area(loc, target, size=2, power=200, color=(1, 1, 1), size_y=None, visible=True, spread=None):
    l = bpy.data.lights.new("A", "AREA")
    l.energy = power
    l.color = color
    l.size = size
    if size_y:
        l.shape = "RECTANGLE"
        l.size_y = size_y
    if spread:
        l.spread = math.radians(spread)
    o = bpy.data.objects.new("A", l)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = visible and False
    bpy.context.collection.objects.link(o)
    return o


def sun(direction, power=3, color=(1, 1, 1), angle=0.6):
    l = bpy.data.lights.new("S", "SUN")
    l.energy = power
    l.color = color
    l.angle = math.radians(angle)
    o = bpy.data.objects.new("S", l)
    o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    return o


def spot(loc, target, power=500, angle=40, blend=0.5, color=(1, 1, 1), radius=0.1):
    l = bpy.data.lights.new("Sp", "SPOT")
    l.energy = power
    l.color = color
    l.spot_size = math.radians(angle)
    l.spot_blend = blend
    l.shadow_soft_size = radius
    o = bpy.data.objects.new("Sp", l)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    return o


# ---------------------------------------------------------------- materials
def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, trans=0.0, ior=1.45, coat=0.0,
        coat_rough=0.03, sss=0.0, sss_radius=(1, 0.3, 0.15), sss_scale=0.1, sheen=0.0,
        emit=None, emit_strength=0, alpha=1.0, spec=0.5, aniso=0.0, thin=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    if not b:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        o = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(b.outputs[0], o.inputs[0])
    i = b.inputs
    i["Base Color"].default_value = (*color, 1)
    i["Roughness"].default_value = rough
    i["Metallic"].default_value = metal
    i["IOR"].default_value = ior
    i["Transmission Weight"].default_value = trans
    i["Coat Weight"].default_value = coat
    i["Coat Roughness"].default_value = coat_rough
    i["Subsurface Weight"].default_value = sss
    i["Subsurface Radius"].default_value = sss_radius
    i["Subsurface Scale"].default_value = sss_scale
    i["Sheen Weight"].default_value = sheen
    i["Specular IOR Level"].default_value = spec
    i["Anisotropic"].default_value = aniso
    i["Alpha"].default_value = alpha
    if thin and "Thin Film Thickness" in i:
        i["Thin Film Thickness"].default_value = thin
    if emit:
        i["Emission Color"].default_value = (*emit, 1)
        i["Emission Strength"].default_value = emit_strength
    return m


def bsdf(m):
    return m.node_tree.nodes["Principled BSDF"]


def bump(m, scale=20, strength=0.2, detail=6, distance=0.02, kind="noise", stretch=None, rough=0.55):
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    if stretch:
        mp.inputs["Scale"].default_value = stretch
    if kind == "voronoi":
        t = nt.nodes.new("ShaderNodeTexVoronoi")
        t.inputs["Scale"].default_value = scale
        o = t.outputs["Distance"]
    else:
        t = nt.nodes.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = detail
        t.inputs["Roughness"].default_value = rough
        o = t.outputs[0]
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = distance
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], t.inputs["Vector"])
    nt.links.new(o, b.inputs["Height"])
    prev = bsdf(m).inputs["Normal"]
    if prev.is_linked:
        nt.links.new(prev.links[0].from_socket, b.inputs["Normal"])
    nt.links.new(b.outputs[0], prev)
    return m


def noise_color(m, c1, c2, scale=5, detail=6, lo=0.35, hi=0.65, stretch=None, socket="Base Color"):
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    if stretch:
        mp.inputs["Scale"].default_value = stretch
    t = nt.nodes.new("ShaderNodeTexNoise")
    t.inputs["Scale"].default_value = scale
    t.inputs["Detail"].default_value = detail
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = lo
    r.color_ramp.elements[1].position = hi
    f = lambda c: (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
    r.color_ramp.elements[0].color = f(c1)
    r.color_ramp.elements[1].color = f(c2)
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], t.inputs["Vector"])
    nt.links.new(t.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], bsdf(m).inputs[socket])
    return m


def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], o.inputs[0])
    return m


def fog(density=0.02, size=60, color=(1, 1, 1), aniso=0.4, loc=(0, 0, 0), height=None, noise=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = (size, size, height or size)
    m = bpy.data.materials.new("Fog")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    v = nt.nodes.new("ShaderNodeVolumePrincipled")
    v.inputs["Color"].default_value = (*color, 1)
    v.inputs["Density"].default_value = density
    v.inputs["Anisotropy"].default_value = aniso
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(v.outputs[0], out.inputs["Volume"])
    if noise:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        t = nt.nodes.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = noise
        t.inputs["Detail"].default_value = 4
        r = nt.nodes.new("ShaderNodeMapRange")
        r.inputs[1].default_value = 0.42
        r.inputs[2].default_value = 0.72
        r.inputs[3].default_value = 0
        r.inputs[4].default_value = density * 2.4
        nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
        nt.links.new(t.outputs[0], r.inputs[0])
        nt.links.new(r.outputs[0], v.inputs["Density"])
    o.data.materials.append(m)
    bpy.context.scene.cycles.volume_max_steps = 128
    return o


# ---------------------------------------------------------------- geometry
def setmat(o, m, smooth=True):
    o.data.materials.clear()
    o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def bevel(o, w=0.02, seg=4, angle=30):
    b = o.modifiers.new("B", "BEVEL")
    b.width = w
    b.segments = seg
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(angle)
    n = o.modifiers.new("WN", "WEIGHTED_NORMAL")
    n.keep_sharp = True
    return o


def subsurf(o, lv=2):
    s = o.modifiers.new("S", "SUBSURF")
    s.levels = lv
    s.render_levels = lv
    return o


def box(dim, loc=(0, 0, 0), m=None, bev=0.0, rot=(0, 0, 0), seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if m:
        setmat(o, m, smooth=bool(bev))
    if bev:
        bevel(o, bev, seg)
    return o


def cyl(r, h, loc=(0, 0, 0), m=None, bev=0.0, verts=128, rot=(0, 0, 0), seg=5):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object
    if m:
        setmat(o, m)
    bevel(o, bev or 0.0005, seg if bev else 1)
    return o


def ball(r, loc=(0, 0, 0), m=None, seg=96):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.object
    if m:
        setmat(o, m)
    return o


def torus(R, r, loc=(0, 0, 0), m=None, rot=(0, 0, 0), seg=192, mseg=32):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=seg, minor_segments=mseg)
    o = bpy.context.object
    if m:
        setmat(o, m)
    return o


def plane(size, loc=(0, 0, 0), m=None, rot=(0, 0, 0), cuts=0):
    if cuts:
        bpy.ops.mesh.primitive_grid_add(size=size, x_subdivisions=cuts, y_subdivisions=cuts, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_plane_add(size=size, location=loc, rotation=rot)
    o = bpy.context.object
    if m:
        setmat(o, m)
    return o


def lathe(profile, loc=(0, 0, 0), m=None, steps=160, close=False):
    """Revolve a list of (r, z) points around Z."""
    verts, faces = [], []
    n = len(profile)
    for i in range(steps):
        a = 2 * math.pi * i / steps
        for r, z in profile:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(steps):
        j = (i + 1) % steps
        for k in range(n - 1 + (1 if close else 0)):
            k2 = (k + 1) % n
            faces.append((i * n + k, j * n + k, j * n + k2, i * n + k2))
    me = bpy.data.meshes.new("Lathe")
    me.from_pydata(verts, [], faces)
    me.validate()
    o = bpy.data.objects.new("Lathe", me)
    o.location = loc
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.00001)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    o.select_set(False)
    if m:
        setmat(o, m)
    return o


def mesh(verts, faces, m=None, name="M", loc=(0, 0, 0), smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    o = bpy.data.objects.new(name, me)
    o.location = loc
    bpy.context.collection.objects.link(o)
    if m:
        setmat(o, m, smooth)
    return o


def grid_fn(fn, nu, nv, m=None, wrap_u=False, name="Grid"):
    """Parametric surface: fn(u, v) -> (x, y, z), u/v in 0..1."""
    verts = [fn(i / (nu if wrap_u else nu - 1), j / (nv - 1)) for i in range(nu) for j in range(nv)]
    faces = []
    for i in range(nu if wrap_u else nu - 1):
        i2 = (i + 1) % nu
        for j in range(nv - 1):
            faces.append((i * nv + j, i2 * nv + j, i2 * nv + j + 1, i * nv + j + 1))
    return mesh(verts, faces, m, name)


def displace(o, scale=1.0, strength=0.3, kind="CLOUDS", depth=4, basis="BLENDER_ORIGINAL", mid=0.5):
    t = bpy.data.textures.new("T", kind)
    if hasattr(t, "noise_scale"):
        t.noise_scale = scale
    if hasattr(t, "noise_depth"):
        t.noise_depth = depth
    if hasattr(t, "noise_basis"):
        t.noise_basis = basis
    d = o.modifiers.new("D", "DISPLACE")
    d.texture = t
    d.strength = strength
    d.mid_level = mid
    d.texture_coords = "GLOBAL"
    return d


def text(body, size=1, loc=(0, 0, 0), rot=(0, 0, 0), m=None, extrude=0.0, font=None, align="CENTER", spacing=1.0):
    c = bpy.data.curves.new("T", "FONT")
    c.body = body
    c.size = size
    c.extrude = extrude
    c.align_x = align
    c.align_y = "CENTER"
    c.space_character = spacing
    if font:
        c.font = bpy.data.fonts.load(font)
    o = bpy.data.objects.new("T", c)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.collection.objects.link(o)
    if m:
        c.materials.append(m)
    return o


def halo(loc, size, color, strength=1.7, scale=(.32, .42, .4), power=2.2):
    """Soft radial light panel that stays visible to camera and refraction."""
    o = plane(size, loc, rot=(math.radians(90), 0, 0))
    m = emission("Halo", color, 1); nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = power
    ml = nt.nodes.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = strength
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs[1], pw.inputs[0])
    nt.links.new(pw.outputs[0], ml.inputs[0]); nt.links.new(ml.outputs[0], [n for n in nt.nodes if n.type == "EMISSION"][0].inputs[1])
    # additive: never occludes the sky or the sun behind it
    em = [n for n in nt.nodes if n.type == "EMISSION"][0]; out = [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"][0]
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(em.outputs[0], add.inputs[0]); nt.links.new(tr.outputs[0], add.inputs[1]); nt.links.new(add.outputs[0], out.inputs[0])
    o.visible_shadow = False
    setmat(o, m); return o


# ---------------------------------------------------------------- animation
def key(o, path, frames, index=-1, interp="BEZIER"):
    """frames: list of (frame, value)."""
    for f, v in frames:
        if index >= 0:
            getattr(o, path)[index] = v
        else:
            setattr(o, path, v)
        o.keyframe_insert(path, index=index, frame=f)
    ad = o.animation_data
    if ad and ad.action:
        try:
            curves = ad.action.fcurves
        except AttributeError:
            curves = [fc for l in ad.action.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]
        for fc in curves:
            for k in fc.keyframe_points:
                k.interpolation = interp


# ---------------------------------------------------------------- output
def render(name, w=1920, h=1080, spp=128, fmt="PNG"):
    only = os.environ.get("BLINK_ONLY")  # comma separated names, to redo single frames
    if only and name not in only.split(","):
        return
    s = bpy.context.scene
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.cycles.samples = spp
    s.render.image_settings.file_format = fmt
    if fmt == "PNG":
        s.render.image_settings.color_depth = "8"
    s.render.filepath = os.path.join(OUT, "stills", name)
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name, flush=True)


def sequence(name, frames, w=1280, h=720, spp=32, mb=False):
    s = bpy.context.scene
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.cycles.samples = spp
    s.cycles.adaptive_threshold = 0.08
    s.render.use_persistent_data = True
    s.render.use_motion_blur = mb
    s.frame_start = 1
    s.frame_end = frames
    s.frame_step = 2  # in-betweens are interpolated at encode time
    s.render.fps = 24
    s.render.image_settings.file_format = "PNG"
    d = os.path.join(OUT, "seq", name)
    os.makedirs(d, exist_ok=True)
    s.render.filepath = os.path.join(d, "f_")
    s.render.use_overwrite = False
    bpy.ops.render.render(animation=True)
    print("SEQUENCE", name, flush=True)


def run(shots):
    """CLI: python scene.py [still|seq|test] [shot ...]"""
    mode = sys.argv[1] if len(sys.argv) > 1 else "test"
    only = sys.argv[2:]
    for n, fn in shots.items():
        if only and n not in only:
            continue
        fn(mode)
