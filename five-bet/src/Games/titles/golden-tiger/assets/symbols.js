// Original illustrated SVG data-URIs for Golden Tiger (no external copyrighted assets)

const svgToDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`

export const TIGER_COVER_SVG = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#b91c1c"/>
      <stop offset="55%" stop-color="#450a0a"/>
      <stop offset="100%" stop-color="#140404"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>
  <rect width="400" height="240" fill="url(#bg)"/>
  <circle cx="200" cy="105" r="78" fill="url(#gold)" opacity="0.18"/>
  <path d="M40 240 L110 175 L165 205 L200 165 L235 205 L290 175 L360 240 Z" fill="#1c0505" opacity="0.7"/>
  <!-- Stylized Original Golden Tiger Crest -->
  <g transform="translate(200,104)">
    <polygon points="-52,-45 -32,-68 -14,-44" fill="url(#gold)" stroke="#78350f" stroke-width="2"/>
    <polygon points="52,-45 32,-68 14,-44" fill="url(#gold)" stroke="#78350f" stroke-width="2"/>
    <ellipse cx="0" cy="0" rx="56" ry="50" fill="url(#gold)" stroke="#78350f" stroke-width="3"/>
    <path d="M-28,-22 L-10,-14 M28,-22 L10,-14 M-34,0 L-16,2 M34,0 L16,2" stroke="#7c2d12" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="-20" cy="-8" rx="8" ry="6" fill="#140404"/>
    <ellipse cx="20" cy="-8" rx="8" ry="6" fill="#140404"/>
    <circle cx="-18" cy="-9" r="2.5" fill="#fef08a"/>
    <circle cx="22" cy="-9" r="2.5" fill="#fef08a"/>
    <polygon points="-8,8 8,8 0,18" fill="#7c2d12"/>
    <path d="M-16,22 Q0,34 16,22" fill="none" stroke="#7c2d12" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <rect x="8" y="8" width="384" height="224" rx="14" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.8"/>
</svg>
`)

export const GOLDEN_TIGER_SYMBOLS = {
  1: { name: 'TIGRE', color: 0xfde047, bg: 0x7f1d1d, badge: 'WILD' },
  2: { name: 'LINGOTE', color: 0xfbbf24, bg: 0x78350f, badge: '20x' },
  3: { name: 'JADE', color: 0x34d399, bg: 0x064e3b, badge: '15x' },
  4: { name: 'ENVELOPE', color: 0xf87171, bg: 0x991b1b, badge: '10x' },
  5: { name: 'FOGOS', color: 0xfb923c, bg: 0x7c2d12, badge: '8x' },
  6: { name: 'TANGERINA', color: 0xfacc15, bg: 0x713f12, badge: '5x' },
  7: { name: 'LANTERNA', color: 0xf43f5e, bg: 0x881337, badge: '3x' },
}
