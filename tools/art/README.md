# Art pipeline (local ComfyUI)

Scripts that made the pictures in `public/img/` and `public/art/`. They talk to a ComfyUI server on `127.0.0.1:8188`
and need Pillow and numpy (run them with ComfyUI's own venv Python). Raw PNGs are not kept in the repo.

1. Job lists:
   - `python jobs.py p 11 22 33 [role ...]` writes Ma Sói portrait jobs (`s` = SDXL-base scenes, `a` = Animagine scenes).
   - `python jobs2.py <group[,group]> 1 2 [key ...]` writes the other groups: `wfx*` (Ma Sói effects; `wsfx*` is an earlier set, only `win_wolf` is used from it), `xmfx`, `xmcard`,
     `xmscene` (Xếp Màu), and `mtchar`, `mtrole`, `mtcard`, `mtevent`, `mtitem`, `mthome`, `mtfx` (Bụi Đỏ), and `mmc`, `mmg`, `mmo` (Mèo Nổ). Groups ending in a
     digit are redos with better prompts.
2. `python gen.py jobs….json` queues every job and saves the PNGs under `raw/`. Results are matched by prompt content, so it
   can be restarted without re-queueing. `--front` puts redos ahead of a long batch.
3. `python sheet.py out.jpg 260 6 raw/*.png` makes a contact sheet to compare seeds.
4. `python img2img.py in.png out.png "<pos>" "<neg>" <seed> <denoise>` (used for the dawn version of the night village).
   `guide.py` draws rough shapes for things the models do not know (a jaw trap, a bite mark, prison bars); `img2img.py` then
   paints over them.
   `node svgguide.mjs ../../public/fx-ws-village.js raw/vg <id ...>` turns the game's own SVG props into such shapes, and
   `python paint.py 1,2 0.62,0.75 [id ...]` paints them, so a picture fits the slot its drawing had.
   `python mmguide.py 0.87 1,2 [key ...]` does the same for Mèo Nổ cards the model cannot compose from words (a stack of
   cards, a target, a tower of crowns): it draws a rough sketch and paints over it. `mmguide.py cardback` makes the card back.
   `python mmcats.py 0.6,0.75 1,2 [key ...]` does it for the ten Mèo Nổ faces and the three duel moves, so every head has the same size
   and stays inside the circle the page cuts.
   `python wwguide.py 0.62,0.7 1,2 [key ...]` does it with SDXL base for BANG! things (pocket pistols, a musket, a pickaxe, a
   peace pipe, a gun belt, a bottle with a label that has no writing).
5. `python post.py` applies the Pillow touch-ups (night table, village without its moon, cut-out moon, sun and
   shield) and cuts solid props out of SDXL's flat backdrops onto black (`cut`). It needs scipy as well.
6. Edit `picks.json` (portraits, main scenes) and `picks2.json` (everything else), then `python pack.py ../../public`.
   It writes WebP files and the manifests `public/img/manifest.js` (ROLE_IMG, SCENE_IMG, CARD_IMG),
   `public/img/fx/manifest.js` (FX_IMG, read by fx-werewolf.js) and `public/art/mien-tay/manifest.js` (MT_IMG):
   - portraits 512×640 plus 160×200 thumbnails;
   - scenes 1600 wide;
   - Xếp Màu effects 512×512 and Bụi Đỏ effects 384×384, with alpha taken from the glow-on-black original;
   - Ma Sói effects: backdrops 1536 wide, sprites 512×512 left on black (the page masks them by brightness);
   - card emblems 256×256 cut to a circle;
   - Bụi Đỏ characters 384×384, cards/events 360×504, roles/items 256×256;
   - Mèo Nổ cards and ghost cards 360×504 (`public/art/meo-min/manifest.js`, MM_IMG). The name covers the top fifth of the
     card, so `under_label` finds the subject on its flat background and fits it into the part below.
   `python pack_mmcats.py ../../public check.png` packs the Mèo Nổ faces and moves alone (320×320, one exact background colour each) and adds
   them to that manifest; `check.png` shows them cut to circles of 40, 70 and 130 pixels. It needs scipy.
7. `python report.py ../../docs/art-prompts.md` lists every picked picture with its model, seed and prompt.

Lessons: in Animagine, "storybook illustration" or "parchment" pulls in books, and "painting" pulls in picture frames. The
western objects therefore use SDXL base.

## Dungeon Mayhem

It has its own small set of files, with the same `gen.py` and `sheet.py`:

1. `python jobs_dungeon.py <dmhero|dmcard|dmone> 1 2 3 [key ...]` writes the job list. A hero's look is one line in `HERO`;
   a card that starts with `@` in `CARDS` shows its hero, so a change of look reaches all of their cards.
2. Put the chosen pictures in `picks_dungeon.json`, then run `python pack_dungeon.py ../../public ../../docs/art-prompts-dungeon.md`.
   It writes heroes 512×512, cards 400×380 (cropped close to the subject), the card back, the front page picture,
   `public/art/dungeon/manifest.js` (DM_IMG) and the list of prompts.

## Coup

Same `gen.py`, `sheet.py`, `img2img.py` and `picks2.json` (groups `cocard`, `coone`); all SDXL base.

1. `python jobs_coup.py <cocard|cocard2|coone|all> 1 2 3 [key ...]` writes the job list. `STYLE` is shared, so the six cards read as one set.
2. `python coguide.py ...` does what words cannot: mirrors the card back, sketches the throne room, puts the table with its coins and
   face down cards into the painted room, and touches up three cards (star map, red sleeves, a fake signature).
3. `python cofinish.py 0.3 1,2,3` runs a light img2img pass over the chosen cards, so touch-ups and brushwork blend; `home` and `throne`
   finish the front page picture.
4. `python pack_coup.py ../../public` writes the cards and the back 504×706, `home.webp` 1600×914 and `public/art/coup/manifest.js` (CO_IMG).
   The bottom quarter of each card is darkened there, because the page prints the name on it.

## Cá Ngựa

All SDXL base, painted very freely over the page's own SVG drawings or from words alone, with three scripts that know nothing of the game:

1. `node sketch.mjs ngua_sketches.mjs <rawdir>` turns the drawings into sketches.
2. `python paint2.py ngua_list.py <rawdir> 1,2 [key ...]` paints them; `... sheet out.jpg` shows every seed beside the others.
3. `python pack_ngua.py <rawdir> ../../public` packs the picked seeds (`PICK`) and writes
   `public/art/ca-ngua/manifest.js` (CN_IMG). `pack2.py` holds what it shares with other games.

Lesson: at a denoise of 0.65 a flat drawing stays flat; from 0.8 on it becomes a painting and still keeps its place.

## The figures on both boards

The riders of Cá Ngựa, the people and buildings of Cờ Tỷ Phú and the land in the middle of its board, all SDXL base from words alone:

1. `python paint2.py figures_list.py <rawdir> 1,2,3 [key ...]` paints them as small plastic toys seen slightly from above, as the boards are.
2. `python pack_figures.py <rawdir> ../../public check.png` cuts out the picked seeds (`PICK`), gives the one rider four colours and writes
   `public/art/nhan-vat/manifest.js` (FIG_IMG). `check.png` shows them all. What the shop sells (`ban-…`, one file per look) is cut along its outline (`outline`), so that white things stay whole. A building as pale as its backdrop needs a line drawn round it (`LINE`).

The animals are painted the same way (`CRITTER`), as is what flies up at a step (`THING`, packed into `buoc/`, some
dyed in several colours). The sword is painted over a drawing: run `python figures_sketch.py <rawdir>` first. `whole` in `pack_figures.py` cuts them out: white fur on grey
needs more than an outline. On a coloured backdrop SDXL paints part of the animal in that colour: use light grey.

The large map of Cờ Tỷ Phú needs a few more of both lists (marked there): `python pack_banlon.py <rawdir> ../../public check.png` packs those alone and adds them to both manifests.
Places are kept by name (`dat-…`), and a square says which is its own (`pic` in `public/ty-phu-data.js`).

### The cultivators, in pixels

All ten are drawn by hand in code, 12 frames each: `cd pixel && python make.py all` (or one name) writes them into `public/art/nhan-vat/tu`, each pixel of the figure
3 of the picture. `brush.py` is the brush, `kit.py` the face and ways to do the hair, `heads.py` each one's colours and head, `bodies.py` what they wear and the four poses,
`side.py` the heads from the side for gliding (they look where they fly), `thanh_van.py` Thanh Vân himself with the larger pictures for his entrance.
`python fx.py` draws what they do and what is about them: the dragon, lotus, cranes, tears, storm cloud, swords, runes, wings, the peaks. `public/feats.js` moves them on a canvas of whole pixels.

### Modelled by hand

Thanh Vân is the only one of the highest level: `figures/scene.mjs <public dir>` draws the array of runes, the wing
and the peaks round him, and `public/cut.js` plays his entrance.
The dragon he rides is drawn head and body apart (`pixel/fx.py`); `public/feats.js` bends it along his way.

Cu Tèo and Bé Bướm are smooth toys: `node figures/toys.mjs <rawdir>` draws them, `figures/toys.html` holds every shape (signed distances), the colours and the light.

Bé Mây, the only one of the level Vô thượng, is made the same way, with the white rabbit that carries her: `node figures/toys.mjs <rawdir> 400 be-may tho-bay tho-len tho-xuong tho-do be-may-luon bong-bay be-may-oe may-bay ca-rot tho-to tho-dam mu`,
then `python pack_toys.py <rawdir> <public dir>`. What moves is a sheet of moments side by side; `public/hop.js` says which one shows and where. Her burrow and her meadow are drawn by hand (`ban/hang-tho*.svg`, `ban/dong-hoa.svg`); `ban/hang-ve*.webp` is the burrow once more for the canvas. What she leaves behind on her nine ways,
what her buildings (`houses.mjs`, set `lang-tho`; `lang-tho-5` is the picture of the steps) do and the steps themselves are drawn by `public/tho.js`.

Kiếm Thánh, Tân Nương, Lam Điệp, Băng Diễm and Hồng Phát are not painted but modelled in code: `node figures/draw.mjs <rawdir>` (WebGL in a headless browser) makes a standing
picture of each and three in flight (to the side, up and down the board), which `pack_figures.py` packs with the rest. `figures/who.mjs` says what each looks like, `model.html` holds the bodies (signed distances)
and the light, `hair.mjs` combs the hair strand by strand.

## Drawing a picture anew

Browsers keep a picture for up to a month (`public/_headers`), while the code is always new. So a picture that is drawn anew goes
to a new address: another name or folder, never over the old file. `node test/art.mjs` fails otherwise; `node test/art.mjs --add` notes new pictures.

## Cờ Tỷ Phú

All SDXL base, from words alone or painted very freely over the page's own SVG drawings, with `sketch.mjs`, `paint2.py` and `pack2.py`:

1. `node sketch.mjs typhu_sketches.mjs <rawdir>` turns the special squares into sketches.
2. `python paint2.py typhu_list.py <rawdir> 1,2 [key ...]` paints them; `... sheet out.jpg` shows every seed beside the others.
3. `python pack_typhu.py <rawdir> ../../public` packs the picked seeds (`PICK`) and writes `public/art/ty-phu/manifest.js` (TP_IMG).

## Đừng Vào Đó

All SDXL base, 35 cards, 18 rooms, five friends, tokens and effects, with `sketch.mjs`, `paint2.py` and `pack2.py`:

1. `python paint2.py dungvao_list.py <rawdir> 1,2 [key ...]` paints them from words alone; `... sheet out.jpg` shows every seed beside the others.
2. `node sketch.mjs dungvao_sketches.mjs <rawdir>` draws a coffin and an envelope first, which words alone do not bring about; they are painted over (den 0.72).
3. `python pack_dungvao.py <rawdir> ../../public` packs the picked seeds (`PICK`) and writes `public/art/dung-vao/manifest.js` (DV_IMG).

Lesson: what has to stand on black (tokens, effects) must not share the style words of the cards: their violet shadows end up behind it.

## Phá Án

All SDXL base, from words alone, with `paint2.py` and `pack2.py`: 30 portraits, 13 scenes, the table and the cover. Ink and watercolour, as if by the
squad's own sketch artist, so that nobody in them can be taken for a real person.

1. `python paint2.py phaan_list.py <rawdir> 1,2 [key ...]` paints them; `... sheet out.jpg` shows every seed beside the others.
2. `python pack_phaan.py <rawdir> ../../public` packs the picked seeds (`PICK`) and writes `public/art/pha-an/manifest.js` (PA_IMG).

A new case needs its five faces (`<case>-<person>`), a cover (`<case>-bia`) and a picture for every photo among its papers. Papers, slips and plans are
not pictures: `public/pha-an-papers.js` draws them. For a scene at night use `night()`, the watercolour of `place()` always comes out by day.

## The beasts on film

`beasts/` makes the films behind the victory effects of `public/fx-films.js`: WebM and MP4 in `public/art/fx/`, 6 seconds at 60
pictures a second. There are two ways to make one.

**From a 3D model of our own** (`fx-rong-bay`: Rồng Vàng, and Băng Long by a filter). The model, its way through the air and the
light are ours (`model.html`, WebGL in a headless browser). Wan 2.2 (image to video, low noise half only) paints scales and hair over
that film and keeps the movement as it is.

1. `node render.mjs dragon g 960 544 5 n=81` draws the guide; `FLOW=360 node render.mjs dragon x 960 544 5 n=81` works out how every
   point moves; `TRACK=1 node render.mjs dragon x 960 544 5 0` prints `DRAGON` of `fx-films.js` (where the jaws are).
2. `python paint.py g - - f dragon 7 startstep=14 W=960 H=544` paints it (about 12 minutes). A lower `startstep` paints more freely.
3. `python smooth.py f x s 81 360` makes the 360 pictures out of the 81, moved by the model's own motion.
4. `python film.py s ../../../public/art/fx/fx-rong-bay 60 0.985 1.1` sets the light and writes the WebM, the MP4 and the still.

**From a painting** (Phượng Hoàng, Chu Tước, Bạch Hổ, Kỳ Lân, Cá Chép): the painting comes to life, wings and all.

1. A painting on black. The two birds: `POSE=phuong node render.mjs phoenix p 1024 1024 5 .5` draws our model in the pose wanted
   (`poses.json`), and `python still.py p/g000.png out phuong 1024 1024 500 0.6,0.68` paints it over with SDXL. From words alone SDXL
   puts the beast before a white ground or in a frame, and cuts its wings off.
2. `python live.py painting.png f bach-ho 11 768 528` films it with both halves of Wan 2.2 (about 15 minutes).
   `back=1`: it ends as it began, for a beast that would lose its looks on the way. A film that grew dark: `python relight.py f g`.
3. `python between.py f s 360` makes the 360 pictures, by the motion seen between them. 4. `film.py`, as above (Kỳ Lân, all smoke:
   `EDGE=70,230,95`).

Lessons: ComfyUI needs most of the memory while it loads Wan: let nothing heavy run beside it. A long hooked beak and a bare neck make
a vulture of a phoenix.
