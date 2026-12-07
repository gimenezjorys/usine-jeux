/* Capture image par image du site piloté par director.html.
   Usage : node capture.js [--fps 60] [--sub 2] [--dsf 2] [--out frames] [--from 0] [--to durée] [--every 1] [--frames 36,168]
   --sub N : N sous-images par image (mélangées ensuite par ffmpeg = flou de mouvement naturel)
   --shutter 0.5 : part de l'image couverte par les sous-images (0,5 = obturateur à 180°)
   --dsf 2 : rendu en 3840x2160 puis réduit en 1920x1080 (texte plus fin) */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const FPS = +arg('fps', 60), SUB = +arg('sub', 1), SHUTTER = +arg('shutter', 0.5), DSF = +arg('dsf', 1), EVERY = +arg('every', 1);
const OUT = path.resolve(arg('out', 'frames'));
const FROM = +arg('from', 0);
let TO = arg('to') ? +arg('to') : null;   // par défaut : la durée annoncée par shots.js
const PORT = +arg('port', 8766);
const PIPE = arg('pipe');   // --pipe sortie.mp4 : les images partent directement dans ffmpeg (voir render.sh)
const AUDIO = arg('audio');
const ONLY = arg('frames') ? new Set(arg('frames').split(',').map(Number)) : null;   // --frames 36,168 : contrôle ponctuel

(async () => {
  if (!PIPE) fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--hide-scrollbars', '--disable-gpu-vsync', '--force-color-profile=srgb'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: DSF });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://localhost:${PORT}/video_project/director.html`);
  const info = await page.evaluate(() => window.directorReady);
  if (TO == null) TO = info.duration;
  const total = Math.round((TO - FROM) * FPS * SUB);
  const t0 = Date.now();
  let ff = null;
  if (PIPE) {
    const S = SUB, vf = [
      'scale=1920:1080:flags=lanczos',
      ...(S > 1 ? [`tmix=frames=${S}`, `select='not(mod(n+1,${S}))'`] : []),
      `setpts=N/${FPS}/TB`,
      'scale=out_color_matrix=bt709:out_range=tv', 'format=yuv420p'
    ].join(',');
    const a = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS * SUB), '-i', '-'];
    if (AUDIO) a.push('-i', AUDIO);
    a.push('-vf', vf, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high', '-level', '4.2',
      '-x264-params', 'keyint=60:min-keyint=60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv');
    if (AUDIO) a.push('-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest');
    a.push('-movflags', '+faststart', PIPE);
    ff = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
  }
  for (let i = 0; i < total; i++) {
    // obturateur à 180° : les sous-images couvrent la première moitié de chaque image
    const t = FROM + (Math.floor(i / SUB) + (i % SUB) / SUB * SHUTTER) / FPS;
    await page.evaluate(t => window.renderAt(t), t);
    if (ff) {
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    } else {
      if (ONLY ? !ONLY.has(i) : i % EVERY) continue;
      await page.screenshot({ path: path.join(OUT, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    if (i % 120 === 0) process.stdout.write(`${i}/${total} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  }
  if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  console.log('done', total, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's', JSON.stringify(info.cues));
  if (errors.length) console.log('ERRORS:\n' + errors.join('\n'));
  await browser.close();
})();
