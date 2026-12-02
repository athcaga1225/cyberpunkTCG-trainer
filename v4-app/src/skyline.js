// Draws the Night City skyline behind the home hero. Seeded, so it looks the same every load.
export function drawSkyline(svg) {
  if (!svg) return;
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  const layer = (fill, minH, maxH, minW, maxW, opacity) => {
    let x = -20;
    let out = '';
    while (x < 1460) {
      const w = minW + rnd() * (maxW - minW);
      const h = minH + rnd() * (maxH - minH);
      const y = 600 - h;
      out += `<rect x="${x | 0}" y="${y | 0}" width="${w | 0}" height="${h | 0}" fill="${fill}"/>`;
      if (rnd() > 0.7) out += `<rect x="${(x + w / 2 - 1) | 0}" y="${(y - 30 - rnd() * 40) | 0}" width="2" height="70" fill="${fill}"/>`;
      for (let i = 0; i < (w * h) / 2200; i++) {
        const color = rnd() > 0.75 ? '#FCEE0A' : rnd() > 0.5 ? '#5CF0FF' : '#8FA6FF';
        out += `<rect x="${(x + 4 + rnd() * (w - 10)) | 0}" y="${(y + 8 + rnd() * (h - 20)) | 0}" width="${rnd() > 0.8 ? 10 : 3}" height="2" fill="${color}" opacity="${(opacity * (0.3 + rnd() * 0.7)).toFixed(2)}"/>`;
      }
      x += w + rnd() * 6;
    }
    return out;
  };

  svg.innerHTML =
    '<defs>' +
    '<linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16205A"/><stop offset="1" stop-color="#070B26"/></linearGradient>' +
    '<linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1238"/><stop offset="1" stop-color="#02030F"/></linearGradient>' +
    '</defs>' +
    layer('url(#bg1)', 200, 470, 40, 110, 0.5) +
    layer('url(#bg2)', 90, 300, 50, 140, 0.9) +
    '<rect x="1040" y="250" width="6" height="90" fill="#FF4FAE" opacity=".8"/>' +
    '<rect x="230" y="330" width="80" height="5" fill="#5CF0FF" opacity=".75"/>' +
    '<rect x="860" y="300" width="5" height="70" fill="#FCEE0A" opacity=".7"/>';
}
