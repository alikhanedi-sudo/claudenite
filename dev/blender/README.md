# Models made in Blender
The game builds most models in code. These are sculpted or baked in Blender and packed into js/handdata.js and js/baked.js.
1. `export.py`, `params.py`, `guns.py` (Playwright) read the grips and models out of the running game.
2. In Blender: `hand.py` + `build.py` sculpt a hand for every grip in Grip.HOLDS, `haft.py` the pickaxe haft, `bake.py` contact shading and buried triangles.
3. `encode.py` packs the hands (its HandData part goes in js/handdata.js), `encode2.py` writes js/baked.js.
After changing a gun or pickaxe model, run guns.py, bake.py and encode2.py again: a bake that no longer matches is skipped, not broken.

## Guns
`python arms.py` (needs only `pip install bpy`) builds the pistol, USP-S, Deagle, AWP, SSG, AK, UMP, M4, Uzi, FAL and RPG and writes them into js/gundata.js: full for your own hands, lod for other players and guns on the ground. Machined parts are bevelled outlines; stocks and grips (`organic`) are voxel remeshed, smoothed and decimated.
The other seven guns live only in js/gundata.js; `gunfix.py` reads and writes it, and lists pieces that touch nothing.
`python gunblend.py out.blend [out.png]` puts every gun in a Blender file to look at, and renders it.
Muzzle, sights, grip and moving parts still come from js/guns.js, alts.js and arsenal.js, so keep a new model on the same points.

## Folds in clothes
`drape.py` sculpts the folds as strokes (plain Python, no Blender needed), `folds.py` packs them into js/foldata.js, js/wardrobe.js puts them on every `cloth()` with a `drape` option.

## Rally cars
`python rallycars.py` models the three Golden Rally cars with the tools of cars.py and writes rally/js/cardata.js; the police drive the first one without its wing. Name cars to rebuild only those.

## Cars
`cars.py` models the hatchback, saloon and SUV and writes js/cardata.js (near and far meshes, wheel positions, the driver's seat, baked contact shade). `python cars.py --render dir` also renders previews. It needs only Blender's Python (`pip install bpy`). js/cars.js draws them and picks the paint.
