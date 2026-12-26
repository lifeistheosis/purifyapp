# phone.py <out prefix> <yaw deg> <pitch deg> <roll deg> <height px> [samples] : a plain body, rendered; no maker's shape, no camera, no speaker, no button
#   writes <prefix>.png (the body, clear round it) and <prefix>.json (where its screen's corners fall, and the mask's shape)
import bpy, sys, math, json
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

out, yaw, pitch, roll, high = sys.argv[1], *map(float, sys.argv[2:5]), int(sys.argv[5])
samples = int(sys.argv[6]) if len(sys.argv) > 6 else 96
LENS = 135.0

# millimetres, as units: the screen is 402 by 874 of the app's own points
SCREEN_W = 68.0
SCREEN_H = SCREEN_W * 874 / 402
BEZEL = 1.7      # the black round the screen
RAIL = 1.25      # the metal seen from the front
THICK = 8.4
R_SCREEN = 8.8
W, H = SCREEN_W + 2 * (BEZEL + RAIL), SCREEN_H + 2 * (BEZEL + RAIL)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.scale_length = 0.001

def outline(w, h, r, n=40, k=2.45):
    """A rounded rectangle whose corners run into its sides with no break (a superellipse's quarter)."""
    pts = []
    r = min(r * 1.18, w / 2, h / 2)
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            c, s = math.cos(a), math.sin(a)
            pts.append((cx + math.copysign(abs(c) ** (2 / k), c) * r, cy + math.copysign(abs(s) ** (2 / k), s) * r))
    return pts

def slab(name, w, h, r, thick, bevel, z, mat):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = max(0.0, thick / 2 - bevel); cu.bevel_depth = bevel; cu.bevel_resolution = 12; cu.offset = -bevel
    sp = cu.splines.new("POLY"); P = outline(w, h, r)
    sp.points.add(len(P) - 1)
    for p, (x, y) in zip(sp.points, P): p.co = (x, y, 0, 1)
    sp.use_cyclic_u = True; sp.use_smooth = True
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.location.z = z; ob.data.materials.append(mat)
    return ob

def material(name, color, metallic, rough, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Metallic"].default_value = metallic; b.inputs["Roughness"].default_value = rough
    for k, v in more.items(): b.inputs[k].default_value = v
    return m

metal = material("metal", (0.78, 0.78, 0.79), 1.0, 0.16)
glass = material("glass", (0.002, 0.002, 0.0025), 0.0, 0.09)
dark = material("screen", (0.0, 0.0, 0.0), 0.0, 1.0); dark.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0

root = bpy.data.objects.new("phone", None); sc.collection.objects.link(root)
body = slab("body", W, H, R_SCREEN + BEZEL + RAIL, THICK, 2.7, 0, metal)
face = slab("face", W - 2 * RAIL, H - 2 * RAIL, R_SCREEN + BEZEL, 0.7, 0.28, THICK / 2 - 0.13, glass)
back = slab("back", W - 2 * RAIL, H - 2 * RAIL, R_SCREEN + BEZEL, 0.7, 0.28, -THICK / 2 + 0.13, glass)
TOP = THICK / 2 - 0.13 + 0.35 + 0.004
scr = slab("screen", SCREEN_W, SCREEN_H, R_SCREEN, 0.0, 0.0, TOP, dark)
for o in (body, face, back, scr): o.parent = root
root.rotation_euler = (math.radians(pitch), math.radians(yaw), math.radians(roll))

# the camera looks down -Z at the phone, from far, so its lines hardly run together
cam = bpy.data.cameras.new("cam"); cam.lens = LENS; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.clip_end = 5000
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
seen = H * 1.045
dist = seen / 2 / math.tan(math.atan(18 / LENS)); co.location = (0, 0, dist)

# The room it stands in, painted as light round it. The picture's pole is the camera: a row is how far off the camera's
# line the light stands, a column is which side of the phone it is on (0 right, 90 up, 180 left, 270 down).
import numpy as np
def room():
    HH, WW = 512, 1024
    th = (np.arange(HH) + .5) / HH * 180            # 0 at the bottom row of a Blender picture is -Z, so it is turned below
    ph = (np.arange(WW) + .5) / WW * 360 - 180      # Blender: u 0.5 is +X
    T, P = np.meshgrid(180 - th, ph, indexing="ij")
    def box(t0, t1, soft, p0, wide, power, hard=2.0):
        d = (P - p0 + 180) % 360 - 180
        across = 1 / (1 + np.exp(-(T - t0) / soft)) * 1 / (1 + np.exp((T - t1) / soft))
        return power * across * np.exp(-np.abs(d / wide) ** hard)
    E = np.zeros_like(T)
    for b in ROOM: E += box(*b)
    rgb = np.dstack([E * 0.985, E * 0.992, E * 1.0, np.ones_like(E)]).astype(np.float32)
    im = bpy.data.images.new("room", WW, HH, float_buffer=True, alpha=False); im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(rgb.ravel()); im.pack(); return im
ROOM = [
    (34, 150, 7, 0, 9999, 0.075),       # the room itself: no side of the metal is lost in the night
    (52, 96, 3.5, 140, 62, 1.9),        # the one great window, up and to the left: the lit edge
    (104, 160, 6, 4, 46, 0.85),         # from behind on the right: a turned phone's side
    (56, 100, 5, -8, 40, 0.26),         # and the right edge from the front, quieter
    (60, 100, 5, -95, 40, 0.16),
]
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = room(); env.interpolation = "Cubic"
nt.links.new(env.outputs["Color"], nt.nodes["Background"].inputs["Color"])

r = sc.render; r.engine = "CYCLES"; r.film_transparent = True
sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.device = "CPU"
r.threads_mode = "FIXED"; r.threads = 3
r.resolution_y = high; r.resolution_x = int(round(high * 0.62)); r.resolution_percentage = 100
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; r.image_settings.color_depth = "16"
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
r.filepath = out + ".png"
bpy.context.view_layer.update()

mw = scr.matrix_world
def at(x, y):
    v = world_to_camera_view(sc, co, mw @ Vector((x, y, 0)))
    return [v.x * r.resolution_x, (1 - v.y) * r.resolution_y]
corners = [at(-SCREEN_W / 2, SCREEN_H / 2), at(SCREEN_W / 2, SCREEN_H / 2), at(SCREEN_W / 2, -SCREEN_H / 2), at(-SCREEN_W / 2, -SCREEN_H / 2)]
shape = [[(x + SCREEN_W / 2) / SCREEN_W, (SCREEN_H / 2 - y) / SCREEN_H] for x, y in outline(SCREEN_W, SCREEN_H, R_SCREEN)]
json.dump({"size": [r.resolution_x, r.resolution_y], "corners": corners, "shape": shape}, open(out + ".json", "w"))
bpy.ops.render.render(write_still=True)
