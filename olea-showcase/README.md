# OLEA — Hôtel & Thermes, Essaouira

The website of a fictional boutique hotel and spa on the Atlantic coast, and its showcase video (20 s, 1920×1080, 60 fps, H.264 + AAC).

```
olea-showcase/
├── final_video.mp4        the video
├── website/               the site (static HTML/CSS/JS, GSAP)
├── assets/                photos (graded), fonts, soundtrack, sources and licences
└── video_project/         video direction, frame-by-frame capture, sound
```

## View the site

No build step. Serve the `olea-showcase/` folder (the site loads `../assets/`):

```bash
cd olea-showcase
python3 -m http.server 8766
# open http://localhost:8766/website/
```

What works:

- Hero: an arch-shaped window that opens to full screen as you scroll, while the big "Olea" word shrinks into the header logo. The header changes colour over light and dark sections.
- Manifesto revealed word by word as you scroll.
- Rooms carousel with arrows, a rolling counter and a progress bar.
- Opening a room: the arch photo becomes the room page (address `#/room/suite-olivier`, back/forward supported).
- Thermes list with a hover image swap.
- Reservation drawer:
  - calendar with a date range, and the rate counts up to the total;
  - guests;
  - confirmation drawn as an arch. There is no server, so everything stays in the browser.
- Menu navigation with an olive curtain transition.
- Mobile layout below 860 px.

Rooms and treatments are in `website/js/data.js`.

## Reproduce the video

Prerequisites: Node 18+, Python 3 with `numpy` and `scipy`, `ffmpeg`, and Playwright with Chromium.

```bash
cd olea-showcase/video_project
npm install
./render.sh          # ~15 min → ../final_video.mp4
```

The method is the same as ATELIER's:

- `director.html` loads the real site at 1920×1080 in capture mode.
- `shots.js` is the edit, a pure function of time. It calls the site's public API (`OLEA.openRoom`, `openBook`, `pickDate`, `confirm`, `goTo`…), the same functions the clicks use, and drives scrolling and the camera.
- `capture.js` renders each frame at 3840×2160 with 4 sub-frames (180° shutter) for motion blur and sends them straight to ffmpeg.
- `audio/build_audio.py` composes the music (80 BPM, F Lydian) and the sound effects at the same timestamps.

Spot check: `node capture.js --dsf 1 --frames 300,720,1100 --out /tmp/frames`.

## The edit (20 s)

| Time | Sequence |
|---|---|
| 0 – 3 s | "Olea" rises letter by letter; the arch photo is revealed from the bottom; the header and texts appear. |
| 3 – 5.9 s | Scroll: the arch opens to full screen at dusk; the word becomes the logo; the caption rises. |
| 5.9 – 10.1 s | Down to the rooms; the carousel moves twice; the counter rolls. |
| 10.1 – 13 s | Click on Suite Olivier: the arch photo becomes the suite page; the title rises letter by letter. |
| 13 – 16.8 s | Reservation: drawer, May 12 to 15, a third guest, the total counts up, "Hold my stay" and the confirmation drawn as an arch. |
| 16.8 – 20 s | An olive curtain, then the final composition: an arch outline, the sea at dawn and the large "Olea" wordmark. |

## Licences

- **Photos**: Unsplash, under the Unsplash Licence (free use, commercial included, no attribution required). Sources: `assets/photo-sources.txt`. All photos share one light, warm grade (`video_project/tools/grade_photos.py`).
- **Fonts**: Cormorant Garamond and Manrope, under the SIL Open Font License (`assets/fonts/LICENSE-*.txt`).
- **GSAP** (ScrollTrigger, SplitText, CustomEase, ScrollToPlugin): free GSAP licence, commercial use included.
- **Music and sound effects**: original, synthesised by `video_project/audio/build_audio.py`. No samples, no third-party rights.
- **Hotel, rooms, prices, address, phone**: fictional (`olea.example` is a reserved domain).
