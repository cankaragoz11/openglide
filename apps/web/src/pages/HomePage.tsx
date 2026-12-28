import { isWebHidSupported } from '@openglide/core';
import { Activity, Download, Gauge, Lock, Puzzle, ScanLine, Usb } from 'lucide-react';
import { Callout } from '../components/ui';
import { MouseGraphic } from '../components/MouseGraphic';
import { REPO_URL } from '../components/Sidebar';
import { connectDemo, connectDevice } from '../lib/devices';
import { useT } from '../lib/settings';
import './home.css';

export function HomePage() {
  const t = useT();
  const hid = isWebHidSupported();
  const features = [
    { icon: Gauge, k: 'home.f1' },
    { icon: ScanLine, k: 'home.f2' },
    { icon: Activity, k: 'home.f3' },
    { icon: Download, k: 'home.f4' },
    { icon: Lock, k: 'home.f5' },
    { icon: Puzzle, k: 'home.f6' },
  ] as const;

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>{t('home.title')}</h1>
          <p>{t('home.sub')}</p>
          <div className="row wrap" style={{ gap: 10, marginTop: 26 }}>
            <button className="btn primary lg" onClick={connectDevice} disabled={!hid}>
              <Usb size={17} />
              {t('home.connect')}
            </button>
            <button className="btn lg" onClick={connectDemo}>
              {t('home.demo')}
            </button>
          </div>
          {!hid && (
            <div style={{ marginTop: 18, maxWidth: 520 }}>
              <Callout kind="warn">{t('home.unsupported')}</Callout>
            </div>
          )}
        </div>
        <div className="hero-art">
          <MouseGraphic lighting={{ effect: 'spectrum', color: '#5dde89', brightness: 100, speed: 35 }} size={215} />
        </div>
      </section>

      <ol className="card steps" aria-label={t('home.how')}>
        {(['home.step1', 'home.step2', 'home.step3'] as const).map((k, i) => (
          <li key={k}>
            <span className="step-n" aria-hidden>{i + 1}</span>
            <span>{t(k)}</span>
          </li>
        ))}
      </ol>

      <h2>{t('home.features')}</h2>
      <dl className="features">
        {features.map(({ icon: Icon, k }) => (
          <div key={k}>
            <Icon size={18} aria-hidden />
            <dt>{t(`${k}.t` as const)}</dt>
            <dd>{t(`${k}.d` as const)}</dd>
          </div>
        ))}
      </dl>

      <p className="home-foot">
        <a href={REPO_URL} target="_blank" rel="noreferrer">github.com/cankaragoz11/openglide</a>
      </p>
    </div>
  );
}
