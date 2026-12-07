# ATELIER — Real Estate & Architecture

The website of a fictional luxury real-estate agency, and its showcase video (15 s, 1920×1080, 60 fps, H.264 + AAC).

```
atelier-showcase/
├── final_video.mp4        the video
├── website/               the site (static HTML/CSS/JS, GSAP)
├── assets/                photos (graded), fonts, soundtrack, sources and licences
└── video_project/         video direction, frame-by-frame capture, sound
```

## View the site

No build step. Serve the `atelier-showcase/` folder (the site loads `../assets/`):

```bash
cd atelier-showcase
python3 -m http.server 8765
# open http://localhost:8765/website/
```

What works: intro, header that changes colour over each section, pinned horizontal scroll of the collection, card hover, opening a residence (the card photo grows to full screen), residence page with its own address (`#/residence/villa-solenne`, back/forward buttons supported), "Next residence", menu navigation with a curtain transition, form with validation (no server: the message stays in the browser), mobile menu below 860 px.

The residences are in `website/js/data.js` (cards, pages and form list all come from it).

## Reproduce the video

Prerequisites: Node 18+, Python 3 with `numpy` and `scipy`, `ffmpeg`, and Playwright with Chromium.

```bash
cd atelier-showcase/video_project
npm install          # gsap and the fonts (already copied into website/ and assets/)
./render.sh          # ~5 to 10 min → ../final_video.mp4
```

How it works:

1. `director.html` loads **the real site** in an exact 1920×1080 frame, in capture mode (`?capture`): no CSS transitions, no scroll bar, and GSAP's clock is no longer driven by the screen.
2. `shots.js` is the edit: a pure function of time `t`. At set moments it calls the site's public API (`ATELIER.openProperty`, `hoverCard`, `goTo`), the same functions the clicks use. It drives scrolling and the camera (zoom and drift on the frame that holds the site) with paused GSAP timelines, then advances the site's clock to `t`.
3. `capture.js` renders each frame at 3840×2160 with 2 sub-frames per frame and sends them straight to ffmpeg, which shrinks them to 1080p, blends the sub-frames (natural motion blur, 180° shutter) and encodes in H.264 BT.709 with the sound.
4. `audio/build_audio.py` composes the soundtrack (80 BPM, one bar = 3 s, the big moments fall on the beat) and the sound effects at the same timestamps as `shots.js`.

The capture is deterministic: no lost frames, no animation starting late, every image decoded before the first frame.

Spot check: `node capture.js --dsf 2 --frames 168,438,888 --out /tmp/frames` saves those frames only.

## The edit (15 s)

| Time | Sequence |
|---|---|
| 0 – 3 s | The word ATELIER appears, a photographic window opens behind it and expands to full screen; the word joins the logo; the title "Homes shaped by quiet light." rises line by line. |
| 3 – 7.5 s | Scroll to the collection, which slides horizontally; the photos are revealed by masks; hover over Villa Solenne. |
| 7.5 – 11.2 s | Click: the card photo becomes the full-screen hero of the residence page, the title rises letter by letter, scroll down to the key figures (counters) and the description. |
| 11.2 – 15 s | A stone curtain covers the page then lifts onto the final composition: the large serif "Atelier" wordmark on ink, the signature and the cities. |

## Licences

- **Photos**: Unsplash, Unsplash Licence (free use, commercial included, no attribution required). Sources: `assets/photo-sources.txt`. Each photo has received the same colour grade (lifted blacks, softened blues, warm tone) so the series stays consistent.
- **Fonts**: Instrument Serif and Inter Tight, SIL Open Font License (`assets/fonts/LICENSE-*.txt`).
- **GSAP** (and ScrollTrigger, SplitText, CustomEase, ScrollToPlugin): free GSAP licence, including commercial use, since version 3.13.
- **Music and sound effects**: original, synthesised by `video_project/audio/build_audio.py`. No samples, no third-party rights.
- **Agency, residences, addresses, prices**: fictional.
