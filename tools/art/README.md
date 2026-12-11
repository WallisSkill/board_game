# Art pipeline (local ComfyUI)

Scripts that made the pictures in `public/img/`. They talk to a ComfyUI server on `127.0.0.1:8188` and need Pillow
(run them with ComfyUI's own venv Python). Raw PNGs are not kept in the repo.

1. `python jobs.py p 11 22 33 [role ...]` writes a job list for role portraits (`s` = SDXL-base scenes, `a` = Animagine scenes).
2. `python gen.py jobs_….json` queues every job and saves the PNGs under `raw/`.
3. `python sheet.py out.jpg 260 6 raw/*.png` makes a contact sheet to compare seeds.
4. `python img2img.py in.png out.png "<pos>" "<neg>" <seed> <denoise>` (used for the dawn version of the night village).
5. Edit `picks.json`, then `python pack.py picks.json ../../public` compresses to WebP (portraits 512×640 plus
   160×200 thumbnails, scenes 1600 wide) and rewrites `public/img/manifest.js`, adding role id aliases.
6. `python report.py ../../docs/art-prompts.md` lists every picked picture with its model, seed and prompt.
