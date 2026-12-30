# Crab Raiders
A 3D city builder with field battles, a campaign of 75 battles, castle sieges, city invasions and a daily crab joust. The whole game is `index.html`.

- `source/base.html` is the page with the core of the city. `source/modules/` holds everything built on top, put in by name order.
- Change files in `source/`, then run `python3 source/build.py`. Never edit `index.html` by hand: it is overwritten.
- `python3 source/build.py --check` tells you if `index.html` is up to date.
- Battles: `1-data` (numbers), `2-world` (terrain, walking), `3-army` (squads, formations), `4-combat` (soldiers), `5-ai` (enemy), `6-hero`, `7-battle` (start, one step, result), `8-ui` (buttons, camera), `e3-campaign` (castles, siege crabs).
- Saved cities live in each player's own browser, not in this folder.
- 3D models: KayKit packs by Kay Lousberg (kaylousberg.com) and Kenney Nature Kit, all CC0.
- How battles look: `h1-clips` (extra KayKit moves, made by `source/tools/clips.js`), `h2-moves` (weapons, bow and pike moves, walking crabs, the animator of every soldier), `h3-effects` (pooled dust, sparks, arrows, spells), `h4-field` (ground, light, shadows, army colours), `h5-camera` (Commander and Hero camera). These files only show the fight; damage and timing stay in `1-data` to `7-battle`.
- How battles are played: `i1-command` (hero orders, Follow me), `i2-input` (selection, box, touch, mouse, keys), `i3-squads` (outlines, arrows, order lines, banners), `i4-panel` (the battle screen). `j1-morale` (courage: waver, run, gather; all numbers in `F2.morale`), `j2-prepare` (the screen before a battle), `j3-report` (after it), `j4-lesson` (the guided battle).
- How it stays fast: `h6-speed` (skeletons worked out only when a pose changes, still scenery in one mesh, picture quality and frame counter in Settings, wide-phone layout). `a7-perf` fuses buildings and villagers in the city.
- Tests: `source/tests` plays the real game in Chrome with Playwright. `npm i three@0.128.0` in that folder first, then `python3 regress.py` (whole game), `python3 play.py` (both battle modes with touch, mouse and keys on four screens), `python3 prep.py` (before the battle, courage, report), `python3 lesson.py phone wide desk` (guided battle), `python3 balance.py 1,3,5` (your chance to win against each enemy level), `python3 bench.py old.html` (speed of an older build against this one).
- Everything random that you only see uses `mvRnd()`, never `Math.random()`: so the same luck always gives the same battle.
- No Mixamo files: their terms do not allow sharing the raw animations, and this repository is public.
- Enemy commander (`5-ai`): `makePlan` chooses the plan, `giveJobs` the jobs, `squadThink` gives the orders. Styles and skill levels are in `F2.styles` and `F2.ai` (`1-data`); which battle gets which commander is in `styleOf` and `skillOf` (`e3-campaign`).
- Enemy commander (`5-ai`, numbers in `F2.ai`): every ability in `F2.ai.can` was tested with hundreds of automatic battles and kept only if it helps or gives a commander his character. `match` (who fights whom) matters most. `F2.ai.give` takes strength away from clever commanders in open campaign battles, so they win by thinking and not by bonus. Castle garrisons and city raiders still use the simpler `enemyThink`.
