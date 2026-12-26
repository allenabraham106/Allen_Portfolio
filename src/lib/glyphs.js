// Characters drawn by copying pixels, which avoids thousands of drawImage calls per frame.

// Darkest to brightest. Black parts stay faintly visible on the black page.
const RAMP = ["-", "-", "-", "~", "=", "+", "*", "#", "%", "@"];

/** A sheet of the ten tones: white on the first row, purple on the second. */
export function makeGlyphs(cell, line, dpr) {
  const styles = getComputedStyle(document.documentElement);
  const w = Math.ceil(cell * dpr) + 2;
  const h = Math.ceil(line * dpr) + 2;
  const sheet = document.createElement("canvas");
  sheet.width = w * 10;
  sheet.height = h * 2;
  const a = sheet.getContext("2d", { willReadFrequently: true });
  a.font = `700 ${line * dpr * 1.04}px ui-monospace, Menlo, Consolas, monospace`;
  a.textAlign = "center";
  a.textBaseline = "middle";
  RAMP.forEach((glyph, tone) => {
    a.globalAlpha = 0.62 + tone * 0.042;
    a.fillStyle = styles.getPropertyValue("--ink").trim();
    a.fillText(glyph, w * (tone + 0.5), h * 0.5);
    a.globalAlpha = 1;
    a.fillStyle = styles.getPropertyValue("--blade").trim();
    a.fillText(glyph, w * (tone + 0.5), h * 1.5);
  });
  const data = a.getImageData(0, 0, sheet.width, sheet.height).data;
  return { w, h, stride: sheet.width, pixels: new Uint32Array(data.buffer) };
}

/** Copy one character into `out`, a width x height pixel buffer. */
export function drawGlyph(glyphs, out, width, height, tone, hot, left, top) {
  const { w, h, pixels, stride } = glyphs;
  const fromX = tone * w;
  const fromY = hot ? h : 0;
  for (let y = Math.max(0, -top); y < h && top + y < height; y += 1) {
    for (let x = Math.max(0, -left); x < w && left + x < width; x += 1) {
      const pixel = pixels[(fromY + y) * stride + fromX + x];
      const to = (top + y) * width + left + x;
      // The top byte is alpha: where glyphs overlap, keep the more solid one.
      if (pixel >>> 24 > out[to] >>> 24) out[to] = pixel;
    }
  }
}
