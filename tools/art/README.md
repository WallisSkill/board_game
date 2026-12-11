# Art pipeline (local ComfyUI)

Scripts that made the pictures in `public/img/` and `public/art/`. They talk to a ComfyUI server on `127.0.0.1:8188`
and need Pillow and numpy (run them with ComfyUI's own venv Python). Raw PNGs are not kept in the repo.

1. Job lists:
   - `python jobs.py p 11 22 33 [role ...]` writes Ma Sói portrait jobs (`s` = SDXL-base scenes, `a` = Animagine scenes).
   - `python jobs2.py <group[,group]> 1 2 [key ...]` writes the other groups: `wsfx` (Ma Sói effects), `xmfx`, `xmcard`,
     `xmscene` (Xếp Màu), and `mtchar`, `mtrole`, `mtcard`, `mtevent`, `mtitem`, `mthome`, `mtfx` (Bụi Đỏ). Groups ending in a
     digit are redos with better prompts.
2. `python gen.py jobs….json` queues every job and saves the PNGs under `raw/`. Results are matched by prompt content, so it
   can be restarted without re-queueing.
3. `python sheet.py out.jpg 260 6 raw/*.png` makes a contact sheet to compare seeds.
4. `python img2img.py in.png out.png "<pos>" "<neg>" <seed> <denoise>` (used for the dawn version of the night village).
5. Edit `picks.json` (portraits, main scenes) and `picks2.json` (everything else), then `python pack.py ../../public`.
   It writes WebP files and the manifests `public/img/manifest.js` (ROLE_IMG, SCENE_IMG, CARD_IMG) and
   `public/art/mien-tay/manifest.js` (MT_IMG):
   - portraits 512×640 plus 160×200 thumbnails;
   - scenes 1600 wide;
   - effects 512×512 (Bụi Đỏ 384×384), with alpha taken from the glow-on-black original;
   - card emblems 256×256 cut to a circle;
   - Bụi Đỏ characters 384×384, cards/events 360×504, roles/items 256×256.
6. `python report.py ../../docs/art-prompts.md` lists every picked picture with its model, seed and prompt.

Lessons: in Animagine, "storybook illustration" or "parchment" pulls in books, and "painting" pulls in picture frames. The
western objects therefore use SDXL base.
