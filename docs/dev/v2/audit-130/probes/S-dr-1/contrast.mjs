const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const L = h => { const n = parseInt(h.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const cr = (a, b) => { const x = L(a), y = L(b); return ((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
for (const [n, c] of Object.entries({ red: "#e5484d", eye: "#e0182f", eyeLight: "#ff5566", crimson: "#b3324a", dim: "#8a8296", bone: "#e4ded8" }))
  console.log(n, "on ink #1d1a21:", cr(c, "#1d1a21"), " on ink-card #171319:", cr(c, "#171319"));
