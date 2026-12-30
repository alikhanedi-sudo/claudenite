"""The pistol, USP-S, Deagle, AWP (sniper), SSG, AK (rifle), UMP (smg), M4, Uzi, FAL and RPG (launcher), traced from side views and written into js/gundata.js.
The other guns only have their colours toned down here (tone).
    python arms.py            (needs bpy: pip install bpy)
Game units are metres: z runs to the muzzle, y up, x across (-x is the gun's right side), the pistol grip at the origin.
Outlines given in photo pixels go through a map() of their own. Grips and fore-ends stay where dev/hands solved the hands to them,
and muzzle, sight and travel must agree with the gun's builder in js/guns.js, alts.js, arsenal.js. No logos or skin art."""
import json, math, os, random, sys
import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gunfix import JS, load, encode

LOD = False


def round_(c): return round(c, 5)


class Gun:
    def __init__(self):
        self.tris = {'body': [], 'mag': [], 'act': []}  # ([3 points], [3 normals], (surface, colour))
        self.edges = set()  # points in the middle of a bevel: they catch the light

    def add(self, part, bm, mat, bevel=0, soft=False):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bevel:
            sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(34)]
            made = bmesh.ops.bevel(bm, geom=sharp, offset=bevel, offset_type='OFFSET', segments=1 if LOD else 2, profile=.5, affect='EDGES', clamp_overlap=True)
            worn = set(made['faces'])
            self.edges.update(tuple(round_(c) for c in v.co) for v in made['verts'] if all(f in worn for f in v.link_faces))
        bm.normal_update()
        area = {f: f.calc_area() for f in bm.faces}
        for loops in bm.calc_loop_triangles():
            f = loops[0].face
            if f.calc_area() < 1e-10: continue
            ns = []
            for l in loops:
                n = Vector()
                for g in l.vert.link_faces:
                    if soft or g.normal.angle(f.normal, 0) < math.radians(48): n += g.normal * area[g] ** 1.5 if area[g] > 0 else Vector()
                ns.append((n if n.length > 1e-12 else f.normal).normalized())
            self.tris[part].append(([l.vert.co.copy() for l in loops], ns, mat))
        bm.free()


def area2(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))


def fillet(pts, r, n=3):
    """Rounds the corners of an outline; corners that barely turn are left alone."""
    if LOD or not r: return list(pts)
    out = []
    for i, p in enumerate(pts):
        p, a, b = Vector(p), Vector(pts[i - 1]) , Vector(pts[(i + 1) % len(pts)])
        u, v = a - p, b - p
        if u.length < 1e-6 or v.length < 1e-6 or u.angle(v) > math.radians(168): out.append(tuple(p)); continue
        k = min(r, u.length * .45, v.length * .45)
        s, e = p + u.normalized() * k, p + v.normalized() * k
        out += [tuple(s * (1 - t) ** 2 + p * 2 * t * (1 - t) + e * t * t) for t in (j / n for j in range(n + 1))]
    return out


def inset(loop, d):
    """The outline moved d towards its left (the inside, when it runs anticlockwise), or None if an edge would turn over."""
    out = []
    for i, p in enumerate(loop):
        a, p, b = Vector(loop[i - 1]), Vector(p), Vector(loop[(i + 1) % len(loop)])
        u, v = (p - a).normalized(), (b - p).normalized()
        n = Vector((-u.y - v.y, u.x + v.x))
        n = n.normalized() if n.length > 1e-6 else Vector((-u.y, u.x))
        out.append(p + n * d / max(.5, n.dot(Vector((-u.y, u.x)))))
    for i, p in enumerate(out):
        if (p - out[i - 1]).dot(Vector(loop[i]) - Vector(loop[i - 1])) <= 0: return None
    return [tuple(p) for p in out]


def prism(g, part, mat, pts, half, bevel=.0015, x=0, holes=(), round=0):
    """A side view outline [(z, y)] with some thickness; holes go right through."""
    bm = bmesh.new()
    if LOD and half < .0021: return  # lines and marks nobody sees from there
    loops = [fillet(pts, round)] + [fillet(h, round or .005) for h in holes]
    if LOD and max(max(p[k] for p in pts) - min(p[k] for p in pts) for k in (0, 1)) < .04: bevel = 0
    # A curved outline gets its bevel laid out ring by ring: a bevel tool would choke on the short edges.
    loops = [l if (area2(l) > 0) == (k == 0) else l[::-1] for k, l in enumerate(loops)]
    b, rings = min(bevel, half * .7), None
    while round and not LOD and rings is None and b > .0004:
        rings = [[inset(l, b * k) for l in loops] for k in (1, .293)]
        if any(l is None for ring in rings for l in ring): rings, b = None, b * .85
    steps = [(half, rings[0]), (half - b * .293, rings[1]), (half - b, loops)] if rings else [(half, loops)]
    layers = [(x - h, ls) for h, ls in steps] + [(x + h, ls) for h, ls in steps[::-1]]
    sides = [[[bm.verts.new((sx, y, z)) for z, y in loop] for loop in ls] for sx, ls in layers]
    if rings:
        for ring in (sides[1], sides[-2]): g.edges.update(tuple(round_(c) for c in v.co) for loop in ring for v in loop)
    caps = tessellate_polygon([[Vector((z, y, 0)) for z, y in loop] for loop in steps[0][1]])
    for side in (sides[0], sides[-1]):
        verts = [v for loop in side for v in loop]
        for tri in caps:
            try: bm.faces.new([verts[i] for i in tri])
            except ValueError: pass
    for one, two in zip(sides, sides[1:]):
        for a, c in zip(one, two):
            for i in range(len(a)):
                bm.faces.new((a[i - 1], a[i], c[i], c[i - 1]))
    if not rings: bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges)
    g.add(part, bm, mat, 0 if rings or not bevel else min(bevel, half * .7))


def organic(g, part, mat, pts, half, edge=.016, taper=None, tris=900, holes=()):
    """A sculpted piece (stock, grip): the outline as a solid, voxel remeshed, rounded over `edge` towards its rim,
    thinned by taper(z, y), smoothed, then decimated to a budget."""
    bm = bmesh.new()
    loops = [list(pts)] + [list(h) for h in holes]
    loops = [l if (area2(l) > 0) == (k == 0) else l[::-1] for k, l in enumerate(loops)]
    sides = [[[bm.verts.new((sx, y, z)) for z, y in l] for l in loops] for sx in (-half, half)]
    for side in sides:
        verts = [v for l in side for v in l]
        for t in tessellate_polygon([[Vector((z, y, 0)) for z, y in l] for l in loops]): bm.faces.new([verts[i] for i in t])
    for a, b in zip(*sides):
        for i in range(len(a)): bm.faces.new((a[i - 1], a[i], b[i], b[i - 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob)

    def bake(kind, **o):
        m = ob.modifiers.new('m', kind)
        for k, v in o.items(): setattr(m, k, v)
        new = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        ob.modifiers.clear(); ob.data = new
    bake('REMESH', mode='VOXEL', voxel_size=.0024)
    segs = [(Vector(l[i - 1]), Vector(l[i])) for l in loops for i in range(len(l))]
    for v in ob.data.vertices:
        q = Vector((v.co.z, v.co.y)); d = 1
        for a, b in segs:
            ab = b - a; d = min(d, (q - a - ab * max(0, min(1, (q - a).dot(ab) / ab.length_squared))).length)
        k = 1 - min(1, d / edge)
        v.co.x *= max(.45, math.sqrt(max(0, 1 - k * k))) * (taper(q.x, q.y) if taper else 1)
    bake('SMOOTH', factor=.5, iterations=5)
    budget = tris // 6 if LOD else tris
    ob.data.calc_loop_triangles()
    bake('DECIMATE', ratio=min(1, budget / len(ob.data.loop_triangles)), use_collapse_triangulate=True)
    bm = bmesh.new(); bm.from_mesh(ob.data); bpy.data.objects.remove(ob)
    g.add(part, bm, mat, soft=True)


def loft(g, part, mat, keys, square=2.6, steps=16, groove=0, lip=.0025, flat=0, sides=30):
    """Turned wood: sections (z, bottom, top, half width) joined by one smooth skin with rounded ends.
    square: 2 is an ellipse, more is boxier. groove: a hollow along both sides. flat: how much of the bottom is cut level."""
    if LOD: sides, steps = 10, max(2, steps // 5)
    keys = sorted(keys)

    def at(z):
        i = max(0, min(len(keys) - 2, sum(k[0] <= z for k in keys) - 1))
        a, b = keys[i], keys[i + 1]; h = b[0] - a[0]; t = (z - a[0]) / h; out = []
        for k in (1, 2, 3):  # monotone cubic: no bulges between the sections
            d = (b[k] - a[k]) / h
            def slope(j):
                if j in (0, len(keys) - 1): return d
                l, r = ((keys[j + n][k] - keys[j + n - 1][k]) / (keys[j + n][0] - keys[j + n - 1][0]) for n in (0, 1))
                return 0 if l * r <= 0 else 2 * l * r / (l + r)
            u, v = slope(i), slope(i + 1)
            out.append(a[k] + h * (u * t + (3 * d - 2 * u - v) * t * t + (u + v - 2 * d) * t ** 3))
        return out
    z0, z1 = keys[0][0], keys[-1][0]
    rows = [(z0 + (z1 - z0) * i / steps, 0) for i in range(steps + 1)]
    if not LOD: rows = [(z0, lip), (z0 + lip * .3, lip * .3)] + [(z0 + lip, 0)] + rows[1:-1] + [(z1 - lip, 0), (z1 - lip * .3, lip * .3), (z1, lip)]
    bm, rings = bmesh.new(), []
    for z, less in rows:
        lo, hi, half = at(z); mid, tall, half = (lo + hi) / 2, (hi - lo) / 2 - less, half - less; ring = []
        run = max(0, min(1, (z - z0) / .03, (z1 - z) / .03)); run *= run * (3 - 2 * run)
        for i in range(sides):
            c, d = math.cos(math.tau * i / sides), math.sin(math.tau * i / sides)
            x, y = math.copysign(abs(c) ** (2 / square), c), math.copysign(abs(d) ** (2 / square), d)
            x *= 1 - groove * run * math.exp(-(y / .3) ** 2)
            ring.append(bm.verts.new((x * half, mid + max(y, flat - 1) * tall, z)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(sides): bm.faces.new((a[i - 1], a[i], b[i], b[i - 1]))
    for ring in (rings[0], rings[-1]):
        mid = bm.verts.new(sum((v.co for v in ring), Vector()) / sides)
        for i in range(sides): bm.faces.new((ring[i - 1], ring[i], mid))
    g.add(part, bm, mat)


def ramp(z0, a, z1, b):
    """Thickness going from a at z0 to b at z1."""
    return lambda z, y: a + (b - a) * max(0, min(1, (z - z0) / (z1 - z0)))


def box(g, part, mat, x, y, z, w, h, d, bevel=.0012, tilt=0):
    c, s = math.cos(tilt), math.sin(tilt)
    pts = [(z + a * c - b * s, y + a * s + b * c) for a, b in ((-d / 2, -h / 2), (d / 2, -h / 2), (d / 2, h / 2), (-d / 2, h / 2))]
    prism(g, part, mat, pts, w / 2, min(bevel, w * .3, h * .3, d * .3), x)


def rod(g, part, mat, p, q, r0, r1=None, sides=20, bevel=.0009):
    """A round bar from p to q, points as (x, y, z)."""
    r1 = r0 if r1 is None else r1
    n = max(6, sides * 3 // 8) if LOD else sides
    p, q = Vector(p), Vector(q)
    d = (q - p).normalized()
    u = d.orthogonal().normalized(); v = d.cross(u)
    bm = bmesh.new()
    ends = [[bm.verts.new(c + (u * math.cos(t) + v * math.sin(t)) * r) for t in (math.tau * i / n for i in range(n))] for c, r in ((p, r0), (q, r1))]
    for i in range(n): bm.faces.new((ends[0][i - 1], ends[0][i], ends[1][i], ends[1][i - 1]))
    bm.faces.new(ends[0]); bm.faces.new(ends[1])
    g.add(part, bm, mat, min(bevel, r0 * .25, r1 * .25) if not LOD else 0)


def tube(g, part, mat, z0, z1, r0, y, r1=None, x=0, sides=20, bevel=.0009):
    rod(g, part, mat, (x, y, z0), (x, y, z1), r0, r1, sides, bevel)


def line(g, part, mat, pts, r, x=0):
    """A bent wire through side view points: trigger guards, loops."""
    for (z0, y0), (z1, y1) in zip(pts, pts[1:]):
        rod(g, part, mat, (x, y0, z0), (x, y1, z1), r, sides=8, bevel=0)


def rail(g, mat, z0, z1, y, w=.022):
    box(g, 'body', mat, 0, y, (z0 + z1) / 2, w * .8, .007, z1 - z0, .001)
    z = z0 + .008
    while z < z1 - .004:
        box(g, 'body', mat, 0, y + .0055, z, w, .005, .0085, .0014)
        z += .045 if LOD else .0155


def both(f):
    for e in (-1, 1): f(e)


def screws(g, mat, x, pts, r=.0036, part='body'):
    """Slotted screw heads and pins on both sides."""
    if LOD: return
    for z, y in pts:
        both(lambda e: (rod(g, part, mat, (e * (x - .003), y, z), (e * (x + .0006), y, z), r, r * .9, 12, bevel=0),
                        box(g, part, ('metal', '#0d0e0f'), e * (x + .0006), y, z, .0003, r * .32, r * 1.5, 0, .6 + z * 40)))


def lathe(g, part, mat, rings, y, x=0, sides=28):
    """A turned shape along the barrel line: [(z, radius)]."""
    n = max(8, sides * 3 // 8) if LOD else sides
    bm = bmesh.new()
    loops = [[bm.verts.new((x + math.cos(t) * r, y + math.sin(t) * r, z)) for t in (math.tau * i / n for i in range(n))] for z, r in rings]
    for a, b in zip(loops, loops[1:]):
        for i in range(n): bm.faces.new((a[i - 1], a[i], b[i], b[i - 1]))
    bm.faces.new(loops[0]); bm.faces.new(loops[-1])
    g.add(part, bm, mat)


def hoop(g, mat, z0, z1, y, outer, inner, sides=28):
    """A ring you can see through."""
    n = max(8, sides * 3 // 8) if LOD else sides
    bm = bmesh.new()
    loops = [[bm.verts.new((math.cos(t) * r, y + math.sin(t) * r, z)) for t in (math.tau * i / n for i in range(n))] for z, r in ((z0, inner), (z0, outer), (z1, outer), (z1, inner))]
    for a, b in zip(loops, loops[1:] + loops[:1]):
        for i in range(n): bm.faces.new((a[i - 1], a[i], b[i], b[i - 1]))
    g.add('body', bm, mat)


def seam(g, x, z0, y0, z1, y1, part='body', w=.0009, mat=('matte', '#08090a')):
    """The fine dark line where two parts meet."""
    if LOD: return
    d = Vector((z1 - z0, y1 - y0))
    both(lambda e: box(g, part, mat, e * x, (y0 + y1) / 2, (z0 + z1) / 2, .0012, w, d.length, 0, math.atan2(d.y, d.x)))


def banana(g, z0, y0, ln, turn, w, half, mat, rib, foot, ribs, foot_mat):
    """A curved box magazine with pressed ribs."""
    R, n = ln / turn, 5 if LOD else 10
    mid = [(z0 + R * (1 - math.cos(t)), y0 - R * math.sin(t), t) for t in (turn * i / n for i in range(n + 1))]
    side = lambda k: [(z + math.cos(t) * k, y + math.sin(t) * k) for z, y, t in mid]
    prism(g, 'mag', mat, side(-w) + side(w)[::-1], half, .0018)
    for k in ribs:
        both(lambda e: prism(g, 'mag', rib, side(k - w * .1)[1:-1] + side(k + w * .1)[1:-1][::-1], .001, .0006, e * half))
    if not LOD:  # welded seam down the spine, and the feed lips
        both(lambda e: prism(g, 'mag', ('metal', '#0d0e0f'), side(w * .84)[:-1] + side(w * .89)[:-1][::-1], .0003, 0, e * half))
    z, y, t = mid[-1]
    box(g, 'mag', foot_mat, 0, y - .001, z + .001, half * 2 + .003, foot, w * 2.12, .0014, t)


# ------------------------------------------------------------------ pistols
def pistol():
    g = Gun()
    slide, frame, ink, grain, steel = ('metal', '#4b5058'), ('matte', '#24262a'), ('metal', '#111214'), ('matte', '#1a1b1e'), ('metal', '#8e959e')
    P = lambda *p: [(.19 - (x - 12) * .00041, .104 - (y - 12) * .00043) for x, y in p]
    # polymer frame: dust cover with its rail, squared guard, grip with finger swells and beavertail
    prism(g, 'body', frame, P((20, 100), (660, 100), (674, 108), (668, 124), (630, 134), (616, 150), (608, 190), (614, 240), (640, 300), (690, 380), (716, 440), (722, 468),
                             (706, 478), (548, 484), (522, 470), (520, 440), (506, 420), (512, 392), (492, 366), (496, 338), (472, 314), (468, 284), (448, 262), (440, 252),
                             (268, 260), (254, 240), (262, 165), (206, 162), (30, 160), (18, 148), (16, 112)), .0152, .0042, round=.007,
          holes=[P((282, 172), (420, 170), (440, 190), (430, 232), (398, 247), (294, 246), (281, 232))])
    both(lambda e: prism(g, 'body', grain, P((498, 232), (592, 226), (628, 300), (674, 382), (704, 458), (550, 464), (522, 430), (528, 390), (506, 350), (504, 300), (490, 268)), .0008, .0005, e * .0153, round=.004))
    both(lambda e: prism(g, 'body', ink, P((26, 122), (196, 120), (196, 128), (26, 131)), .0006, .0002, e * .0157))
    prism(g, 'body', ink, P((382, 172), (400, 170), (418, 182), (416, 198), (404, 222), (386, 242), (378, 236), (392, 212), (396, 192), (384, 184)), .0042, .0012)  # trigger
    prism(g, 'body', ink, P((456, 108), (498, 106), (500, 124), (460, 127)), .0022, .0008, .0164)  # slide stop
    box(g, 'body', ink, .0162, *[.104 - 220 * .00043, .19 - (452 * 1) * .00041], .004, .012, .009, .0012)  # magazine catch
    screws(g, ink, .0152, P((378, 140), (606, 198)), .0036)
    # slide: flat sides, chamfered nose, serrations, sights
    prism(g, 'act', slide, P((14, 46), (26, 30), (664, 28), (670, 36), (670, 98), (662, 101), (14, 101)), .0154, .0022)
    both(lambda e: prism(g, 'act', slide, P((16, 48), (120, 44), (120, 96), (16, 96)), .0005, .0004, e * .0153))
    seam(g, .0156, .186, .0668, -.076, .0668, 'act')
    seam(g, .0153, .108, .0615, .108, .036)
    seam(g, .0153, .14, .0565, .186, .0565)
    for i in range(0, 6, 2 if LOD else 1):
        both(lambda e: prism(g, 'act', ink, P((520 + i * 11, 34), (525 + i * 11, 34), (525 + i * 11, 94), (520 + i * 11, 94)), .0003, 0, e * .0154))
    box(g, 'act', ink, -.0085, .0962, .051, .015, .0016, .052, .0004)  # ejection port
    box(g, 'act', steel, -.0072, .0968, .051, .011, .0014, .046, .0004)
    prism(g, 'act', ink, P((22, 30), (38, 12), (50, 12), (54, 30)), .0024, .0006)
    both(lambda e: prism(g, 'act', ink, P((616, 30), (620, 10), (634, 10), (642, 30)), .0028, .0007, e * .0062))
    both(lambda e: box(g, 'act', ('matte', '#eafff0'), e * .0062, .1008, .19 - (640 - 12) * .00041, .0028, .003, .0012, .0003))
    box(g, 'act', ('matte', '#ff5a3a'), 0, .1005, .19 - (52 - 12) * .00041, .0026, .0028, .0012, .0003)
    rod(g, 'act', ink, (-.015, .0815, -.064), (-.019, .0815, -.064), .0062, sides=12)  # fire selector
    prism(g, 'act', steel, P((594, 54), (612, 66), (618, 82), (606, 86), (590, 68), (584, 58)), .0014, .0005, -.0188)
    tube(g, 'body', steel, .15, .1935, .0085, .0835)
    tube(g, 'body', ink, .1925, .1945, .0055, .0835)
    tube(g, 'body', ink, .175, .188, .0046, .066)  # guide rod
    prism(g, 'mag', ('metal', '#4a5058'), P((462, 200), (560, 200), (690, 470), (566, 474)), .0092, .002)
    prism(g, 'mag', frame, P((546, 480), (708, 473), (716, 494), (706, 504), (556, 506), (546, 498)), .0165, .004)
    return g


def usps():
    g = Gun()
    slide, frame, ink, steel, can, ring = ('metal', '#84878b'), ('matte', '#1e1f21'), ('metal', '#141517'), ('metal', '#8b8f94'), ('metal', '#5d6064'), ('metal', '#2b2d30')
    prism(g, 'body', frame, [(.156, .052), (-.066, .052), (-.084, .043), (-.078, .034), (-.05, .026), (-.043, .006), (-.05, -.04), (-.072, -.098), (-.068, -.11), (-.01, -.118),
                             (-.002, -.106), (.014, -.05), (.02, -.012), (.03, -.004), (.084, -.006), (.096, .006), (.098, .022), (.15, .024), (.158, .034)], .0152, .0042, round=.007,
          holes=[[(.029, .034), (.074, .034), (.084, .026), (.083, .01), (.074, .004), (.036, .004), (.028, .016)]])
    both(lambda e: prism(g, 'body', ('matte', '#17181b'), [(.011, -.006), (-.03, -.006), (-.044, -.05), (-.064, -.096), (-.014, -.108), (.004, -.052)], .0006, .0004, e * .0153, round=.005))
    if not LOD:  # moulded ribs across the grip
        for i in range(13): both(lambda e: box(g, 'body', ('matte', '#26272a'), e * .0159, -.014 - i * .0066, -.0145 - i * .0021, .0009, .0028, .031, .0003, .2))
    seam(g, .0153, .15, .0455, .1, .0455); seam(g, .0153, .15, .0375, .1, .0375)
    prism(g, 'body', ink, [(.05, .033), (.058, .033), (.056, .022), (.051, .014), (.045, .01), (.042, .014), (.048, .02), (.05, .026)], .0042, .0012)  # trigger
    both(lambda e: prism(g, 'body', ink, [(-.012, .044), (.034, .046), (.036, .052), (-.012, .052)], .0016, .0006, e * .017))  # control levers
    for i in range(3): box(g, 'body', ink, 0, .0215, .108 + i * .014, .022, .006, .007)
    screws(g, ink, .0152, [(.078, .042), (-.046, .03)], .0034)
    prism(g, 'act', slide, [(-.082, .053), (.158, .053), (.161, .062), (.161, .084), (.15, .096), (-.076, .096), (-.082, .086)], .0158, .0024)
    both(lambda e: prism(g, 'act', slide, [(.06, .062), (.157, .062), (.157, .082), (.066, .082)], .0005, .0004, e * .0157))
    seam(g, .0158, .156, .0905, -.05, .0905, 'act')
    for i in range(0, 8, 2 if LOD else 1):
        both(lambda e: box(g, 'act', ink, e * .0157, .073, -.07 + i * .0064, .0008, .033, .0026, 0))
    box(g, 'act', ink, -.009, .0948, .042, .016, .002, .054, .0004); box(g, 'act', steel, -.0076, .0954, .042, .012, .0016, .048, .0004)
    both(lambda e: prism(g, 'act', ink, [(-.072, .095), (-.07, .116), (-.062, .116), (-.056, .095)], .003, .0007, e * .0072))
    both(lambda e: box(g, 'act', ('matte', '#eafff0'), e * .0072, .1112, -.0718, .0032, .0032, .0012, .0003))
    prism(g, 'act', ink, [(.134, .095), (.14, .116), (.147, .116), (.152, .095)], .0024, .0006)
    box(g, 'act', ('matte', '#eafff0'), 0, .1115, .139, .0028, .003, .0012, .0003)
    rod(g, 'body', ink, (0, .066, -.076), (0, .08, -.092), .0052, .0062, 10)  # hammer
    tube(g, 'body', steel, .14, .186, .0084, .072)
    tube(g, 'body', can, .164, .176, .0155, .072, .0186)
    tube(g, 'body', can, .175, .394, .019, .072, sides=32)
    for i in range(0 if LOD else 14):  # knurled collar
        t = math.tau * i / 14
        box(g, 'body', ring, math.cos(t) * .0187, .072 + math.sin(t) * .0187, .187, .0016, .0016, .014, 0)
    tube(g, 'body', can, .393, .401, .019, .072, .0174, sides=32)
    for z in (.2, .204, .372, .386): tube(g, 'body', ring, z, z + .0012, .01925, .072, sides=32, bevel=0)
    tube(g, 'body', ('matte', '#050506'), .4, .4022, .0072, .072, bevel=0)
    prism(g, 'mag', ('metal', '#4a5058'), [(-.005, -.03), (-.042, -.03), (-.064, -.106), (-.02, -.112)], .0092, .002)
    prism(g, 'mag', frame, [(-.002, -.114), (-.072, -.104), (-.078, -.119), (-.07, -.128), (-.006, -.134), (0, -.126)], .0165, .004)
    return g


def deagle():
    g = Gun()
    chrome, shade, dark, ink, rubber = ('metal', '#9a9da1'), ('metal', '#86898d'), ('metal', '#4a5058'), ('metal', '#16181b'), ('rubber', '#1b1c1f')
    P = lambda *p: [(.262 - (x - 140) * .000366, .0945 - (y - 185) * .000366) for x, y in p]
    # fixed barrel: tall and flat sided under a narrower rib, ported at the muzzle
    prism(g, 'body', chrome, P((141, 242), (150, 222), (500, 222), (648, 224), (648, 268), (640, 334), (190, 332), (156, 322), (142, 292)), .0162, .0026)
    seam(g, .0163, .115, .0405, .24, .0405)
    prism(g, 'body', chrome, P((153, 208), (166, 206), (508, 208), (528, 226), (156, 228)), .0085, .002)
    both(lambda e: prism(g, 'body', shade, P((221, 259), (622, 264), (636, 290), (630, 322), (221, 322)), .0014, .0006, e * .0168))
    both(lambda e: prism(g, 'body', ink, P((500, 226), (640, 228), (628, 262), (520, 260)), .0008, .0003, e * .0163))
    tube(g, 'body', ink, .2605, .2632, .0068, .0685)
    prism(g, 'body', ink, P((168, 210), (176, 184), (190, 184), (212, 208)), .0019, .0005)
    # frame: trigger guard, grip with its rubber panels and long beavertail
    prism(g, 'body', chrome, P((490, 333), (940, 336), (1000, 352), (1012, 372), (1008, 384), (930, 384), (906, 404), (896, 452), (912, 520), (948, 640), (962, 694),
                              (956, 714), (940, 722), (760, 708), (716, 694), (720, 672), (712, 580), (700, 500), (690, 474), (566, 470), (548, 452), (546, 396), (536, 372), (500, 346)), .0155, .0034, round=.007,
          holes=[P((578, 372), (674, 372), (696, 390), (698, 442), (682, 458), (582, 456), (566, 440), (566, 392))])
    both(lambda e: prism(g, 'body', rubber, P((722, 392), (852, 386), (868, 410), (884, 470), (946, 686), (936, 698), (758, 684), (742, 660), (726, 520), (716, 420)), .002, .0012, e * .0162, round=.006))
    prism(g, 'body', dark, P((656, 382), (674, 380), (680, 420), (668, 448), (646, 462), (640, 456), (656, 430), (660, 404)), .0045, .0012)  # trigger
    both(lambda e: prism(g, 'body', shade, P((690, 356), (800, 354), (804, 372), (700, 378)), .0016, .0006, e * .0168))
    screws(g, dark, .0156, P((556, 376), (697, 458), (668, 364), (560, 345)), .0042)
    prism(g, 'body', dark, P((926, 248), (966, 240), (962, 268), (944, 300), (930, 296)), .0055, .0014)  # hammer
    # slide: only the rear moves, with its slanted serrations, safety and rear sight
    prism(g, 'act', chrome, P((642, 212), (892, 212), (920, 246), (944, 318), (946, 344), (652, 342), (636, 334), (638, 268)), .0168, .0022)
    for i in range(0, 11, 2 if LOD else 1):
        both(lambda e: prism(g, 'act', dark, P((662 + i * 22, 278), (668 + i * 22, 278), (680 + i * 22, 340), (674 + i * 22, 340)), .0004, 0, e * .0168))
    both(lambda e: prism(g, 'act', shade, P((782, 236), (868, 236), (892, 256), (884, 280), (848, 286), (816, 290), (796, 296), (782, 270)), .002, .0008, e * .0174, round=.003))
    screws(g, dark, .0192, P((866, 260)), .0055, part='act')
    prism(g, 'act', ink, P((834, 214), (842, 200), (884, 200), (884, 214)), .0095, .001)  # rear sight: a block with a notch the front blade stands in
    both(lambda e: prism(g, 'act', ink, P((846, 202), (850, 184), (884, 184), (884, 202)), .0032, .0006, e * .0063))
    prism(g, 'act', ink, P((642, 207), (790, 207), (800, 216), (642, 216)), .0125, .002)
    prism(g, 'mag', dark, P((730, 420), (850, 420), (930, 694), (762, 690)), .0095, .002)
    prism(g, 'mag', shade, P((712, 700), (940, 716), (952, 728), (900, 738), (720, 716)), .0172, .003)
    return g


# ------------------------------------------------------------------ rifles
def scope(g, y, z_eye, z_obj, body, band, ring_z, objective=.03, eyepiece=.023):
    L = z_obj - z_eye
    a, b = z_eye + L * .2, z_obj - L * .27
    tube(g, 'body', body, z_eye, z_eye + L * .15, eyepiece, y, sides=24)
    tube(g, 'body', band, z_eye - .006, z_eye + .006, eyepiece + .0015, y, sides=24)
    tube(g, 'body', body, z_eye + L * .148, a, eyepiece * .93, y, .0168, sides=24)
    tube(g, 'body', body, a, b, .0165, y)
    tube(g, 'body', body, b, b + L * .09, .0167, y, objective, sides=24)
    tube(g, 'body', body, b + L * .088, z_obj, objective, y, sides=24)
    tube(g, 'body', band, z_obj - .008, z_obj + .002, objective + .0016, y, sides=24)
    tube(g, 'body', ('glass', '#6fb4e8'), z_obj, z_obj + .003, objective - .005, y, bevel=0)
    tube(g, 'body', ('glass', '#24435c'), z_eye - .0085, z_eye - .0055, eyepiece - .004, y, bevel=0)
    mid = (ring_z[0] + ring_z[1]) / 2
    box(g, 'body', body, 0, y, mid, .04, .038, .04, .008)
    rod(g, 'body', band, (0, y + .012, mid), (0, y + .042, mid), .0128, .012)
    both(lambda e: rod(g, 'body', band, (e * .015, y, mid), (e * .037, y, mid), .012, .011))
    for z in ring_z:
        tube(g, 'body', band, z - .009, z + .009, .0205, y)
        box(g, 'body', band, 0, y - .029, z, .018, .034, .016, .002)


def bolt(g, y, steel, dark):
    tube(g, 'act', steel, -.13, .11, .0102, y)
    tube(g, 'act', dark, -.146, -.126, .0128, y, .0115)
    rod(g, 'act', steel, (-.008, y, -.03), (-.044, .058, -.036), .0062, .0052, 12)
    rod(g, 'act', steel, (-.044, .058, -.036), (-.064, .034, -.042), .0052, .006, 12)
    rod(g, 'act', dark, (-.063, .0355, -.0415), (-.073, .022, -.045), .0112, .0105, 14, .004)


def sniper():
    g = Gun()
    olive, olive2, dark, black, steel, ink = ('matte', '#4f4c3b'), ('matte', '#423f31'), ('metal', '#2d3137'), ('metal', '#1b1d20'), ('metal', '#a3acb6'), ('matte', '#16181b')
    P = lambda *p: [(.052 + (x - 195) * .00208, .074 - (y - 141) * .00208) for x, y in p]
    # one piece chassis: thumbhole butt, grip, guard and the long flat fore-end
    prism(g, 'body', olive, P((45, 150), (72, 149), (116, 150), (176, 149), (190, 146), (215, 141), (388, 141), (398, 146), (398, 163), (384, 172), (300, 174), (262, 182),
                             (246, 183), (214, 186), (210, 190), (182, 190), (174, 186), (168, 213), (130, 210), (108, 196), (74, 190), (58, 196), (44, 200)), .0225, .005, round=.012,
          holes=[P((134, 171), (141, 165), (152, 164), (158, 170), (155, 185), (146, 191), (133, 190), (129, 183)),
                 P((184, 165), (188, 162), (206, 162), (210, 167), (209, 181), (204, 185), (188, 184), (183, 178))])
    prism(g, 'body', black, P((19, 143), (27, 141), (46, 143), (46, 207), (19, 210)), .023, .004, round=.006)  # butt pad
    prism(g, 'body', dark, P((47, 138), (52, 133), (100, 134), (103, 141), (98, 145), (48, 145)), .019, .006)  # cheek piece
    both(lambda e: box(g, 'body', dark, e * .012, .074 - 7 * .00208, .052 - 130 * .00208, .006, .016, .016))
    rod(g, 'body', steel, (0, -.01, .052 - 128 * .00208), (0, -.1, .052 - 128 * .00208), .0065, sides=10)  # monopod
    tube_y = .074 - 70 * .00208
    rod(g, 'body', dark, (0, -.098, .052 - 128 * .00208), (0, -.108, .052 - 128 * .00208), .015, sides=14)
    both(lambda e: prism(g, 'body', olive2, P((258, 150), (384, 150), (384, 158), (264, 160)), .0005, .0004, e * .0225))
    seam(g, .0226, .052 - 63 * .00208, .055, .052 - 63 * .00208, .01)
    screws(g, ink, .0225, P((60, 156), (60, 186), (84, 156), (112, 157), (102, 186), (160, 206), (176, 158), (214, 162), (270, 164), (330, 158), (392, 154)), .005)
    box(g, 'body', black, 0, .074 - 20 * .00208, .052 - 63 * .00208, .05, .026, .022, .003)  # sling block
    line(g, 'body', dark, [(.074, .005), (.077, -.01), (.07, -.022), (.058, -.028)], .0036)
    prism(g, 'body', dark, [(.062, .012), (.07, .012), (.067, -.004), (.06, -.016), (.054, -.018), (.056, -.01), (.061, -.004)], .004, .0012)  # trigger
    # action, rail, long plain barrel and its brake
    prism(g, 'body', dark, P((176, 133), (288, 132), (298, 136), (298, 143), (176, 145)), .018, .006)
    box(g, 'body', black, -.0162, .08, .05, .0065, .018, .09)  # ejection port
    rail(g, black, -.02, .165, .091, .02)
    tube(g, 'body', black, .2, .32, .0158, .074, .0132)
    tube(g, 'body', black, .318, .918, .0128, .074, .0108)
    tube(g, 'body', dark, .916, .972, .016, .074)
    for z in (.93, .945, .96): box(g, 'body', ink, 0, .074, z, .0335, .009, .006, .0006)
    tube(g, 'body', ink, .971, .9735, .007, .074, bevel=0)
    scope(g, .137, -.12, .33, black, dark, (.012, .145))
    bolt(g, .074, steel, black)
    prism(g, 'mag', black, [(.076, .016), (.168, .016), (.174, -.052), (.08, -.06)], .0165, .004)
    prism(g, 'mag', ('matte', '#101113'), [(.078, -.054), (.176, -.046), (.177, -.062), (.08, -.072)], .019, .004)
    return g


def ssg():
    g = Gun()
    body, green, grip, dark, black, steel, ink = ('metal', '#3a3f46'), ('matte', '#3d4137'), ('rubber', '#1f2123'), ('metal', '#2d3137'), ('metal', '#1b1d20'), ('metal', '#a3acb6'), ('matte', '#101113')
    P = lambda *p: [(.055 + (238 - x) * .00417, .074 - (y - 66) * .00417) for x, y in p]
    # fore-end, then the chassis running back over the trigger into the grip
    prism(g, 'body', body, P((99, 69), (184, 69), (184, 82), (99, 80)), .019, .006)
    for i in range(5):
        both(lambda e: box(g, 'body', ink, e * .0189, .022, .59 - i * .045, .0012, .01, .022, .0003))
    prism(g, 'body', body, [(.29, .06), (.29, .006), (.1, .002), (.084, .012), (.02, .018), (-.03, .012), (-.07, .02), (-.12, .03), (-.13, .05), (-.06, .058), (.0, .064), (.2, .066)], .0205, .0026, round=.004)
    both(lambda e: prism(g, 'body', green, [(.285, .048), (.285, .012), (.12, .008), (.09, .02), (.03, .026), (-.02, .022), (-.06, .032), (-.02, .05), (.1, .052)], .0008, .0006, e * .0205, round=.004))
    screws(g, black, .0212, [(.26, .03), (.13, .03), (.02, .042), (-.05, .042)], .0044)
    prism(g, 'body', grip, [(.29, .012), (.262, -.022), (.11, -.028), (.096, -.012), (.09, .012)], .0215, .004, round=.006)  # magazine housing
    organic(g, 'body', grip, [(.03, .02), (-.038, .02), (-.042, -.02), (-.058, -.048), (-.074, -.08), (-.078, -.096), (-.058, -.108), (-.024, -.11), (-.018, -.094),
                            (-.004, -.078), (-.01, -.062), (.006, -.044), (.004, -.03), (.022, -.008)], .0172, .014, None, 900)
    line(g, 'body', dark, [(.098, -.014), (.084, -.03), (.03, -.026), (.012, -.006)], .0038)
    prism(g, 'body', dark, [(.062, .016), (.07, .016), (.067, 0), (.06, -.012), (.054, -.014), (.056, -.006), (.061, 0)], .004, .0012)
    # skeleton stock: tube, strut, cheek rest on its posts, thick pad and the foot under it
    prism(g, 'body', dark, [(-.115, .052), (-.262, .05), (-.262, .012), (-.12, .022)], .013, .005,
          holes=[[(-.135, .044), (-.19, .043), (-.165, .023), (-.137, .027)], [(-.202, .042), (-.25, .042), (-.25, .02), (-.178, .022)]])
    line(g, 'body', body, [(-.13, .028), (-.262, -.038)], .0055)
    prism(g, 'body', black, P((306, 74), (318, 72), (322, 74), (322, 100), (318, 102), (306, 100)), .021, .006)
    prism(g, 'body', ink, P((321, 73), (334, 72), (336, 76), (336, 99), (332, 102), (321, 101)), .023, .008)
    prism(g, 'body', ('matte', '#2c312a'), P((267, 63), (303, 63), (303, 72), (270, 72)), .02, .007)
    for x in (285, 298): box(g, 'body', dark, 0, .046 + .0, .055 + (238 - x) * .00417, .012, .026, .008)
    rod(g, 'body', steel, (0, -.05, -.31), (0, -.098, -.31), .0042, sides=10)
    rod(g, 'body', black, (0, -.096, -.31), (0, -.106, -.31), .011, sides=12)
    # bipod folded along the barrel
    box(g, 'body', dark, 0, .016, .6, .024, .022, .03, .003)
    box(g, 'body', dark, 0, .018, .578, .016, .018, .03, .002)
    both(lambda e: (rod(g, 'body', black, (e * .011, .008, .6), (e * .016, .008, .82), .0046, sides=10), rod(g, 'body', dark, (e * .016, .008, .815), (e * .016, .008, .84), .0068, sides=10)))
    # action, rail, fluted barrel and brake
    prism(g, 'body', body, P((166, 62), (225, 61), (240, 68), (240, 72), (166, 72)), .0175, .006)
    box(g, 'body', black, -.0158, .08, .12, .0045, .012, .075)
    rail(g, black, .01, .3, .088, .019)
    tube(g, 'body', dark, .29, .4, .0148, .074, .0112)
    tube(g, 'body', dark, .398, .9, .011, .074, .0102)
    both(lambda e: box(g, 'body', ink, e * .0103, .074, .62, .0012, .004, .34, .0003))
    tube(g, 'body', black, .898, .963, .0142, .074)
    for z in (.915, .932, .949): box(g, 'body', ink, 0, .074, z, .0295, .008, .007, .0006)
    tube(g, 'body', ink, .962, .9645, .0064, .074, bevel=0)
    scope(g, .137, -.09, .36, black, dark, (.0, .14), .029, .022)
    bolt(g, .074, steel, black)
    prism(g, 'mag', black, [(.1, .012), (.182, .012), (.184, -.062), (.108, -.068)], .0162, .004)
    prism(g, 'mag', ink, [(.103, -.064), (.19, -.058), (.191, -.074), (.105, -.08)], .0185, .004)
    return g


def rifle():
    g = Gun()
    steel, dark, black, bright, wood, grip = ('metal', '#37383a'), ('metal', '#27282a'), ('metal', '#141516'), ('metal', '#8d9094'), ('wood', '#5a3a24'), ('matte', '#1b1c1f')
    # grip and guard
    organic(g, 'body', grip, [(.024, .024), (-.038, .024), (-.036, -.014), (-.048, -.056), (-.068, -.102), (-.064, -.11), (-.02, -.12), (-.012, -.112), (0, -.064), (.014, -.022), (.026, .006)], .0168, .014, None, 800)
    seam(g, .0191, -.095, .0795, .124, .0795)
    line(g, 'body', dark, [(.022, .014), (.03, -.027), (.08, -.033), (.094, -.012), (.096, .016)], .0034)
    prism(g, 'body', dark, [(.053, .016), (.061, .016), (.058, .0), (.05, -.016), (.044, -.018), (.047, -.008), (.052, 0)], .0038, .0012)
    # stamped receiver, ribbed dust cover, lever and pins
    prism(g, 'body', steel, [(-.1, .022), (.06, .02), (.072, .012), (.172, .012), (.2, .028), (.2, .082), (-.1, .082)], .019, .0014)
    prism(g, 'body', steel, [(-.1, .08), (.124, .08), (.124, .098), (.11, .107), (-.068, .107), (-.094, .097)], .0172, .0095)
    for i in range(4): box(g, 'body', dark, 0, .1066, -.04 + i * .038, .022, .0032, .009, .001)
    both(lambda e: prism(g, 'body', dark, [(.09, .028), (.15, .028), (.15, .052), (.102, .052)], .0012, .0005, e * .019))
    prism(g, 'body', dark, [(-.06, .058), (.056, .055), (.064, .046), (.02, .045), (-.05, .047), (-.066, .052)], .0016, .0006, -.0206)  # safety lever
    screws(g, bright, .0202, [(-.082, .038), (-.082, .066), (.182, .042), (.182, .07), (.06, .03), (.022, .042)], .0034)
    box(g, 'body', black, -.0182, .08, .05, .003, .016, .086)
    box(g, 'act', bright, -.0188, .08, .048, .004, .012, .078)
    rod(g, 'act', bright, (-.02, .08, .082), (-.047, .084, .082), .0048, .0066, 12)
    # rear sight
    prism(g, 'body', dark, [(.14, .08), (.216, .08), (.216, .104), (.19, .116), (.14, .114)], .014, .003)
    both(lambda e: box(g, 'body', black, e * .0058, .118, .148, .0046, .0095, .008, .001))
    box(g, 'body', black, 0, .117, .188, .012, .004, .05, .001)
    # butt stock and the two handguards
    STOCK = [(-.392, -.086, .054, .0208), (-.33, -.0625, .0605, .0206), (-.25, -.029, .0675, .0192), (-.17, .003, .0735, .0174), (-.095, .0235, .0775, .0166)]
    loft(g, 'body', wood, STOCK, 3.2, 18)
    loft(g, 'body', steel, [(-.4005, -.0885, .0545, .021), (-.391, -.0865, .055, .0214)], 3.2, 2, lip=.002)  # butt plate, its trap, tang and sling loop
    prism(g, 'body', dark, [(-.4015, -.045), (-.3995, -.045), (-.3995, -.012), (-.4015, -.012)], .0095, .0006)
    prism(g, 'body', steel, [(-.17, .071), (-.17, .0745), (-.1, .0805), (-.1, .074)], .0088, .0012)
    for z, y in ((-.152, .0757), (-.127, .0778)): rod(g, 'body', bright, (0, y - .002, z), (0, y + .0009, z), .0036, sides=12)
    prism(g, 'body', dark, [(-.318, -.0625), (-.268, -.0405), (-.268, -.0355), (-.318, -.0565)], .008, .001)
    line(g, 'body', dark, [(-.31, -.058), (-.314, -.074), (-.284, -.0605), (-.279, -.045)], .0019)
    loft(g, 'body', dark, [(-.112, .0165, .0805, .0186), (-.092, .021, .083, .019)], 5, 2, lip=.0015)
    loft(g, 'body', wood, [(.208, .021, .0655, .0215), (.25, .0145, .0655, .0243), (.31, .013, .0655, .0247), (.36, .018, .0655, .0235), (.394, .0255, .0655, .0212)], 2.9, 16, .11)
    loft(g, 'body', wood, [(.2215, .0665, .1115, .0178), (.27, .0665, .1135, .0196), (.33, .0665, .1125, .0192), (.3815, .0665, .1095, .0172)], 2.5, 14, 0, flat=.3)
    tube(g, 'body', black, .206, .4, .0165, .0635, sides=20)  # the liner seen in the split between the guards
    for z in (.2155, .3845): loft(g, 'body', dark, [(z - .005, .064, .1135, .0192), (z + .005, .064, .1135, .0192)], 2.5, 2, lip=.001, flat=.3)
    loft(g, 'body', dark, [(.194, .0185, .0665, .0234), (.212, .0185, .0665, .0234)], 3.4, 2, lip=.0012); loft(g, 'body', dark, [(.388, .0215, .0665, .0232), (.404, .0215, .0665, .0232)], 3.4, 2, lip=.0012)
    # barrel, gas tube and block, cleaning rod, front sight and the slant brake
    tube(g, 'body', dark, .37, .45, .0112, .096, .0104)
    prism(g, 'body', dark, [(.424, .048), (.454, .048), (.476, .104), (.446, .11)], .011, .003)
    tube(g, 'body', steel, .2, .632, .0102, .06, .0095)
    rod(g, 'body', steel, (0, .04, .39), (0, .04, .642), .0028, sides=8)
    prism(g, 'body', dark, [(.556, .048), (.598, .048), (.592, .08), (.582, .1), (.57, .1), (.562, .08)], .0095, .003)
    both(lambda e: prism(g, 'body', dark, [(.566, .094), (.586, .094), (.58, .13), (.573, .13)], .0021, .0007, e * .0086))
    rod(g, 'body', black, (0, .095, .576), (0, .1215, .576), .0028, .0018, 8)
    tube(g, 'body', steel, .625, .66, .0136, .06)
    prism(g, 'body', steel, [(.658, .048), (.684, .056), (.668, .072), (.658, .072)], .012, .003)
    tube(g, 'body', black, .66, .678, .0072, .059)
    banana(g, .122, .016, .222, .92, .035, .0128, steel, ('metal', '#3a3b3d'), .008, (-.02, -.008, .004, .016), black)
    return g


def smg():
    g = Gun()
    upper, lower, hi, black, steel, ink = ('matte', '#383d45'), ('matte', '#2a2e34'), ('matte', '#454b54'), ('metal', '#16181b'), ('metal', '#a3acb6'), ('matte', '#101113')
    P = lambda *p: [(.05 + (335 - x) * .00089, .142 - (y - 117) * .00105) for x, y in p]
    # long upper receiver, sloped nose, and the lower with its magazine well
    prism(g, 'body', upper, P((42, 150), (52, 144), (182, 146), (392, 146), (398, 121), (422, 120), (444, 148), (494, 162), (500, 172), (490, 210), (400, 212), (172, 212), (164, 200), (44, 186)), .0195, .003, round=.003)
    seam(g, .0196, .19, .044, -.085, .044)
    seam(g, .0196, .19, .11, .19, .045)
    both(lambda e: prism(g, 'body', upper, P((190, 152), (380, 152), (380, 178), (190, 178)), .0006, .0005, e * .0195, round=.003))
    prism(g, 'body', lower, P((172, 208), (490, 208), (486, 224), (404, 228), (396, 246), (372, 256), (368, 274), (312, 276), (298, 268), (262, 266), (260, 258), (204, 258), (206, 214)), .0165, .0022, round=.005,
          holes=[P((318, 242), (356, 242), (362, 252), (352, 266), (322, 266), (314, 254))])
    organic(g, 'body', lower, P((364, 244), (408, 240), (420, 262), (434, 292), (452, 318), (448, 326), (408, 346), (398, 338), (392, 312), (376, 284), (370, 266)), .0168, .014, None, 800)
    both(lambda e: prism(g, 'body', ink, P((386, 270), (412, 262), (438, 314), (412, 328), (400, 308)), .0006, .0005, e * .0159, round=.004))
    prism(g, 'body', black, P((336, 244), (344, 244), (343, 256), (336, 264), (331, 262), (335, 254)), .0038, .0012)  # trigger
    # handguard with rails on the sides and underneath
    prism(g, 'body', lower, P((40, 182), (170, 182), (172, 222), (158, 226), (52, 224), (40, 214)), .02, .004, round=.004)
    both(lambda e: box(g, 'body', black, e * .0214, .142 - (190 - 117) * .00105, .05 + 233 * .00089, .006, .019, .1, .001))
    for i in range(0, 6, 2 if LOD else 1):
        both(lambda e: box(g, 'body', ('metal', '#2d3137'), e * .0248, .142 - (190 - 117) * .00105, .05 + (335 - 68 - i * 18) * .00089, .004, .023, .008, .001))
    rail(g, black, .2, .31, .022)
    prism(g, 'body', black, P((46, 220), (60, 220), (58, 240), (46, 238)), .006, .002)
    # sights and top rail
    rail(g, black, .05 + (335 - 390) * .00089, .05 + (335 - 226) * .00089, .1155)
    prism(g, 'body', black, P((40, 148), (50, 117), (72, 116), (78, 130), (76, 146)), .011, .0025, holes=[P((55, 122), (68, 122), (68, 136), (55, 136))])
    box(g, 'body', black, 0, .128, .05 + (335 - 62) * .00089, .0028, .02, .004, .0006)
    both(lambda e: box(g, 'body', black, e * .0085, .134, .05 + (335 - 424) * .00089, .005, .017, .018, .001))
    box(g, 'body', black, 0, .1255, .05 + (335 - 424) * .00089, .022, .008, .026, .001)
    both(lambda e: prism(g, 'body', ink, P((250, 185), (322, 185), (322, 196), (250, 196)), .0006, 0, e * .0202))
    screws(g, black, .0197, P((230, 192), (384, 214), (478, 184), (190, 216)), .0042)
    box(g, 'act', steel, -.0207, .086, .05, .002, .016, .06)
    rod(g, 'act', black, (.014, .1, .22), (.042, .106, .222), .0056, .0068, 12)  # cocking handle
    # barrel
    tube(g, 'body', black, .3, .345, .0092, .074)
    tube(g, 'body', black, .325, .343, .012, .074)
    tube(g, 'body', ink, .342, .3445, .0062, .074, bevel=0)
    # folding stock: one frame with its two openings, hinged on the receiver
    box(g, 'body', black, 0, .07, -.098, .03, .06, .022, .003)
    prism(g, 'body', lower, P((494, 176), (520, 172), (592, 162), (716, 166), (724, 174), (722, 272), (710, 276), (660, 270), (590, 222), (540, 214), (494, 206)), .009, .0028, round=.006,
          holes=[P((530, 186), (548, 182), (580, 180), (582, 204), (556, 204), (536, 196)), P((602, 178), (692, 178), (696, 186), (696, 250), (682, 254), (604, 208))])
    prism(g, 'body', black, P((704, 162), (722, 164), (726, 272), (708, 276)), .0165, .005)
    # straight stick magazine
    prism(g, 'mag', lower, P((214, 232), (254, 232), (214, 446), (168, 440)), .0116, .0016)
    if not LOD:
        for i in range(6): both(lambda e: box(g, 'mag', ink, e * .0117, -.045 - i * .022, .144 + i * .0045, .0004, .004, .004, 0))
    both(lambda e: prism(g, 'mag', hi, P((228, 270), (236, 270), (204, 432), (196, 431)), .001, .0004, e * .0122))
    prism(g, 'mag', ink, P((168, 434), (216, 440), (214, 450), (166, 444)), .014, .002)
    return g


def m4():
    g = Gun()
    alloy, dark, black, steel, poly, ink = ('metal', '#27282a'), ('metal', '#1f2021'), ('metal', '#131415'), ('metal', '#8d9094'), ('matte', '#1c1d1e'), ('matte', '#0c0d0e')
    P = lambda *p: [(.055 + (957 - y) * .000734, .06 + (x - 390) * .00078) for x, y in p]
    # upper receiver and its short rail; lower with the flared magazine well
    prism(g, 'body', alloy, [(-.045, .054), (.192, .054), (.196, .06), (.196, .084), (.186, .092), (-.035, .092), (-.046, .084)], .0158, .003)
    prism(g, 'body', alloy, [(-.05, .056), (-.056, .046), (-.052, .034), (-.03, .024), (.02, .02), (.098, .017), (.188, .017), (.194, .03), (.19, .056)], .0148, .0022, round=.005)
    prism(g, 'body', alloy, [(.1, .044), (.103, -.016), (.108, -.026), (.178, -.03), (.186, -.024), (.19, .044)], .0168, .0024, round=.004)
    both(lambda e: prism(g, 'body', dark, [(.112, .012), (.114, -.016), (.172, -.02), (.178, .012)], .0005, .0004, e * .0168, round=.003))
    seam(g, .0159, -.04, .0555, .098, .0555)
    lathe(g, 'body', dark, [(-.06, .0175), (-.045, .0195), (-.04, .0195)], .069, sides=24)
    rail(g, dark, -.04, .194, .094, .0205)
    screws(g, black, .0149, [(-.034, .04), (.066, .036), (.012, .034)], .0042); screws(g, black, .0169, [(.182, .036)], .0042)
    both(lambda e: prism(g, 'body', black, [(-.012, .043), (-.002, .046), (.022, .041), (.022, .037), (-.002, .036), (-.012, .037)], .0016, .0006, e * .0156))  # selector
    prism(g, 'body', black, [(.086, .052), (.094, .052), (.096, .022), (.086, .026)], .0014, .0005, .0158)  # bolt catch
    rod(g, 'body', black, (-.0155, .034, .088), (-.0185, .034, .088), .0052, sides=12)  # magazine release
    # right side: port, cover, deflector, forward assist
    box(g, 'body', ink, -.0157, .073, .075, .0008, .022, .08, 0)
    prism(g, 'body', dark, [(.036, .058), (.114, .058), (.114, .063), (.036, .063)], .0016, .0005, -.0168)
    prism(g, 'body', alloy, [(.014, .06), (.03, .062), (.03, .087), (.022, .087)], .0035, .0012, -.0172)
    rod(g, 'body', dark, (-.012, .072, -.006), (-.026, .068, -.018), .0068, sides=14)
    box(g, 'body', steel, -.0158, .073, .074, .0014, .016, .07, .0004)
    # charging handle at the back of the rail: its own part, drawn to the rear on a reload
    box(g, 'act', dark, 0, .0885, -.02, .012, .007, .07, .001)
    prism(g, 'act', dark, [(-.062, .0845), (-.05, .0845), (-.048, .0925), (-.06, .0925)], .0215, .0018)
    both(lambda e: box(g, 'act', black, e * .019, .0885, -.056, .006, .0065, .018, .0012))
    # slim handguard with its slots, delta ring, front sight tower
    lathe(g, 'body', dark, [(.194, .022), (.2, .0265), (.208, .0265), (.212, .0235), (.216, .0235)], .062, sides=26)
    prism(g, 'body', poly, [(.214, .03), (.222, .026), (.4, .026), (.418, .034), (.43, .05), (.43, .082), (.416, .092), (.4, .096), (.222, .096), (.214, .092)], .0232, .0085)
    both(lambda e: seam(g, .0234, .222, .0465, .416, .0465))
    both(lambda e: [prism(g, 'body', ink, [(z, .066), (z + .003, .0625), (z + .037, .0625), (z + .04, .066), (z + .037, .0695), (z + .003, .0695)], .0008, .0004, e * .0232) for z in (.245, .3, .355)])
    both(lambda e: [prism(g, 'body', ink, [(z, .036), (z + .002, .0335), (z + .018, .0335), (z + .02, .036), (z + .018, .0385), (z + .002, .0385)], .0006, .0003, e * .0222) for z in (.25, .29, .33, .37)])
    prism(g, 'body', dark, [(.415, .068), (.438, .068), (.466, .068), (.466, .052), (.474, .052), (.474, .104), (.468, .127), (.458, .127), (.416, .078)], .0072, .0016, holes=[[(.436, .078), (.46, .078), (.461, .1), (.457, .106)]])
    prism(g, 'body', dark, [(.452, .046), (.478, .046), (.478, .074), (.452, .074)], .0105, .002)
    # barrel and suppressor
    tube(g, 'body', dark, .42, .52, .0086, .06)
    lathe(g, 'body', dark, [(.498, .0125), (.5, .0138), (.512, .0138), (.516, .0182), (.518, .0188), (.694, .0188), (.702, .0175), (.705, .0155)], .06, sides=32)
    for z in (.53, .5345, .672, .684): tube(g, 'body', black, z, z + .0013, .01905, .06, sides=32, bevel=0)
    for i in range(0 if LOD else 12):
        t = math.tau * i / 12
        box(g, 'body', black, math.cos(t) * .0137, .06 + math.sin(t) * .0137, .506, .0014, .0014, .01, 0)
    tube(g, 'body', ink, .7045, .7065, .0062, .06, bevel=0)
    # pistol grip
    organic(g, 'body', poly, [(.03, .022), (-.05, .03), (-.05, .016), (-.042, -.006), (-.052, -.05), (-.07, -.1), (-.066, -.11), (-.02, -.12), (-.013, -.113), (-.002, -.066), (.008, -.034), (.022, -.008), (.03, .008)], .0166, .014, None, 900)
    for i in range(0 if LOD else 13): both(lambda e: box(g, 'body', ink, e * .0156, -.024 - i * .006, -.018 - i * .0022, .0006, .0012, .03, 0, .25))
    prism(g, 'body', ink, [(-.068, -.104), (-.018, -.115), (-.017, -.121), (-.066, -.111)], .0148, .0016)
    prism(g, 'body', alloy, [(.022, .02), (.028, -.018), (.04, -.027), (.076, -.027), (.092, -.018), (.1, -.018), (.1, .02)], .0062, .0014, round=.007, holes=[[(.03, .016), (.034, -.014), (.044, -.0215), (.074, -.0215), (.089, -.012), (.094, .016)]])
    prism(g, 'body', steel, [(.054, .02), (.063, .02), (.061, .002), (.054, -.012), (.047, -.014), (.05, -.004), (.054, .004)], .003, .001)
    # sliding stock on its tube: long triangular opening, slots, lever
    tube(g, 'body', dark, -.23, -.05, .0145, .069)
    for i in range(0 if LOD else 4): box(g, 'body', black, 0, .054, -.066 - i * .01, .009, .003, .0045, .0005)
    prism(g, 'body', poly, [(-.105, .086), (-.105, .048), (-.122, .042), (-.262, -.062), (-.27, -.082), (-.292, -.084), (-.306, -.06), (-.314, .078), (-.306, .086)], .0165, .0036, round=.007,
          holes=[[(-.158, .034), (-.252, -.036), (-.266, -.036), (-.268, .034)]])
    both(lambda e: [prism(g, 'body', ink, [(z, .068), (z - .003, .071), (z - .032, .071), (z - .035, .068), (z - .032, .065), (z - .003, .065)], .0006, 0, e * .0165) for z in (-.125, -.25)])
    both(lambda e: prism(g, 'body', dark, [(-.17, .048), (-.174, .04), (-.262, .04), (-.262, .048)], .0008, .0004, e * .0165))
    prism(g, 'body', poly, [(-.176, .036), (-.184, .036), (-.224, .006), (-.22, .0), (-.212, .002)], .006, .0016)
    prism(g, 'body', ('rubber', '#121314'), [(-.29, -.086), (-.3, -.085), (-.314, -.06), (-.322, .078), (-.316, .086), (-.306, .086)], .0172, .002)
    # compact round sight on a low mount, and a folded backup sight behind it
    hoop(g, black, .052, .1, .134, .0192, .0165)
    hoop(g, dark, .05, .054, .134, .0202, .0163); hoop(g, dark, .098, .102, .134, .0202, .0163)
    prism(g, 'body', dark, [(.056, .1), (.096, .1), (.092, .118), (.06, .118)], .0088, .0014)
    box(g, 'body', dark, 0, .102, .076, .027, .007, .034, .0014); screws(g, steel, .0136, [(.076, .102)], .0042)
    rod(g, 'body', dark, (0, .1515, .076), (0, .159, .076), .0072, sides=18); rod(g, 'body', dark, (-.0175, .134, .076), (-.0255, .134, .076), .0078, sides=18); rod(g, 'body', dark, (.0175, .134, .076), (.0225, .134, .076), .0062, sides=18)
    box(g, 'body', ('matte', '#ff3b30'), 0, .134, .076, .0018, .0018, .0008, 0)
    prism(g, 'body', dark, [(-.036, .098), (.008, .098), (.004, .107), (-.026, .109), (-.036, .106)], .0105, .0016); screws(g, black, .0107, [(-.026, .1035)], .0042)
    # polymer magazine, waffled
    mag = [(.108, .012), (.178, .012), (.184, -.05), (.2, -.112), (.212, -.15), (.142, -.17), (.128, -.12), (.112, -.05)]
    prism(g, 'mag', poly, mag, .0115, .0022)
    prism(g, 'mag', poly, [(.139, -.158), (.21, -.138), (.216, -.156), (.212, -.162), (.143, -.181), (.137, -.176)], .0132, .0022)
    for i in range(3):
        y, z = -.044 - i * .036, .12 + i * .0075 + i * i * .0022
        both(lambda e: [prism(g, 'mag', poly, [(z + k * .031, y), (z + k * .031 + .025, y + .004), (z + k * .031 + .032, y - .024), (z + k * .031 + .007, y - .028)], .0012, .0008, e * .0115) for k in (0, 1)])
    return g


def uzi():
    g = Gun()
    steel, dark, black, bright, poly, ink = ('metal', '#2b2c2d'), ('metal', '#222324'), ('metal', '#131415'), ('metal', '#8d9094'), ('matte', '#1b1c1d'), ('matte', '#0c0d0e')
    P = lambda *p: [(.052 - (x - 432) * .0008, .07 + (360 - y) * .0008) for x, y in p]
    # pressed steel receiver, its top cover, lower housing and hinge
    prism(g, 'body', steel, P((268, 318), (300, 316), (950 - 200, 316), (758, 324), (758, 404), (400, 404), (392, 396), (268, 396)), .0215, .0022)
    prism(g, 'body', steel, P((250, 308), (300, 308), (316, 299), (676, 299), (676, 310), (668, 318), (250, 320)), .0185, .0024)
    prism(g, 'body', dark, P((395, 362), (585, 362), (585, 402), (395, 402)), .0228, .0014)
    prism(g, 'body', dark, P((588, 372), (770, 372), (792, 390), (794, 408), (590, 410)), .0232, .0016)
    prism(g, 'body', dark, P((755, 324), (778, 328), (790, 348), (792, 408), (755, 408)), .0195, .002)
    for x0, x1, y in ((406, 582, 333), (406, 582, 350), (605, 693, 331), (605, 693, 349)):
        both(lambda e: prism(g, 'body', steel, P((x0, y - 4), (x1, y - 4), (x1 + 3, y), (x1, y + 4), (x0, y + 4), (x0 - 3, y)), .0014, .001, e * .0215))
    both(lambda e: prism(g, 'body', steel, P((648, 387), (754, 387), (758, 392), (754, 397), (648, 397), (644, 392)), .0014, .001, e * .0232))
    both(lambda e: prism(g, 'body', ink, P((444, 370), (540, 370), (540, 386), (444, 386)), .0005, 0, e * .0228))
    both(lambda e: prism(g, 'body', dark, P((448, 373), (536, 373), (536, 383), (448, 383)), .0012, .0005, e * .0228))
    screws(g, black, .0229, P((408, 378), (566, 382)), .0046); screws(g, black, .0233, P((630, 393),), .004); screws(g, black, .0196, P((776, 362), (784, 394)), .0062)
    seam(g, .0186, *P((262, 319))[0], *P((672, 319))[0])
    # sling loop on the left, port and bolt on the right, knurled cocking knob on top
    line(g, 'body', dark, P((342, 328), (382, 328), (388, 336), (382, 344), (342, 344), (336, 336), (342, 328)), .0022, .0235)
    rod(g, 'body', dark, (.021, *P((362, 326))[0][::-1]), (.03, *P((362, 326))[0][::-1]), .0062, .005, 14)
    box(g, 'body', ink, -.0216, .087, .045, .0008, .02, .066, 0)
    box(g, 'act', bright, -.0216, .087, .044, .0014, .016, .06, .0003)
    z = P((467, 0))[0][0]
    rod(g, 'act', dark, (0, .116, z), (0, .122, z), .0085, sides=16); rod(g, 'act', dark, (0, .121, z), (0, .1335, z), .0125, .0122, 22)
    for i in range(0 if LOD else 16):
        t = math.tau * i / 16
        box(g, 'act', black, math.cos(t) * .0124, .1275, z + math.sin(t) * .0124, .0012, .0095, .0012, 0)
    # ribbed fore-end with its white screws, barrel nut, barrel
    prism(g, 'body', poly, P((191, 333), (320, 331), (332, 344), (344, 360), (386, 360), (388, 406), (220, 409), (206, 402), (194, 392)), .025, .0065, round=.005)
    for i in range(3 if LOD else 17):
        x = 200 + i * (60 if LOD else 11)
        both(lambda e: prism(g, 'body', ink, P((x, 340 if x < 325 else 366), (x + 3.4, 340 if x < 325 else 366), (x + 3.4, 400), (x, 400)), .0006, 0, e * .025))
    screws(g, bright, .0256, P((228, 380), (353, 379)), .0052)
    tube(g, 'body', dark, *[P((x, 0))[0][0] for x in (192, 148)], .0195, .07, sides=26)
    for i in range(0 if LOD else 20):
        t = math.tau * i / 20
        box(g, 'body', black, math.cos(t) * .0194, .07 + math.sin(t) * .0194, P((168, 0))[0][0], .0016, .0016, .026, 0)
    tube(g, 'body', steel, .27, .348, .0108, .07); tube(g, 'body', ink, .3475, .3495, .0064, .07, bevel=0)
    # grip, turned nearly upright about the trigger: js/grips.js has the hand turned with it (UPRIGHT degrees)
    c, d = math.cos(math.radians(UPRIGHT)), math.sin(math.radians(UPRIGHT))
    T = lambda *p: [(.055 + (z - .055) * c - (y - .005) * d, .005 + (z - .055) * d + (y - .005) * c) for z, y in p]
    organic(g, 'body', poly, T((.03, .05), (-.05, .05), (-.052, .02), (-.046, -.02), (-.066, -.108), (-.06, -.117), (-.006, -.129), (0, -.122), (.018, -.04), (.026, -.01)), .0178, .013, None, 900)
    for i in range(0 if LOD else 15): both(lambda e: prism(g, 'body', ink, T((.008 - i * .0016, -.03 - i * .0055), (-.018 - i * .0016, -.03 - i * .0055), (-.018 - i * .0016, -.0318 - i * .0055), (.008 - i * .0016, -.0318 - i * .0055)), .0006, 0, e * .0172))
    screws(g, bright, .0174, T((-.034, -.045), (-.043, -.085)), .0045)
    both(lambda e: prism(g, 'body', dark, T((.0, .006), (-.016, .006), (-.018, -.012), (-.002, -.012)), .0018, .0007, e * .0172))
    line(g, 'body', dark, P((396, 400), (396, 446), (404, 455), (446, 455), (474, 440)), .0032)
    prism(g, 'body', black, [(.044, .038), (.054, .038), (.054, .018), (.064, .002), (.061, -.002), (.052, .004), (.045, .018)], .0034, .001)
    # round sight ears, front and rear
    for x, top, w in ((228, 275, 22), (706, 262, 28)):
        ear = P((x - w - 10, 312), *[(x - w * math.cos(t), top + w - w * math.sin(t)) for t in (math.pi * i / 8 for i in range(9))], (x + w + 6, 312))
        both(lambda e: prism(g, 'body', dark, ear, .0017, .0007, e * .0125))
        z = P((x, 0))[0][0]
        box(g, 'body', dark, 0, .1105, z, .026, .012, .046, .001)
        both(lambda e: rod(g, 'body', black, (e * .0138, .124, z), (e * .0152, .124, z), .0032, sides=10))
        if x < 400: rod(g, 'body', black, (0, .112, z), (0, .139, z), .0017, .0012, 8)
        else: both(lambda e: box(g, 'body', black, e * .0052, .126, z, .0042, .026, .003, .0004))
    # stock folded under the receiver
    prism(g, 'body', dark, P((570, 410), (668, 412), (700, 430), (724, 458), (742, 474), (762, 472), (768, 440), (766, 390), (800, 388), (822, 408), (822, 548), (800, 574), (788, 572), (786, 530), (752, 520), (728, 490), (706, 446), (672, 424), (570, 424)), .0085, .0022, round=.004)
    prism(g, 'body', dark, P((790, 392), (806, 388), (822, 408), (822, 548), (800, 574), (790, 570)), .0165, .0026)
    # long straight magazine
    prism(g, 'mag', steel, T((-.038, .02), (.006, .02), (-.044, -.226), (-.086, -.216)), .0112, .0014)
    both(lambda e: prism(g, 'mag', ink, T((-.0365, -.13), (-.0385, -.13), (-.0555, -.215), (-.0535, -.2155)), .0004, 0, e * .0112))
    for i in range(0 if LOD else 4): both(lambda e: prism(g, 'mag', ink, T(*[(z - i * .0041, y - i * .019) for z, y in ((-.047, -.138), (-.051, -.138), (-.052, -.142), (-.048, -.142))]), .0004, 0, e * .0112))
    prism(g, 'mag', black, T((-.089, -.215), (-.04, -.227), (-.042, -.233), (-.091, -.221)), .0126, .0012)
    return g


UPRIGHT = 9


def fal():
    g = Gun()
    steel, dark, black, bright, wood, poly, ink = ('metal', '#2a2b2d'), ('metal', '#222325'), ('metal', '#131415'), ('metal', '#8d9094'), ('wood', '#5e4029'), ('matte', '#1f2021'), ('matte', '#0c0d0e')
    # upper receiver with its long dust cover, lower receiver and magazine well
    prism(g, 'body', steel, [(-.07, .044), (.205, .044), (.212, .052), (.212, .084), (.2, .093), (-.055, .093), (-.07, .082)], .0165, .0034)
    prism(g, 'body', steel, [(-.092, .034), (-.07, .022), (.09, .018), (.106, .012), (.2, .02), (.206, .05), (.1, .05), (.085, .058), (-.05, .06), (-.092, .06)], .0178, .002, round=.004)
    prism(g, 'body', dark, [(-.098, .024), (-.074, .02), (-.074, .094), (-.092, .096), (-.098, .088)], .0186, .002)
    both(lambda e: prism(g, 'body', dark, [(.112, .02), (.19, .026), (.2, .046), (.13, .044)], .0006, .0004, e * .0178))
    seam(g, .0167, -.05, .0665, .2, .0665); seam(g, .0167, -.05, .0825, .1, .0825)
    screws(g, black, .0179, [(.086, .034)], .0085); screws(g, black, .0179, [(.064, .036), (.036, .032), (-.05, .032), (-.012, .038)], .0036)
    prism(g, 'body', black, [(-.012, .046), (-.004, .05), (.03, .044), (.03, .038), (-.006, .04)], .0018, .0008, .0188)
    box(g, 'body', ink, -.0166, .075, .062, .0008, .022, .088, 0)
    box(g, 'act', bright, -.0166, .075, .06, .0014, .017, .08, .0003)
    rod(g, 'act', dark, (-.012, .08, .028), (-.036, .08, .028), .0036, sides=10); rod(g, 'act', dark, (-.034, .08, .028), (-.045, .08, .028), .0064, .0058, 14)
    # wooden stock and handguard with three long slots
    loft(g, 'body', wood, [(-.343, -.069, .0475, .021), (-.29, -.047, .0555, .0212), (-.23, -.018, .0585, .0204), (-.17, .0075, .0625, .0185), (-.125, .0215, .0755, .0172), (-.09, .0285, .0905, .0172)], 3, 20)
    prism(g, 'body', ('rubber', '#141516'), [(-.325, -.0725), (-.346, -.071), (-.364, .046), (-.352, .0525), (-.341, .0515)], .0192, .003, round=.004)
    prism(g, 'body', dark, [(-.268, -.034), (-.284, -.042), (-.284, -.05), (-.268, -.042)], .0035, .001)
    lathe(g, 'body', dark, [(.205, .0205), (.222, .0205), (.224, .0185), (.232, .0185), (.234, .022), (.242, .022)], .0665, sides=22)
    loft(g, 'body', wood, [(.24, .0365, .097, .0222), (.3, .0345, .0965, .0228), (.4, .0355, .0955, .022), (.448, .037, .0935, .021), (.47, .038, .0765, .0202), (.512, .042, .069, .0182)], 3.4, 22)
    both(lambda e: [prism(g, 'body', ink, [(z, .074), (z + .003, .071), (z + .023, .071), (z + .026, .074), (z + .023, .078), (z + .003, .078)], .0012, .0004, e * x) for z, x in ((.348, .0217), (.388, .0213), (.426, .0207))])
    screws(g, bright, .0218, [(.494, .058)], .0055)
    # barrel, gas tube, front sight, flash hider
    tube(g, 'body', dark, .5, .665, .0098, .064, .0092); tube(g, 'body', dark, .455, .53, .0075, .087)
    prism(g, 'body', dark, [(.462, .094), (.466, .102), (.52, .102), (.524, .054), (.508, .054), (.504, .09)], .0085, .002)
    both(lambda e: prism(g, 'body', dark, [(.476, .1), (.478, .126), (.486, .134), (.5, .134), (.506, .126), (.508, .1)], .0014, .0006, e * .0082))
    rod(g, 'body', black, (0, .1, .492), (0, .128, .492), .0018, .0013, 8)
    lathe(g, 'body', dark, [(.655, .0095), (.657, .0128), (.672, .0128), (.674, .0112), (.7, .0112), (.702, .0122), (.735, .0122), (.737, .0112)], .064)
    for i in range(0 if LOD else 3): both(lambda e: box(g, 'body', ink, e * .0118, .064, .708 + i * .009, .0014, .009, .0036, 0))
    tube(g, 'body', ink, .7365, .7385, .0062, .064, bevel=0)
    # rear sight on its ramp; the carrying handle folded down on the left
    prism(g, 'body', dark, [(-.09, .092), (-.03, .092), (-.034, .1), (-.062, .108), (-.088, .106)], .0105, .0016)
    both(lambda e: prism(g, 'body', dark, [(-.082, .104), (-.08, .132), (-.062, .132), (-.054, .104)], .0015, .0006, e * .0092))
    both(lambda e: box(g, 'body', black, e * .0042, .12, -.07, .005, .022, .0028, .0004))
    box(g, 'body', black, 0, .1145, -.07, .012, .011, .0028, .0004)
    rod(g, 'body', dark, (.012, .088, .218), (.029, .086, .206), .0032, sides=8); rod(g, 'body', dark, (.029, .086, .207), (.029, .074, .15), .0032, sides=8)
    rod(g, 'body', poly, (.029, .0745, .152), (.029, .06, .066), .0072, sides=14)
    for i in range(0 if LOD else 8): rod(g, 'body', ink, (.029, .0725 - i * .00165, .14 - i * .0098), (.029, .0723 - i * .00165, .1388 - i * .0098), .0075, sides=14, bevel=0)
    # grip, guard, trigger
    organic(g, 'body', poly, [(.03, .026), (-.036, .026), (-.036, .0), (-.05, -.05), (-.07, -.094), (-.066, -.104), (-.022, -.115), (-.014, -.108), (.004, -.056), (.022, -.012), (.03, .008)], .0172, .015, None, 900)
    line(g, 'body', dark, [(.028, .02), (.034, -.016), (.044, -.026), (.074, -.026), (.086, -.016), (.09, .018)], .0032)
    prism(g, 'body', black, [(.05, .022), (.06, .022), (.058, .006), (.051, -.012), (.045, -.014), (.048, -.004), (.051, .006)], .0034, .001)
    # straight twenty round magazine
    prism(g, 'mag', steel, [(.114, .022), (.198, .022), (.202, -.132), (.116, -.142)], .0138, .0018)
    both(lambda e: prism(g, 'mag', dark, [(.137, -.002), (.176, -.002), (.179, -.12), (.14, -.124)], .0008, .0006, e * .0138, round=.004))
    both(lambda e: [prism(g, 'mag', steel, [(z, .0), (z + .005, .0), (z + .0075, -.128), (z + .0025, -.128)], .0009, .0007, e * .0138) for z in (.123, .184)])
    prism(g, 'mag', black, [(.112, -.139), (.205, -.129), (.206, -.136), (.113, -.146)], .015, .0014)
    return g


def launcher():
    g = Gun()
    steel, dark, black, bright, wood, walnut, olive, ink = ('metal', '#28292a'), ('metal', '#202122'), ('metal', '#131415'), ('metal', '#77797c'), ('wood', '#66452a'), ('wood', '#33241b'), ('matte', '#575740'), ('matte', '#0c0d0e')
    y = .085
    # tube, breech, wooden heat shield with its clamps, and the flared horn
    lathe(g, 'body', steel, [(.53, .029), (.527, .0305), (.505, .0305), (.503, .029), (.45, .029), (.448, .0312), (.434, .0312), (.432, .029), (.345, .029), (.343, .031), (.31, .031), (.308, .029), (.2, .029), (.13, .0305), (.12, .037), (.09, .04), (-.055, .04), (-.06, .038), (-.075, .038)], y)
    lathe(g, 'body', wood, [(-.07, .038), (-.072, .042), (-.22, .043), (-.26, .042), (-.33, .034), (-.36, .0325), (-.462, .0325), (-.464, .03)], y)
    lathe(g, 'body', steel, [(-.455, .029), (-.475, .0315), (-.52, .036), (-.57, .042), (-.596, .05), (-.61, .062), (-.62, .07), (-.628, .071), (-.63, .067), (-.622, .058), (-.612, .046), (-.606, .02)], y)
    for z, r_ in ((-.082, .0438), (-.348, .035), (-.452, .034)):
        lathe(g, 'body', dark, [(z + .006, r_ - .002), (z + .005, r_), (z - .005, r_), (z - .006, r_ - .002)], y)
        box(g, 'body', dark, 0, y + r_ + .003, z, .012, .01, .009, .001)
        rod(g, 'body', bright, (-.008, y + r_ + .004, z), (.008, y + r_ + .004, z), .002, sides=8)
    both(lambda e: [prism(g, 'body', dark, [(a, y - .007), (a + .058, y - .007), (a + .058, y + .007), (a, y + .007)], .0035, .0012, e * .0385) for a in (-.05, .016)])
    both(lambda e: [prism(g, 'body', ink, [(a + .012, y - .0035), (a + .047, y - .0035), (a + .047, y + .0035), (a + .012, y + .0035)], .0006, 0, e * .0422) for a in (-.05, .016)])
    screws(g, black, .042, [(-.044, y), (.022, y)], .0032)
    # trigger housing with its wooden grip, and the front handle
    prism(g, 'body', dark, [(.092, .064), (.086, .05), (.02, .016), (.024, -.004), (-.05, -.004), (-.052, .02), (-.066, .044), (-.062, .064)], .0125, .002, round=.004)
    organic(g, 'body', walnut, [(.024, .012), (-.034, .012), (-.036, -.012), (-.056, -.098), (-.05, -.106), (-.014, -.112), (-.008, -.106), (.008, -.05), (.018, -.02)], .0178, .014, None, 700)
    screws(g, bright, .0171, [(-.012, -.024), (-.03, -.088)], .004)
    for i in range(0 if LOD else 5): seam(g, .017, .004 - i * .005, -.036 - i * .01, -.032 - i * .003, -.034 - i * .01, mat=('wood', '#1c130e'))
    line(g, 'body', dark, [(.018, .004), (.024, -.024), (.036, -.031), (.074, -.029), (.086, -.016), (.088, .056)], .0032)
    prism(g, 'body', black, [(.05, .044), (.062, .044), (.06, .012), (.053, -.008), (.047, -.01), (.05, .002), (.052, .014)], .0036, .001)
    prism(g, 'body', dark, [(-.05, .034), (-.07, .04), (-.078, .05), (-.074, .054), (-.05, .046)], .0045, .0012)
    prism(g, 'body', dark, [(.165, .062), (.241, .062), (.234, .046), (.226, .02), (.18, .02), (.172, .046)], .0125, .0022)
    organic(g, 'body', walnut, [(.183, .03), (.225, .03), (.226, -.08), (.222, -.086), (.184, -.086), (.18, -.08)], .0195, .014, None, 600)
    screws(g, bright, .0196, [(.204, .012), (.204, -.066)], .0042)
    # folding iron sights
    for z, w in ((.407, .0055), (.246, .0095)):
        box(g, 'body', dark, 0, y + .034, z, .024, .012, .05, .0016)
        both(lambda e: box(g, 'body', dark, e * .0085, y + .044, z, .004, .016, .03, .0012))
        rod(g, 'body', bright, (-.013, y + .046, z), (.013, y + .046, z), .0024, sides=10)
        box(g, 'body', dark, 0, .145, z, w * 1.5, .034, .0045, .0008)
        both(lambda e: box(g, 'body', dark, e * w, .172, z, .0024, .03, .0045, .0006))
        box(g, 'body', dark, 0, .186 if w < .007 else .16, z, w * 2, .0024, .0045, .0005)
    rod(g, 'body', black, (0, .16, .407), (0, .1825, .407), .0014, sides=8)
    # the round: turned warhead, fins folded into the collar, fuze
    lathe(g, 'mag', olive, [(.505, .026), (.53, .0265), (.535, .024), (.56, .0245), (.6, .032), (.66, .046), (.7, .0535), (.725, .0555), (.75, .0545), (.79, .046), (.85, .031), (.9, .019), (.906, .0155)], y, sides=32)
    lathe(g, 'mag', ('metal', '#6b6a55'), [(.904, .0165), (.918, .0155), (.92, .012), (.955, .0115), (.961, .0085)], y, sides=20)
    for z, r_ in ((.7, .054), (.742, .0555)): tube(g, 'mag', ink, z, z + .0012, r_, y, sides=32, bevel=0)
    for i in range(4 if LOD else 6):
        t = math.tau * i / (4 if LOD else 6)
        box(g, 'mag', olive, math.cos(t) * .027, y + math.sin(t) * .027, .545, .007, .007, .022, .001)
    return g


# ------------------------------------------------------------------ colours
WALNUT = {'#4c2716': '#3f281b', '#2b160c': '#23150d', '#5e2f16': '#452a1b', '#4a2917': '#3e2a1d', '#2a160c': '#22150e', '#53301a': '#432d1f', '#301b0f': '#261810', '#6a3212': '#543923', '#4a240d': '#38281a', '#4c2e1c': '#543923', '#352013': '#38281a', '#3f281b': '#422f22', '#3e2a1d': '#422f22', '#432d1f': '#473224',
          '#50565f': '#37393b'}


def tone(c):
    """Steel and polymer without the blue tint, wood as oiled walnut."""
    c = WALNUT.get(c, c)
    r, g, b = (int(c[i:i + 2], 16) for i in (1, 3, 5))
    if max(r, g, b) - min(r, g, b) > 24 or b < r: return c
    l = round(.3 * r + .6 * g + .1 * b)
    return '#%02x%02x%02x' % (l, l, min(255, l + 2))


# ------------------------------------------------------------------ packing
def shader(gun):
    """Corners where parts meet come out darker (rays cast against the whole gun at rest)."""
    pts = [p for part in gun.tris.values() for t in part for p in t[0]]
    tree = BVHTree.FromPolygons(pts, [(i, i + 1, i + 2) for i in range(0, len(pts), 3)])
    random.seed(1)
    rays = []
    while len(rays) < 24:
        v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1)))
        if .2 < v.length < 1: rays.append(v.normalized())
    seen = {}

    worn = gun.edges

    def shade(p, n):
        key = (tuple(round(c, 4) for c in p), tuple(round(c, 1) for c in n))
        if key not in seen:
            o = p + n * .0012
            hit = sum(tree.ray_cast(o, d if d.dot(n) > 0 else -d, .035)[0] is not None for d in rays)
            glint = 1.45 if tuple(round_(c) for c in p) in worn else 1
            seen[key] = min(255, round(170 * (1.04 - .5 * hit / len(rays)) * glint))
        return seen[key]
    return shade


def pack(tris, shade, pal):
    m = dict(p=[], n=[], c=[], s=[], i=[])
    index = {}
    for pts, ns, mat in tris:
        if mat not in pal: pal.append(mat)
        for p, n in zip(pts, ns):
            nb = bytes(round(c * 127) & 255 for c in n)
            key = (tuple(round(c * 32767 / 1.2) for c in p), nb, pal.index(mat), shade(p, n))
            if key not in index:
                index[key] = len(m['p'])
                m['p'].append(list(p)); m['n'].append(nb); m['c'].append(key[2]); m['s'].append(key[3])
            m['i'].append(index[key])
    assert len(m['p']) < 65536
    return encode(m)


if __name__ == '__main__':
    data = load()
    for make in (pistol, usps, deagle, sniper, ssg, rifle, smg, m4, uzi, fal, launcher):
        pal, out, count = [], {}, {}
        for tier in ('full', 'lod'):
            LOD = tier == 'lod'
            gun = make()
            shade = shader(gun)
            out[tier] = {part: pack(t, shade, pal) for part, t in gun.tris.items() if t}
            count[tier] = sum(len(t) for t in gun.tris.values())
        data[make.__name__] = dict(pal=[list(c) for c in pal], **out)
        print(make.__name__, count)
    for gun in data.values():
        gun['pal'] = [[k, tone(c)] for k, c in gun['pal'] if c != 'A'] if gun['pal'][-1][1] == 'A' else [[k, c if c == 'A' else tone(c)] for k, c in gun['pal']]
    head = open(JS).read().split('var GunData=')[0]
    open(JS, 'w').write(head + 'var GunData=' + json.dumps(data, separators=(',', ':')) + ';\n')
