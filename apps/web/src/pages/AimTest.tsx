import {
  AIM_PATH, AIM_RADIUS, AIM_ROUNDS, AIM_WARMUP, aimPixelsPerCount, aimVerdict, GAMES, parsePositive,
  type AimHit, type GameId,
} from '@openglide/core';
import { RotateCcw, Target } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card, Segmented } from '../components/ui';
import { lockRaw } from '../lib/pointerLock';
import { useT } from '../lib/settings';

const TOTAL = AIM_ROUNDS.length * AIM_PATH.length;

/** Everything that changes on each mouse move lives outside React. */
interface Run {
  round: number;
  step: number;
  /** Where the crosshair looks, in pixels, and where the target is. */
  view: [number, number];
  target: [number, number];
  since: number;
  misses: number;
  hits: AimHit[];
  flash: number;
}

export function AimTest() {
  const t = useT();
  const pad = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef<Run | null>(null);
  const [game, setGame] = useState<GameId>('valorant');
  const [text, setText] = useState('0.4');
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(0);
  const [hits, setHits] = useState<AimHit[]>([]);
  const sens = parsePositive(text);
  const verdict = active ? null : aimVerdict(hits);
  // The listeners below live as long as the page, so they read the choice from here.
  const speed = useRef(0);
  speed.current = sens === null ? 0 : GAMES.find((g) => g.id === game)!.yaw * sens;

  useEffect(() => {
    const el = pad.current!;
    const locked = () => document.pointerLockElement === el;

    const draw = () => {
      const c = canvas.current!;
      const ctx = c.getContext('2d')!;
      const dpr = devicePixelRatio;
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r = run.current;
      if (!r) return;
      const css = getComputedStyle(c);
      const color = (name: string) => css.getPropertyValue(name).trim();
      // A wall of dots that slides by, so turning the view is visible between targets.
      ctx.fillStyle = color('--line-strong');
      const gap = 40;
      for (let x = (((w / 2 - r.view[0]) % gap) + gap) % gap; x < w; x += gap)
        for (let y = (((h / 2 - r.view[1]) % gap) + gap) % gap; y < h; y += gap) ctx.fillRect(x - 1, y - 1, 2, 2);
      const x = w / 2 + r.target[0] - r.view[0];
      const y = h / 2 + r.target[1] - r.view[1];
      ctx.beginPath();
      ctx.arc(x, y, AIM_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = color('--accent');
      ctx.fill();
      // Off the pad: an arrow at the edge says where to turn.
      if (x < 0 || x > w || y < 0 || y > h) {
        ctx.beginPath();
        ctx.arc(Math.min(Math.max(x, 8), w - 8), Math.min(Math.max(y, 8), h - 8), 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = color(performance.now() < r.flash ? '--danger' : '--text');
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        ctx.moveTo(w / 2 + dx * 4, h / 2 + dy * 4);
        ctx.lineTo(w / 2 + dx * 11, h / 2 + dy * 11);
      }
      ctx.stroke();
    };

    let frame = 0;
    const loop = () => {
      draw();
      frame = locked() ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: MouseEvent) => {
      const r = run.current;
      if (!locked() || !r) return;
      const k = aimPixelsPerCount(speed.current * AIM_ROUNDS[r.round]!, 1, el.clientWidth);
      r.view = [r.view[0] + e.movementX * k, r.view[1] + e.movementY * k];
    };

    const onDown = (e: MouseEvent) => {
      const r = run.current;
      if (!locked() || !r || e.button !== 0) return;
      e.preventDefault();
      if (Math.hypot(r.target[0] - r.view[0], r.target[1] - r.view[1]) > AIM_RADIUS) {
        r.misses++;
        r.flash = performance.now() + 120;
        return;
      }
      const [dx, dy] = AIM_PATH[r.step]!;
      if (r.step >= AIM_WARMUP)
        r.hits.push({ factor: AIM_ROUNDS[r.round]!, distance: Math.hypot(dx, dy), ms: e.timeStamp - r.since, misses: r.misses });
      r.since = e.timeStamp;
      r.misses = 0;
      if (++r.step === AIM_PATH.length) {
        r.step = 0;
        r.round++;
      }
      setDone(r.round * AIM_PATH.length + r.step);
      if (r.round === AIM_ROUNDS.length) {
        setHits(r.hits);
        document.exitPointerLock();
        return;
      }
      const [nx, ny] = AIM_PATH[r.step]!;
      r.target = [r.target[0] + nx, r.target[1] + ny];
    };

    const onLock = () => {
      setActive(locked());
      if (locked()) {
        const [x, y] = AIM_PATH[0]!;
        run.current = { round: 0, step: 0, view: [0, 0], target: [x, y], since: performance.now(), misses: 0, hits: [], flash: 0 };
        setDone(0);
        setHits([]);
        if (!frame) frame = requestAnimationFrame(loop);
      } else {
        run.current = null;
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('pointerlockchange', onLock);
    return () => {
      cancelAnimationFrame(frame);
      if (locked()) document.exitPointerLock();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('pointerlockchange', onLock);
    };
  }, []);

  const locale = document.documentElement.lang;
  const own = (factor: number) => Number(((sens ?? 0) * factor).toPrecision(3)).toLocaleString(locale, { maximumFractionDigits: 4 });
  const start = () => void lockRaw(pad.current!).catch(() => undefined);

  return (
    <Card title={t('tests.aim')} desc={t('tests.aimDesc')}>
      <div className="sens-form">
        <Segmented label={t('tests.sensFrom')} value={game} onChange={(g) => { setGame(g); setHits([]); }} options={GAMES.map((g) => ({ value: g.id, label: g.name }))} />
        <label className="sens-field">
          <span className="faint small">{t('tests.sensSens')}</span>
          <input
            className="input num"
            inputMode="decimal"
            value={text}
            aria-invalid={sens === null || undefined}
            onChange={(e) => { setText(e.target.value); setHits([]); }}
          />
        </label>
      </div>
      <div ref={pad} className={`test-pad aim-pad ${active ? 'measuring' : ''}`}>
        <canvas ref={canvas} aria-hidden="true" />
        {active ? (
          <span className="pad-label mono">{done}/{TOTAL}</span>
        ) : (
          <button className="btn primary" onClick={start} disabled={sens === null}>
            {verdict ? <RotateCcw size={15} /> : <Target size={15} />}
            {t(verdict ? 'tests.again' : 'tests.start')}
          </button>
        )}
      </div>
      <div className="aim-result" role="status">
        {verdict ? (
          <>
            <span className={`snap-verdict ${verdict.kind}`}>
              {t(`tests.aim.${verdict.kind}` as const, { s: own(verdict.best) })}
            </span>
            <span className="small">{t(`tests.aim.${verdict.kind}Why` as const)}</span>
            <table className="aim-table">
              <thead>
                <tr>
                  <th scope="col">{t('tests.sensSens')}</th>
                  <th scope="col">{t('tests.aimTime')}</th>
                  <th scope="col">{t('tests.aimHits')}</th>
                </tr>
              </thead>
              <tbody>
                {verdict.rows.map((r) => (
                  <tr key={r.factor} className={r.factor === verdict.best && verdict.kind !== 'unclear' ? 'best' : ''}>
                    <th scope="row" className="mono">
                      {own(r.factor)} {r.factor === 1 && <span className="faint small">{t('tests.aimYours')}</span>}
                    </th>
                    <td className="mono">{(r.ms / 1000).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s</td>
                    <td className="mono">{r.accuracy.toLocaleString(locale, { style: 'percent' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <span className="faint small">{t('tests.aimHow')}</span>
        )}
      </div>
    </Card>
  );
}
