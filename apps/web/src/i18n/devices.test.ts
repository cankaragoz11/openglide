import { DRIVERS, demoDevices } from '@openglide/core';
import { describe, expect, it } from 'vitest';
import { DRIVER_LINKS } from '../data/drivers';
import { DEVICE_TEXT_TR, deviceTextTr } from './devices.tr';

const devices = [...DRIVERS.flatMap((d) => d.devices), ...demoDevices];
const LEFTOVER = /\b(mice|models|and|other|supported|newer|series|family|receiver|any|incl|classic)\b/i;

describe('Turkish device texts', () => {
  it('has every note of the drivers and the driver list', () => {
    const notes = [...devices.map((d) => d.notes), ...DRIVER_LINKS.map((d) => d.note)].filter((n) => n !== undefined);
    expect(notes.length).toBeGreaterThan(10);
    expect([...new Set(notes)].filter((n) => !(n in DEVICE_TEXT_TR))).toEqual([]);
  });

  it('leaves no English words in the model lists', () => {
    expect(devices.map((d) => deviceTextTr(d.name)).filter((n) => LEFTOVER.test(n))).toEqual([]);
  });

  it('keeps model names as they are', () => {
    expect(deviceTextTr('Viper V3 Pro')).toBe('Viper V3 Pro');
    expect(deviceTextTr('Supported Corsair mice')).toBe('Desteklenen Corsair mouse’ları');
  });
});
