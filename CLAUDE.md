# Claudenite
3D battle royale browser game. three.js r128, plain scripts loaded in order by index.html (later files wrap earlier functions). No build step, no dependencies.

## Source of truth
This repository. The game is played as a claude.ai artifact: https://claude.ai/artifact/CcA5nQkxihapN3tDXyCB4v
After a change: commit and push here, then update the artifact with publish_files (changed files only, base_version = live version). Say "updated", not "published". Ask the user to reload.
If the live version has changes this repository lacks, fetch them first. The repository is public: no keys or personal details in it.

## Map (js/)
- Core: data, save, combat (actors, movement, damage, loot, build), match, main (input, loop), ui, settings
- The island (map): the outline, bays, rivers and lakes are in dev/map/make.py, which writes js/mapdata.js. Climates (`snowAt`, `desertAt`, `savannaAt`, `jungleAt`, `ashAt`), towns (POIS), woods, hills and mesas are in world.js, roads (`LINKS`) in island.js, mountain ranges in land.js, the volcano and its burning lava in volcano.js. After a change check `World.unrouted` is empty and save `UI.base()` as img/map.jpg. Tree kinds oak:4 and oak:5 are the palm and the acacia. Bomb Defusal maps have their own climate (`ground`). Dobra Voda is a real Serbian village: keep it inland and a village
- World: world, mapdata, island, places, spawn, scenery, nature, doors, stops, zipline, storm, supply, plane
- gunplay: every gun's numbers (`GUNS`: damage, rate, spread, recoil, recovery, falloff, penetration) and the maths of a shot (`Gunplay.cone/aimed/shot/fade`; wallbangs only in Bomb Defusal, through wood and glass). Change numbers only there; the crosshair draws `Gunplay.cone` in real pixels
- cars (civilian cars parked along roads in Battle Royale and Zero Build, and in Creative; 60 km/h): a car is one World box marked `car`, so it blocks and takes hits; `Cars.step` moves it, `Cars.draw` shows it. Bots do not drive
- cardata (generated: hatch, sedan, suv made in Blender by dev/blender/cars.py, which also sets each seat; edit that, not the data): PBR, drawn with their own reflection map and sRGB output (`Cars.material`), a merged light version past 35 m
- storm: red. Besides the closing circle, a round one circles inside it (`Storm.roam`, 10 m/s); ask `Storm.caught(x,z)`, not the distance. `Air.red` reddens the whole world while it is up (set in sky.js)
- land (shape: rough ground, mountain RANGES, trails, tall trees; also Land.level 0-3 = graphics tier), air (haze and colour grade inside three's fog chunk, ground shader and near displaced patch, water and mirror, litter instances, particles, light shafts, terrain occlusion culling), sky (volumetric clouds painted one slice per frame into a round map; Sky.stage follows the storm phases; glare, lightning). A shader that fails sets Art.plain and everything falls back
- explore (Exploration mode: generates the br land with POIS emptied and no roads; empty slots give the bare-hands poses)
- rally (Golden Rally mode: no match is built, App.play shows rally/, a separate game, in a frame over the lobby; rally/js/link.js talks back). Its cars are made by dev/blender/rallycars.py into rally/js/cardata.js; the road is one sideways position per metre (`roadX` in world.js): `TWIST` are the switchbacks with banked walls, `GORGE` the ravine jumps, `u` is measured square to the road (`atX`/`atU`); `Sky.HOURS` in sky.js are the times of day. rally/js/cars.js paints the liveries (`Cars.LOOK`, invented sponsors only) and builds cage and crew
- wild (camps, ruins and other finds between towns); owner (the ownership notice)
- cabin (inside the plane: walking, benches, chat, lever; only the pilot flies, the user does not want players steering; the plane's own space is Plane.at/where)
- audio/lobby.mp3 is the lobby song: 100 s loop with .25 s of itself on either side; dev/song/make.py writes it
- AI/teams: bots, nav, teams, progress (party, quests), revive (downed, revive), online (Deathrun parties), p2p (parties and friends outside Claude; peerjs.js is the vendored library), relay (encrypted messages over public MQTT services when browsers cannot connect directly, and friend requests that wait for someone offline)
- Bomb Defusal maps: bombmaps.js (`Bomb.MAPS`: one letter plan per map, a letter is 4.5 m; a new map needs a row there and img/<id>.jpg), bombart.js (paving, wall and floor marks, props, radar)
- Grenades: nades.js (smoke volume shader, flash, fire, how bots throw). Damage by body part, kevlar and distance: `Bomb.wound`, `armour`, `fade`, `far` in bomb.js; only scoped guns can aim there. First person only there (`App.seen`); run speed is `Bomb.PACE` times `Bomb.HEAVY` by gun
- Bomb Defusal: bomb.js holds the rest (rules, prices, bot jobs, HUD, shop) and wraps the normal game only while `G.bomb` is set; uniforms are at the end of roster.js (also sold in the shop)
- Guns: guns, alts, arsenal, carbine, smith, action (moving parts, hand positions), sfx (every shot also goes through `Foley.master`; three takes each), zoom, cross (crosshair). Tracers and muzzle flash are in view.js (`STREAK`, `FLASH` sizes by gun)
- Hands: grips (where each hand sits on each gun) + handdata (the shapes, full and `lo`), both written by dev/hands: `guns.py`/`fin.py` bend a jointed hand until it meets the gun's surface, `make.py` sculpts and shrinks it, `encode2.py` packs, `rest.py` makes the empty hands (relax, flat, fist). Change a gun's grip or fore-end: solve that gun again
- Made in Blender (dev/blender): forged (loads hands and guns), gundata (all 18 guns; arms.py builds eleven of them, edit that and run it; gunfix.py lists loose pieces; gun surfaces are `Finish.gun` in finish.js: steel, polymer, wood), baked (light and shadow on guns and pickaxes, the haft)
- Skin styles: styles.js. A new skin needs a row in `Styles.ROWS` with the hex colours its model uses; a worn style is the outfit id "skin~choices", so read outfits from other players with `Styles.fit`
- Characters: models, operators, roster, folk (Kozak and Nokhcho), sculpt, tailor, joints, bend, finish, cloth, cosmetics (also the update log)
- Clothes: tailor (cut), wardrobe + foldata (folds, soft straps)
- Loose parts: `Cloth.KINDS` in cloth.js. Cut geometry inside `g.mark(kind, ...)` and give the kind bones (`tip` = a spring-hung weight). Faces have no mouth or nostrils: the user does not want them
- Input: keys (keys by place, finds the keyboard layout; use Keys.of(e), never e.key), main (keyboard, touch, HUD editor), pc (finds PC or touch by itself, mouse), pad (controllers; presses the same App actions)
- Animation: anim (clocks; Weight = springs that carry starts, stops, turns and landings up the body), rig (poses; the barrel and eyes are solved back to where you look in Rig.inside), holds, bare, fpbody, viewmotion (first person recoil, sway, bob; the FEEL table per gun), stances, drip
- Rendering/speed: view, geo, art, fast, lod
- Menus: lobby, idle (idles and lobby stances), catalog, accounts, login (username and password; an encrypted copy kept through relay.js or the artifact db), ranks; css/lobby.css
Each file starts with a comment saying what it does.

- Deathrun obstacles are entries in TRAPS (deathrun.js); each fills L.path, the way a player goes. Its looks (lava and fire shaders, platform dressing in `dress`) are there too. After changing one, let tools/deathrun-bot.js play the courses: drRun('hard',50) in the page lists levels it cannot beat (-1).

## itch.io
`sh tools/itch.sh` builds claudenite-itch.zip to upload. Parties there connect browser to browser; they cannot join parties inside Claude.
The owner sees unreleased items there (all but Vesna) by loading an owner code in Settings, Save. It counts only on the account named InvaderdudeDEV (also inside Claude), never by the name alone. Once entered on that account it travels in the account code (SAVE.owner). Only its SHA-256 is in save.js; never commit the code itself.

## Trailer
`tools/trailer/` makes the presentation film from the real game (`make.sh` has every step; the film is in film.js, the music in sound.py). It has its own artifact, and the game plays a 720p copy, video/trailer.mp4 (js/trailer.js). When the game changes a number it shows (skins, guns, lines of code), film.js holds them as text.

## Rules from the user
- Reuse existing systems first; never duplicate; smallest change that fully works; remove redundant code after big updates.
- Cosmetics never give an advantage. Ludwilg and Ranger skins stay free.
- Senior-engineer standard; take inspiration from Fortnite.
- Short, plain replies. Keep the game's look.

## Workflow
1. Search (grep) before reading; read only the sections needed; edit, don't rewrite.
2. Bugs: find the root cause and reproduce it before fixing.
3. Performance: measure before changing anything.
4. After changes: `node tools/check.js` (Node only), then `node tools/smoke.js` (Playwright, Chrome, and THREE=path/to/three.min.js r128 if the CDN is blocked), then a targeted test of the thing changed (look at a screenshot for visual work).
5. Only claim what was tested; say what was not (usually: real phone).
6. After a significant change, update this file in a line or two.

## Model routing
Work inline unless a task is big enough to need a separate context. Cheapest capable agent:
chore (Haiku): text, formatting, repetitive edits. debugger, optimizer, modeler, animator, reviewer (Sonnet).
architect (Opus): only for design across many systems or a problem Sonnet failed at. One agent at a time, with the files and goal named.

## Gotchas
- Trim inside buildings goes through World.indoor, so only nearby storeys are drawn. Leaving that out doubled the city's triangles.
- Button sizes in CSS use --u, not cqh, so they stay thumb-sized on tablets.
- A new gun needs a hand pose in Grip.HOLDS (guns.js) and a row in FEEL (viewmotion.js); without them it borrows its `kin`'s.
- First person has no separate arms or scene: `Body.pose` (fpbody.js) takes the gun's place in front of the eyes from `Rig.view`, builds the real skeleton up to it, and `Holds.solve` puts the hands on. An arm out of reach is not stretched far: the shoulders lean in, then the gun comes closer.
- First person weapon motion is drawing only and goes in viewmotion.js, on its springs: never into aim, bullets or input.
- Recoil is `Recoil` in combat.js: spray patterns (`spray`/`recoil` in gunplay.js) bend the shot (`aimDir`), the camera shows part of it, the gun all of it (`gunUp`, `gunSide`); it never touches G.pitch or G.yaw.
- Pickaxe swing: four poses per view in `Rig.TOOL` (rig.js), right hand up the handle; the hit lands `Rig.STRIKE` seconds after the press (`strike` in combat.js). The knife has its own poses, timing (`beat`) and second cut (`view2`, `body2`, taking turns) in bomb.js, and its own grip (`HOLDS.knife`, edge away from the wrist).
- Bodies in Bomb Defusal: `Ragdoll` (ragdoll.js), 13 points and sticks, looks only; `Bomb.update` steps it, View poses it. Loot with `flat` lies on the ground instead of hovering. `Bomb.slot` decides where a picked up item goes.
- Inspecting (Bomb Defusal only, `App.inspect`): poses are `ACTION.look` in action.js, the clock and what ends it are in `Anim.step`.
- Party codes made inside Claude start with C, others never do, so a wrong one can be explained.
- My movement runs in fixed 1/120 s ticks (`walk` in main.js) and is drawn between them; Deathrun keeps its own steps.
- Smooth solid shapes: `Geo.forge`, `Geo.curve`, `sheet`, `tube`. A sheet faces (column direction) x (row direction); get it backwards and it is see-through.
- Sculpted or polygon parts with a bevel over half their thickness, or very sharp corners, spike.
- When a later file replaces a function outright (keeps no `old`), delete the original: edits to it do nothing.
- A focused button stays focused after a click: don't key menu hiding on :focus-within.
- Don't cut index.html between two text markers without checking both are unique.
