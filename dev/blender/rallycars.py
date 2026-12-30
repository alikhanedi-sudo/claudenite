# The rally cars of Golden Rally (rally/js/cardata.js), modelled in Blender with the tools of cars.py: a saloon, a short hatch and a fastback.
# Run: python dev/blender/rallycars.py     Liveries are painted by rally/js/cars.js. Coordinates: x to the left, y up, z forward.
import json, math, os, sys
import bpy, bmesh
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cars
from cars import B, box, blob, patch, rect, lathe, lerp, clamp, curve, obj

cars.COLORS.update(carbon=(.012,.012,.014,1), steel=(.4,.42,.45,1), accent=(.8,.1,.02,1), banner=(.01,.01,.012,1))
BASE = dict(floor=.24, R=.35, Ra=.425, zf=1.28, zr=-1.28)
CARS = {
 'borealis': dict(BASE, W=.80, flare=.135, front=2.05, rear=-2.06, cowl=.92, rf=.14, rr=-.98, deck=-1.50, bz=-.40, rw=.60, spokes=6, lamp='slant',
   belt=[(2.05,.59),(1.97,.70),(1.72,.81),(1.28,.905),(.92,.935),(.5,.95),(-.9,.99),(-1.5,1.01),(-1.94,1.0),(-2.06,.86)],
   top=[(2.05,.61),(1.97,.745),(1.72,.865),(1.28,.955),(.92,1.0),(.14,1.385),(-.3,1.43),(-.98,1.37),(-1.50,1.10),(-1.95,1.07),(-2.06,.90)],
   half=[(2.05,.62),(1.93,.72),(1.7,.78),(1.28,.80),(0,.785),(-1.28,.80),(-1.75,.775),(-1.98,.72),(-2.06,.62)]),
 'ember': dict(BASE, W=.80, flare=.145, front=1.98, rear=-1.88, cowl=.94, rf=.18, rr=-1.42, deck=-1.76, bz=-.56, rw=.61, spokes=12, lamp='slim',
   belt=[(1.98,.60),(1.91,.72),(1.68,.835),(1.28,.925),(.94,.955),(.5,.97),(-.7,1.03),(-1.3,1.09),(-1.74,1.08),(-1.88,.90)],
   top=[(1.98,.62),(1.91,.765),(1.68,.89),(1.28,.98),(.94,1.02),(.18,1.40),(-.28,1.45),(-1.42,1.375),(-1.76,1.13),(-1.80,1.10),(-1.88,.94)],
   half=[(1.98,.60),(1.86,.71),(1.66,.78),(1.28,.80),(0,.785),(-1.28,.80),(-1.62,.785),(-1.80,.73),(-1.88,.64)]),
 'frostbite': dict(BASE, W=.81, flare=.138, front=2.02, rear=-1.94, cowl=.96, rf=.20, rr=-1.20, deck=-1.68, bz=-.36, rw=.615, spokes=10, lamp='split',
   belt=[(2.02,.60),(1.94,.71),(1.70,.82),(1.28,.91),(.96,.94),(.5,.955),(-.9,1.02),(-1.5,1.06),(-1.82,1.05),(-1.94,.89)],
   top=[(2.02,.62),(1.94,.755),(1.70,.875),(1.28,.965),(.96,1.005),(.20,1.39),(-.28,1.44),(-1.20,1.375),(-1.68,1.13),(-1.84,1.075),(-1.94,.93)],
   half=[(2.02,.63),(1.90,.73),(1.68,.79),(1.28,.81),(0,.79),(-1.28,.81),(-1.70,.785),(-1.86,.735),(-1.94,.64)]),
}

def ring(c, z, belt, top, half):
    """The section of cars.ring, with the wings boxed out over the wheels and pinched doors between them."""
    b, t, w, low, bump = belt(z), max(top(z), belt(z)+.004), half(z), c['floor'], 0
    for zw in (c['zf'], c['zr']):
        d = abs(z-zw)
        if d < c['Ra']-1e-6: low = max(low, c['R'] + math.sqrt(c['Ra']**2 - d*d))
        elif d < c['Ra']+1e-6: low = max(low, c['R'])
        k = clamp(1 - (d-.41)/.20, 0, 1); bump = max(bump, k*k*(3-2*k))
    f = c['flare']*bump*clamp((c['front']-abs(z))/.12, .55, 1)
    low = min(low, b-.09); mid = low + .06 + (b - low - .06)*.5
    h = t - b; k = clamp((h-.08)/.30, 0, 1); rw = c['rw']
    # the screens keep their full width down to the scuttle; the bonnet and boot take over just past them
    g = clamp((c['cowl']+.16-z)/.16, 0, 1) * clamp((z-c['deck']+.16)/.16, 0, 1); side = lerp(w*.85, rw+.015, k)
    return [(w*.62, c['floor']), (w*.66, low), ((w+f)*.965, low), (w+f, low+.045), (w+f*.98, mid), (w*.985+f*.70, b-.042), (w*.93+f*.16, b),
            (w*lerp(.72,.89,g), b+h*lerp(.55,.10,g)), (lerp(w*.50,side,g), b+h*.86),
            (lerp(w*.26,side-.055,g), b+h*lerp(.97,.975,k)), (0, t)]
cars.ring = ring
plain = cars.stations
def stations(c):
    zs = plain(c)
    for zw in (c['zf'], c['zr']):
        for k in (-.60, -.50, .50, .60):
            if c['rear'] < zw+k < c['front'] and min(abs(z-zw-k) for z in zs) > .04: zs.append(zw+k)
    return sorted(zs)
cars.stations = stations

def plate(material, pts, x, thick, bevel=.004, smooth=40):
    """An outline of (z, y) points, `thick` wide about x."""
    bm = bmesh.new(); n = len(pts)
    a, b = ([bm.verts.new(B(x+s*thick/2, y, z)) for z, y in pts] for s in (-1, 1))
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i-1], b[i-1], b[i], a[i]))
    return obj('plate', bm, material, min(bevel, thick*.4), smooth)

def foil(material, z, y, half, chord, angle, thick=.03, droop=.03, stations=14):
    """A wing element: a cambered section swept across the car, its tips curving down a little."""
    sect = [(0,.0),(.06,.55),(.25,.95),(.5,.85),(.8,.42),(1,.06),(1,-.06),(.7,-.12),(.35,-.55),(.1,-.55)]
    cs, sn = math.cos(angle), math.sin(angle)
    bm = bmesh.new(); rows = []
    for j in range(stations+1):
        x = lerp(-half, half, j/stations); d = droop*abs(x/half)**4
        rows.append([bm.verts.new(B(x, y-d + k*chord*sn + h*thick*cs - 4*k*(1-k)*chord*.05, z - k*chord*cs + h*thick*sn)) for k, h in sect])
    for p, q in zip(rows, rows[1:]):
        for i in range(len(sect)): bm.faces.new((p[i-1], p[i], q[i], q[i-1]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1])
    return obj('foil', bm, material, 0, 50)

def slab(material, pts, y, thick, bevel=.006):
    """An outline of (x, z) points lying flat."""
    bm = bmesh.new(); n = len(pts)
    a, b = ([bm.verts.new(B(x, y+s*thick/2, z)) for x, z in pts] for s in (-1, 1))
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i-1], b[i-1], b[i], a[i]))
    return obj('slab', bm, material, min(bevel, thick*.4))

def bar(material, p, q, r, sides=8):
    p, q = B(*p), B(*q); d = (q-p).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); bm = bmesh.new()
    a, b = ([bm.verts.new(o + (u*math.cos(i/sides*math.tau) + v*math.sin(i/sides*math.tau))*r) for i in range(sides)] for o in (p, q))
    for i in range(sides): bm.faces.new((a[i-1], a[i], b[i], b[i-1]))
    bm.faces.new(a[::-1]); bm.faces.new(b)
    return obj('bar', bm, material, 0, 50)

def mesh_in(bvh, x0, x1, y0, y1, axis, nx, ny):
    """A grille: a dark hollow under a lattice."""
    patch(bvh, 'dark', rect(x0, x1, y0, y1), axis, .004, 12, 4)
    for i in range(1, ny): y = lerp(y0, y1, i/ny); patch(bvh, 'steel', rect(x0, x1, y-.002, y+.002), axis, .010, 12, 1)
    for i in range(1, nx): x = lerp(x0, x1, i/nx); patch(bvh, 'steel', rect(x-.002, x+.002, y0, y1), axis, .009, 1, 4)

def exterior(c, name, bvh, belt, top, half):
    F, R = c['front'], c['rear']
    skin = lambda x, z: bvh.ray_cast(B(x, 4, z), B(0, -1, 0))[0].z
    flank = lambda y, z: bvh.ray_cast(B(3, y, z), B(-1, 0, 0))[0].x
    nose = lambda x, y: -bvh.ray_cast(B(x, y, 4), B(0, 0, -1))[0].y
    tail = lambda x, y: -bvh.ray_cast(B(x, y, -4), B(0, 0, 1))[0].y
    # ---- nose: grille, wide lower intake, corner ducts, splitter, canards
    mesh_in(bvh, -.36, .36, .505, .590, 'f', 18, 3)
    for y in (.494, .592): patch(bvh, 'carbon', rect(-.385, .385, y, y+.011), 'f', .016, 14, 1, .012)
    mesh_in(bvh, -.47, .47, .285, .44, 'f', 22, 6)
    patch(bvh, 'carbon', rect(-.50, .50, .440, .456), 'f', .020, 16, 1, .018)
    for s in (-1, 1):
        patch(bvh, 'carbon', [(s*.47,.285),(s*.50,.285),(s*.50,.445),(s*.47,.445)], 'f', .018, 1, 5, .016)
        patch(bvh, 'dark', [(s*.53,.30),(s*.665,.31),(s*.685,.475),(s*.55,.45)], 'f', .005, 5, 5)
        for k in range(3): y = .335 + k*.038; patch(bvh, 'carbon', [(s*.54,y),(s*.675,y+.008),(s*.675,y+.019),(s*.54,y+.011)], 'f', .014, 5, 1, .008)
        # canards on the corners
        for y, l in ((.41, .22), (.52, .17)):
            z = 1.80; w = flank(y, z)
            slab('carbon', [(s*(w-.05), z+l*.5), (s*(w+.035), z+l*.25), (s*(w+.075), z-l*.5), (s*(w-.04), z-l*.5)], y, .009)
        # lamps: a dark housing, a bright blade over two projectors, clear cover
        h = {'slant': [(.40,.600),(.725,.660),(.73,.760),(.45,.685)], 'slim': [(.38,.625),(.72,.690),(.73,.765),(.40,.680)], 'split': [(.41,.605),(.735,.680),(.74,.775),(.44,.680)]}[c['lamp']]
        q = lambda u, v: tuple(s**(k == 0) * lerp(lerp(h[0][k], h[1][k], u), lerp(h[3][k], h[2][k], u), v) for k in (0, 1))
        cut = lambda u0, u1, v0, v1: [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]
        patch(bvh, 'dark', cut(0, 1, 0, 1), 'f', .004, 10, 5)
        if c['lamp'] == 'split': patch(bvh, 'lamp', cut(.05, .97, .78, .90), 'f', .010, 10, 1); patch(bvh, 'lamp', cut(.55, .93, .15, .55), 'f', .010, 5, 2); patch(bvh, 'lamp', cut(.15, .45, .2, .55), 'f', .010, 4, 2)
        elif c['lamp'] == 'slim': patch(bvh, 'lamp', cut(.05, .97, .10, .26), 'f', .010, 10, 1); [patch(bvh, 'lamp', cut(u, u+.17, .42, .86), 'f', .010, 3, 3) for u in (.18, .44, .70)]
        else: patch(bvh, 'lamp', cut(.08, .40, .22, .80), 'f', .010, 4, 3); patch(bvh, 'lamp', cut(.50, .86, .30, .84), 'f', .010, 4, 3); patch(bvh, 'amber', cut(.90, .98, .3, .85), 'f', .010, 1, 3)
        patch(bvh, 'accent', rect(s*.30-.022, s*.30+.022, .235, .278), 'f', .02, 1, 1, .02)      # towing eyes
    z0 = F
    slab('carbon', [(-.72, z0-.34), (-.80, z0-.20), (-.70, z0-.02), (-.40, z0+.075), (.40, z0+.075), (.70, z0-.02), (.80, z0-.20), (.72, z0-.34)], .228, .020)
    for s in (-1, 1): plate('carbon', [(z0-.33,.222), (z0-.10,.222), (z0-.14,.31), (z0-.31,.31)], s*.79, .012); bar('steel', (s*.25, .235, z0+.055), (s*.22, .30, z0-.03), .005, 6)
    # ---- bonnet: two deep exits with slats, a centre inlet, pins; wipers
    for s in (-1, 1):
        patch(bvh, 'dark', [(s*.17,1.18),(s*.50,1.10),(s*.47,1.42),(s*.21,1.50)], 't', .003, 6, 6)
        for k in range(4):
            z = 1.17 + k*.078; x0, x1 = .19+.012*k, .492-.008*k; mx = (x0+x1)/2
            box('carbon', s*mx, skin(s*mx, z)+.012, z, x1-x0, .007, .052, .002, -.34)
        patch(bvh, 'carbon', [(s*.155,1.17),(s*.175,1.17),(s*.215,1.51),(s*.195,1.52)], 't', .010, 1, 6, .008)
        z = 1.74; box('steel', s*.46, skin(s*.46, z)+.004, z, .034, .008, .034, .003); box('dark', s*.46, skin(s*.46, z)+.011, z, .010, .008, .030, .002)
        x = s*.20-.10; a, b = (x+.22, c['cowl']+.03), (x-.20, c['cowl']-.17)
        bar('dark', (a[0], skin(*a)+.012, a[1]), (b[0], skin(*b)+.012, b[1]), .006, 6)
    # ---- a dark band across the head of the windscreen (painted with the livery; the game hides it from the driver)
    patch(bvh, 'banner', [(-.545, c['rf']+.17), (.545, c['rf']+.17), (.53, c['rf']-.01), (-.53, c['rf']-.01)], 't', .004, 16, 5)
    for s in (-1, 1):
        side = 'l' if s > 0 else 'r'
        # doors, handles, exits behind the front wheels, inlets ahead of the rear ones, sills
        back = max(c['rr']+.16, c['zr']+c['Ra']+.09)
        fd = c['cowl']-.16
        for z in ((fd, c['bz'], back) if c['bz'] > -.5 else (fd, c['bz'])):
            patch(bvh, 'dark', rect(z-.0035, z+.0035, .335, belt(z)-.012), side, .0015, 1, 10)
        patch(bvh, 'dark', rect(back if c['bz'] > -.5 else c['bz'], fd, .332, .339), side, .0015, 24, 1)
        for z in ((c['bz']+.12, back+.13) if c['bz'] > -.5 else (c['bz']+.13,)): patch(bvh, 'carbon', rect(z-.065, z+.065, belt(z)-.115, belt(z)-.088), side, .010, 4, 1, .010)
        patch(bvh, 'dark', [(.70,.44),(.79,.44),(.76,.80),(.71,.80)], side, .003, 3, 8)
        for k in range(5): y = .475 + k*.065; patch(bvh, 'carbon', [(.70,y),(.79,y+.012),(.79,y+.024),(.70,y+.012)], side, .014, 3, 1, .008)
        patch(bvh, 'dark', [(-.80,.60),(-.705,.55),(-.72,.86),(-.83,.88)], side, .003, 3, 6)
        for k in range(3): y = .64 + k*.075; patch(bvh, 'carbon', [(-.815,y+.01),(-.715,y),(-.715,y+.012),(-.815,y+.022)], side, .012, 3, 1, .008)
        slab('carbon', [(s*.70, .80), (s*.885, .80), (s*.845, .55), (s*.845, -.55), (s*.89, -.80), (s*.70, -.80)], .235, .018)
        plate('carbon', [(-.78,.24), (.78,.24), (.74,.30), (.30,.325), (-.60,.325), (-.78,.42)], s*.815, .035, .008)
        # a lip round each arch
        for zw in (c['zf'], c['zr']):
            bm = bmesh.new(); rows = []
            for i in range(27):
                a = lerp(-.05, math.pi+.05, i/26); at = lambda r: (zw+math.cos(a)*r, c['R']+math.sin(a)*r)
                z, y = at(.447); hit = bvh.ray_cast(B(s*3, y, z), B(-s, 0, 0))[0]
                if hit is None: continue
                rows.append([bm.verts.new(B(s*(abs(hit.x)+o), at(r)[1], at(r)[0])) for o, r in ((-.06,.418), (.012,.420), (.014,.440), (-.004,.462))])
            for p, q in zip(rows, rows[1:]):
                for i in range(3): bm.faces.new((p[i], p[i+1], q[i+1], q[i]))
            obj('lip', bm, 'carbon', 0, 40, lambda p, n: n.x*s)
        # flaps behind the wheels
        for z, m in ((.80, 'carbon'), (-1.755, 'accent')): box(m, s*.775, .245, z, .22, .27 if m == 'accent' else .31, .010, .003, .10)
        # mirror
        mz, my = c['cowl']-.20, belt(c['cowl']-.20); hw = flank(my-.03, mz)
        bar('carbon', (s*(hw-.03), my-.01, mz), (s*(hw+.05), my+.055, mz-.01), .012)
        blob('carbon', s*(hw+.10), my+.085, mz-.01, .085, .052, .055, 14); box('steel', s*(hw+.10), my+.085, mz-.055, .135, .078, .012, .004)
        # window net bar and the quarter vent
        z = c['rr']+.10; patch(bvh, 'carbon', [(z-.02, belt(z)+.05), (z+.10, belt(z)+.05), (z+.09, belt(z)+.20), (z+.03, belt(z)+.20)], side, .004, 3, 4)
    patch(bvh, 'steel', [(-1.02,.90),(-.95,.90),(-.95,.955),(-1.02,.955)], 'r', .006, 3, 3)                              # fuel cap
    # ---- tail: lamps, bumper exits, diffuser, exhaust, plate
    ty = belt(R+.14)
    for s in (-1, 1):
        o, i = s*(half(R+.05)-.02), s*.34
        patch(bvh, 'dark', [(i,ty-.135),(o,ty-.175),(o,ty-.035),(i,ty-.045)], 'b', .004, 9, 5)
        patch(bvh, 'tail', [(i+s*.015,ty-.075),(o-s*.015,ty-.070),(o-s*.015,ty-.048),(i+s*.015,ty-.055)], 'b', .011, 9, 1)
        patch(bvh, 'tail', [(o-s*.13,ty-.150),(o-s*.02,ty-.158),(o-s*.02,ty-.095),(o-s*.13,ty-.095)], 'b', .011, 4, 2)
        patch(bvh, 'amber', [(i+s*.03,ty-.122),(i+s*.13,ty-.130),(i+s*.13,ty-.095),(i+s*.03,ty-.092)], 'b', .011, 4, 1)
        mesh_in(bvh, s*.44, s*.655, .38, .60, 'b', 7, 7)
        patch(bvh, 'carbon', rect(s*.42, s*.67, .602, .614), 'b', .014, 5, 1, .012)
    patch(bvh, 'plate', rect(-.23, .23, .60, .69), 'b', .010, 6, 2)
    z = tail(0, .40)
    patch(bvh, 'carbon', rect(-.40, .40, .27, .42), 'b', .010, 12, 4)
    slab('carbon', [(-.62, z+.50), (-.62, z-.03), (.62, z-.03), (.62, z+.50)], .245, .016)
    for k in range(7): plate('carbon', [(z+.30,.25), (z-.05,.25), (z-.07,.36), (z-.01,.40), (z+.06,.38)], -.42+k*.14, .010)
    lathe_at('steel', [(.040,-.09),(.052,-.09),(.054,.05),(.046,.055),(.040,.03)], -.21, .325, z-.03)
    lathe_at('dark', [(0,-.02),(.041,-.02)], -.21, .325, z-.03)
    bar('dark', (.30, skin(.30,-.42)-.01, -.42), (.33, skin(.30,-.42)+.42, -.60), .004, 6); bar('dark', (-.28, skin(-.28,-.62)-.01, -.62), (-.28, skin(-.28,-.62)+.14, -.66), .005, 6)

def lathe_at(material, profile, x, y, z):
    """cars.lathe turned to point backwards."""
    o = lathe(material, [(r, a) for r, a in profile], 18)
    for v in o.data.vertices: p = v.co.copy(); v.co = B(x, y, z) + Vector((p.y, p.x, p.z))
    o.data.flip_normals()                          # swapping two axes mirrored it

def aero(c, name, bvh):
    """What the police cars go without: the roof scoop and the wing."""
    skin = lambda x, z: bvh.ray_cast(B(x, 4, z), B(0, -1, 0))[0].z
    z = c['rf']-.10; y = skin(0, z)
    plate('paint', [(z+.02,y-.02), (z+.05,y+.072), (z-.02,y+.092), (z-.22,y+.082), (z-.46,skin(0,z-.46)-.01), (z-.30,y-.02)], 0, .40, .014)
    box('dark', 0, y+.040, z+.036, .345, .044, .02, .003)
    for x in (-.058, .058): box('paint', x, y+.040, z+.044, .010, .05, .014, .002)
    # wing: two elements between tall end plates, carried by plates that stand on the boot
    zw = c['rear']+{'borealis': .30, 'ember': .22, 'frostbite': .24}[name]; yw = {'borealis': 1.42, 'ember': 1.475, 'frostbite': 1.45}[name]
    foil('carbon', zw+.04, yw, .775, .25, .10, .034); foil('carbon', zw-.18, yw+.052, .775, .14, .42, .024)
    foil('carbon', zw+.02, yw-.135, .765, .20, .06, .024, 0)
    for s in (-1, 1):
        plate('paint' if name != 'ember' else 'carbon', [(zw+.10,yw-.17), (zw+.12,yw-.02), (zw+.06,yw+.055), (zw-.10,yw+.09), (zw-.34,yw+.135), (zw-.36,yw-.04), (zw-.28,yw-.17), (zw-.10,yw-.20)], s*.782, .014, .005)
        for k in range(3): plate('dark', [(zw-.23,yw+.03-k*.05), (zw-.32,yw+.045-k*.05), (zw-.32,yw+.030-k*.05), (zw-.23,yw+.015-k*.05)], s*.782, .017, .001)
        x = s*.40; y0 = skin(x, zw+.02)
        plate('carbon', [(zw+.18,skin(x,zw+.18)-.02), (zw+.13,y0+.10), (zw+.05,yw-.13), (zw+.03,yw+.005), (zw-.10,yw+.005), (zw-.07,yw-.13), (zw+.0,y0+.08), (zw-.02,skin(x,zw-.02)-.02)], x, .016, .005)

def wheel(c, far=False):
    """A gravel wheel: tall sidewall, blocks, a dished multi-spoke rim, disc and caliper hub. Face towards +x."""
    R, hw, rr, n = c['R']-.012, .118, .212, c['spokes']
    lathe('rubber', [(rr,-hw+.012),(rr+.012,-hw),(R-.055,-hw-.010),(R-.018,-hw+.004),(R,-hw+.030),(R+.003,0),(R,hw-.030),(R-.018,hw-.004),(R-.055,hw+.010),(rr+.012,hw),(rr,hw-.012)], 40, 35)
    for k in range(28):
        a = k/28*math.tau
        for x, o, w, t in ((-.082,0,.050,.16), (-.026,.5,.046,-.10), (.026,0,.046,.10), (.082,.5,.050,-.16)):
            q = a + o*math.tau/28; bm = bmesh.new(); vs = []
            for r, g in ((R-.004,1), (R+.013,.86)):
                for dx, dt in ((-1,-1),(1,-1),(1,1),(-1,1)):
                    X = x + dx*w/2*g; T = dt*.026*g + dx*t*w/2; vs.append(bm.verts.new(B(X, math.cos(q)*r - math.sin(q)*T, math.sin(q)*r + math.cos(q)*T)))
            for f in ((4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): bm.faces.new([vs[i] for i in f])
            obj('block', bm, 'rubber', 0, 30)
    lathe('alloy', [(rr,hw-.012),(rr-.004,hw+.007),(rr-.014,hw+.009),(rr-.024,hw+.001),(rr-.030,hw-.045),(rr-.030,-hw+.02),(rr,-hw+.012)], 40, 35)
    lathe('dark', [(0,-.045),(rr-.045,-.045),(rr-.030,-hw+.03)], 24)
    lathe('steel', [(.055,.032),(.152,.032),(.156,.028),(.156,.012)], 32)                                   # brake disc
    lathe('alloy', [(0,hw-.050),(.026,hw-.050),(.030,hw-.036),(.058,hw-.040),(.070,hw-.052),(.074,hw-.080)], 28)
    lathe('dark', [(0,hw-.030),(.022,hw-.032),(.024,hw-.048)], 16)
    wide = {6: (.030,.024), 10: (.017,.013), 12: (.013,.011)}[n]
    for k in range(n):
        a = k/n*math.tau; cs, sn = math.cos(a), math.sin(a); bm = bmesh.new(); rows = []
        for r, w, x, d in ((.045,wide[0]*.8,hw-.050,.030), (.09,wide[0],hw-.040,.030), (.15,wide[1],hw-.026,.026), (rr-.016,wide[1]*1.25,hw-.004,.026)):
            rows.append([bm.verts.new(B(X, sn*r + cs*T, cs*r - sn*T)) for X, T in ((x-d,-w), (x-.005,-w), (x,-w*.6), (x,w*.6), (x-.005,w), (x-d,w))])
        for p, q in zip(rows, rows[1:]):
            for i in range(1, 6): bm.faces.new((p[i-1], p[i], q[i], q[i-1]))
        obj('spoke', bm, 'alloy', 0, 40, lambda p, nn: nn.x)
    for k in range(5): a = k/5*math.tau + .3; blob('steel', hw-.036, math.sin(a)*.046, math.cos(a)*.046, .010, .008, .008, 6)

def build(name, c):
    cars.clear()
    belt, top, half = curve(c['belt']), curve(c['top']), curve(c['half'])
    shell = cars.body(c, 2); bvh = cars.bvh_of([shell])
    exterior(c, name, bvh, belt, top, half)
    main = list(bpy.data.objects); aero(c, name, bvh)
    extra = [o for o in bpy.data.objects if o not in main]; before = set(bpy.data.objects)
    wheel(c); wheels = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    turned, wt = cars.pack(wheels, cars.bvh_of(wheels), {})
    stand = []                                    # four wheels in the arches, for the shading
    for x, z in ((.745,1.28), (-.745,1.28), (.745,-1.28), (-.745,-1.28)):
        for o in wheels:
            if o.name.startswith('block'): continue
            d = o.copy(); d.data = o.data.copy(); bpy.context.collection.objects.link(d); stand.append(d)
            for v in d.data.vertices: v.co = Vector((v.co.x*(1 if x > 0 else -1), v.co.y, v.co.z)) + B(x, c['R'], z)
    bpy.context.view_layer.update()
    ground = [B(-4,0,-4), B(4,0,-4), B(4,0,4), B(-4,0,4)]
    packed, bt = cars.pack(main, cars.bvh_of(main+extra+stand, [ground]), {}); top_, at = cars.pack(extra, cars.bvh_of(main+extra), {})
    print(name, 'triangles: body', bt, 'wing', at, 'wheel', wt)
    return {'body': packed, 'aero': top_, 'wheel': turned}

if __name__ == '__main__':
    only = sys.argv[1:] or list(CARS)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../rally/js/cardata.js')
    data = json.loads(open(path).read().split('const CarData=')[1].rstrip(';\n')) if len(only) < len(CARS) else {}
    for name in only: data[name] = build(name, CARS[name])
    with open(path, 'w') as f:
        f.write("'use strict';\n// The rally cars, made in Blender by dev/blender/rallycars.py. A part for each material; aero is the wing and scoop, which police cars lack.\n")
        f.write('const CarData=' + json.dumps(data, separators=(',', ':')) + ';\n')
