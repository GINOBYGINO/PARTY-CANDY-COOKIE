/** sRGB → Lab (D65) → CIE94 ΔE */

function rgb2xyz(r, g, b) {
  let rL = r / 255;
  let gL = g / 255;
  let bL = b / 255;
  rL = rL > 0.04045 ? Math.pow((rL + 0.055) / 1.055, 2.4) : rL / 12.92;
  gL = gL > 0.04045 ? Math.pow((gL + 0.055) / 1.055, 2.4) : gL / 12.92;
  bL = bL > 0.04045 ? Math.pow((bL + 0.055) / 1.055, 2.4) : bL / 12.92;
  return {
    x: (rL * 0.4124 + gL * 0.3576 + bL * 0.1805) * 100,
    y: (rL * 0.2126 + gL * 0.7152 + bL * 0.0722) * 100,
    z: (rL * 0.0193 + gL * 0.1192 + bL * 0.9505) * 100,
  };
}

function xyz2lab(x, y, z) {
  const Xn = 95.047;
  const Yn = 100.0;
  const Zn = 108.883;
  let xL = x / Xn;
  let yL = y / Yn;
  let zL = z / Zn;
  xL = xL > 0.008856 ? Math.pow(xL, 1 / 3) : 7.787 * xL + 16 / 116;
  yL = yL > 0.008856 ? Math.pow(yL, 1 / 3) : 7.787 * yL + 16 / 116;
  zL = zL > 0.008856 ? Math.pow(zL, 1 / 3) : 7.787 * zL + 16 / 116;
  return {
    l: 116 * yL - 16,
    a: 500 * (xL - yL),
    b: 200 * (yL - zL),
  };
}

function rgbToLab(rgb) {
  const { x, y, z } = rgb2xyz(rgb.r, rgb.g, rgb.b);
  return xyz2lab(x, y, z);
}

function deltaE94(lab1, lab2) {
  const dL = lab1.l - lab2.l;
  const C1 = Math.sqrt(lab1.a * lab1.a + lab1.b * lab1.b);
  const C2 = Math.sqrt(lab2.a * lab2.a + lab2.b * lab2.b);
  const dC = C1 - C2;
  const da = lab1.a - lab2.a;
  const db = lab1.b - lab2.b;
  const dH2 = da * da + db * db - dC * dC;
  const dH = dH2 > 0 ? Math.sqrt(dH2) : 0;
  const sL = 1;
  const sC = 1 + 0.045 * C1;
  const sH = 1 + 0.015 * C1;
  const vL = dL / sL;
  const vC = dC / sC;
  const vH = dH / sH;
  return Math.sqrt(vL * vL + vC * vC + vH * vH);
}

function clampRgb(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

module.exports = {
  rgbToLab,
  deltaE94,
  clampRgb,
};
