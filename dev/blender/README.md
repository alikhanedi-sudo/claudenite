# Models made in Blender
The game builds most models in code. These are sculpted or baked in Blender and packed into js/handdata.js and js/baked.js.
1. `export.py`, `params.py`, `guns.py` (Playwright) read the grips and models out of the running game.
2. In Blender: `hand.py` + `build.py` sculpt a hand for every grip in Grip.HOLDS, `haft.py` the pickaxe haft, `bake.py` contact shading and buried triangles.
3. `encode.py` packs the hands (its HandData part goes in js/handdata.js), `encode2.py` writes js/baked.js.
After changing a gun or pickaxe model, run guns.py, bake.py and encode2.py again: a bake that no longer matches is skipped, not broken.

## Guns
`smithy.py` holds the tools, `guns1.py`, `guns2.py`, `guns3.py` one function per gun, `forge.py` builds them all and saves guns-out.npz and guns-palette.json. `encode3.py` packs those into js/gundata.js (full for your own hands, lod for other players and guns on the ground).
Muzzle, sights, grip and moving parts still come from js/guns.js, so keep a new model on the same points.

## Folds in clothes
`drape.py` sculpts the folds as strokes (plain Python, no Blender needed), `folds.py` packs them into js/foldata.js, js/wardrobe.js puts them on every `cloth()` with a `drape` option.

## Cars
`cars.py` models the hatchback, saloon and SUV and writes js/cardata.js (near and far meshes, wheel positions, the driver's seat, baked contact shade). `python cars.py --render dir` also renders previews. It needs only Blender's Python (`pip install bpy`). js/cars.js draws them and picks the paint.
