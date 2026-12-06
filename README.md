# Apex Forge

An interactive Three.js workshop demo. Scroll through the Supra's engine, brakes, and exhaust upgrades, then hold the accelerator to drive it out of the garage.

[Live demo](https://apex-forge-supra.resilientstork1.chatgpt.site)

## Run locally

Place your authorized `supra.glb` export beside `index.html`. The GLB and editable Blender files are kept outside Git. The animation uses the named meshes in this particular Supra asset.

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

Open [localhost:5173](http://localhost:5173/). Three.js loads from unpkg. The build inquiry address is a demo placeholder.
