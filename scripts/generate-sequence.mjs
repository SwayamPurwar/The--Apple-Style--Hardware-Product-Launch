import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const frameCount = 90;
const outDir = join(process.cwd(), "public", "sequence");

const pad = (value) => String(value).padStart(4, "0");

const frameSvg = (progress) => {
  const width = 1600;
  const height = 900;
  const centerX = width / 2;
  const centerY = height / 2;

  const spread = 220 * progress;
  const wobble = Math.sin(progress * Math.PI * 2) * 18;
  const ringRadius = 210 + progress * 72;
  const podRotation = progress * 16;
  const caseOpen = 38 + progress * 22;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#08102b"/>
      <stop offset="100%" stop-color="#030711"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="rgba(143,220,255,0.34)"/>
      <stop offset="100%" stop-color="rgba(143,220,255,0)"/>
    </radialGradient>
    <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e1ebff"/>
    </linearGradient>
    <linearGradient id="core" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8aa6dc"/>
      <stop offset="100%" stop-color="#4d6796"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#cfddfb"/>
      <stop offset="100%" stop-color="#a6bcdf"/>
    </linearGradient>
  </defs>

  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>

  <g transform="translate(${centerX} ${centerY}) rotate(${progress * 680})">
    <circle r="${ringRadius}" fill="none" stroke="rgba(179,242,255,0.42)" stroke-width="4"/>
    <circle r="${ringRadius + 28}" fill="none" stroke="rgba(94,165,255,0.22)" stroke-width="2"/>
  </g>

  <g transform="translate(${centerX} ${centerY + 115})">
    <rect x="-220" y="-110" width="440" height="220" rx="100" fill="url(#shell)" stroke="rgba(198,215,245,0.72)" stroke-width="6"/>
    <g transform="translate(0 ${-caseOpen})">
      <rect x="-220" y="-165" width="440" height="160" rx="90" fill="url(#shell)" stroke="rgba(198,215,245,0.72)" stroke-width="6"/>
    </g>
    <rect x="-18" y="-4" width="36" height="96" rx="18" fill="url(#metal)"/>
  </g>

  <g transform="translate(${centerX - spread} ${centerY - 40 - wobble}) rotate(${-11 - podRotation})">
    <ellipse cx="0" cy="0" rx="88" ry="120" fill="url(#shell)" stroke="rgba(190,211,243,0.82)" stroke-width="5"/>
    <rect x="-24" y="92" width="48" height="210" rx="24" fill="url(#shell)" stroke="rgba(190,211,243,0.82)" stroke-width="5"/>
    <ellipse cx="52" cy="-10" rx="22" ry="18" fill="url(#core)"/>
  </g>

  <g transform="translate(${centerX + spread} ${centerY - 35 + wobble}) rotate(${11 + podRotation})">
    <ellipse cx="0" cy="0" rx="88" ry="120" fill="url(#shell)" stroke="rgba(190,211,243,0.82)" stroke-width="5"/>
    <rect x="-24" y="92" width="48" height="210" rx="24" fill="url(#shell)" stroke="rgba(190,211,243,0.82)" stroke-width="5"/>
    <ellipse cx="-52" cy="-10" rx="22" ry="18" fill="url(#core)"/>
  </g>

  <text x="80" y="120" fill="rgba(181,227,255,0.9)" font-size="26" font-family="'Space Grotesk', sans-serif" letter-spacing="7">AIRPODS PRO 2 // FRAME ${String(Math.floor(progress * (frameCount - 1) + 1)).padStart(2, "0")}</text>
  <text x="80" y="160" fill="rgba(152,196,235,0.75)" font-size="16" font-family="'Space Grotesk', sans-serif" letter-spacing="4">PRERENDERED PRODUCT SEQUENCE</text>
</svg>`;
};

const main = async () => {
  await mkdir(outDir, { recursive: true });

  for (let i = 0; i < frameCount; i += 1) {
    const progress = i / (frameCount - 1);
    const filePath = join(outDir, `airpods-${pad(i + 1)}.svg`);
    await writeFile(filePath, frameSvg(progress), "utf8");
  }

  console.log(`Generated ${frameCount} frames in ${outDir}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
