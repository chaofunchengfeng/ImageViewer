// Development-only renderer for the SVG icon and the store listing artwork.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';

const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage();
  const mark = readFileSync('assets/logo.svg', 'utf8');
  const demo = readFileSync('tests/fixtures/alpine.png').toString('base64');
  for (const size of [16,32,48,128]) {
    const width = size === 128 ? 108 : size;
    await page.setViewportSize({ width:size, height:size });
    await page.setContent('<style>body{margin:0;display:grid;place-items:center;height:100vh}svg{width:' +
      width + 'px;height:auto}</style>' + mark);
    await page.screenshot({ path:'extension/icons/icon' + size + '.png', omitBackground:true });
  }
  mkdirSync('assets/store', { recursive:true });
  for (const [width, height] of [[440,280],[1400,560]]) {
    await page.setViewportSize({ width, height });
    await page.setContent(`<!doctype html><style>
      body { margin:0; background:#111933; display:flex; align-items:center; height:100vh; overflow:hidden }
      .picture { position:absolute; inset:0 0 0 44%; background:center/cover url(data:image/png;base64,${demo});
        clip-path:polygon(16% 0,100% 0,100% 100%,0 100%) }
      section { margin-left:5vw; display:flex; flex-direction:column; gap:2vh; color:white; }
      svg { width:13vw; height:13vw; }
      h1 { margin:0; font:700 6.2vw "Segoe UI",sans-serif; letter-spacing:-.3vw }
      .tool { display:flex; gap:2vw; align-items:center; color:#ffb4b7; font:600 2.9vw "Segoe UI",sans-serif }
      b { font-size:4vw; font-weight:400; }
    </style>
    <div class="picture"></div>
    <section>${mark}<h1>ImageViewer</h1><div class="tool"><b>−</b> 100% <b>+</b></div></section>`);
    await page.screenshot({ path:'assets/store/promo-' + width + '.png' });
  }
} finally {
  await browser.close();
}
