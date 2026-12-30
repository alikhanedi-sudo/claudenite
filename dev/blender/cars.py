# The civilian cars on the island: a hatchback, a saloon and an SUV, modelled in Blender and packed into js/cardata.js.
# Run: python dev/blender/cars.py [--render dir]   (with Blender's Python, or `pip install bpy`)
# Coordinates here are the game's: x to the left, y up, z forward.
import base64, json, math, os, random, struct, sys
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def B(x, y, z): return Vector((x, -z, y))        # game -> Blender
def G(v): return (v.x, v.z, -v.y)                # Blender -> game

def curve(pts):                                  # piecewise linear y(z) from (z, y) points
    pts = sorted(pts)
    def f(z):
        if z <= pts[0][0]: return pts[0][1]
        for (a, p), (b, q) in zip(pts, pts[1:]):
            if z <= b: return p + (q - p) * (z - a) / (b - a)
        return pts[-1][1]
    return f
def lerp(a, b, t): return a + (b - a) * t
def clamp(v, a, b): return a if v < a else b if v > b else v

CARS = {
 'hatch': dict(W=.88, floor=.27, R=.35, Ra=.42, zf=1.30, zr=-1.22, front=2.02, rear=-1.92, cowl=.92, rf=.18, rr=-1.45, deck=-1.84, bz=-.42, rw=.64,
   belt=[(2.02,.60),(1.88,.74),(1.05,.90),(.7,.95),(-1.5,1.02),(-1.92,.90)],
   top=[(2.02,.60),(1.90,.76),(1.60,.85),(.92,1.02),(.18,1.42),(-.4,1.47),(-1.45,1.40),(-1.84,1.05),(-1.92,.92)],
   half=[(2.02,.62),(1.82,.82),(1.40,.87),(0,.88),(-1.4,.87),(-1.78,.82),(-1.92,.70)]),
 'sedan': dict(W=.90, floor=.27, R=.36, Ra=.43, zf=1.42, zr=-1.36, front=2.26, rear=-2.22, cowl=.92, rf=.14, rr=-.92, deck=-1.56, bz=-.32, rw=.64,
   belt=[(2.26,.60),(2.10,.73),(1.2,.89),(.8,.94),(-1.4,.99),(-2.05,.98),(-2.22,.84)],
   top=[(2.26,.60),(2.12,.75),(1.80,.84),(.92,1.01),(.14,1.38),(-.35,1.43),(-.92,1.37),(-1.56,1.08),(-2.08,1.06),(-2.22,.90)],
   half=[(2.26,.62),(2.05,.82),(1.60,.89),(0,.90),(-1.6,.89),(-2.05,.83),(-2.22,.70)]),
 'suv':   dict(W=.95, floor=.36, R=.41, Ra=.49, zf=1.40, zr=-1.34, front=2.20, rear=-2.14, cowl=.98, rf=.36, rr=-1.80, deck=-2.08, bz=-.30, rw=.72,
   belt=[(2.20,.76),(2.04,.94),(1.15,1.09),(.8,1.13),(-1.8,1.18),(-2.14,1.08)],
   top=[(2.20,.76),(2.08,.97),(1.80,1.07),(.98,1.20),(.36,1.66),(-.2,1.72),(-1.80,1.68),(-2.08,1.24),(-2.14,1.10)],
   half=[(2.20,.70),(1.98,.90),(1.50,.95),(0,.95),(-1.5,.95),(-1.98,.91),(-2.14,.80)]),
}

# ---- the body: rings of one shape lofted from tail to nose, then subdivided ----
def stations(c):
    zs = [c['front'], c['front']-.07, c['rear']+.07, c['rear'], c['cowl'], c['rf'], c['rr'], c['deck'], c['bz']+.05, c['bz']-.05, c['cowl']-.3,
          c['rr']+.14, (c['cowl']+c['rf'])/2, (c['rr']+c['deck'])/2, (c['rf']+c['bz'])/2, (c['bz']+c['rr'])/2]
    for zw in (c['zf'], c['zr']):
        zs += [zw + c['Ra']*k for k in (-1.09,-1,-.93,-.68,-.36,0,.36,.68,.93,1,1.09)]
    out = []
    must = {c['cowl'], c['rf'], c['rr'], c['deck'], c['front'], c['rear'], c['bz']+.05, c['bz']-.05, c['cowl']-.3}
    for z in sorted(zs):
        if z < c['rear']-1e-6 or z > c['front']+1e-6: continue
        if out and z-out[-1] < .045:
            if z in must and out[-1] not in must: out[-1] = z
            continue
        out.append(z)
    return out

def ring(c, z, belt, top, half):
    b, t, w = belt(z), max(top(z), belt(z)+.004), half(z)
    low = c['floor']
    for zw in (c['zf'], c['zr']):
        d = abs(z-zw)
        if d < c['Ra']-1e-6: low = max(low, c['R'] + math.sqrt(c['Ra']**2 - d*d))
        elif d < c['Ra']+1e-6: low = max(low, c['R'])
    fl, low = c['floor'], min(low, b-.1)
    mid = low + .09 + (b - low - .09)*.55
    h = t - b
    k = clamp((h-.08)/.34, 0, 1)
    rw = c['rw']
    return [(w*.62, fl), (w*.655, low), (w*.945, low), (w*.99, low+.09), (w, mid), (w*.97, b-.055), (w*.915, b),
            (w*lerp(.72,.875,k), b+h*lerp(.55,.10,k)), (lerp(w*.50,rw+.015,k), b+h*lerp(.86,.86,k)),
            (lerp(w*.26,rw*.9,k), b+h*lerp(.97,.975,k)), (0, t)]

def body(c, level):
    belt, top, half = curve(c['belt']), curve(c['top']), curve(c['half'])
    zs = stations(c)
    bm = bmesh.new()
    rings = []
    for z in zs:
        pts = ring(c, z, belt, top, half)
        n = len(pts)
        left = [bm.verts.new(B(x, y, z)) for x, y in pts]
        right = [left[i] if pts[i][0] == 0 else bm.verts.new(B(-pts[i][0], pts[i][1], z)) for i in range(n)]
        rings.append((left, right))
    n = len(rings[0][0])
    mats = ['paint', 'trim', 'glass']
    cl = bm.edges.layers.float.new('crease_edge')
    def mat_of(i, za, zb):
        z = (za+zb)/2
        inside = lambda a, b: a-1e-4 <= za and zb <= b+1e-4
        if i < 2: return 'trim'                                        # floor and wheel wells
        if i == 2: return 'trim'                                       # the dark lower cladding
        if i in (6, 7) and inside(c['rf'], c['cowl']-.3): return 'glass'  # the little window ahead of the front door
        if i in (6, 7) and inside(c['rr']+.13, c['rf']):               # side windows
            return 'trim' if inside(c['bz']-.051, c['bz']+.051) else 'glass'
        if i == 9 and (inside(c['rf'], c['cowl']) or inside(c['deck'], c['rr'])): return 'glass'  # screens, between the pillars
        return 'paint'
    def face(vs, m):
        if len(set(vs)) < 3: return
        u = []
        for v in vs:
            if v not in u: u.append(v)
        try: f = bm.faces.new(u)
        except ValueError: return
        f.material_index = mats.index(m); f.smooth = True
    for j in range(len(zs)-1):
        (la, ra), (lb, rb) = rings[j], rings[j+1]
        for i in range(n-1):
            m = mat_of(i, zs[j], zs[j+1])
            face([la[i], lb[i], lb[i+1], la[i+1]], m)
            face([ra[i], ra[i+1], rb[i+1], rb[i]], m)
        face([la[0], ra[0], rb[0], lb[0]], 'trim')                     # underside
    for j, order in ((0, 1), (len(zs)-1, -1)):                         # nose and tail
        l, r = rings[j]
        for i in range(n-1):
            vs = [l[i], l[i+1], r[i+1], r[i]][::order]
            face(vs, 'trim' if i < 3 else 'paint')
        face([l[0], r[0]] + [], 'trim')
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # creases keep the arches, sills, belt line and window frames crisp
    def crease(a, b, v):
        e = bm.edges.get((a, b))
        if e: e[cl] = max(e[cl], v)
    for side in (0, 1):
        for j in range(len(zs)-1):
            a, b = rings[j][side], rings[j+1][side]
            for i, v in ((0,.5), (1,.6), (2,.85), (3,.35), (5,.65), (6,.85), (7,.2)): crease(a[i], b[i], v)
            if c['rr']-.01 <= zs[j] and zs[j+1] <= c['rf']+.01: crease(a[8], b[8], .55)
        for z in (c['cowl'], c['rf'], c['rr'], c['deck']):
            j = min(range(len(zs)), key=lambda k: abs(zs[k]-z)); r = rings[j][side]
            for i in range(6, n-1): crease(r[i], r[i+1], .5)
        for j in (0, len(zs)-1):
            r = rings[j][side]
            for i in range(n-1): crease(r[i], r[i+1], .45)
    me = bpy.data.meshes.new('body'); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(mat(m))
    ob = bpy.data.objects.new('body', me); bpy.context.collection.objects.link(ob)
    s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = level
    apply(ob)
    ob.data.set_sharp_from_angle(angle=math.radians(42))
    return ob

COLORS = {'paint':(.02,.09,.35,1), 'glass':(.02,.035,.05,1), 'trim':(.008,.009,.011,1), 'chrome':(.6,.62,.66,1), 'lamp':(1,.9,.7,1), 'tail':(.5,.005,.003,1),
          'amber':(.6,.18,0,1), 'interior':(.02,.022,.027,1), 'rubber':(.006,.006,.006,1), 'alloy':(.45,.47,.5,1), 'plate':(.75,.76,.72,1), 'dark':(.003,.003,.004,1)}
def mat(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = COLORS[name]
    p.inputs['Metallic'].default_value = {'paint':.5,'chrome':1,'alloy':.9,'glass':.3}.get(name, 0)
    p.inputs['Roughness'].default_value = {'paint':.3,'chrome':.15,'alloy':.3,'glass':.04,'lamp':.15,'tail':.15,'rubber':.92}.get(name, .6)
    if name == 'paint': p.inputs['Coat Weight'].default_value = 1
    return m

def apply(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear(); ob.data = me
    return ob

def obj(name, bm, material, bevel=0, smooth=40, out=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    # an open sheet can come out facing either way: `out` says which way it is seen from
    if out and sum(out(f.calc_center_median(), f.normal) * f.calc_area() for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(mat(material))
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    if bevel:
        m = ob.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
        apply(ob)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.set_sharp_from_angle(angle=math.radians(smooth))
    return ob

def box(material, x, y, z, w, h, d, bevel=.012, rx=0):
    bm = bmesh.new()
    vs = []
    for sx, sy, sz in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
        dy, dz = sy*h/2, sz*d/2
        vs.append(bm.verts.new(B(x+sx*w/2, y+dy*math.cos(rx)-dz*math.sin(rx), z+dy*math.sin(rx)+dz*math.cos(rx))))
    for f in [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]: bm.faces.new([vs[i] for i in f])
    return obj('box', bm, material, min(bevel, min(w,h,d)*.4))

def blob(material, x, y, z, sx, sy, sz, seg=12):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg//2), radius=1)
    for v in bm.verts: v.co = B(x + v.co.x*sx, y + v.co.z*sy, z - v.co.y*sz)
    return obj('blob', bm, material, 0, 80)

# A panel that lies on the body: a grid of rays cast at it along `axis`, lifted `off` proud of the surface.
def patch(bvh, material, pts, axis, off, nu, nv, depth=.0):
    bm = bmesh.new()
    d = {'f': B(0,0,-1), 'b': B(0,0,1), 'l': B(-1,0,0), 'r': B(1,0,0), 't': B(0,-1,0)}[axis]
    def at(u, v):                                  # pts: four (a, y) corners, a = x (nose/tail) or z (sides); (x, z) from the top
        p0 = [lerp(pts[0][k], pts[1][k], u) for k in (0,1)]; p1 = [lerp(pts[3][k], pts[2][k], u) for k in (0,1)]
        a, y = lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v)
        o = {'f': B(a,y,4), 'b': B(a,y,-4), 'l': B(3,y,a), 'r': B(-3,y,a), 't': B(a,4,y)}[axis]
        hit = bvh.ray_cast(o, d)
        return None if hit[0] is None else (hit[0] - d*off)
    grid = [[at(i/nu, j/nv) for i in range(nu+1)] for j in range(nv+1)]
    verts = [[None if p is None else bm.verts.new(p) for p in row] for row in grid]
    for j in range(nv):
        for i in range(nu):
            q = [verts[j][i], verts[j][i+1], verts[j+1][i+1], verts[j+1][i]]
            if all(q): bm.faces.new(q)
    if not bm.faces: bm.free(); return None
    if depth:
        r = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
        bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=-d*depth)
    return obj('patch', bm, material, 0, 50, lambda p, n: -n.dot(d))

def rect(a0, a1, y0, y1): return [(a0,y0),(a1,y0),(a1,y1),(a0,y1)]

def details(c, name, bvh, belt, top, half):
    F, R, W = c['front'], c['rear'], c['W']
    roof = lambda x, z: bvh.ray_cast(B(x, 4, z), B(0, -1, 0))[0].z        # height of the skin
    flank = lambda y, z: bvh.ray_cast(B(3, y, z), B(-1, 0, 0))[0].x      # half width of the skin
    fy = belt(F-.1)                                # height of the nose
    for s in (-1, 1):
        # headlights under a chrome brow, fog lamps, indicators
        patch(bvh, 'dark',  [(s*.34,fy-.07),(s*.70,fy-.05),(s*.72,fy+.045),(s*.34,fy+.025)], 'f', .006, 8, 4)
        patch(bvh, 'lamp',  [(s*.37,fy-.05),(s*.67,fy-.033),(s*.69,fy+.028),(s*.37,fy+.01)], 'f', .014, 8, 4)
        patch(bvh, 'chrome',[(s*.34,fy+.033),(s*.70,fy+.053),(s*.70,fy+.07),(s*.34,fy+.05)], 'f', .014, 8, 1)
        patch(bvh, 'lamp',  rect(s*.48, s*.62, c['floor']+.13, c['floor']+.19), 'f', .012, 3, 2)
        patch(bvh, 'amber', rect(s*.68, s*.74, fy-.09, fy-.02), 'f', .012, 2, 2)
        # tail lamps
        ty = belt(R+.1)
        patch(bvh, 'dark', rect(s*.36, s*(half(R)-.05), ty-.20, ty-.01), 'b', .006, 6, 4)
        patch(bvh, 'tail', rect(s*.39, s*(half(R)-.07), ty-.10, ty-.03), 'b', .014, 6, 2)
        patch(bvh, 'tail', rect(s*.39, s*.57, ty-.18, ty-.12), 'b', .014, 4, 2)
        patch(bvh, 'lamp', rect(s*.59, s*(half(R)-.07), ty-.18, ty-.12), 'b', .014, 2, 2)
        # shut lines, handles, a chrome strip under the windows and a rubbing strip
        side = 'l' if s > 0 else 'r'
        front_door, back_door = c['cowl']-.08, max(c['rr']+.18, c['zr']+c['Ra']+.04)
        for z in (front_door, c['bz'], back_door):
            patch(bvh, 'dark', rect(z-.004, z+.004, c['floor']+.16, belt(z)-.015), side, .002, 1, 10)
        patch(bvh, 'dark', rect(back_door, front_door, c['floor']+.155, c['floor']+.163), side, .002, 24, 1)
        patch(bvh, 'chrome', rect(c['rr']+.14, c['cowl']-.06, belt(0)-.004, belt(0)+.012), side, .006, 30, 1)
        for z in (c['bz']+.14, back_door+.14):
            patch(bvh, 'chrome', rect(z-.07, z+.07, belt(z)-.13, belt(z)-.10), side, .012, 4, 1, .012)
        # mirrors on their stalks
        mz, my = c['cowl']-.14, belt(c['cowl']-.14)+.09
        hw = flank(my-.13, mz)
        box('trim', s*(hw+.02), my-.07, mz, .14, .035, .05)
        box('paint', s*(hw+.11), my-.03, mz-.01, .17, .10, .09, .03)
        box('chrome', s*(hw+.11), my-.03, mz-.075, .14, .085, .012, .004)
    # grille, bumpers' chrome, plates, wipers, aerial, exhaust
    patch(bvh, 'dark', [(-.30,fy-.14),(.30,fy-.14),(.33,fy+.02),(-.33,fy+.02)], 'f', .006, 10, 5)
    for k in range(4):
        y = fy-.115 + k*.038
        patch(bvh, 'chrome', rect(-.29, .29, y, y+.012), 'f', .016, 10, 1)
    blob('chrome', 0, fy-.055, bvh.ray_cast(B(0,fy-.055,4), B(0,0,-1))[0].y*-1+.012, .055, .042, .018)
    patch(bvh, 'dark', rect(-.46, .46, c['floor']+.08, c['floor']+.22), 'f', .008, 12, 4)
    patch(bvh, 'plate', rect(-.23, .23, c['floor']+.19, c['floor']+.30), 'f', .022, 8, 3)
    ry = belt(R+.1)
    patch(bvh, 'plate', rect(-.25, .25, ry-.21, ry-.09), 'b', .012, 8, 3)
    patch(bvh, 'chrome', rect(-.62, .62, c['floor']+.24, c['floor']+.265), 'b', .014, 20, 1)
    blob('chrome', -.5, c['floor']+.07, R+.05, .055, .045, .08)
    blob('dark', -.5, c['floor']+.07, R+.01, .037, .03, .05)
    for s in (-1, 1): box('dark', s*.22-.08, roof(s*.22-.08, c['cowl']-.06)+.012, c['cowl']-.06, .36, .012, .022, .004, -.3)
    box('trim', 0, roof(0, c['rr']+.14)+.015, c['rr']+.14, .025, .045, .16)
    if name == 'suv':                              # roof rails
        for s in (-1, 1):
            z0, z1 = c['rr']+.05, c['rf']-.15
            h = max(roof(s*.52, z) for z in (z0+.08, (z0+z1)/2, z1-.08))
            box('chrome', s*.52, h+.055, (z0+z1)/2, .035, .03, z1-z0)
            for z in (z0+.08, z1-.08): y = roof(s*.52, z); box('trim', s*.52, (y+h+.05)/2, z, .045, h+.05-y+.02, .08)

def cabin(c, belt):
    sy = .47 if c['floor'] < .3 else .60           # seat height: the game's characters are tall
    W = c['W']
    box('interior', 0, c['floor']+.09, (c['cowl']+c['rr'])/2, W*1.2, .1, c['cowl']-c['rr']+.5)
    box('interior', 0, belt(c['cowl'])-.12, c['cowl']-.12, W*1.55, .2, .34, .06)              # dash
    box('trim', 0, belt(c['rr'])-.07, c['rr']+.12, W*1.45, .06, .42, .02)                      # parcel shelf
    seats = [c['bz']+.02] + ([c['rr']+.42] if c['bz']-c['rr'] > .7 else [])
    for z in seats:
        for x in (-.36, .36):
            box('interior', x, sy, z+.14, .46, .14, .48, .05)
            box('interior', x, sy+.32, z-.14, .46, .58, .13, .05, -.18)
            box('interior', x, sy+.68, z-.21, .22, .16, .09, .04, -.12)
    # steering wheel, on the left
    bm = bmesh.new()
    wx, wy, wz, ra = .36, sy+.40, c['bz']+.50, .17
    rows = []
    for i in range(20):
        a = i/20*math.tau
        rows.append([bm.verts.new(B(wx+math.cos(a)*(ra+.018*math.cos(k)), wy+math.sin(a)*(ra+.018*math.cos(k))*.93, wz+.018*math.sin(k)+math.sin(a)*.07)) for k in (t/6*math.tau for t in range(6))])
    for i in range(20):
        for k in range(6): bm.faces.new([rows[i][k], rows[(i+1)%20][k], rows[(i+1)%20][(k+1)%6], rows[i][(k+1)%6]])
    obj('wheelrim', bm, 'trim', 0, 80)
    box('trim', wx, wy, wz+.02, .30, .035, .03)
    return [wx, sy, c['bz']+.06]                   # where the driver's hips go

# ---- a road wheel, its axle along x and its face towards +x ----
def lathe(material, profile, seg, smooth=40):
    bm = bmesh.new()
    rows = [[bm.verts.new(B(a, math.sin(i/seg*math.tau)*r, math.cos(i/seg*math.tau)*r)) for r, a in profile] for i in range(seg)]
    for i in range(seg):
        for k in range(len(profile)-1): bm.faces.new([rows[i][k], rows[(i+1)%seg][k], rows[(i+1)%seg][k+1], rows[i][k+1]])
    return obj('lathe', bm, material, 0, smooth, lambda p, n: n.x + n.dot(Vector((0, p.y, p.z)).normalized()) if Vector((0, p.y, p.z)).length > 1e-4 else n.x)

def wheel(c, far):
    R, hw = c['R'], .115
    rr = R*.66
    if far:
        lathe('rubber', [(rr,-hw),(R-.03,-hw),(R,-hw+.03),(R,hw-.03),(R-.03,hw),(rr,hw)], 14)
        lathe('alloy', [(0,hw-.03),(rr,hw-.01),(rr,-hw)], 10)
        return
    tread = [(rr,-hw+.015),(rr+.02,-hw),(R-.055,-hw-.006),(R-.018,-hw+.012),(R,-hw+.04),(R,-.052),(R-.012,-.048),(R-.012,-.034),(R,-.03),(R,.03),(R-.012,.034),(R-.012,.048),(R,.052),(R,hw-.04),(R-.018,hw-.012),(R-.055,hw+.006),(rr+.02,hw),(rr,hw-.015)]
    lathe('rubber', tread, 30, 35)
    lathe('alloy', [(rr,hw-.015),(rr-.006,hw+.004),(rr-.028,hw+.004),(rr-.038,hw-.035),(rr-.04,-hw+.02),(rr,-hw+.015)], 30, 35)
    lathe('dark', [(0,-.03),(rr-.06,-.03),(rr-.06,-.015),(rr-.04,-hw+.03)], 20)
    lathe('chrome', [(0,hw-.052),(rr*.62,hw-.055),(rr*.62,hw-.075),(.02,hw-.075)], 20)
    lathe('alloy', [(0,hw+.01),(.035,hw+.006),(.058,hw-.012),(.066,hw-.05)], 16)
    for k in range(5):
        a = k/5*math.tau
        for d in (-.15, .15):                      # twin spokes
            bm = bmesh.new()
            vs = []
            for r, wdt, x in ((.05,.020,hw-.012), (rr-.03,.016,hw-.004)):
                ang = a + d*(r/(rr-.03))*.75
                cs, sn = math.cos(ang), math.sin(ang)
                for off, dx in ((-wdt,0),(wdt,0),(wdt,-.03),(-wdt,-.03)):
                    vs.append(bm.verts.new(B(x+dx, sn*r + cs*off, cs*r - sn*off)))
            for f in [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]: bm.faces.new([vs[i] for i in f])
            obj('spoke', bm, 'alloy', .006)
    for k in range(5):
        a = k/5*math.tau + .63
        blob('dark', hw-.008, math.sin(a)*.042, math.cos(a)*.042, .012, .012, .012, 6)

# ---- contact shading, one number a corner ----
def rays(n):
    r = random.Random(3); out = []
    while len(out) < n:
        v = Vector((r.uniform(-1,1), r.uniform(-1,1), r.uniform(-1,1)))
        if .05 < v.length <= 1: out.append(v.normalized())
    return out
RAYS = rays(48)

def bvh_of(objs, extra=()):
    vs, fs = [], []
    for o in objs:
        base = len(vs)
        vs += [o.matrix_world @ v.co for v in o.data.vertices]
        fs += [[base+i for i in p.vertices] for p in o.data.polygons]
    for tri in extra:
        base = len(vs); vs += tri; fs.append([base, base+1, base+2, base+3])
    return BVHTree.FromPolygons(vs, fs)

def occlusion(bvh, p, n):
    hit = tot = 0
    o = p + n*.012
    for d in RAYS:
        k = d.dot(n)
        if k <= .1: continue
        tot += k
        h = bvh.ray_cast(o, d, .55)
        if h[0] is not None: hit += k*(1 - h[3]/.55*.6)
    return clamp(1 - .85*hit/max(tot, 1e-6), .12, 1)

# ---- packing: per material, shared corners; u16 nv, u16 nt, int16 xyz, int8 normal, u8 shade, u16 triangles ----
def pack(objs, shade, cache):
    out = {}
    for o in objs:
        me = o.data
        me.calc_loop_triangles()
        normals = me.corner_normals
        for t in me.loop_triangles:
            name = me.materials[t.material_index].name
            part = out.setdefault(name, ({}, [], []))
            idx = []
            for li in t.loops:
                v = me.vertices[me.loops[li].vertex_index].co
                n = Vector(normals[li].vector)
                p = tuple(int(round(k*8000)) for k in G(v))
                q = tuple(int(round(clamp(k,-1,1)*127)) for k in G(n))
                key = p+q
                if key not in part[0]:
                    ao = cache.get(key)
                    if ao is None: ao = cache[key] = occlusion(shade, v, n) if shade else 1
                    part[0][key] = len(part[1]); part[1].append((p, q, int(ao*255)))
                idx.append(part[0][key])
            if len(set(idx)) == 3: part[2].append(idx)
    res = {}
    for name, (_, vs, ts) in out.items():
        assert len(vs) < 65536, name
        b = struct.pack('<HH', len(vs), len(ts))
        b += b''.join(struct.pack('<3h', *p) for p, q, a in vs)
        b += b''.join(struct.pack('<3b', *q) for p, q, a in vs)
        b += bytes(a for p, q, a in vs)
        b += b''.join(struct.pack('<3H', *t) for t in ts)
        res[name] = base64.b64encode(b).decode()
    return res, sum(len(v[2]) for v in out.values())

def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)

def build(name, c, far):
    clear()
    belt, top, half = curve(c['belt']), curve(c['top']), curve(c['half'])
    shell = body(c, 1 if far else 2)
    bvh = bvh_of([shell])
    if not far:
        details(c, name, bvh, belt, top, half)
        seat = cabin(c, belt)
    else:
        seat = None
        for s in (-1, 1):
            patch(bvh, 'lamp', rect(s*.37, s*.66, belt(c['front']-.1)-.11, belt(c['front']-.1)+.03), 'f', .02, 3, 2)
            patch(bvh, 'tail', rect(s*.40, s*.72, belt(c['rear']+.1)-.17, belt(c['rear']+.1)-.03), 'b', .02, 3, 2)
        patch(bvh, 'dark', rect(-.30, .30, belt(c['front']-.1)-.13, belt(c['front']-.1)+.02), 'f', .02, 4, 2)
    parts = [o for o in bpy.data.objects]
    wx, R = c['W']-.12, c['R']
    at = [(wx, R, c['zf']), (-wx, R, c['zf']), (wx, R, c['zr']), (-wx, R, c['zr'])]
    # the wheel, shaded on its own
    before = set(bpy.data.objects)
    wheel(c, far)
    wheels = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    ground = [B(-4,0,-4), B(4,0,-4), B(4,0,4), B(-4,0,4)]
    packed_wheel, wt = pack(wheels, bvh_of(wheels), {})
    # the body, shaded with the wheels in its arches and the road under it
    stand = []
    for x, y, z in at:
        for o in wheels:
            d = o.copy(); d.data = o.data.copy(); bpy.context.collection.objects.link(d)
            if x < 0:
                for v in d.data.vertices: v.co.x = -v.co.x
            for v in d.data.vertices: v.co += B(x, y, z)
            stand.append(d)
    for o in wheels: bpy.data.objects.remove(o)   # only the four standing copies stay, for the preview
    shade = bvh_of(parts + stand, [ground])
    packed, bt = pack(parts, shade, {})
    return {'body': packed, 'wheel': packed_wheel}, at, seat, bt + wt*4, parts + stand

def render(folder, name, objs):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 24; scene.cycles.device = 'CPU'
    scene.render.resolution_x, scene.render.resolution_y = 900, 500
    w = scene.world or bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.55,.68,.85,1); bg.inputs[1].default_value = .8
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (math.radians(45), 0, math.radians(35))
    scene.collection.objects.link(sun)
    bm = bmesh.new(); bm.faces.new([bm.verts.new(B(*p)) for p in ((-9,0,-9),(9,0,-9),(9,0,9),(-9,0,9))]); obj('floor', bm, 'interior')
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam; cam.data.lens = 60
    for tag, eye in (('front', (6.0, 2.2, 6.4)), ('side', (9.5, 1.3, 0)), ('rear', (-5.6, 2.4, -6.6))):
        cam.location = B(*eye)
        cam.rotation_euler = (B(0,.7,0)-B(*eye)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath = os.path.join(folder, f'{name}-{tag}.png')
        bpy.ops.render.render(write_still=True)

def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    views = sys.argv[sys.argv.index('--render')+1] if '--render' in sys.argv else None
    bpy.ops.wm.read_factory_settings(use_empty=True)
    data = {}
    for name, c in CARS.items():
        near, at, seat, tris, objs = build(name, c, False)
        if views: render(views, name, objs)
        far, _, _, ftris, _ = build(name, c, True)
        data[name] = {'near': near, 'far': far, 'wheels': [[round(k,3) for k in p] for p in at], 'seat': [round(k,3) for k in seat]}
        print(name, 'triangles near', tris, 'far', ftris)
    with open(os.path.join(root, 'js', 'cardata.js'), 'w') as f:
        f.write("'use strict';\n// The civilian cars, made in Blender by dev/blender/cars.py. near is for close up, far past 35 m; a part for each material.\n")
        f.write('const CarData=' + json.dumps(data, separators=(',', ':')) + ';\n')

if __name__ == '__main__': main()
