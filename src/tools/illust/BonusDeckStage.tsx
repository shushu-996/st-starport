import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  getBonusCategoryLabel,
  normalizeBonusBoxStyle,
  type BonusBoxStyle,
  type MessageIllustration,
} from '../../core/illust';
import {
  generatingIllusts,
  getBonusSettings,
  openBonusBoxDialog,
  setFloorBonusDeckUnwrapped,
} from './engine';

/* ============ 零外部音频文件 · 轻柔 Web Audio 合成蓄力与风铃拆盒音效 ============ */
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playChargeSfx(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.36);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.046, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  } catch {
    /* ignore autoplay blocks */
  }
}

function playBurstSfx(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const freqs = [1046.5, 1318.5, 1568.0, 1975.5, 2349.3];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.046 / (1 + idx * 0.12), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  } catch {
    /* ignore */
  }
}

/* ============ 12 尖角立体多面星体（金平糖 / 小星形十二面体）纯数学 3D 网格 ============ */
type Vec3 = [number, number, number];
type Tri3 = [Vec3, Vec3, Vec3];

function norm3(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

const POLY_STAR_TRIS: readonly Tri3[] = (() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawIco: Vec3[] = (
    [
      [-1, phi, 0],
      [1, phi, 0],
      [-1, -phi, 0],
      [1, -phi, 0],
      [0, -1, phi],
      [0, 1, phi],
      [0, -1, -phi],
      [0, 1, -phi],
      [phi, 0, -1],
      [phi, 0, 1],
      [-phi, 0, -1],
      [-phi, 0, 1],
    ] as Vec3[]
  ).map(norm3);

  const icoFaces: [number, number, number][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  const spikes: Vec3[] = rawIco.map((v) => [v[0] * 1.9, v[1] * 1.9, v[2] * 1.9]);
  const valleys: Vec3[] = icoFaces.map(([a, b, c]) => {
    const m = norm3([
      rawIco[a][0] + rawIco[b][0] + rawIco[c][0],
      rawIco[a][1] + rawIco[b][1] + rawIco[c][1],
      rawIco[a][2] + rawIco[b][2] + rawIco[c][2],
    ]);
    return [m[0] * 0.92, m[1] * 0.92, m[2] * 0.92];
  });

  const edgeToFaces = new Map<string, number[]>();
  icoFaces.forEach((f, fi) => {
    const pairs: [number, number][] = [
      [f[0], f[1]],
      [f[1], f[2]],
      [f[2], f[0]],
    ];
    for (const [u, v] of pairs) {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      const list = edgeToFaces.get(key) ?? [];
      list.push(fi);
      edgeToFaces.set(key, list);
    }
  });

  const tris: Tri3[] = [];
  edgeToFaces.forEach((fList, key) => {
    if (fList.length !== 2) return;
    const [u, v] = key.split('_').map(Number);
    const va = valleys[fList[0]];
    const vb = valleys[fList[1]];
    tris.push([spikes[u], va, vb]);
    tris.push([spikes[v], vb, va]);
  });

  return tris.map(([p0, p1, p2]): Tri3 => {
    const e1: Vec3 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const e2: Vec3 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
    const n: Vec3 = [
      e1[1] * e2[2] - e1[2] * e2[1],
      e1[2] * e2[0] - e1[0] * e2[2],
      e1[0] * e2[1] - e1[1] * e2[0],
    ];
    const cen: Vec3 = [(p0[0] + p1[0] + p2[0]) / 3, (p0[1] + p1[1] + p2[1]) / 3, (p0[2] + p1[2] + p2[2]) / 3];
    const dot = n[0] * cen[0] + n[1] * cen[1] + n[2] * cen[2];
    return dot < 0 ? [p0, p2, p1] : [p0, p1, p2];
  });
})();

const POLY_LIGHT = norm3([-0.48, -0.62, 0.84]);
const POLY_RIM = norm3([0.65, 0.42, 0.55]);

const SKIN_PALETTES: Record<BonusBoxStyle, readonly string[]> = {
  starlight: ['#ffffff', '#fff2cc', '#e5cfa0', '#dce6fa', '#f6e7c4'],
  capsule: ['#ff5e6a', '#ffffff', '#ffe699', '#ff9aa2', '#ffd166'],
  envelope: ['#ffe5a3', '#d9a852', '#c8dcff', '#b89eff', '#f4b8d8'],
};

const SKIN_BADGE_NAME: Record<BonusBoxStyle, string> = {
  starlight: '白金典藏',
  capsule: '绯红扭蛋',
  envelope: '星夜魔盒',
};

function hashSkinForFloor(messageId: number): BonusBoxStyle {
  const styles: BonusBoxStyle[] = ['starlight', 'capsule', 'envelope'];
  const h = Math.abs(Math.imul(messageId + 17, 2654435761));
  return styles[h % styles.length];
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function drawFourPointStar(
  ctx2d: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string,
  alpha: number,
): void {
  ctx2d.save();
  ctx2d.translate(x, y);
  ctx2d.rotate(rot);
  ctx2d.globalAlpha = alpha;
  ctx2d.fillStyle = color;
  ctx2d.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx2d.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx2d.lineTo(Math.cos(a + Math.PI / 4) * r * 0.34, Math.sin(a + Math.PI / 4) * r * 0.34);
  }
  ctx2d.closePath();
  ctx2d.fill();
  ctx2d.restore();
}

/** 跨同楼 DOM 重挂载记住当前翻到的页码与刚刚拆封动画标记 */
const floorDeckPageMemory = new Map<string, number>();
const floorDeckSeenCount = new Map<string, number>();

export function BonusDeckStage({
  messageId,
  items,
  renderCard,
}: {
  messageId: number;
  items: MessageIllustration[];
  renderCard: (item: MessageIllustration) => ComponentChildren;
}) {
  const bonusCfg = getBonusSettings();
  const memKey = `floor:${messageId}`;

  const activeSkin: BonusBoxStyle = useMemo(() => {
    if (bonusCfg.boxTheme !== 'random') {
      return normalizeBonusBoxStyle(bonusCfg.boxTheme);
    }
    const stored = items[0]?.bonusMeta?.boxStyle;
    return stored ? normalizeBonusBoxStyle(stored) : hashSkinForFloor(messageId);
  }, [bonusCfg.boxTheme, items, messageId]);

  const anyUnwrapped = items.some((it) => Boolean(it.bonusMeta?.unwrapped));
  const [expanded, setExpanded] = useState<boolean>(anyUnwrapped);
  useEffect(() => {
    setExpanded(anyUnwrapped);
  }, [anyUnwrapped]);

  const [pageIdx, setPageIdx] = useState<number>(() => {
    const saved = floorDeckPageMemory.get(memKey) ?? 0;
    return Math.min(Math.max(0, saved), Math.max(0, items.length - 1));
  });

  useEffect(() => {
    const prevLen = floorDeckSeenCount.get(memKey) ?? items.length;
    if (items.length > prevLen) {
      const last = items.length - 1;
      setPageIdx(last);
      floorDeckPageMemory.set(memKey, last);
    } else if (pageIdx >= items.length) {
      const clamped = Math.max(0, items.length - 1);
      setPageIdx(clamped);
      floorDeckPageMemory.set(memKey, clamped);
    }
    floorDeckSeenCount.set(memKey, items.length);
  }, [items.length, memKey]);

  const selectPage = (next: number) => {
    const clamped = Math.min(Math.max(0, next), Math.max(0, items.length - 1));
    setPageIdx(clamped);
    floorDeckPageMemory.set(memKey, clamped);
  };

  const [phase, setPhase] = useState<'idle' | 'charging' | 'bursting'>('idle');
  const [justRevealed, setJustRevealed] = useState(false);
  const [tiltTransform, setTiltTransform] = useState<string>('');

  const rootRef = useRef<HTMLDivElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const polyCanvasRef = useRef<HTMLCanvasElement>(null);
  const burstTriggerRef = useRef<(() => void) | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const busyCount = items.filter((it) => Boolean(generatingIllusts.value[it.id])).length;

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl || prefersReducedMotion()) return;

    let inViewport = true;
    let rafId = 0;
    let fxW = 320;
    let fxH = 260;
    let polyAx = 0.4;
    let polyAy = 0.2;
    let polyAz = 0;

    const ambientMotes = Array.from({ length: 20 }, (_, i) => ({
      x: Math.random() * 320,
      y: Math.random() * 240,
      r: 1.1 + Math.random() * 1.9,
      vy: -(0.18 + Math.random() * 0.36),
      vx: (Math.random() - 0.5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      idx: i,
      star: i % 3 === 0,
    }));

    type BurstParticle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      vrot: number;
      life: number;
      decay: number;
      c: string;
      shape: 'star' | 'ribbon' | 'dot';
    };
    const burstMotes: BurstParticle[] = [];
    let shockwave: { x: number; y: number; r: number; r2: number; maxR: number; alpha: number } | null = null;
    let rays: { x: number; y: number; alpha: number; rot: number } | null = null;

    const resizeFx = () => {
      const canvas = fxCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fxW = rect.width;
      fxH = rect.height;
      canvas.width = Math.round(fxW * dpr);
      canvas.height = Math.round(fxH * dpr);
      const c2d = canvas.getContext('2d');
      if (c2d) c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderPolyStar = () => {
      const polyCanvas = polyCanvasRef.current;
      if (!polyCanvas || activeSkin !== 'envelope' || expanded) return;
      const c2d = polyCanvas.getContext('2d');
      if (!c2d) return;
      const W = polyCanvas.width;
      const H = polyCanvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const scale = 29;
      const sp = phase === 'charging' ? 4.6 : busyCount > 0 ? 2.2 : 1;

      polyAy += 0.015 * sp;
      polyAx += 0.008 * sp;
      polyAz += 0.004 * sp;
      c2d.clearRect(0, 0, W, H);

      const cx1 = Math.cos(polyAx);
      const sx1 = Math.sin(polyAx);
      const cy1 = Math.cos(polyAy);
      const sy1 = Math.sin(polyAy);
      const cz1 = Math.cos(polyAz);
      const sz1 = Math.sin(polyAz);

      const rot3 = (p: Vec3): Vec3 => {
        const x1 = p[0] * cy1 + p[2] * sy1;
        const z1 = -p[0] * sy1 + p[2] * cy1;
        const y2 = p[1] * cx1 - z1 * sx1;
        const z2 = p[1] * sx1 + z1 * cx1;
        return [x1 * cz1 - y2 * sz1, x1 * sz1 + y2 * cz1, z2];
      };

      const drawList: Array<{ z: number; pts: [Vec3, Vec3, Vec3]; fill: string; stroke: string }> = [];
      for (let i = 0; i < POLY_STAR_TRIS.length; i++) {
        const [a, b, c] = POLY_STAR_TRIS[i];
        const ra = rot3(a);
        const rb = rot3(b);
        const rc = rot3(c);
        const e1: Vec3 = [rb[0] - ra[0], rb[1] - ra[1], rb[2] - ra[2]];
        const e2: Vec3 = [rc[0] - ra[0], rc[1] - ra[1], rc[2] - ra[2]];
        const n = norm3([
          e1[1] * e2[2] - e1[2] * e2[1],
          e1[2] * e2[0] - e1[0] * e2[2],
          e1[0] * e2[1] - e1[1] * e2[0],
        ]);
        if (n[2] < -0.18) continue;

        const zAvg = (ra[2] + rb[2] + rc[2]) / 3;
        const diff = Math.max(0, n[0] * POLY_LIGHT[0] + n[1] * POLY_LIGHT[1] + n[2] * POLY_LIGHT[2]);
        const rim = Math.max(0, n[0] * POLY_RIM[0] + n[1] * POLY_RIM[1] + n[2] * POLY_RIM[2]);
        const spec = Math.pow(diff, 5);
        const r = Math.min(255, Math.round(78 + diff * 124 + rim * 64 + spec * 78));
        const g = Math.min(255, Math.round(82 + diff * 116 + rim * 42 + spec * 72));
        const bl = Math.min(255, Math.round(166 + diff * 86 + rim * 24 + spec * 44));
        drawList.push({
          z: zAvg,
          pts: [ra, rb, rc],
          fill: `rgb(${r},${g},${bl})`,
          stroke: `rgba(255, 244, 214, ${(0.18 + spec * 0.65).toFixed(2)})`,
        });
      }

      drawList.sort((a, b) => a.z - b.z);
      const persp = 5.4;
      for (const tri of drawList) {
        c2d.beginPath();
        tri.pts.forEach((p, idx) => {
          const k = persp / (persp - p[2] * 0.55);
          const sx = cx + p[0] * scale * k;
          const sy = cy + p[1] * scale * k;
          if (idx === 0) c2d.moveTo(sx, sy);
          else c2d.lineTo(sx, sy);
        });
        c2d.closePath();
        c2d.fillStyle = tri.fill;
        c2d.fill();
        c2d.strokeStyle = tri.stroke;
        c2d.lineWidth = 0.8;
        c2d.stroke();
      }
    };

    const shouldAnimate = () => {
      if (!inViewport) return false;
      if (!expanded) return true;
      return burstMotes.length > 0 || Boolean(shockwave) || Boolean(rays);
    };

    const tick = () => {
      rafId = 0;
      const canvas = fxCanvasRef.current;
      const colors = SKIN_PALETTES[activeSkin];
      if (canvas) {
        const c2d = canvas.getContext('2d');
        if (c2d) {
          c2d.clearRect(0, 0, fxW, fxH);
          if (!expanded) {
            const speedMul = busyCount > 0 ? 2.1 : 1;
            for (const p of ambientMotes) {
              p.x += p.vx * speedMul;
              p.y += p.vy * speedMul;
              p.phase += 0.045 * speedMul;
              if (p.y < 10) {
                p.y = fxH - 16;
                p.x = fxW * 0.2 + Math.random() * fxW * 0.6;
              }
              if (p.x < 8) p.x = fxW - 8;
              if (p.x > fxW - 8) p.x = 8;
              const a = 0.24 + (Math.sin(p.phase) * 0.5 + 0.5) * 0.6;
              const color = colors[p.idx % colors.length];
              if (p.star) {
                drawFourPointStar(c2d, p.x, p.y, p.r * 2.1, p.phase * 0.5, color, a);
              } else {
                c2d.save();
                c2d.globalAlpha = a;
                c2d.fillStyle = color;
                c2d.beginPath();
                c2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                c2d.fill();
                c2d.restore();
              }
            }
          }

          if (rays) {
            rays.alpha -= 0.044;
            rays.rot += 0.01;
            if (rays.alpha <= 0) {
              rays = null;
            } else {
              c2d.save();
              c2d.globalCompositeOperation = 'lighter';
              c2d.translate(rays.x, rays.y);
              c2d.rotate(rays.rot);
              const rayLen = Math.max(fxW, fxH) * 0.48;
              const tint =
                activeSkin === 'capsule'
                  ? 'rgba(255, 198, 206,'
                  : activeSkin === 'envelope'
                    ? 'rgba(216, 204, 255,'
                    : 'rgba(255, 246, 224,';
              for (let i = 0; i < 10; i++) {
                c2d.rotate((Math.PI * 2) / 10);
                const len = i % 2 === 0 ? rayLen : rayLen * 0.66;
                const grad = c2d.createLinearGradient(0, 0, 0, -len);
                grad.addColorStop(0, `rgba(255, 255, 255, ${(rays.alpha * 0.72).toFixed(3)})`);
                grad.addColorStop(0.32, `${tint} ${(rays.alpha * 0.34).toFixed(3)})`);
                grad.addColorStop(1, `${tint} 0)`);
                c2d.fillStyle = grad;
                c2d.beginPath();
                c2d.moveTo(-1.8, 0);
                c2d.lineTo(1.8, 0);
                c2d.lineTo(5.2, -len);
                c2d.lineTo(-5.2, -len);
                c2d.closePath();
                c2d.fill();
              }
              c2d.restore();
            }
          }

          if (shockwave) {
            shockwave.r += (shockwave.maxR - shockwave.r) * 0.16 + 3.6;
            shockwave.r2 += (shockwave.maxR * 0.78 - shockwave.r2) * 0.13 + 2.3;
            shockwave.alpha -= 0.042;
            if (shockwave.alpha <= 0) {
              shockwave = null;
            } else {
              c2d.save();
              c2d.globalCompositeOperation = 'lighter';
              c2d.globalAlpha = shockwave.alpha * 0.85;
              c2d.strokeStyle = '#ffffff';
              c2d.lineWidth = Math.max(0.8, 2.2 * shockwave.alpha);
              c2d.beginPath();
              c2d.arc(shockwave.x, shockwave.y, shockwave.r, 0, Math.PI * 2);
              c2d.stroke();

              c2d.globalAlpha = shockwave.alpha * 0.65;
              c2d.strokeStyle = colors[0];
              c2d.lineWidth = Math.max(0.6, 1.6 * shockwave.alpha);
              c2d.beginPath();
              c2d.arc(shockwave.x, shockwave.y, shockwave.r2, 0, Math.PI * 2);
              c2d.stroke();
              c2d.restore();
            }
          }

          for (let i = burstMotes.length - 1; i >= 0; i--) {
            const b = burstMotes[i];
            b.x += b.vx;
            b.y += b.vy;
            b.vx *= 0.965;
            b.vy = b.vy * 0.965 + 0.14;
            b.rot += b.vrot;
            b.life -= b.decay;
            if (b.life <= 0) {
              burstMotes.splice(i, 1);
              continue;
            }
            if (b.shape === 'star') {
              drawFourPointStar(c2d, b.x, b.y, b.size * 1.4, b.rot, b.c, b.life);
            } else if (b.shape === 'ribbon') {
              c2d.save();
              c2d.translate(b.x, b.y);
              c2d.rotate(b.rot);
              c2d.globalAlpha = b.life;
              c2d.fillStyle = b.c;
              c2d.fillRect(-b.size, -b.size * 0.36, b.size * 2, b.size * 0.72);
              c2d.restore();
            } else {
              c2d.save();
              c2d.globalAlpha = b.life;
              c2d.fillStyle = b.c;
              c2d.beginPath();
              c2d.arc(b.x, b.y, b.size * 0.55, 0, Math.PI * 2);
              c2d.fill();
              c2d.restore();
            }
          }
        }
      }

      renderPolyStar();
      if (shouldAnimate()) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId && shouldAnimate()) {
        rafId = requestAnimationFrame(tick);
      }
    };

    burstTriggerRef.current = () => {
      resizeFx();
      const colors = SKIN_PALETTES[activeSkin];
      const cx = fxW * 0.5;
      const cy = fxH * 0.44;
      shockwave = { x: cx, y: cy, r: 8, r2: 2, maxR: Math.max(fxW, fxH) * 0.55, alpha: 0.92 };
      rays = { x: cx, y: cy, alpha: 0.92, rot: Math.random() * 0.4 };
      for (let i = 0; i < 48; i++) {
        const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.34;
        const speed = 2.5 + Math.random() * 6.2;
        burstMotes.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (activeSkin === 'starlight' ? 2.4 : 1.1),
          size: 2.8 + Math.random() * 5.0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          life: 1,
          decay: 0.015 + Math.random() * 0.012,
          c: colors[i % colors.length],
          shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'ribbon' : 'dot',
        });
      }
      ensureLoop();
    };

    resizeFx();
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries[0] ? entries[0].isIntersecting : true;
              if (inViewport) {
                resizeFx();
                ensureLoop();
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: '80px 0px' },
          )
        : null;
    io?.observe(rootEl);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resizeFx()) : null;
    ro?.observe(rootEl);
    ensureLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
      burstTriggerRef.current = null;
    };
  }, [activeSkin, expanded, phase, busyCount]);

  useEffect(() => {
    return () => {
      for (const t of timersRef.current) clearTimeout(t);
      timersRef.current = [];
    };
  }, []);

  if (items.length === 0) return null;

  const currentItem = items[pageIdx] ?? items[0];
  const skinName = SKIN_BADGE_NAME[activeSkin];

  const pillStatusText = (() => {
    if (busyCount > 0) {
      return `${skinName} · 显影充能中 · 点击拆开`;
    }
    const countText = `${items.length} 帧`;
    if (activeSkin === 'capsule') return `${skinName} · ${countText} · 触碰捕获开启`;
    if (activeSkin === 'envelope') return `${skinName} · ${countText} · 触碰星轨共振`;
    return `${skinName} · ${countText} · 点击拆开盲盒`;
  })();

  const handleOpenBlindBox = () => {
    if (expanded || phase !== 'idle') return;
    setTiltTransform('');
    if (prefersReducedMotion()) {
      setExpanded(true);
      setFloorBonusDeckUnwrapped(messageId, true);
      return;
    }
    setPhase('charging');
    if (bonusCfg.boxSfx) playChargeSfx();

    const t1 = setTimeout(() => {
      setPhase('bursting');
      burstTriggerRef.current?.();
      if (bonusCfg.boxSfx) playBurstSfx();
    }, 410);

    const t2 = setTimeout(() => {
      setPhase('idle');
      setJustRevealed(true);
      setExpanded(true);
      setFloorBonusDeckUnwrapped(messageId, true);
    }, 900);

    timersRef.current.push(t1, t2);
  };

  const handleFoldBlindBox = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
    setPhase('idle');
    setJustRevealed(false);
    setExpanded(false);
    setFloorBonusDeckUnwrapped(messageId, false);
  };

  const castList =
    currentItem.bonusMeta?.castNames && currentItem.bonusMeta.castNames.length > 0
      ? currentItem.bonusMeta.castNames
      : (currentItem.plan.presentCharacters ?? []).map((p) => p.name).filter(Boolean);

  const catLabel = currentItem.bonusMeta
    ? getBonusCategoryLabel(bonusCfg, currentItem.bonusMeta.categoryId, currentItem.bonusMeta.categoryLabel)
    : '画集特典';

  const noteText = currentItem.bonusMeta?.note || currentItem.plan.captionZh || '';

  return (
    <div
      ref={rootRef}
      class={`stm-bbx-deck stm-bbx--${activeSkin} ${expanded ? 'is-open' : ''} ${busyCount > 0 ? 'is-busy' : ''} ${
        phase === 'charging' ? 'is-charging' : phase === 'bursting' ? 'is-bursting' : ''
      }`}
    >
      <canvas ref={fxCanvasRef} class="stm-bbx-fx" aria-hidden="true" />

      {!expanded ? (
        <button
          type="button"
          class="stm-bbx-pedestal"
          title={pillStatusText}
          onPointerMove={(e) => {
            if (phase !== 'idle' || prefersReducedMotion()) return;
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            if (!r.width || !r.height) return;
            const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
            setTiltTransform(`rotateX(${(-ny * 14).toFixed(1)}deg) rotateY(${(nx * 18).toFixed(1)}deg) scale(1.04)`);
          }}
          onPointerLeave={() => setTiltTransform('')}
          onClick={handleOpenBlindBox}
        >
          <span class="stm-bbx-aura" aria-hidden="true" />

          {activeSkin === 'starlight' ? (
            <span class="stm-bbx-cube-view" aria-hidden="true">
              <span class="stm-bbx-cube-float">
                <span class="stm-bbx-tilt" style={tiltTransform ? { transform: tiltTransform } : undefined}>
                  <span class="stm-bbx-box3d">
                    <span class="stm-bbx-box3d-core" />
                    <span class="stm-bbx-box3d-body">
                      <span class="stm-bbx-bface stm-bbx-bfront">
                        <span class="stm-bbx-bemblem">✦</span>
                      </span>
                      <span class="stm-bbx-bface stm-bbx-bright" />
                      <span class="stm-bbx-bface stm-bbx-bleft" />
                      <span class="stm-bbx-bface stm-bbx-bback" />
                      <span class="stm-bbx-bface stm-bbx-bbottom" />
                    </span>
                    <span class="stm-bbx-box3d-lid">
                      <span class="stm-bbx-lface stm-bbx-ltop">
                        <span class="stm-bbx-lbow" />
                      </span>
                      <span class="stm-bbx-lface stm-bbx-lfront" />
                      <span class="stm-bbx-lface stm-bbx-lright" />
                      <span class="stm-bbx-lface stm-bbx-lleft" />
                      <span class="stm-bbx-lface stm-bbx-lback" />
                    </span>
                  </span>
                </span>
              </span>
            </span>
          ) : activeSkin === 'capsule' ? (
            <span class="stm-bbx-gacha-stage" aria-hidden="true">
              <span class="stm-bbx-gacha-ring" />
              <span
                class="stm-bbx-gacha-orb"
                style={tiltTransform ? { transform: tiltTransform } : undefined}
              >
                <span class="stm-bbx-gacha-top" />
                <span class="stm-bbx-gacha-bot" />
                <span class="stm-bbx-gacha-belt">
                  <span class="stm-bbx-gacha-btn">
                    <span class="stm-bbx-gacha-core" />
                  </span>
                </span>
              </span>
            </span>
          ) : (
            <span class="stm-bbx-orrery-stage" aria-hidden="true">
              <span class="stm-bbx-orrery-cosmos" />
              <span
                class="stm-bbx-orrery-asm"
                style={tiltTransform ? { transform: tiltTransform } : undefined}
              >
                <span class="stm-bbx-oring stm-bbx-oring--outer" />
                <span class="stm-bbx-oring stm-bbx-oring--mid" />
                <span class="stm-bbx-oring stm-bbx-oring--inner" />
                <canvas ref={polyCanvasRef} class="stm-bbx-poly" width={156} height={156} />
              </span>
            </span>
          )}

          <span class="stm-bbx-shadow" aria-hidden="true" />
          <span class="stm-bbx-pill">
            <span class="stm-bbx-pill-dot" aria-hidden="true" />
            <span>{pillStatusText}</span>
          </span>
        </button>
      ) : (
        <div class={`stm-bbx-shell ${justRevealed ? 'is-just-revealed' : ''}`}>
          <div class="stm-bbx-header">
            <div class="stm-bbx-meta">
              <div class="stm-bbx-title-row">
                <span class="stm-bbx-skin-badge">
                  ✦ {skinName}
                </span>
                <span class="stm-bbx-title">{currentItem.bonusMeta?.themeName || '番外特典'}</span>
                <span class="stm-bbx-cat">{catLabel}</span>
              </div>
              {castList.length > 0 && (
                <div class="stm-bbx-cast">{castList.join(' · ')}</div>
              )}
            </div>

            <div class="stm-bbx-controls">
              {items.length > 1 && (
                <div class="stm-bbx-pager" role="group" aria-label="番外特典翻页">
                  <button
                    type="button"
                    disabled={pageIdx <= 0}
                    title="上一张特典"
                    onClick={() => selectPage(pageIdx - 1)}
                  >
                    ◀
                  </button>
                  <span>
                    {pageIdx + 1} / {items.length}
                  </span>
                  <button
                    type="button"
                    disabled={pageIdx >= items.length - 1}
                    title="下一张特典"
                    onClick={() => selectPage(pageIdx + 1)}
                  >
                    ▶
                  </button>
                </div>
              )}
              <button
                type="button"
                class="stm-bbx-fold-btn"
                title="为本楼再抽一盒番外特典"
                onClick={() => openBonusBoxDialog(messageId, 'draw')}
              >
                <i class="fa-solid fa-gift" /> 再抽
              </button>
              <button
                type="button"
                class="stm-bbx-fold-btn"
                title="收起合回 3D 盲盒"
                onClick={handleFoldBlindBox}
              >
                收起 <i class="fa-solid fa-chevron-up" />
              </button>
            </div>
          </div>

          {items.length > 1 && (
            <div class="stm-bbx-tabs">
              {items.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  class={`stm-bbx-tab ${idx === pageIdx ? 'is-active' : ''}`}
                  onClick={() => selectPage(idx)}
                >
                  <span class="stm-bbx-tab-idx">{idx + 1}</span>
                  <span>{it.bonusMeta?.themeName || `特典 ${idx + 1}`}</span>
                </button>
              ))}
            </div>
          )}

          <div class="stm-bbx-stage">
            {renderCard(currentItem)}
          </div>

          {noteText && (
            <div class="stm-bbx-note-foot">
              <span>✦ {noteText}</span>
              <small style={{ opacity: 0.68, fontFamily: 'Georgia, serif', fontSize: '10.5px', letterSpacing: '0.12em' }}>
                STARPORT SPECIAL EDITION
              </small>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
