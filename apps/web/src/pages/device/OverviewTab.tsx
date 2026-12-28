import { ChevronRight } from 'lucide-react';
import { Card, Callout, hex4 } from '../../components/ui';
import { MouseGraphic } from '../../components/MouseGraphic';
import { href } from '../../lib/router';
import { useDeviceText, useT } from '../../lib/settings';
import type { TabProps } from './DevicePage';

export function OverviewTab({ entry, state, tabs }: TabProps & { tabs: string[] }) {
  const t = useT();
  const say = useDeviceText();
  const { info, capabilities: caps, driver } = entry.device;
  // Read-only drivers may not know the active stage until the DPI button is pressed.
  const dpi = caps.dpi?.readOnly && state.activeStage === undefined ? undefined : state.dpiStages?.[state.activeStage ?? 0];
  const battery = entry.battery;

  const readings: { tab: string; k: string; v?: string | number; unit?: string }[] = [
    { tab: 'performance', k: t('overview.dpi'), v: dpi?.toLocaleString(), unit: 'DPI' },
    { tab: 'performance', k: t('overview.rate'), v: state.pollingRate?.toLocaleString(), unit: 'Hz' },
    caps.profiles
      ? { tab: 'profiles', k: t('overview.profile'), v: (state.activeProfile ?? 0) + 1, unit: `/ ${caps.profiles.count}` }
      : { tab: 'performance', k: t('overview.stages'), v: state.dpiStages?.length },
    {
      tab: '',
      k: t('overview.battery'),
      v: battery?.percent ?? battery?.level,
      unit: battery?.percent !== undefined ? (battery.charging ? `% · ${t('overview.charging')}` : '%') : undefined,
    },
  ];

  return (
    <div className="stack">
      <section className="card device-now">
        <div className="device-art">
          <MouseGraphic lighting={state.lighting} size={150} />
        </div>
        <div className="readings">
          {readings.map(({ tab, k, v, unit }) => {
            const value = (
              <>
                <span className="reading-k">{k}</span>
                <span className="reading-v">
                  {v ?? '—'}
                  {v !== undefined && unit && <small>{unit}</small>}
                </span>
              </>
            );
            return tab && tabs.includes(tab) ? (
              <a key={k} className="reading" href={href(`device/${entry.device.id}/${tab}`)}>
                {value}
                <ChevronRight size={16} aria-hidden />
              </a>
            ) : (
              <div key={k} className="reading">{value}</div>
            );
          })}
        </div>
      </section>

      <Card title={t('overview.details')}>
        <dl className="kv kv-2">
          {[
            [t('overview.model'), info.name],
            [t('overview.vendor'), info.vendor],
            [t('overview.connection'), t(`conn.${info.connection}` as const)],
            [t('overview.storage'), caps.persistent ? t('overview.onMouse') : t('overview.session')],
            [t('overview.firmware'), info.firmware ?? '—'],
            [t('overview.driver'), driver.name],
            [t('overview.protocol'), info.protocol ?? '—'],
            [t('overview.ids'), <span key="ids" className="mono">{hex4(info.vendorId)}:{hex4(info.productId)}</span>],
          ].map(([k, v]) => (
            <div key={String(k)}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {info.notes?.map((note) => <Callout key={note}>{say(note)}</Callout>)}
      {Object.keys(caps).filter((k) => k !== 'persistent' && k !== 'battery').length === 0 && (
        <Callout kind="warn">{t('device.noSettings')}</Callout>
      )}
    </div>
  );
}
