"""Every gun of js/gundata.js as objects in a Blender file, body, magazine and action apart.
    python gunblend.py out.blend [out.png]"""
import math, os, sys
import bpy
import gunfix

COLS, STEP = 3, (1.45, .62)


def linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c] + [1]


def material(kind, colour, made={}):
    key = kind + colour
    if key not in made:
        m = made[key] = bpy.data.materials.new(key); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = linear(colour if colour[0] == '#' else '#888888')
        b.inputs['Metallic'].default_value = .85 if kind == 'metal' else 0
        b.inputs['Roughness'].default_value = {'metal': .38, 'wood': .5, 'glass': .1}.get(kind, .65)
    return made[key]


for o in list(bpy.data.objects): bpy.data.objects.remove(o)
scene = bpy.context.scene
data = gunfix.load()
for k, (name, gun) in enumerate(data.items()):
    home = bpy.data.collections.new(name); scene.collection.children.link(home)
    root = bpy.data.objects.new(name, None); root.empty_display_size = .05; home.objects.link(root)
    root.location = (k % COLS * STEP[0], 0, -(k // COLS) * STEP[1])
    for part, text in gun['full'].items():
        m = gunfix.decode(text); idx = m['i']
        me = bpy.data.meshes.new(name + '.' + part)
        me.from_pydata([(z, x, y) for x, y, z in m['p']], [], [idx[i:i + 3] for i in range(0, len(idx), 3)])
        for kind, colour in gun['pal']: me.materials.append(material(kind, colour))
        for f in me.polygons: f.material_index = m['c'][idx[f.index * 3]]; f.use_smooth = True
        me.validate(clean_customdata=False)
        me.normals_split_custom_set_from_vertices([(b[2] - 256 * (b[2] > 127), b[0] - 256 * (b[0] > 127), b[1] - 256 * (b[1] > 127)) for b in m['n']])
        o = bpy.data.objects.new(name + '.' + part, me); home.objects.link(o); o.parent = root

rows = math.ceil(len(data) / COLS)
cx, cz = (COLS - 1) * STEP[0] / 2 + .12, -(rows - 1) * STEP[1] / 2
cam = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); scene.collection.objects.link(cam); scene.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = COLS * STEP[0] + .1; cam.location = (cx, -6, cz); cam.rotation_euler = (math.pi / 2, 0, 0)
for at, turn, power, size in (((cx - 2, -4, 4), (.8, 0, -.4), 500, 3), ((cx + 3, -3, 1), (1.3, 0, .8), 160, 2)):
    l = bpy.data.lights.new('lamp', 'AREA'); l.energy, l.size = power, size
    o = bpy.data.objects.new('lamp', l); o.location, o.rotation_euler = at, turn; scene.collection.objects.link(o)
scene.world = bpy.data.worlds.new('world'); scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.32, .36, .42, 1)
r = scene.render; r.engine = 'CYCLES'; scene.cycles.samples = 48; scene.cycles.use_denoising = False
r.resolution_x, r.resolution_y = 2400, round(2400 * rows * STEP[1] / (COLS * STEP[0]))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[1]), compress=True)
if len(sys.argv) > 2: r.filepath = os.path.abspath(sys.argv[2]); bpy.ops.render.render(write_still=True)
