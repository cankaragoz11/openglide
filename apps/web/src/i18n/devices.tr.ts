/**
 * Turkish for the English sentences that come from the drivers and the driver list.
 * Text without an entry stays English; devices.test.ts fails when one is missing.
 */
export const DEVICE_TEXT_TR: Record<string, string> = {
  // Notes
  'Try every screen of the app without a mouse connected.': 'Mouse bağlamadan uygulamanın bütün ekranlarını dene.',
  'This is a virtual device. Nothing is written to real hardware.': 'Bu sanal bir cihaz. Gerçek bir mouse’a hiçbir şey yazılmaz.',
  'Shows device identity and HID collections for diagnostics and support requests.':
    'Tanılama ve destek istekleri için cihazın kimliğini ve HID yapısını gösterir.',
  'No protocol driver is available for this mouse yet. Use the diagnostics tab to help add support.':
    'Bu mouse için henüz sürücü yok. Desteklenmesine yardım etmek için Tanılama sayfasını kullan.',
  'Changes are applied in host mode. If the mouse uses onboard profiles, OpenGlide switches it to host mode first; G HUB can switch it back.':
    'Değişiklikler bilgisayar modunda uygulanır. Mouse dahili profil kullanıyorsa OpenGlide onu önce bilgisayar moduna alır; G HUB ile geri alabilirsin.',
  'Any mouse exposing features 0x2201 and 0x8060/0x8061 should work.':
    '0x2201 ve 0x8060/0x8061 özelliklerini sunan her mouse çalışmalı.',
  'Button assignments are shown read-only.': 'Tuş atamaları gösterilir ama değiştirilemez.',
  'Button assignments are read from the mouse; changing them is not supported by this driver yet.':
    'Tuş atamaları mouse’tan okunur; bu sürücü henüz değiştiremiyor.',
  'The VT9 Pro is read-only. The MT760 can only be changed through its receiver, not over the cable.':
    'VT9 Pro yalnızca okunur. MT760 ise yalnızca alıcısı üzerinden değiştirilebilir, kabloyla değil.',
  'XS Flow is listen-only: OpenGlide follows its DPI button but cannot change settings.':
    'XS Flow yalnızca dinlenir: OpenGlide DPI tuşunu izler ama ayarları değiştiremez.',
  'Settings depend on the model and are read from its driver when it connects.':
    'Ayarlar modele göre değişir, mouse bağlanınca sürücüsünden okunur.',
  'Productivity mice (MX series).': 'Ofis mouse’ları (MX serisi).',
  'Most ZOWIE mice are driverless; settings live on the mouse.': 'Çoğu ZOWIE mouse’u sürücüsüzdür, ayarlar mouse’un üstündedir.',
  'Drivers are listed on each product page.': 'Sürücüler her ürünün kendi sayfasında.',

  // Model lists
  'Supported models': 'Desteklenen modeller',
  'Any USB / 2.4 GHz mouse': 'Her USB / 2,4 GHz mouse',
  'Other HID++ 2.0 mice': 'Diğer HID++ 2.0 mouse’ları',
  'HID++ 2.0 mice incl. onboard profiles': 'Dahili profilliler dahil HID++ 2.0 mouse’ları',
  'Lamzu-based models': 'Lamzu tabanlı modeller',
  'XS, XS Flow 2 Speed, XS Flow (receiver 32c2:0066, also sold as T-Wolf X8)':
    'XS, XS Flow 2 Speed, XS Flow (alıcı 32c2:0066, T-Wolf X8 adıyla da satılır)',
  'A9 family (A9 Plus, A9 Mini +), X1 Pro Max, F1 Ultimate, R1 family': 'A9 ailesi (A9 Plus, A9 Mini +), X1 Pro Max, F1 Ultimate, R1 ailesi',
  'Quasar 3 Ultra 8K (2.4 GHz receiver)': 'Quasar 3 Ultra 8K (2,4 GHz alıcı)',
  'X11 and GearHub-protocol mice': 'X11 ve GearHub protokollü mouse’lar',
  'OP1 8k, XM2 8k, wireless series': 'OP1 8k, XM2 8k, kablosuz seri',
  'HSK Pro / Plus / ACE, Fenrir family, XVI': 'HSK Pro / Plus / ACE, Fenrir ailesi, XVI',
  'Model O / D / I (classic) and newer Glorious-protocol mice': 'Model O / D / I (klasik) ve daha yeni Glorious protokollü mouse’lar',
  'Pulsar-protocol GravaStar mice': 'Pulsar protokollü GravaStar mouse’ları',
  'Incott 8K wireless and supported models': 'Incott 8K kablosuz ve desteklenen modeller',
  'M6, 4K series, Nape Pro': 'M6, 4K serisi, Nape Pro',
  'Atlantis and other Lamzu-protocol mice': 'Atlantis ve Lamzu protokollü diğer mouse’lar',
  'A5 Pro Max, dock and V3-protocol mice': 'A5 Pro Max, dock ve V3 protokollü mouse’lar',
  'Sora (original, V2, V3), TEN family': 'Sora (ilk model, V2, V3), TEN ailesi',
  'Pulsar protocol mice incl. XS1 and Pro series; GravaStar': 'XS1 ve Pro serisi dahil Pulsar protokollü mouse’lar; GravaStar',
  'Dragonfly F2 family': 'Dragonfly F2 ailesi',
  'R1 family (Beken)': 'R1 ailesi (Beken)',
  'Beast X 4K and other WLmouse models': 'Beast X 4K ve diğer WLmouse modelleri',
};

/** Names built from a brand: “Supported Corsair mice”, “AULA mice”. */
const PATTERNS: [RegExp, string][] = [
  [/^Supported (.+) mice$/, 'Desteklenen $1 mouse’ları'],
  [/^Supported (.+) models$/, 'Desteklenen $1 modelleri'],
  [/^(.+) and other supported models$/, '$1 ve desteklenen diğer modeller'],
  [/^(.+) and supported models$/, '$1 ve desteklenen modeller'],
  [/^(.+) mice$/, '$1 mouse’ları'],
];

export function deviceTextTr(text: string): string {
  const exact = DEVICE_TEXT_TR[text];
  if (exact) return exact;
  const hit = PATTERNS.find(([re]) => re.test(text));
  return hit ? text.replace(hit[0], hit[1]) : text;
}
