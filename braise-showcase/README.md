# BRAISE — Cooked over living fire

The website of a fictional fire-cooking restaurant in Lyon, and its showcase video (20 s, 1920×1080, 60 fps, H.264 + AAC).

```
braise-showcase/
├── final_video.mp4        the video
├── website/               the site (static HTML/CSS/JS, GSAP)
├── assets/                photos (graded), fonts, soundtrack, sources and licences
└── video_project/         video direction, frame-by-frame capture, sound
```

## View the site

No build step. Serve the `braise-showcase/` folder (the site loads `../assets/`):

```bash
cd braise-showcase
python3 -m http.server 8767
# open http://localhost:8767/website/
```

What works:

- Hero: the photo opens from a thin slit, embers rise, the title appears line by line and the hearth temperature counts up.
- Manifesto lit word by word as you scroll.
- Tasting menu:
  - an image follows the pointer and changes with each course;
  - clicking a course turns that image into the course page (address `#/course/beef`, back/forward supported), which shows wood, heat, time and pairing;
  - a "Next course" button.
- Reservation panel:
  - guests, open days (closed Sunday and Monday), time slots (some are full);
  - a live summary;
  - a confirmation ticket with a booking number. There is no server, so everything stays in the browser.
- Menu navigation; an ember curtain between pages.
- Mobile layout below 860 px.

Courses and time slots are in `website/js/data.js`.

## Reproduce the video

Prerequisites: Node 18+, Python 3 with `numpy` and `scipy`, `ffmpeg`, and Playwright with Chromium.

```bash
cd braise-showcase/video_project
npm install
./render.sh          # ~15 min → ../final_video.mp4
```

The method is the same as ATELIER's and OLEA's:

- `director.html` loads the real site at 1920×1080 in capture mode.
- `shots.js` is the edit, a pure function of time. It calls the site's public API (`BRAISE.hoverCourse`, `openCourse`, `openRes`, `pickGuests`, `pickDay`, `pickTime`, `confirmRes`, `goTo`), the same functions the pointer uses, and drives scrolling and the camera.
- `capture.js` renders 3840×2160 frames with 4 sub-frames each (180° shutter) and sends them straight to ffmpeg.
- `audio/build_audio.py` composes the music (80 BPM, D minor), the wood-fire crackle and the sound effects at the same timestamps.

The embers use a seeded random generator, so every render is identical.

## The edit (20 s)

| Time | Sequence |
|---|---|
| 0 – 3 s | A slit of fire opens to full screen; embers rise; "Cooked over living fire." rises line by line; 380 °C counts up. |
| 3 – 6.5 s | Scroll: the manifesto lights up, then the tasting menu appears line by line. |
| 6.5 – 9 s | The pointer-following image appears on "Prawns", then slides to "Beef rib". |
| 9 – 12 s | Click: the image becomes the left half of the course page; the title rises letter by letter. |
| 12 – 16.8 s | Reservation: 4 guests, Friday 14, 20:30, "Hold the table", then the ticket with its number. |
| 16.8 – 20 s | An ember curtain, then the final composition: the dining room in a slit and the large "Braise" wordmark over a glow. |

## Licences

- **Photos**: Unsplash, under the Unsplash Licence (free use, commercial included, no attribution required). Sources: `assets/photo-sources.txt`. All photos share one warm, dark grade (`video_project/tools/grade_photos.py`, mode `ember`).
- **Fonts**: Fraunces and DM Mono, under the SIL Open Font License (`assets/fonts/LICENSE-*.txt`).
- **GSAP** (ScrollTrigger, SplitText, CustomEase, ScrollToPlugin): free GSAP licence, commercial use included.
- **Music, fire and sound effects**: original, synthesised by `video_project/audio/build_audio.py`. No samples, no third-party rights.
- **Restaurant, dishes, prices, address**: fictional (`braise.example` is a reserved domain).
