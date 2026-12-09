(() => {
  'use strict';
  const PET = '#002C38', ORO = '#EAAA00', AZ = '#002C71', MAG = '#910048', CL = '#CBD5E8', BL = '#FFFFFF';
  const trazo = (d, c = PET, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const base = (cara, extra = '') => `<svg viewBox="0 0 160 160" aria-hidden="true">
    <path d="M36 44v76c0 12 20 20 44 20s44-8 44-20V44" fill="${BL}" stroke="${PET}" stroke-width="8"/>
    <ellipse cx="80" cy="44" rx="44" ry="18" fill="${ORO}" stroke="${PET}" stroke-width="8"/>
    ${trazo('M36 92c0 12 20 20 44 20s44-8 44-20', CL, 5)}${cara}${extra}</svg>`;
  const ojos = `<circle cx="66" cy="78" r="5" fill="${PET}"/><circle cx="94" cy="78" r="5" fill="${PET}"/>`;
  const cruz = (x, y) => trazo(`M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`);
  const brillo = (x, y, r, c) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}z" fill="${c}"/>`;
  const txt = (x, y, t, s, c) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" fill="${c}" font-family="system-ui,sans-serif">${t}</text>`;
  window.STICKERS = {
    bien: base(ojos + trazo('M66 92q14 12 28 0'), brillo(22, 30, 12, ORO) + brillo(140, 34, 9, AZ) + brillo(136, 120, 8, MAG)),
    choque: base(cruz(66, 78) + cruz(94, 78) + trazo('M66 98q7-6 14 0t14 0'), trazo('M134 14l8 16-12 4 10 18', MAG, 5)),
    fuga: base(ojos + `<ellipse cx="80" cy="98" rx="7" ry="8" fill="${PET}"/>`, `<rect x="8" y="20" width="30" height="24" rx="5" fill="${MAG}"/>` + trazo('M14 20v-8a9 9 0 0 1 18 0', MAG, 5)),
    lento: base(trazo('M60 78h12M88 78h12') + trazo('M70 96h20'), txt(126, 30, 'z', 26, AZ) + txt(142, 14, 'z', 18, AZ)),
    pierde: base(ojos + trazo('M66 100q14-12 28 0'), `<path d="M128 104q10 16 0 26q-10-10 0-26z" fill="${AZ}"/>`),
    mal: base(ojos + trazo('M68 98h24'), txt(130, 40, '?', 40, MAG)),
  };
  window.ICONOS = {
    nota: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${AZ}"/><path d="M20 32V14l14-3v18" fill="none" stroke="${BL}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.5" cy="32" r="4" fill="${ORO}"/><circle cx="30.5" cy="29" r="4" fill="${ORO}"/></svg>`,
    boleto: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${AZ}"/><path d="M11 17h26v5a3 3 0 0 0 0 6v5H11v-5a3 3 0 0 0 0-6z" fill="${ORO}" stroke="${BL}" stroke-width="2"/><path d="M27 18v14" stroke="${PET}" stroke-width="2" stroke-dasharray="2 2"/></svg>`,
  };
})();
