import { Check, ExternalLink, Globe, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { REPO_URL } from '../components/Sidebar';
import { Callout } from '../components/ui';
import { DRIVER_LINKS, type Platform } from '../data/drivers';
import { useDeviceText, useT } from '../lib/settings';
import './drivers.css';

const PLATFORM_LABEL: Record<Platform, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux', web: 'Web' };

const monogram = (brand: string) =>
  brand
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export function DriversPage() {
  const t = useT();
  const say = useDeviceText();
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<Platform | 'all'>('all');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRIVER_LINKS.filter(
      (d) =>
        (platform === 'all' || d.platforms.includes(platform)) &&
        (!q || `${d.brand} ${d.software}`.toLowerCase().includes(q)),
    );
  }, [query, platform]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1 className="page-title">{t('drivers.title')}</h1>
          <p className="page-sub">{t('drivers.sub')}</p>
        </div>
      </header>

      <div className="row wrap between" style={{ marginBottom: 16 }}>
        <label className="search">
          <Search size={15} />
          <input className="input" placeholder={t('drivers.search')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="row wrap" style={{ gap: 6 }}>
          {(['all', 'windows', 'macos', 'web'] as const).map((p) => (
            <button key={p} className={`chip ${platform === p ? 'on' : ''}`} aria-pressed={platform === p} onClick={() => setPlatform(p)}>
              {p === 'all' ? t('drivers.all') : p === 'web' ? t('drivers.web') : PLATFORM_LABEL[p]}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card empty">{t('drivers.none')}</div>
      ) : (
        <ul className="card driver-list">
          {list.map((d) => (
            <li key={d.brand + d.software}>
              <span className="monogram" style={{ '--brand': d.color } as React.CSSProperties} aria-hidden>
                {monogram(d.brand)}
              </span>
              <div className="driver-name">
                <div className="driver-brand">{d.brand}</div>
                <div className="faint small">{d.software}{d.note && ` · ${say(d.note)}`}</div>
              </div>
              <div className="driver-tags">
                {d.openglide && (
                  <span className="driver-ok">
                    <Check size={14} aria-hidden />
                    {t('drivers.openglide')}
                  </span>
                )}
                <span>{d.platforms.map((p) => PLATFORM_LABEL[p]).join(', ')}</span>
              </div>
              <div className="driver-actions">
                {d.webUrl && d.webUrl !== d.url && (
                  <a className="btn sm ghost" href={d.webUrl} target="_blank" rel="noreferrer noopener">
                    <Globe size={13} />
                    {t('drivers.open')}
                  </a>
                )}
                <a className="btn sm" href={d.url} target="_blank" rel="noreferrer noopener">
                  {t('drivers.download')}
                  <ExternalLink size={13} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: 20 }}>
        <Callout>
          {t('drivers.note')}{' '}
          <a href={`${REPO_URL}/issues/new/choose`} target="_blank" rel="noreferrer">GitHub →</a>
        </Callout>
      </div>
    </>
  );
}
