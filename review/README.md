# DataVista waterfront study

Run `npm ci --prefix review` on a fresh checkout. From the project root run `python3 -m http.server 8765 --bind 127.0.0.1 --directory review` and open http://127.0.0.1:8765/ in a WebGL 2 browser.

## Exploring

Use Map or AB5 for an orbit view. Choose a number to focus on a venue. Walk starts near the current venue or the main crossing. Use WASD, Shift to run, drag to look, or turn with the arrow keys. On touchscreens, use the direction pad and drag the scene. Click or tap a nearby object, or aim at it and press E. Escape dismisses details, then exits walking. Reduced motion disables automatic camera transitions, breathing, moving water and the pedestrian.

The seven venues are fictional exterior studies. People, routes and the schedule are illustrative. No registration or live event services are connected.

## Rebuilding

Run `python3 review/build.py` to regenerate the six Sculta assemblies with the project-local .tools/bin/sculta binary, built from https://github.com/wrong-nebula/sculta. The generated Sculta source and Y-up GLBs share the same origin. The original proxy hosts stay in the editable assemblies. The renderer skips those parts and substitutes detailed character models. The viewer also supplies lettering, lighting, navigation, surface effects and interaction.

## Local asset sources

- CC0 static human, palm, car and bench bases from Mint. Each GLB filename in assets except walker corresponds to https://mint.gg/free-3d-models/ followed by the filename without its extension. The fictional roles, names and event assignments are specific to this study.
- Animated volunteer from https://tevy.dev/models/casual-walker (CC0 1.0).
- Poly Haven CC0 materials and lighting from https://polyhaven.com/a/asphalt_02, https://polyhaven.com/a/concrete_pavement_02, https://polyhaven.com/a/grey_plaster, https://polyhaven.com/a/brick_wall_003 and https://polyhaven.com/a/qwantani_sunset_puresky.
