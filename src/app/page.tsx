"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type DnaRecord = {
  token: string;
  seed: number;
  createdAt: string;
  samples: number[];
  preview: string;
};

const DNA_STORAGE_KEY = "airpods-pro2-motion-dna-gallery-v2";

export default function Home() {
  const [topLayerSrc, setTopLayerSrc] = useState("/product-real/airpods-top.webp");
  const [midLayerSrc, setMidLayerSrc] = useState("/product-real/airpods-mid.webp");
  const [coreLayerSrc, setCoreLayerSrc] = useState("/product-real/airpods-core.webp");
const [loadedCount, setLoadedCount] = useState(0);
  const [isRenderReady, setIsRenderReady] = useState(false);

  useEffect(() => {
    // 1. If images load normally, wait 1.2 seconds then show the page
    if (loadedCount >= 3) {
      const timer = setTimeout(() => setIsRenderReady(true), 3500);
      return () => clearTimeout(timer);
    }

    // 2. FAILSAFE: If 2.5 seconds pass, force the page to show no matter what
    const failsafe = setTimeout(() => setIsRenderReady(true), 5000);
    return () => clearTimeout(failsafe);
  }, [loadedCount]);

  const pageRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const auraRef = useRef<HTMLElement>(null);
  const auraCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioButtonRef = useRef<HTMLButtonElement>(null);
  const dnaCanvasRef = useRef<HTMLCanvasElement>(null);
  const dnaButtonRef = useRef<HTMLButtonElement>(null);
  const dnaReplayRef = useRef<HTMLButtonElement>(null);
  const dnaExportRef = useRef<HTMLButtonElement>(null);
  const dnaShareRef = useRef<HTMLButtonElement>(null);
  const dnaHashRef = useRef<HTMLParagraphElement>(null);
  const dnaGalleryRef = useRef<HTMLDivElement>(null);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    const hero = heroRef.current;
    const aura = auraRef.current;
    const auraCanvas = auraCanvasRef.current;
    const audioCanvas = audioCanvasRef.current;
    const audioButton = audioButtonRef.current;
    const dnaCanvas = dnaCanvasRef.current;
    const dnaButton = dnaButtonRef.current;
    const dnaReplay = dnaReplayRef.current;
    const dnaExport = dnaExportRef.current;
    const dnaShare = dnaShareRef.current;
    const dnaHash = dnaHashRef.current;
    const dnaGallery = dnaGalleryRef.current;
    const ctaButton = ctaButtonRef.current;

    if (
      !page ||
      !hero ||
      !aura ||
      !auraCanvas ||
      !audioCanvas ||
      !audioButton ||
      !dnaCanvas ||
      !dnaButton ||
      !dnaReplay ||
      !dnaExport ||
      !dnaShare ||
      !dnaHash ||
      !dnaGallery ||
      !ctaButton
    ) {
      return;
    }

    const sequenceContext = auraCanvas.getContext("2d");
    const spectrumContext = audioCanvas.getContext("2d");
    const dnaContext = dnaCanvas.getContext("2d");

    if (!sequenceContext || !spectrumContext || !dnaContext) {
      return;
    }

    const frameCount = 90;
    const images = Array.from({ length: frameCount }, () => new window.Image());

    const loaded = Array.from({ length: frameCount }, () => false);
    const sequenceState = { frame: 0 };
    const waveformState = { amplitude: 0 };
    const motionSamples: number[] = [];

    let animationFrame = 0;
    let sampleTimer = 0;
    let audioActive = false;
    let pointerNormX = 0.5;
    let pointerNormY = 0.18;
    let dnaSeed = 0;
    let galleryRecords: DnaRecord[] = [];
    let activeRecord: DnaRecord | null = null;
    let replayFrame = 0;
    let shareTimeout = 0;
    let analyser: AnalyserNode | null = null;
    let audioData: Uint8Array<ArrayBuffer> | null = null;
    let audioContext: AudioContext | null = null;
    let masterGain: GainNode | null = null;
    let toneNodes: OscillatorNode[] = [];

    const resizeCanvas = (canvas: HTMLCanvasElement) => {
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      return { width, height };
    };

    const nearestLoadedFrame = (startIndex: number) => {
      if (loaded[startIndex]) {
        return startIndex;
      }

      for (let offset = 1; offset < frameCount; offset += 1) {
        const down = startIndex - offset;
        const up = startIndex + offset;

        if (down >= 0 && loaded[down]) {
          return down;
        }

        if (up < frameCount && loaded[up]) {
          return up;
        }
      }

      return -1;
    };

    const drawSequenceFrame = (index: number) => {
      const activeIndex = nearestLoadedFrame(index);

      if (activeIndex < 0) {
        return;
      }

      const image = images[activeIndex];

      if (!image.complete || !image.naturalWidth || !image.naturalHeight) {
        return;
      }

      const { width, height } = resizeCanvas(auraCanvas);
      const context2d = sequenceContext;
      context2d.clearRect(0, 0, width, height);

      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const drawX = (width - drawWidth) * 0.5;
      const drawY = (height - drawHeight) * 0.5;

      context2d.drawImage(image, drawX, drawY, drawWidth, drawHeight);
    };

    const sequenceCandidates = (index: number) => {
      const padded = String(index + 1).padStart(4, "0");

      return [
        `/sequence-real/airpods-${padded}.webp`,
        `/sequence-real/airpods-${padded}.png`,
        `/sequence-real/airpods-${padded}.jpg`,
        `/sequence-real/airpods-${padded}.jpeg`,
        `/sequence-real/airpods-${padded}.avif`,
        `/sequence/airpods-${padded}.svg`,
      ];
    };

    images.forEach((image, index) => {
      const sources = sequenceCandidates(index);

      const loadFrom = (sourceIndex: number) => {
        if (sourceIndex >= sources.length) {
          return;
        }

        image.onload = () => {
          loaded[index] = true;

          if (index === 0) {
            drawSequenceFrame(0);
          }
        };

        image.onerror = () => {
          loadFrom(sourceIndex + 1);
        };

        image.src = sources[sourceIndex];
      };

      loadFrom(0);
    });

    const setPointerOrigin = (x: number, y: number) => {
      page.style.setProperty("--cursor-x", `${x}px`);
      page.style.setProperty("--cursor-y", `${y}px`);
    };

    const clampUnit = (value: number) => Math.min(1, Math.max(0, value));

    const tokenToSeed = (token: string) => {
      let hash = 0;

      for (let i = 0; i < token.length; i += 1) {
        hash = (hash << 5) - hash + token.charCodeAt(i);
        hash |= 0;
      }

      return Math.abs(hash) + 1;
    };

    const seededSamplesFromToken = (token: string, length: number) => {
      let seed = tokenToSeed(token);
      const values: number[] = [];

      for (let i = 0; i < length; i += 1) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const raw = seed / 4294967295;
        const harmonic = Math.sin(i * 0.083 + raw * Math.PI * 2) * 0.22;
        const envelope = 0.35 + (i / length) * 0.4;
        values.push(clampUnit(raw * envelope + harmonic + 0.18));
      }

      return values;
    };

    const recordMotionSample = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollNorm = clampUnit(window.scrollY / scrollable);
      const frameNorm = clampUnit(sequenceState.frame / Math.max(1, frameCount - 1));
      const energyNorm = clampUnit(waveformState.amplitude);
      const combined = clampUnit(
        scrollNorm * 0.32 +
          frameNorm * 0.27 +
          pointerNormX * 0.16 +
          pointerNormY * 0.13 +
          energyNorm * 0.12
      );

      motionSamples.push(combined);

      if (motionSamples.length > 980) {
        motionSamples.shift();
      }
    };

    const computeMotionHash = (values: number[]) => {
      let hash = 2166136261;

      values.forEach((value, index) => {
        const quantized = Math.floor(value * 4095);
        hash ^= quantized + index * 31;
        hash = Math.imul(hash, 16777619);
      });

      return (hash >>> 0).toString(36).toUpperCase();
    };

    const setUrlToken = (token: string) => {
      const current = new URL(window.location.href);
      current.searchParams.set("dna", token);
      window.history.replaceState({}, "", `${current.pathname}?${current.searchParams.toString()}`);
    };

    const buildRingPath = (samples: number[], seed: number, ring: number, width: number, height: number) => {
      const centerX = width * 0.5;
      const centerY = height * 0.53;
      const minDim = Math.min(width, height);
      const points = 240;
      const phase = (seed % 360) * (Math.PI / 180);
      let path = "";

      for (let i = 0; i <= points; i += 1) {
        const ratio = i / points;
        const sampleIndex = Math.floor(ratio * (samples.length - 1));
        const sample = samples[sampleIndex] ?? 0;
        const wobble = Math.sin(ratio * Math.PI * (7 + ring) + phase) * 0.06;
        const pulse = Math.cos(ratio * Math.PI * (9 + ring) + phase * 1.2) * 0.05;
        const radius = minDim * (0.16 + ring * 0.105 + sample * 0.22 + wobble + pulse);
        const angle = ratio * Math.PI * 2 + phase * (1 + ring * 0.2);
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        const cmd = i === 0 ? "M" : "L";
        path += `${cmd}${x.toFixed(2)},${y.toFixed(2)} `;
      }

      return `${path}Z`;
    };

    const createDnaCertificateSvg = (record: DnaRecord) => {
      const width = 1200;
      const height = 1600;
      const avg = record.samples.reduce((sum, value) => sum + value, 0) / Math.max(1, record.samples.length);
      const peak = record.samples.reduce((acc, value) => Math.max(acc, value), 0);
      const drift = Math.abs(record.samples[0] - record.samples[record.samples.length - 1] || 0);

      const ringOne = buildRingPath(record.samples, record.seed, 1, width, 980);
      const ringTwo = buildRingPath(record.samples, record.seed, 2, width, 980);
      const ringThree = buildRingPath(record.samples, record.seed, 3, width, 980);

      return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#061028"/>
      <stop offset="100%" stop-color="#030712"/>
    </linearGradient>
    <linearGradient id="lineA" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#51e5ba" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#ff9342" stop-opacity="0.86"/>
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <text x="80" y="120" fill="#c9e4ff" font-size="34" letter-spacing="6" font-family="Space Grotesk, sans-serif">AIRPODS PRO 2 MOTION DNA CERTIFICATE</text>
  <text x="80" y="170" fill="#9ec8f3" font-size="20" letter-spacing="3" font-family="Space Grotesk, sans-serif">${record.token}</text>
  <g transform="translate(0 220)" fill="none" stroke="url(#lineA)" stroke-linejoin="round" filter="url(#glow)">
    <path d="${ringOne}" stroke-width="3.8"/>
    <path d="${ringTwo}" stroke-width="3.4" opacity="0.9"/>
    <path d="${ringThree}" stroke-width="3" opacity="0.82"/>
  </g>
  <text x="80" y="1260" fill="#d8ecff" font-size="24" letter-spacing="3" font-family="Space Grotesk, sans-serif">SIGNATURE STATS</text>
  <text x="80" y="1310" fill="#a8ceef" font-size="18" letter-spacing="2" font-family="Space Grotesk, sans-serif">Samples: ${record.samples.length}</text>
  <text x="80" y="1348" fill="#a8ceef" font-size="18" letter-spacing="2" font-family="Space Grotesk, sans-serif">Average Motion: ${(avg * 100).toFixed(2)}%</text>
  <text x="80" y="1386" fill="#a8ceef" font-size="18" letter-spacing="2" font-family="Space Grotesk, sans-serif">Peak Energy: ${(peak * 100).toFixed(2)}%</text>
  <text x="80" y="1424" fill="#a8ceef" font-size="18" letter-spacing="2" font-family="Space Grotesk, sans-serif">Trajectory Drift: ${(drift * 100).toFixed(2)}%</text>
  <text x="80" y="1490" fill="#7ca7ca" font-size="16" letter-spacing="2" font-family="Space Grotesk, sans-serif">Generated: ${record.createdAt}</text>
</svg>`;
    };

    const saveGallery = () => {
      try {
        localStorage.setItem(DNA_STORAGE_KEY, JSON.stringify(galleryRecords));
      } catch {
        // Ignore storage limitations in private mode.
      }
    };

    const renderGallery = () => {
      dnaGallery.textContent = "";

      if (galleryRecords.length === 0) {
        const empty = document.createElement("p");
        empty.className = "dna-gallery-empty";
        empty.textContent = "No signatures yet. Generate one to build your gallery.";
        dnaGallery.appendChild(empty);
        return;
      }

      const fragment = document.createDocumentFragment();

      galleryRecords.forEach((record) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "dna-gallery-item";
        item.dataset.token = record.token;
        item.dataset.selected = activeRecord?.token === record.token ? "true" : "false";
        item.setAttribute("aria-label", `Replay signature ${record.token}`);

        const thumb = document.createElement("img");
        thumb.className = "dna-gallery-thumb";
        thumb.alt = `Preview ${record.token}`;
        thumb.src = record.preview;

        const tokenLabel = document.createElement("p");
        tokenLabel.className = "dna-gallery-token";
        tokenLabel.textContent = record.token;

        const timeLabel = document.createElement("p");
        timeLabel.className = "dna-gallery-time";
        timeLabel.textContent = record.createdAt;

        item.appendChild(thumb);
        item.appendChild(tokenLabel);
        item.appendChild(timeLabel);
        fragment.appendChild(item);
      });

      dnaGallery.appendChild(fragment);
    };

    const drawMotionDna = (inputSamples: number[] = motionSamples, inputSeed: number = dnaSeed, tokenOverride?: string) => {
      const { width, height } = resizeCanvas(dnaCanvas);
      const context2d = dnaContext;

      const background = context2d.createLinearGradient(0, 0, width, height);
      background.addColorStop(0, "rgba(10, 20, 40, 0.96)");
      background.addColorStop(1, "rgba(4, 9, 20, 0.98)");
      context2d.fillStyle = background;
      context2d.fillRect(0, 0, width, height);

      if (inputSamples.length < 40) {
        context2d.fillStyle = "rgba(188, 218, 255, 0.84)";
        context2d.font = `${Math.max(13, width * 0.02)}px var(--font-grotesk), sans-serif`;
        context2d.textAlign = "center";
        context2d.fillText("Move through the page, then generate your Motion DNA.", width / 2, height / 2);
        return "DNA-AWAITING-SIGNAL";
      }

      const centerX = width * 0.5;
      const centerY = height * 0.53;
      const minDim = Math.min(width, height);
      const points = 240;
      const phase = (inputSeed % 360) * (Math.PI / 180);

      context2d.strokeStyle = "rgba(129, 181, 255, 0.3)";
      context2d.lineWidth = Math.max(1.2, minDim * 0.0032);

      for (let ring = 1; ring <= 3; ring += 1) {
        context2d.beginPath();

        for (let i = 0; i <= points; i += 1) {
          const ratio = i / points;
          const sampleIndex = Math.floor(ratio * (inputSamples.length - 1));
          const sample = inputSamples[sampleIndex];
          const wobble = Math.sin(ratio * Math.PI * (7 + ring) + phase) * 0.06;
          const pulse = Math.cos(ratio * Math.PI * (9 + ring) + phase * 1.2) * 0.05;
          const radius = minDim * (0.16 + ring * 0.105 + sample * 0.22 + wobble + pulse);
          const angle = ratio * Math.PI * 2 + phase * (1 + ring * 0.2);
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;

          if (i === 0) {
            context2d.moveTo(x, y);
          } else {
            context2d.lineTo(x, y);
          }
        }

        const stroke = context2d.createLinearGradient(0, 0, width, height);
        stroke.addColorStop(0, `rgba(80, 227, 184, ${0.45 + ring * 0.1})`);
        stroke.addColorStop(1, `rgba(255, 143, 60, ${0.36 + ring * 0.1})`);
        context2d.strokeStyle = stroke;
        context2d.stroke();
      }

      context2d.fillStyle = "rgba(220, 238, 255, 0.84)";
      context2d.font = `${Math.max(10, width * 0.014)}px var(--font-grotesk), sans-serif`;
      context2d.textAlign = "left";
      context2d.fillText("SESSION MOTION DNA", width * 0.05, height * 0.14);

      const hash = computeMotionHash(inputSamples);
      const token = tokenOverride ?? `DNA-${hash.slice(0, 8).padStart(8, "0")}-${inputSamples.length.toString(36).toUpperCase()}`;
      dnaHash.textContent = token;
      return token;
    };

    const replayRecord = (record: DnaRecord) => {
      if (replayFrame) {
        window.cancelAnimationFrame(replayFrame);
      }

      const start = performance.now();
      const duration = 1400;

      const step = (timestamp: number) => {
        const progress = clampUnit((timestamp - start) / duration);
        const count = Math.max(24, Math.floor(record.samples.length * progress));
        drawMotionDna(record.samples.slice(0, count), record.seed, record.token);

        if (progress < 1) {
          replayFrame = window.requestAnimationFrame(step);
          return;
        }

        activeRecord = record;
        drawMotionDna(record.samples, record.seed, record.token);
        setUrlToken(record.token);
        renderGallery();
      };

      replayFrame = window.requestAnimationFrame(step);
    };

    const stageRecord = (record: DnaRecord) => {
      activeRecord = record;
      drawMotionDna(record.samples, record.seed, record.token);
      setUrlToken(record.token);
      renderGallery();
    };

    const persistRecord = (record: DnaRecord) => {
      galleryRecords = [record, ...galleryRecords.filter((item) => item.token !== record.token)].slice(0, 5);
      saveGallery();
      renderGallery();
      stageRecord(record);
    };

    const pointerMove = (event: PointerEvent) => {
      const rect = page.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      setPointerOrigin(x, y);
      pointerNormX = clampUnit(x / Math.max(1, rect.width));
      pointerNormY = clampUnit(y / Math.max(1, rect.height));
    };

    const pointerLeave = () => {
      setPointerOrigin(page.clientWidth * 0.5, page.clientHeight * 0.18);
      pointerNormX = 0.5;
      pointerNormY = 0.18;
    };

    setPointerOrigin(page.clientWidth * 0.5, page.clientHeight * 0.18);
    page.addEventListener("pointermove", pointerMove);
    page.addEventListener("pointerleave", pointerLeave);

    const attachMagnetic = (button: HTMLButtonElement) => {
      const move = (event: PointerEvent) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

        gsap.to(button, {
          x: x * 14,
          y: y * 10,
          duration: 0.2,
          ease: "power2.out",
        });
      };

      const leave = () => {
        gsap.to(button, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: "elastic.out(1, 0.45)",
        });
      };

      button.addEventListener("pointermove", move);
      button.addEventListener("pointerleave", leave);

      return () => {
        button.removeEventListener("pointermove", move);
        button.removeEventListener("pointerleave", leave);
      };
    };

    const detachMagneticAudio = attachMagnetic(audioButton);
    const detachMagneticDna = attachMagnetic(dnaButton);
    const detachMagneticReplay = attachMagnetic(dnaReplay);
    const detachMagneticExport = attachMagnetic(dnaExport);
    const detachMagneticShare = attachMagnetic(dnaShare);
    const detachMagneticCta = attachMagnetic(ctaButton);

    const drawSpectrum = () => {
      const { width, height } = resizeCanvas(audioCanvas);
      const context2d = spectrumContext;

      const background = context2d.createLinearGradient(0, 0, width, height);
      background.addColorStop(0, "rgba(18, 34, 62, 0.92)");
      background.addColorStop(1, "rgba(8, 12, 22, 0.9)");
      context2d.fillStyle = background;
      context2d.fillRect(0, 0, width, height);

      if (audioActive && analyser && audioData) {
        analyser.getByteFrequencyData(audioData);

        const barCount = 48;
        const barWidth = width / barCount;
        const glow = context2d.createLinearGradient(0, 0, 0, height);
        glow.addColorStop(0, "rgba(80, 227, 184, 0.96)");
        glow.addColorStop(1, "rgba(255, 143, 60, 0.9)");
        context2d.fillStyle = glow;

        for (let i = 0; i < barCount; i += 1) {
          const dataIndex = Math.floor((i / barCount) * audioData.length);
          const value = audioData[dataIndex] / 255;
          const barHeight = Math.max(4, value * height * 0.9);
          const x = i * barWidth + barWidth * 0.15;
          const y = height - barHeight;

          context2d.fillRect(x, y, barWidth * 0.7, barHeight);
        }

        const pulse = audioData[6] ? audioData[6] / 255 : 0;
        waveformState.amplitude = pulse;
      } else {
        const lineY = height * 0.65;
        context2d.strokeStyle = "rgba(164, 207, 255, 0.44)";
        context2d.lineWidth = 2;
        context2d.beginPath();

        for (let x = 0; x <= width; x += 8) {
          const wave = Math.sin((x / width) * Math.PI * 3 + performance.now() * 0.0023) * 8;
          context2d.lineTo(x, lineY + wave);
        }

        context2d.stroke();
        waveformState.amplitude = 0;
      }

      page.style.setProperty("--audio-energy", waveformState.amplitude.toFixed(3));

      if (audioActive && audioContext && toneNodes.length === 2) {
        const time = audioContext.currentTime;
        toneNodes[0].frequency.setValueAtTime(98 + Math.sin(time * 0.9) * 14, time);
        toneNodes[1].frequency.setValueAtTime(176 + Math.cos(time * 0.7) * 22, time);
      }

      animationFrame = window.requestAnimationFrame(drawSpectrum);
    };

    drawSpectrum();
    drawMotionDna();

    try {
      const raw = localStorage.getItem(DNA_STORAGE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw) as DnaRecord[];
        galleryRecords = parsed
          .filter((item) => Array.isArray(item.samples) && typeof item.token === "string")
          .slice(0, 5);
      }
    } catch {
      galleryRecords = [];
    }

    const fromUrl = new URL(window.location.href).searchParams.get("dna");

    if (fromUrl) {
      const existing = galleryRecords.find((record) => record.token === fromUrl);

      if (existing) {
        stageRecord(existing);
      } else {
        const seeded = seededSamplesFromToken(fromUrl, 520);
        const syntheticRecord: DnaRecord = {
          token: fromUrl,
          seed: tokenToSeed(fromUrl),
          createdAt: new Date().toLocaleString(),
          samples: seeded,
          preview: "",
        };
        drawMotionDna(syntheticRecord.samples, syntheticRecord.seed, syntheticRecord.token);
        syntheticRecord.preview = dnaCanvas.toDataURL("image/png", 0.92);
        persistRecord(syntheticRecord);
      }
    }

    renderGallery();

    sampleTimer = window.setInterval(recordMotionSample, 120);
    recordMotionSample();

    const generateDna = () => {
      dnaSeed = Math.floor(performance.now());
      recordMotionSample();

      const snapshot = motionSamples.length < 40 ? seededSamplesFromToken(String(dnaSeed), 420) : [...motionSamples];
      const token = drawMotionDna(snapshot, dnaSeed);
      const record: DnaRecord = {
        token,
        seed: dnaSeed,
        createdAt: new Date().toLocaleString(),
        samples: snapshot,
        preview: dnaCanvas.toDataURL("image/png", 0.92),
      };

      persistRecord(record);
      dnaButton.textContent = "Regenerate Motion DNA";
    };

    const replayLatest = () => {
      if (!activeRecord && galleryRecords.length > 0) {
        replayRecord(galleryRecords[0]);
        return;
      }

      if (activeRecord) {
        replayRecord(activeRecord);
      }
    };

    const exportCertificate = () => {
      if (!activeRecord) {
        return;
      }

      const svg = createDnaCertificateSvg(activeRecord);
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${activeRecord.token.toLowerCase()}.svg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    };

    const shareSignature = async () => {
      if (!activeRecord) {
        return;
      }

      const url = new URL(window.location.href);
      url.searchParams.set("dna", activeRecord.token);

      try {
        await navigator.clipboard.writeText(url.toString());
        dnaShare.textContent = "URL Copied";
      } catch {
        dnaShare.textContent = "Copy Failed";
      }

      if (shareTimeout) {
        window.clearTimeout(shareTimeout);
      }

      shareTimeout = window.setTimeout(() => {
        dnaShare.textContent = "Share Signature URL";
      }, 1800);
    };

    const toggleAudio = async () => {
      if (!audioContext) {
        const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

        if (!AudioContextCtor) {
          return;
        }

        audioContext = new AudioContextCtor();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.84;
        audioData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

        masterGain = audioContext.createGain();
        masterGain.gain.value = 0;

        const drone = audioContext.createOscillator();
        drone.type = "triangle";
        drone.frequency.value = 96;

        const harmonic = audioContext.createOscillator();
        harmonic.type = "sawtooth";
        harmonic.frequency.value = 174;

        const droneGain = audioContext.createGain();
        droneGain.gain.value = 0.26;

        const harmonicGain = audioContext.createGain();
        harmonicGain.gain.value = 0.16;

        drone.connect(droneGain);
        harmonic.connect(harmonicGain);
        droneGain.connect(masterGain);
        harmonicGain.connect(masterGain);
        masterGain.connect(analyser);
        analyser.connect(audioContext.destination);

        drone.start();
        harmonic.start();
        toneNodes = [drone, harmonic];
      }

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const now = audioContext.currentTime;

      if (audioActive) {
        masterGain?.gain.cancelScheduledValues(now);
        masterGain?.gain.setTargetAtTime(0, now, 0.18);
        audioActive = false;
        audioButton.dataset.active = "false";
        audioButton.textContent = "Enable Pulse Audio";
        return;
      }

      masterGain?.gain.cancelScheduledValues(now);
      masterGain?.gain.setTargetAtTime(0.04, now, 0.24);
      audioActive = true;
      audioButton.dataset.active = "true";
      audioButton.textContent = "Disable Pulse Audio";
    };

    audioButton.addEventListener("click", toggleAudio);
    dnaButton.addEventListener("click", generateDna);
    dnaReplay.addEventListener("click", replayLatest);
    dnaExport.addEventListener("click", exportCertificate);
    dnaShare.addEventListener("click", shareSignature);

    const onGalleryClick = (event: Event) => {
      const target = event.target as HTMLElement;
      const item = target.closest<HTMLButtonElement>(".dna-gallery-item");

      if (!item?.dataset.token) {
        return;
      }

      const record = galleryRecords.find((entry) => entry.token === item.dataset.token);

      if (record) {
        replayRecord(record);
      }
    };

    dnaGallery.addEventListener("click", onGalleryClick);

    const onResize = () => {
      drawSequenceFrame(Math.floor(sequenceState.frame));

      if (activeRecord) {
        drawMotionDna(activeRecord.samples, activeRecord.seed, activeRecord.token);
      } else {
        drawMotionDna();
      }
    };

    window.addEventListener("resize", onResize);

    const context = gsap.context(() => {
      const selectHero = gsap.utils.selector(hero);

      gsap.fromTo(
        selectHero(".intro-stagger"),
        { opacity: 0, y: 50, filter: "blur(12px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.12,
        }
      );

      gsap.to(selectHero(".hero-atmosphere"), {
        yPercent: -16,
        xPercent: 8,
        rotate: 4,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(page, {
        "--light-progress": 1,
        ease: "none",
        scrollTrigger: {
          trigger: page,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      const heroTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=2600",
          scrub: true,
          pin: true,
          anticipatePin: 1,
        },
      });

      heroTimeline
        .to(selectHero(".product-shell"), { scale: 0.88, opacity: 0.85 }, 0)
        .to(
          selectHero(".layer-top"),
          { yPercent: -110, xPercent: -35, rotate: -14, opacity: 0.9 },
          0
        )
        .to(
          selectHero(".layer-mid"),
          { yPercent: -25, xPercent: 24, rotate: 10, opacity: 0.72 },
          0
        )
        .to(
          selectHero(".layer-core"),
          { yPercent: 90, xPercent: -12, rotate: -10, opacity: 0.72 },
          0
        )
        .to(
          selectHero(".hero-text-group"),
          { opacity: 0, y: -40, filter: "blur(10px)" },
          0.1
        )
        .fromTo(
          selectHero(".hero-caption"),
          { opacity: 0, y: 100 },
          { opacity: 1, y: 0, duration: 0.35 },
          0.32
        );

      gsap.utils.toArray<HTMLElement>(".data-card").forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 44, rotateX: 12 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.8,
            ease: "power3.out",
            delay: index * 0.06,
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              once: true,
            },
          }
        );
      });

      gsap.to(".velocity-track", {
        xPercent: -50,
        ease: "none",
        scrollTrigger: {
          trigger: ".velocity-band",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((panel) => {
        gsap.fromTo(
          panel,
          { opacity: 0, y: 80, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 78%",
              end: "top 36%",
              scrub: true,
            },
          }
        );
      });

      gsap.to(sequenceState, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        onUpdate: () => {
          drawSequenceFrame(Math.floor(sequenceState.frame));
        },
        scrollTrigger: {
          trigger: aura,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, page);

    return () => {
      context.revert();
      window.removeEventListener("resize", onResize);
      page.removeEventListener("pointermove", pointerMove);
      page.removeEventListener("pointerleave", pointerLeave);
      audioButton.removeEventListener("click", toggleAudio);
      dnaButton.removeEventListener("click", generateDna);
      dnaReplay.removeEventListener("click", replayLatest);
      dnaExport.removeEventListener("click", exportCertificate);
      dnaShare.removeEventListener("click", shareSignature);
      dnaGallery.removeEventListener("click", onGalleryClick);
      detachMagneticAudio();
      detachMagneticDna();
      detachMagneticReplay();
      detachMagneticExport();
      detachMagneticShare();
      detachMagneticCta();

      if (sampleTimer) {
        window.clearInterval(sampleTimer);
      }

      if (shareTimeout) {
        window.clearTimeout(shareTimeout);
      }

      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }

      if (replayFrame) {
        window.cancelAnimationFrame(replayFrame);
      }

      if (audioContext) {
        toneNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Ignore stop errors when node is already stopped.
          }
        });

        void audioContext.close();
      }
    };
  }, []);

  return (
    <main className="launch-page" ref={pageRef}>
      <div className={`global-loader ${isRenderReady ? 'ready' : ''}`}>
        <span className="hud-dot" aria-hidden="true" />
        INITIALIZING EXPERIENCE...
      </div>
      <div className="ambient-grid" aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />
      <div className="launch-hud" aria-live="polite">
        <span className="hud-dot" aria-hidden="true" />
        DEMO // READY
      </div>

      <section className="hero-stage" ref={heroRef}>
        <div className="hero-atmosphere" />
        <div className="hero-text-group">
        <p className="hero-kicker intro-stagger">APPLE // REAL PRODUCT PROFILE</p>
        <h1 className="hero-title intro-stagger">AIRPODS PRO (2ND GEN)</h1>
        <p className="hero-subtitle intro-stagger">
          Adaptive Audio, H2 silicon, and intelligent noise control tuned for everyday movement.
        </p>
</div>
        <div className="product-shell" role="img" aria-label="Exploded view concept for AirPods Pro 2 components">
          <div className="product-layer layer-top">
            <Image
              className="layer-visual"
              src={topLayerSrc}
              alt="AirPods top product render"
              width={1600}
              height={900}
              onError={() => setTopLayerSrc("/product/airpods-top.svg")}
              unoptimized
            />
            <span>Adaptive Audio + Transparency</span>
          </div>
          <div className="product-layer layer-mid">
            <Image
              className="layer-visual"
              src={midLayerSrc}
              alt="AirPods case architecture render"
              width={1600}
              height={900}
              onError={() => setMidLayerSrc("/product/airpods-mid.svg")}
              unoptimized
            />
            <span>Custom Driver + H2 Chip</span>
          </div>
          <div className="product-layer layer-core">
            <Image
              className="layer-visual"
              src={coreLayerSrc}
              alt="AirPods internal core render"
              width={1600}
              height={900}
              onError={() => setCoreLayerSrc("/product/airpods-core.svg")}
              unoptimized
            />
            <span>ANC Control Loop</span>
          </div>
        </div>

        <p className="hero-caption intro-stagger">
          Scroll to peel back the architecture and see how Apple stacks hardware,
          silicon, and computational audio into one compact system.
        </p>
      </section>

      <section className="velocity-band" aria-label="Motion headline strip">
        <div className="velocity-track">
          <span>NEVER STATIC</span>
          <span>ALWAYS ADAPTIVE</span>
          <span>NEVER STATIC</span>
          <span>ALWAYS ADAPTIVE</span>
          <span>NEVER STATIC</span>
          <span>ALWAYS ADAPTIVE</span>
        </div>
      </section>

      <section className="data-grid reveal" aria-label="Performance indicators">
        <article className="data-card">
          <p>Listening Time (buds)</p>
          <h3>Up to 6 hrs</h3>
        </article>
        <article className="data-card">
          <p>Total With Case</p>
          <h3>Up to 30 hrs</h3>
        </article>
        <article className="data-card">
          <p>ANC Performance</p>
          <h3>Up to 2x vs Gen1</h3>
        </article>
      </section>

      <section className="feature-chapter reveal">
        <p className="feature-eyebrow">01 // ADAPTIVE AUDIO</p>
        <h2>Context-aware listening that shifts with your environment.</h2>
        <p>
          AirPods Pro 2 blends Active Noise Cancellation and Transparency in
          real time while Conversation Awareness lowers media when you speak.
        </p>
      </section>

      <section className="feature-chapter reveal">
        <p className="feature-eyebrow">02 // H2 AUDIO STACK</p>
        <h2>Custom silicon driving lower distortion and tighter control.</h2>
        <p>
          The H2 chip powers computational audio and advanced processing to
          deliver cleaner highs, controlled bass, and more stable noise handling.
        </p>
      </section>

      <section className="aura-track" ref={auraRef}>
        <div className="aura-sticky">
          <p className="feature-eyebrow">03 // AURA CONTROL</p>
          <h2>Scroll is your timeline.</h2>
          <p>
            A prerendered 90-frame sequence is scrubbed directly by scroll. Stop
            scrolling and the frame freezes. Reverse your scroll and the sequence
            reverses in perfect sync.
          </p>

          <canvas
            ref={auraCanvasRef}
            className="aura-canvas"
            aria-label="Scroll-controlled frame sequence inspired by AirPods Pro 2 architecture"
          />

          <div className="sound-lab">
            <p className="sound-label">Pulse Visualization // Opt-in audio</p>
            <canvas
              ref={audioCanvasRef}
              className="sound-canvas"
              aria-label="Audio-reactive spectrum visual"
            />
            <button ref={audioButtonRef} className="pulse-button" data-active="false" type="button">
              Enable Pulse Audio
            </button>
          </div>
        </div>
      </section>

      <section className="feature-chapter reveal">
        <p className="feature-eyebrow">04 // BATTERY + CASE</p>
        <h2>Daily endurance with quick top-ups.</h2>
        <p>
          AirPods Pro 2 is rated for up to six hours per charge with ANC on and
          up to thirty hours total with the MagSafe Charging Case.
        </p>
      </section>

      <section className="dna-lab reveal" aria-label="Session motion DNA lab">
        <p className="feature-eyebrow">05 // MOTION DNA</p>
        <h2>Your interaction becomes a collectible signature.</h2>
        <p>
          This module samples your live scroll rhythm, pointer path, sequence
          scrubbing behavior, and pulse energy, then turns it into a one-off
          generative artifact no one else can reproduce.
        </p>
        <canvas
          ref={dnaCanvasRef}
          className="dna-canvas"
          aria-label="Generative session fingerprint"
        />
        <div className="dna-actions">
          <button ref={dnaButtonRef} className="dna-button" type="button">
            Generate Motion DNA
          </button>
          <button ref={dnaReplayRef} className="dna-button dna-button-alt" type="button">
            Replay Signature
          </button>
          <button ref={dnaExportRef} className="dna-button dna-button-alt" type="button">
            Download SVG Certificate
          </button>
          <button ref={dnaShareRef} className="dna-button dna-button-alt" type="button">
            Share Signature URL
          </button>
          <p ref={dnaHashRef} className="dna-hash">
            DNA-AWAITING-SIGNAL
          </p>
        </div>
        <div ref={dnaGalleryRef} className="dna-gallery" aria-label="Recent Motion DNA signatures" />
      </section>

      <section className="closing-panel reveal">
        <h2>Real product story. Cinematic interaction.</h2>
        <p>
          This demo now profiles Apple AirPods Pro (2nd generation) with
          real-world feature framing, scroll choreography, and interactive
          signature generation for launch-stage presentations.
        </p>
        <button ref={ctaButtonRef} type="button">
          View AirPods Pro Details
        </button>
      </section>
    </main>
  );
}
