window.__ModuleLoader__.load({
  id: 'dsh-plugin-mecha-theme',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useSyncExternalStore, useCallback, useEffect, useRef, useState } = React;

    const NAMESPACE = 'mecha-theme';
    const STYLE_ID = 'dsh-mecha-theme-styles';
    const STORAGE_KEY = 'dsh-mecha-theme.previous';
    const PANEL_ID = 'mecha-preset-panel';
    const BUILTIN_PREFS = ['light', 'dark', 'system'];
    // One permanent pair of switches governs every entrance-capable theme.
    // Adding a future ceremony only registers its player; the HUD never grows
    // another set of entrance buttons.
    const ENTRANCE_MASTER_KEYS = {
      disabled: 'dsh-mecha-theme.entrance.disabled',
      loop: 'dsh-mecha-theme.entrance.loop',
    };
    const CRYO_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.cryo-entrance.last-date' };
    const OCEAN_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.ocean-entrance.last-date' };
    const EMBER_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.ember-entrance.last-date' };
    const RHEIN_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.rhein-entrance.last-date' };
    const DREAM_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.dream-entrance.last-date' };
    const FUTURE_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.future-entrance.last-date' };
    const SYNTH_ENTRANCE_KEYS = { ...ENTRANCE_MASTER_KEYS, lastDate: 'dsh-mecha-theme.synth-entrance.last-date' };
    // Every beat of the entrance ceremony is stretched uniformly by 30%.
    const CRYO_ENTRANCE_TIME_SCALE = 1.3;
    const stretchCryoTime = (ms) => Math.round(ms * CRYO_ENTRANCE_TIME_SCALE);
    const CRYO_ENTRANCE_TOTAL_MS = stretchCryoTime(4800); // 6240ms
    const CRYO_ENTRANCE_SURGE_AT_MS = stretchCryoTime(1620); // 2106ms
    const CRYO_ENTRANCE_SURGE_OFF_MS = stretchCryoTime(3480); // 4524ms
    const CRYO_ENTRANCE_CLEANUP_MS = stretchCryoTime(5200); // 6760ms
    const OCEAN_ENTRANCE_TOTAL_MS = 6000;
    // The real tide-jelly lamp answers while the ceremony's water veil is
    // dissolving, so its bright bell swell greets the freshly revealed theme.
    const OCEAN_ENTRANCE_SURGE_AT_MS = 3600;
    const OCEAN_ENTRANCE_SURGE_OFF_MS = 6300;
    const OCEAN_ENTRANCE_CLEANUP_MS = 6500;
    // The overlay fades over its final 10%; the hard cleanup is the safety net.
    const EMBER_ENTRANCE_TOTAL_MS = 7200;
    const EMBER_ENTRANCE_CLEANUP_MS = 7400;
    // RHEINMETALL // GATE LOCK: 0-1344ms gates close, 1500-4500ms dark-gold
    // title breathes, 4550-6200ms lock disc turns one full revolution, then
    // 6216-7980ms gates part. Hard cleanup remains the safety net.
    const RHEIN_ENTRANCE_TOTAL_MS = 8400;
    const RHEIN_ENTRANCE_CLEANUP_MS = 8600;
    // AI DREAM // ONEIRIC SYNTHESIS: the neural rosette blooms out of an ink
    // blue dreamfield, the luminous title breathes, then the veil is drawn
    // back as the real dream-iris lamp blooms beside it. Hard cleanup is a
    // safety net for reduced-motion hosts or interrupted timers.
    const DREAM_ENTRANCE_TOTAL_MS = 7600;
    const DREAM_ENTRANCE_SURGE_AT_MS = 5100;
    const DREAM_ENTRANCE_SURGE_OFF_MS = 7600;
    const DREAM_ENTRANCE_CLEANUP_MS = 7900;
    // FUTURE // ORBITAL AEGIS BOOT: 0-1.7s gantry rings unfold and the AEGIS
    // core head compiles; 1.6-5.4s the chrome-cyan title holds while scanlines
    // and orbit ticks sweep; 5.4-7s the holo field wipes away to the live UI.
    const FUTURE_ENTRANCE_TOTAL_MS = 7000;
    const FUTURE_ENTRANCE_CLEANUP_MS = 7300;
    // SYNTH // THUNDER PROTOCOL: 0-1.2s stormfront lightning cracks the violet
    // sky; 1-4.5s the glitching neon title holds under arcing branches;
    // 4.5-7.2s a second thunder wave tears the title apart and fades out.
    const SYNTH_ENTRANCE_TOTAL_MS = 7200;
    const SYNTH_ENTRANCE_CLEANUP_MS = 7600;
    const EMPTY_ENTRANCE_STATE = Object.freeze({ disabled: false, loop: false, locked: false });

    const alpha = (rgb, a) => `rgb(${rgb} / ${a})`;
    const mix = (hex, pct) => `color-mix(in srgb, ${hex} ${pct}%, transparent)`;

    const NEUTRAL = {
      value: 'off', themeId: null, index: '00', code: 'OFF', en: 'Stock Look',
      accent: '#94a3b8', accentHover: '#cbd5e1', accent2: '#64748b', hot: '#e2e8f0',
      accentRgb: '148 163 184', accent2Rgb: '100 116 139', hotRgb: '226 232 240',
      bg0: '#0b1016', bg1: '#111821', bg2: '#18222e', bg3: '#202d3c', overlay: '#2a394b',
      bgRgb: '11 16 22', bg2Rgb: '17 23 31',
      text: '#e2e8f0', text2: '#cbd5e1', text3: '#94a3b8', textMuted: '#64748b', textDim: '#334155',
      ink: '#0b1016', green: '#34d399', red: '#fb7185', amber: '#fbbf24', violet: '#c4b5fd',
      swatches: ['#94a3b8', '#64748b', '#e2e8f0'],
    };

    const CRYO = {
      value: 'cryo', themeId: 'mecha-cryo', index: '01', code: 'CRYO', en: 'Cryo Protocol',
      accent: '#35f2ff', accentHover: '#92f8ff', accent2: '#78a7ff', hot: '#ff4fa3',
      accentRgb: '53 242 255', accent2Rgb: '120 167 255', hotRgb: '255 79 163',
      bg0: '#050a11', bg1: '#09131d', bg2: '#0e1b29', bg3: '#14273a', overlay: '#1b3550',
      bgRgb: '5 10 17', bg2Rgb: '14 27 41',
      text: '#eaf6ff', text2: '#b9d2e6', text3: '#86a4bd', textMuted: '#617d95', textDim: '#30485d',
      ink: '#031017', green: '#3ee6a8', red: '#ff5c78', amber: '#ffd166', violet: '#b08cff',
      border1: 'rgba(120,214,255,0.08)', border2: 'rgba(92,208,255,0.16)',
      border3: 'rgba(82,218,255,0.28)', border4: 'rgba(90,230,255,0.44)',
      codeBg: '#050b13', codeBanner: '#0b1825', codeInline: '#132a3d',
      codeSel: '#123149', codeUnsel: '#08151f', codePlaceholder: '#0d1e2e',
      codeTag: '#0e2233', codeCitation: '#0c2030',
      scroll1: '#142a3c', scroll2: '#21435c', scrollHover1: '#21435c', scrollHover2: '#315d7d',
      swatches: ['#35f2ff', '#78a7ff', '#eaf6ff'],
    };

    const EMBER = {
      value: 'ember', themeId: 'mecha-ember', index: '02', code: 'EMBER', en: 'Ember Protocol',
      accent: '#ff9f2e', accentHover: '#ffc16e', accent2: '#ff6b35', hot: '#ff5f8f',
      accentRgb: '255 159 46', accent2Rgb: '255 107 53', hotRgb: '255 95 143',
      bg0: '#0c0805', bg1: '#130d09', bg2: '#1b120c', bg3: '#261910', overlay: '#39261a',
      bgRgb: '12 8 5', bg2Rgb: '27 18 12',
      text: '#fff1df', text2: '#f0d3b5', text3: '#c0a083', textMuted: '#92775f', textDim: '#523c2d',
      ink: '#1a0d03', green: '#57e6a1', red: '#ff6274', amber: '#ffd166', violet: '#d99bff',
      border1: 'rgba(255,181,103,0.08)', border2: 'rgba(255,166,80,0.16)',
      border3: 'rgba(255,166,64,0.28)', border4: 'rgba(255,178,86,0.44)',
      codeBg: '#0b0704', codeBanner: '#160e09', codeInline: '#2a1a0f',
      codeSel: '#33200f', codeUnsel: '#120b07', codePlaceholder: '#21140c',
      codeTag: '#26170d', codeCitation: '#24160c',
      scroll1: '#332317', scroll2: '#4a3323', scrollHover1: '#4a3220', scrollHover2: '#65462f',
      swatches: ['#ff9f2e', '#ff6b35', '#fff1df'],
    };

    const SYNTH = {
      value: 'synth', themeId: 'mecha-synth', index: '03', code: 'SYNTH', en: 'Synth Protocol',
      accent: '#d96bff', accentHover: '#ec9eff', accent2: '#7c8cff', hot: '#ff5fc8',
      accentRgb: '217 107 255', accent2Rgb: '124 140 255', hotRgb: '255 95 200',
      bg0: '#090611', bg1: '#100a1b', bg2: '#170e26', bg3: '#201434', overlay: '#301e4f',
      bgRgb: '9 6 17', bg2Rgb: '23 14 38',
      text: '#f3ecff', text2: '#d9c8f2', text3: '#ad97cc', textMuted: '#8570a4', textDim: '#483561',
      ink: '#140620', green: '#4ee6b0', red: '#ff5e8a', amber: '#ffc66b', violet: '#b69cff',
      border1: 'rgba(220,150,255,0.09)', border2: 'rgba(220,150,255,0.16)',
      border3: 'rgba(220,150,255,0.28)', border4: 'rgba(220,150,255,0.44)',
      codeBg: '#07040e', codeBanner: '#120b1e', codeInline: '#241538',
      codeSel: '#2b1a42', codeUnsel: '#0e0918', codePlaceholder: '#1b102c',
      codeTag: '#201334', codeCitation: '#1e1230',
      scroll1: '#2d1c47', scroll2: '#432d62', scrollHover1: '#432b60', scrollHover2: '#5c3e82',
      swatches: ['#d96bff', '#7c8cff', '#f3ecff'],
    };

    const RHEINMETALL = {
      value: 'rheinmetall', themeId: 'mecha-rheinmetall', index: '04', code: 'RHEIN', en: 'Rheinmetall', scheme: 'light',
      accent: '#8c6820', accentHover: '#6e5014', accent2: '#58636f', hot: '#a6433a',
      accentRgb: '140 104 32', accent2Rgb: '88 99 111', hotRgb: '166 67 58',
      bg0: '#e5e7e9', bg1: '#edf0f2', bg2: '#f6f7f8', bg3: '#dce0e4', overlay: '#fbfbf8',
      bgRgb: '229 231 233', bg2Rgb: '246 247 248', sidebar: '#e0e4e7',
      text: '#1c232b', text2: '#394450', text3: '#5a6673', textMuted: '#7d8995', textDim: '#acb6c0',
      ink: '#fffaf0', green: '#237a57', red: '#b53b49', amber: '#8f6212', violet: '#6558a8',
      border1: 'rgba(72,82,92,0.09)', border2: 'rgba(92,96,94,0.17)',
      border3: 'rgba(140,104,32,0.34)', border4: 'rgba(140,104,32,0.58)',
      codeBg: '#e2e5e8', codeBanner: '#d8dde1', codeInline: '#ebe4d5',
      codeSel: '#dcd2bc', codeUnsel: '#eceef0', codePlaceholder: '#e1e4e7',
      codeTag: '#e1ddd2', codeCitation: '#dfe3e6',
      scroll1: '#cdd3d8', scroll2: '#b4bdc5', scrollHover1: '#b7c0c8', scrollHover2: '#96a2ad',
      swatches: ['#f2f4f5', '#c5c9cd', '#8c6820'],
    };

    const FUTURE = {
      value: 'future', themeId: 'mecha-future', index: '05', code: 'FUTURE', en: 'Future Mecha', scheme: 'light',
      accent: '#0062e6', accentHover: '#004bb8', accent2: '#009fd8', hot: '#e83e8c',
      accentRgb: '0 98 230', accent2Rgb: '0 159 216', hotRgb: '232 62 140',
      bg0: '#f2f7ff', bg1: '#f9fcff', bg2: '#ffffff', bg3: '#e6f0fb', overlay: '#ffffff',
      bgRgb: '242 247 255', bg2Rgb: '255 255 255', sidebar: '#ebf4ff',
      text: '#0c1b2e', text2: '#2a4160', text3: '#526e90', textMuted: '#7c95b4', textDim: '#b6c9df',
      ink: '#ffffff', green: '#067a58', red: '#c7294e', amber: '#9f6400', violet: '#5256cf',
      border1: 'rgba(0,100,220,0.07)', border2: 'rgba(0,120,255,0.15)',
      border3: 'rgba(0,120,255,0.30)', border4: 'rgba(0,130,255,0.50)',
      codeBg: '#eef6ff', codeBanner: '#e0edfb', codeInline: '#dbeaff',
      codeSel: '#c5deff', codeUnsel: '#f4f9ff', codePlaceholder: '#e8f2fd',
      codeTag: '#ddeeff', codeCitation: '#e6f1ff',
      scroll1: '#d5e6fa', scroll2: '#b1d1f6', scrollHover1: '#b7d6f8', scrollHover2: '#8abbf0',
      swatches: ['#ffffff', '#0062e6', '#009fd8'],
    };

    const OCEAN = {
      value: 'ocean', themeId: 'mecha-ocean', index: '06', code: 'OCEAN', en: 'Oceanism',
      accent: '#3d8bff', accentHover: '#8fbcff', accent2: '#6b7cff', hot: '#7ad7ff',
      accentRgb: '61 139 255', accent2Rgb: '107 124 255', hotRgb: '122 215 255',
      bg0: '#050a1e', bg1: '#08142e', bg2: '#0c1e42', bg3: '#122b5c', overlay: '#183a6e',
      bgRgb: '5 10 30', bg2Rgb: '12 30 66', sidebar: '#071329',
      text: '#eef6ff', text2: '#c3d9ff', text3: '#91b3e8', textMuted: '#6a8bc4', textDim: '#3a548c',
      ink: '#041028', green: '#4f9bff', red: '#8399ff', amber: '#a5c9ff', violet: '#6f7dff',
      border1: 'rgba(112,162,255,0.09)', border2: 'rgba(102,152,255,0.18)',
      border3: 'rgba(92,144,255,0.32)', border4: 'rgba(126,182,255,0.50)',
      codeBg: '#060f24', codeBanner: '#0b1a3a', codeInline: '#132a59',
      codeSel: '#1a3b74', codeUnsel: '#08152f', codePlaceholder: '#0d2148',
      codeTag: '#10264f', codeCitation: '#0c1e40',
      scroll1: '#102650', scroll2: '#234b8f', scrollHover1: '#1d3e78', scrollHover2: '#2e5eae',
      swatches: ['#3d8bff', '#6b7cff', '#eef6ff'],
    };

    const DREAM = {
      value: 'dream', themeId: 'mecha-dream', index: '07', code: 'DREAM', en: 'AI Dream',
      accent: '#68f5d0', accentHover: '#b6ffe9', accent2: '#ffae7a', hot: '#ff7ad4',
      accentRgb: '104 245 208', accent2Rgb: '255 174 122', hotRgb: '255 122 212',
      bg0: '#080b17', bg1: '#0d1122', bg2: '#141a33', bg3: '#1d2545', overlay: '#283058',
      bgRgb: '8 11 23', bg2Rgb: '20 26 51',
      text: '#f7f3ff', text2: '#d9d1f2', text3: '#ada6ce', textMuted: '#817ca4', textDim: '#48456c',
      ink: '#06101a', green: '#68f5d0', red: '#ff7d9e', amber: '#ffc88e', violet: '#c8a9ff',
      border1: 'rgba(138,240,220,0.09)', border2: 'rgba(142,222,220,0.16)',
      border3: 'rgba(150,225,222,0.28)', border4: 'rgba(170,242,232,0.48)',
      codeBg: '#070a15', codeBanner: '#10162b', codeInline: '#1c2342',
      codeSel: '#2a325e', codeUnsel: '#0b0f20', codePlaceholder: '#151b35',
      codeTag: '#1a2240', codeCitation: '#171e3a',
      scroll1: '#1a2142', scroll2: '#303c69', scrollHover1: '#2a355f', scrollHover2: '#41508a',
      swatches: ['#68f5d0', '#ffae7a', '#ff7ad4'],
    };

    const ACTIVE_PRESETS = [CRYO, EMBER, SYNTH, RHEINMETALL, FUTURE, OCEAN, DREAM];
    const PRESET_LIST = [...ACTIVE_PRESETS, NEUTRAL];
    const PRESET_BY_KEY = Object.fromEntries(PRESET_LIST.map((p) => [p.value, p]));

    // Original vector artwork for the CRYO background: dark chamfered armor
    // plates, fine technical engraving and a few travelling energy pulses.
    // It is intentionally drawn in code (not the reference raster) so every
    // seam stays crisp, theme-coloured and lightweight behind the UI.
    const CRYO_ARMOR = {
      panels: [
        'M 0 0 H 560 L 740 150 H 1000 L 840 300 L 680 300 L 520 430 H 300 L 150 290 H 0 Z',
        'M 640 0 H 1150 L 1270 110 L 1460 110 L 1550 0 H 1600 V 290 L 1440 290 L 1310 160 L 1090 160 L 960 250 L 760 250 L 700 120 Z',
        'M 0 350 L 170 350 L 360 530 L 560 530 L 700 660 L 560 700 L 430 700 L 280 540 L 120 540 L 0 460 Z',
        'M 610 720 L 830 520 L 830 470 L 1140 220 L 1340 220 L 1230 350 L 1230 420 L 1040 600 L 870 720 Z',
        'M 1600 360 L 1460 360 L 1250 520 L 1250 590 L 1060 760 L 1240 760 L 1420 600 L 1600 600 Z',
        'M 0 610 L 210 610 L 380 760 L 550 760 L 720 900 L 700 1000 H 0 Z',
        'M 340 1000 L 520 830 L 720 830 L 900 960 L 890 1000 Z',
        'M 900 780 L 1040 640 L 1210 640 L 1290 710 L 1280 810 L 1150 1000 L 920 1000 Z',
        'M 1600 670 L 1450 670 L 1310 790 L 1310 870 L 1170 1000 H 1600 Z',
        'M 870 0 H 1080 L 1170 80 L 1040 170 L 910 170 L 820 90 Z',
      ],
      grooves: [
        'M 150 1000 L 470 720 L 610 720 L 830 520 L 830 470 L 1140 230 L 1320 230',
        'M 235 1000 L 545 720 L 640 720 L 865 520 L 865 475 L 1165 242 L 1320 242',
        'M 0 220 L 190 220 L 385 395 L 570 395 L 690 285 L 860 285',
        'M 0 244 L 180 244 L 375 419 L 558 419 L 680 309 L 850 309',
        'M 590 0 L 720 120 L 970 120 L 1100 20 L 1220 20',
        'M 1230 0 L 1345 112 L 1480 112 L 1600 0',
        'M 1600 315 L 1450 315 L 1240 490 L 1240 555 L 1050 720 L 880 720',
        'M 1600 342 L 1460 342 L 1265 501 L 1265 545 L 1060 705 L 880 705',
        'M 0 560 L 240 560 L 390 690 L 590 690',
        'M 0 586 L 230 586 L 380 716 L 595 716',
        'M 680 1000 L 745 940 L 980 940 L 1125 800 L 1270 800',
        'M 1600 640 L 1420 640 L 1290 760 L 1290 850 L 1130 1000',
        'M 0 840 L 120 840 L 255 960 L 255 1000',
        'M 0 70 L 120 70 L 220 165 L 370 165',
        'M 980 410 L 1220 410 L 1380 260 L 1440 260',
      ],
      fine: [
        'M 60 35 H 190 L 250 90 H 360',
        'M 60 48 H 180 L 235 98 H 330',
        'M 285 110 L 365 110 L 425 170 H 520 L 570 220',
        'M 300 130 L 365 130 L 415 180 H 490',
        'M 40 260 H 150 L 235 345 H 315',
        'M 40 272 H 140 L 220 352 H 292',
        'M 430 330 L 510 330 L 600 240 H 720',
        'M 448 345 L 510 345 L 585 270 H 680',
        'M 680 40 H 810 L 870 100 H 960',
        'M 680 53 H 800 L 850 103 H 930',
        'M 1040 60 L 1110 60 L 1170 100 H 1250',
        'M 1040 74 L 1100 74 L 1148 112 H 1210',
        'M 1380 165 H 1510 L 1545 200 H 1570',
        'M 1380 178 H 1490 L 1525 213 H 1550',
        'M 40 610 H 170 L 260 700 H 350',
        'M 55 626 H 160 L 240 708 H 320',
        'M 900 470 L 1020 350 H 1110 L 1170 290',
        'M 918 480 L 1035 365 H 1095',
        'M 760 600 L 850 510 H 920',
        'M 1330 390 L 1430 390 L 1520 480 H 1560',
        'M 1300 440 L 1380 440 L 1460 520 H 1540',
        'M 1100 640 H 1180 L 1250 570 H 1320',
        'M 70 900 H 180 L 240 960 H 330',
        'M 70 914 H 170 L 220 968 H 300',
        'M 410 860 H 500 L 560 920',
        'M 800 965 H 900',
        'M 816 977 H 910',
        'M 832 989 H 896',
        'M 1330 820 H 1420 L 1490 890 H 1560',
        'M 1330 836 H 1405 L 1460 890 H 1520',
        'M 1470 690 H 1560 L 1600 730',
      ],
      dimFine: [
        'M 60 650 H 130 L 220 736 H 300',
        'M 1350 410 L 1400 410 L 1490 500 H 1560',
        'M 470 70 H 550 L 600 110',
        'M 1200 360 H 1290 L 1340 320',
        'M 250 790 H 330 L 400 850',
        'M 950 880 H 1040 L 1080 840',
        'M 1460 400 H 1520 L 1560 440',
        'M 520 930 H 600 L 650 975',
      ],
      circuits: [
        'M 1130 405 H 1220 L 1280 345 H 1390 L 1430 305',
        'M 340 800 L 405 865 H 520 L 555 900',
        'M 660 150 H 750 L 800 200 H 880',
        'M 1320 720 H 1400 L 1460 780 H 1540',
        'M 420 600 H 520 L 560 640',
        'M 920 140 H 1010 L 1050 180 H 1120',
        'M 1220 900 H 1320 L 1370 950 H 1470',
      ],
      neonCyan: [
        'M 190 1000 L 505 720 L 625 720 L 847 498 L 1150 236 L 1320 236',
        'M 570 395 L 690 285 L 860 285',
        'M 0 560 L 240 560 L 390 690 L 590 690',
        'M 1450 315 L 1240 490 L 1240 555 L 1050 720',
        'M 1600 640 L 1420 640 L 1290 760 L 1290 850 L 1130 1000',
      ],
      neonBlue: [
        'M 590 0 L 720 120 L 970 120 L 1100 20',
        'M 745 940 L 980 940 L 1125 800',
        'M 1345 112 L 1480 112 L 1545 45',
        'M 0 244 L 180 244 L 375 419 L 490 419',
      ],
      pulses: [
        { d: 'M 190 1000 L 505 720 L 625 720 L 847 498 L 1150 236 L 1320 236', cls: '', speed: '17s', delay: '-5s' },
        { d: 'M 570 395 L 690 285 L 860 285', cls: 'armor-pulse--b', speed: '21s', delay: '-10s' },
        { d: 'M 590 0 L 720 120 L 970 120 L 1100 20', cls: 'armor-pulse--c', speed: '25s', delay: '-16s', blue: true },
        { d: 'M 0 560 L 240 560 L 390 690 L 590 690', cls: 'armor-pulse--b armor-pulse--thin', speed: '19s', delay: '-3s' },
        { d: 'M 1450 315 L 1240 490 L 1240 555 L 1050 720', cls: 'armor-pulse--c', speed: '18s', delay: '-8s' },
        { d: 'M 745 940 L 980 940 L 1125 800', cls: 'armor-pulse--b armor-pulse--thin', speed: '23s', delay: '-12s', blue: true },
        { d: 'M 1600 640 L 1420 640 L 1290 760 L 1290 850 L 1130 1000', cls: 'armor-pulse--b armor-pulse--thin', speed: '27s', delay: '-19s' },
        { d: 'M 1345 112 L 1480 112 L 1545 45', cls: 'armor-pulse--b', speed: '22s', delay: '-6s', blue: true },
      ],
      nodes: [
        { x: 505, y: 720, delay: '-1.4s' },
        { x: 625, y: 720, delay: '-2.2s', blue: true },
        { x: 847, y: 498, delay: '-3s' },
        { x: 1150, y: 236, delay: '-3.8s', blue: true },
        { x: 570, y: 395, delay: '-2.5s' },
        { x: 690, y: 285, delay: '-0.9s' },
        { x: 240, y: 560, delay: '-1.8s' },
        { x: 390, y: 690, delay: '-2.8s', blue: true },
        { x: 1450, y: 315, delay: '-4s' },
        { x: 1050, y: 720, delay: '-1.2s' },
        { x: 980, y: 940, delay: '-3.2s', blue: true },
        { x: 1125, y: 800, delay: '-0.4s', blue: true },
        { x: 1420, y: 640, delay: '-2s' },
        { x: 1130, y: 1000, delay: '-3.6s' },
        { x: 1430, y: 305, delay: '-1.1s' },
        { x: 555, y: 900, delay: '-2.7s', blue: true },
        { x: 880, y: 200, delay: '-0.7s' },
        { x: 1540, y: 780, delay: '-3.3s' },
        { x: 560, y: 640, delay: '-2.1s' },
        { x: 1120, y: 180, delay: '-4.2s', blue: true },
        { x: 1470, y: 950, delay: '-1.6s' },
      ],
      dots: [
        [770, 240], [790, 240], [810, 240], [720, 700], [700, 700], [680, 700],
        [1280, 480], [1300, 480], [1320, 480], [1000, 930], [1020, 930], [1040, 930],
        [330, 950], [350, 950], [1360, 830], [1380, 830], [1400, 830], [460, 385],
        [480, 385], [1500, 300], [1520, 300], [680, 385], [700, 385], [1390, 205],
        [1410, 205], [920, 880], [940, 880], [1170, 600], [1190, 600], [500, 465],
      ],
    };

    const zh = {
      'dock.toggle': '打开机甲主题预设',
      'dock.panelLabel': '机甲主题预设切换',
      'dock.eyebrow': 'MECHA SKIN // PRESET BUS',
      'dock.title': '选择涂装预设',
      'dock.current': '当前涂装',
      'dock.live': 'LINKED',
      'dock.status.ready': '已同步',
      'dock.status.syncing': '同步中…',
      'dock.status.loading': '读取预设…',
      'dock.status.readonly': '只读',
      'dock.status.unavailable': '配置不可用',
      'dock.status.error': '保存失败',
      'dock.entrance': '入场动画',
      'dock.entrance.statusDaily': '每日首次',
      'dock.entrance.statusLoop': '无限连播',
      'dock.entrance.statusOff': '已关闭',
      'dock.entrance.enabledBtn': '入场动画 · 开',
      'dock.entrance.disabledBtn': '入场动画 · 关',
      'dock.entrance.loopOffBtn': '无限连播 · 关',
      'dock.entrance.loopOnBtn': '无限连播 · 开',
      'dock.entrance.toggleOnTitle': '每天首次切换到带入场动画的主题时播放；所有主题共用这一个总开关，点击可一次性关闭',
      'dock.entrance.toggleOffTitle': '全部主题的入场动画已关闭，点击重新开启并重置所有主题的当日首次名额',
      'dock.entrance.loopOffTitle': '开启后每次切换到带入场动画的主题都会播放，方便测试',
      'dock.entrance.loopOnTitle': '无限连播已开启：所有主题的入场动画都会重复播放，点击关闭',
      'preset.cryo': '极寒协议',
      'preset.cryo.tag': '枪灰金属 · 冰蓝神经回路',
      'preset.ember': '熔金协议',
      'preset.ember.tag': '碳黑装甲 · 琥珀热能',
      'preset.synth': '幻紫协议',
      'preset.synth.tag': '黑曜石基底 · 电紫霓虹',
      'preset.rheinmetall': '莱茵金属',
      'preset.rheinmetall.tag': '灰白装甲 · 暗金嵌线',
      'preset.future': '未来机甲',
      'preset.future.tag': '亮白外甲 · 苍蓝动力',
      'preset.ocean': '海洋主义',
      'preset.ocean.tag': '钴蓝深渊 · 冰蓝潮汐',
      'preset.dream': 'AI之梦',
      'preset.dream.tag': '极光薄荷 · 神经虹膜',
      'preset.off': '原厂外观',
      'preset.off.tag': '解除涂装 · 恢复原厂主题',
      'settings.title': '机甲主题 · 预设涂装',
      'settings.description': '为界面加载未来机械涂装：金属底材、战术网格、环绕流光与呼吸灯。每套涂装都有独立配色与动态节奏，选择即生效并自动记住你的预设。',
      'settings.badge': 'PRESET ENGINE · 7 UNITS',
      'settings.select': '应用预设',
      'settings.status.ready': '预设已同步',
      'settings.status.syncing': '正在保存预设…',
      'settings.status.loading': '正在读取配置…',
      'settings.status.readonly': '当前配置为只读',
      'settings.status.unavailable': '配置服务暂不可用',
      'settings.status.error': '保存失败，请重试',
      'settings.footer': 'MECHA SKIN // HUD QUICK SWITCH ENABLED',
    };

    const en = {
      'dock.toggle': 'Open mecha theme presets',
      'dock.panelLabel': 'Mecha theme preset switcher',
      'dock.eyebrow': 'MECHA SKIN // PRESET BUS',
      'dock.title': 'Select paint preset',
      'dock.current': 'ACTIVE',
      'dock.live': 'LINKED',
      'dock.status.ready': 'SYNCED',
      'dock.status.syncing': 'SYNCING…',
      'dock.status.loading': 'LOADING…',
      'dock.status.readonly': 'READ ONLY',
      'dock.status.unavailable': 'UNAVAILABLE',
      'dock.status.error': 'SAVE FAILED',
      'dock.entrance': 'ENTRANCE FX',
      'dock.entrance.statusDaily': 'ONCE / DAY',
      'dock.entrance.statusLoop': 'LOOP ON',
      'dock.entrance.statusOff': 'OFF',
      'dock.entrance.enabledBtn': 'Entrance · ON',
      'dock.entrance.disabledBtn': 'Entrance · OFF',
      'dock.entrance.loopOffBtn': 'Loop · OFF',
      'dock.entrance.loopOnBtn': 'Loop · ON',
      'dock.entrance.toggleOnTitle': 'Plays each theme’s entrance on the first switch of the day. One master switch governs every theme; click to disable all of them.',
      'dock.entrance.toggleOffTitle': 'All entrance animations are disabled. Click to re-enable and re-arm today’s first entrance for every theme.',
      'dock.entrance.loopOffTitle': 'When enabled, every switch to an entrance-capable theme plays its entrance animation for easy testing.',
      'dock.entrance.loopOnTitle': 'Infinite replay is on: every entrance-capable theme replays its entrance. Click to turn off.',
      'preset.cryo': 'Cryo Protocol',
      'preset.cryo.tag': 'Gunmetal · Ice-blue circuitry',
      'preset.ember': 'Ember Protocol',
      'preset.ember.tag': 'Carbon armor · Amber heat',
      'preset.synth': 'Synth Protocol',
      'preset.synth.tag': 'Obsidian · Electric violet neon',
      'preset.rheinmetall': 'Rheinmetall',
      'preset.rheinmetall.tag': 'Gray-white armor · Dark-gold inlays',
      'preset.future': 'Future Mecha',
      'preset.future.tag': 'Bright-white armor · Azure kinetics',
      'preset.ocean': 'Oceanism',
      'preset.ocean.tag': 'Cobalt abyss · Ice-blue tide',
      'preset.dream': 'AI Dream',
      'preset.dream.tag': 'Aurora mint · Neural iris',
      'preset.off': 'Stock Appearance',
      'preset.off.tag': 'Remove skin · Restore stock theme',
      'settings.title': 'Mecha Theme · Paint Presets',
      'settings.description': 'Load a futuristic mecha finish: metal plating, tactical grid, flowing perimeter light and a breathing beacon. Each preset has its own palette and motion cadence; changes apply instantly and are remembered.',
      'settings.badge': 'PRESET ENGINE · 7 UNITS',
      'settings.select': 'Apply preset',
      'settings.status.ready': 'Preset synced',
      'settings.status.syncing': 'Saving preset…',
      'settings.status.loading': 'Loading configuration…',
      'settings.status.readonly': 'Configuration is read-only',
      'settings.status.unavailable': 'Configuration service unavailable',
      'settings.status.error': 'Save failed, try again',
      'settings.footer': 'MECHA SKIN // HUD QUICK SWITCH ENABLED',
    };

    function buildTokens(p) {
      return {
        '--dsw-alias-bg-base': p.bg0,
        '--dsw-alias-bg-document-preview': p.bg1,
        '--dsw-alias-bg-document-selection': alpha(p.accentRgb, 0.32),
        '--dsw-alias-bg-presentation-stage': p.bg0,
        '--dsw-alias-label-document-preview': p.text2,
        '--dsw-alias-bg-layer-1': p.bg1,
        '--dsw-alias-bg-layer-2': p.bg2,
        '--dsw-alias-bg-layer-3': p.bg3,
        '--dsw-alias-bg-mask-1': 'rgba(0,0,0,0.56)',
        '--dsw-alias-bg-mask-2': 'rgba(0,0,0,0.24)',
        '--dsw-alias-bg-mask-3': 'rgba(0,0,0,0.5)',
        '--dsw-alias-bg-mask-photo': 'rgba(0,0,0,0.88)',
        '--dsw-alias-bg-mask-drop': `color-mix(in srgb, ${p.bg2} 72%, transparent)`,
        '--dsw-alias-bg-module-platform': p.bg2,
        '--dsw-alias-appearance-selected-fill': alpha(p.accentRgb, 0.16),
        '--dsw-alias-appearance-selected-border': p.accent,
        '--dsw-alias-bg-multi-select': p.bg3,
        '--dsw-alias-bg-overlay': p.overlay,
        '--dsw-alias-bg-skeleton': alpha(p.accentRgb, 0.09),
        '--dsw-alias-border-inverted2': p.border2,
        '--dsw-alias-border-inverted': p.border1,
        '--dsw-alias-border-l1': p.border1,
        '--dsw-alias-border-l2-darkmode-thin': p.border1,
        '--dsw-alias-border-l2': p.border2,
        '--dsw-alias-border-l3': p.border3,
        '--dsw-alias-border-l4': p.border4,
        '--dsw-alias-border-selected': p.accent,
        '--dsw-alias-brand-primary-invert': p.text,
        '--dsw-alias-brand-primary-new-colorprimary-new-color': p.accent,
        '--dsw-alias-brand-primary': p.accent,
        '--dsw-alias-brand-text': p.accent,
        '--dsw-alias-button-contrast-fill': p.text,
        '--dsw-alias-button-elevated-fill': p.bg3,
        '--dsw-alias-button-floating-fill': p.bg2,
        '--dsw-alias-button-floating-hover': p.bg3,
        '--dsw-alias-button-ghost-active-border': p.accent,
        '--dsw-alias-button-ghost-active-fill': alpha(p.accentRgb, 0.14),
        '--dsw-alias-button-ghost-active-hover': alpha(p.accentRgb, 0.2),
        '--dsw-alias-button-info-fill': p.accent,
        '--dsw-alias-button-info-hover': p.accentHover,
        '--dsw-alias-button-primary-dimmed': `color-mix(in srgb, ${p.accent} 35%, ${p.bg2})`,
        '--dsw-alias-button-primary-fill': p.accent,
        '--dsw-alias-button-primary-hover': p.accentHover,
        '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(4,8,12,0.45)',
        '--dsw-alias-button-tool-bar-fill': `color-mix(in srgb, ${p.bg3} 72%, transparent)`,
        '--dsw-alias-button-tool-bar-hover': `color-mix(in srgb, ${p.overlay} 82%, transparent)`,
        '--dsw-alias-card-fill': p.bg2,
        '--dsw-alias-card-fill-hover': p.bg3,
        '--dsw-alias-card-tile-fill': alpha(p.accentRgb, 0.05),
        '--dsw-alias-hovercard-bg': p.bg3,
        '--dsw-alias-hovercard-label-primary': p.text,
        '--dsw-alias-hovercard-label-secondary': p.text2,
        '--dsw-alias-hovercard-label-tertiary': p.text3,
        '--dsw-alias-hovercard-state-done': p.violet,
        '--dsw-alias-hovercard-state-error': p.red,
        '--dsw-alias-illustration-background': p.bg2,
        '--dsw-alias-illustration-backing': p.bg3,
        '--dsw-alias-illustration-detail': p.textMuted,
        '--dsw-alias-illustration-inset': p.bg3,
        '--dsw-alias-illustration-shadow': p.bg3,
        '--dsw-alias-illustration-surface': p.overlay,
        '--dsw-alias-interactive-bg-active': alpha(p.accentRgb, 0.13),
        '--dsw-alias-interactive-bg-hover-accent': alpha(p.accentRgb, 0.22),
        '--dsw-alias-interactive-bg-hover-danger': alpha(p.hotRgb, 0.16),
        '--dsw-alias-interactive-bg-hover-solid': p.bg3,
        '--dsw-alias-interactive-bg-hover': alpha(p.accentRgb, 0.07),
        '--dsw-alias-json-tree-hover': alpha(p.accentRgb, 0.06),
        '--dsw-alias-json-tree-icon': p.text3,
        '--dsw-alias-json-tree-keyword': p.accent,
        '--dsw-alias-json-tree-number': p.accent2,
        '--dsw-alias-json-tree-property': p.accent2,
        '--dsw-alias-json-tree-punctuation': p.text2,
        '--dsw-alias-json-tree-string': p.hot,
        '--dsw-alias-label-caption': p.textMuted,
        '--dsw-alias-label-deep-diving': `color-mix(in srgb, ${p.accent} 55%, ${p.text3})`,
        '--dsw-alias-label-deep-diving-shimmer': p.accentHover,
        '--dsw-alias-label-dimmed': p.textDim,
        '--dsw-alias-label-on-color': p.ink,
        '--dsw-alias-label-primary-bluish': p.text,
        '--dsw-alias-label-primary-dimmed': p.text2,
        '--dsw-alias-label-primary-foreground': p.ink,
        '--dsw-alias-label-primary-inverted': p.ink,
        '--dsw-alias-label-primary': p.text,
        '--dsw-alias-label-secondary': p.text2,
        '--dsw-alias-label-shimmer': 'rgba(255,255,255,0.45)',
        '--dsw-alias-label-tertiary': p.text3,
        '--dsw-alias-link': p.accent,
        '--dsw-alias-markdown-citation': p.codeCitation,
        '--dsw-alias-markdown-code-block-banner': p.codeBanner,
        '--dsw-alias-markdown-code-block': p.codeBg,
        '--dsw-alias-markdown-code-segment-selected': p.codeSel,
        '--dsw-alias-markdown-code-segment-unselected': p.codeUnsel,
        '--dsw-alias-markdown-inline-code': p.codeInline,
        '--dsw-alias-markdown-placeholder': p.codePlaceholder,
        '--dsw-alias-markdown-tag': p.codeTag,
        '--dsw-alias-menu-group-header-fill': `color-mix(in srgb, ${p.bg1} 96%, transparent)`,
        '--dsw-alias-menu-icon': p.text2,
        '--dsw-alias-scrollbar-bg-l1': p.scroll1,
        '--dsw-alias-scrollbar-bg-l2': p.scroll2,
        '--dsw-alias-scrollbar-hover-l1': p.scrollHover1,
        '--dsw-alias-scrollbar-hover-l2': p.scrollHover2,
        '--dsw-alias-settings-card-fill': p.bg2,
        '--dsw-alias-settings-card-stroke': p.border3,
        '--dsw-alias-state-business-primary': p.accent,
        '--dsw-alias-state-business-tertiary': alpha(p.accentRgb, 0.2),
        '--dsw-alias-code-diff-added': mix(p.green, 14),
        '--dsw-alias-code-diff-deleted': mix(p.red, 14),
        '--dsw-alias-file-diff-added-bg': `color-mix(in srgb, ${p.green} 17%, ${p.bg1})`,
        '--dsw-alias-file-diff-added-gutter': `color-mix(in srgb, ${p.green} 10%, ${p.bg0})`,
        '--dsw-alias-file-diff-added-marker': p.green,
        '--dsw-alias-file-diff-deleted-bg': `color-mix(in srgb, ${p.red} 17%, ${p.bg1})`,
        '--dsw-alias-file-diff-deleted-gutter': `color-mix(in srgb, ${p.red} 10%, ${p.bg0})`,
        '--dsw-alias-file-diff-deleted-marker': p.red,
        '--dsw-alias-state-done-primary': p.violet,
        '--dsw-alias-state-error-primary': p.red,
        '--dsw-alias-state-error-secondary': p.red,
        '--dsw-alias-state-idle-primary': p.textMuted,
        '--dsw-alias-state-success-primary': p.green,
        '--dsw-alias-state-success-secondary': p.green,
        '--dsw-alias-state-success-tertiary': mix(p.green, 16),
        '--dsw-alias-state-warn-label': p.amber,
        '--dsw-alias-state-warn-primary': p.amber,
        '--dsw-alias-state-warn-secondary': p.amber,
        '--dsw-alias-state-warn-tertiary': mix(p.amber, 16),
        '--dsw-alias-switch-thumb': p.accent,
        '--dsw-alias-toast-action': p.accent,
        '--dsw-alias-toast-bg': p.overlay,
        '--dsw-alias-toast-label': p.text,
        '--dsw-alias-tooltip-bg': p.overlay,
        '--dsw-alias-tooltip-key-bg': p.bg3,
        '--dsw-alias-tooltip-label': p.text,
        '--dsw-alias-turn-trigger-bg': alpha(p.accentRgb, 0.05),
        '--dsw-alias-turn-trigger-bg-hover': alpha(p.accentRgb, 0.11),
        '--dsw-alias-trajectory-accent': p.accent,
        '--dsw-specific-bubble-highlight': p.bg3,
        '--dsw-specific-bubble': p.bg2,
        '--dsw-specific-file-upload-track': alpha(p.accentRgb, 0.12),
        '--dsw-specific-input-major': p.bg2,
        '--dsw-specific-menu': `color-mix(in srgb, ${p.bg2} 95%, transparent)`,
        '--dsw-specific-selector': p.bg3,
        '--dsw-specific-sidebar-fill': p.sidebar,
        '--dsw-specific-sidebar-nav-item-active-accent': alpha(p.accentRgb, 0.14),
        '--dsw-specific-sidebar-nav-item-active': alpha(p.accentRgb, 0.088),
        '--dsw-specific-tip': p.bg3,
        '--dsw-specific-guide-hero': alpha(p.accentRgb, 0.12),
        '--dsw-specific-login-input': p.bg2,
        '--dsw-specific-sidebar-right-flash': p.accent,
        '--dsw-radius-xs': '2px',
        '--dsw-radius-sm': '3px',
        '--dsw-radius-md': '5px',
        '--dsw-radius-lg': '8px',
        '--dsw-radius-xl': '10px',
        '--dsw-radius-panel': '12px',
      };
    }

    function themeDefinition(p) {
      return { id: p.themeId, colorScheme: p.scheme || 'dark', tokens: buildTokens(p) };
    }

    const CSS = `
html[data-mecha-theme] {
  --mecha-accent: 53 242 255;
  --mecha-accent-2: 120 167 255;
  --mecha-hot: 255 79 163;
  --mecha-selection-fg: #ffffff;
  --mecha-flow-speed: 42s;
  --mecha-line-width: 2px;
  --mecha-breathe-speed: 5.333s;
  --mecha-breath-ease: cubic-bezier(0.37, 0, 0.63, 1);
  --mecha-grid-alpha: 0.055;
  --mecha-grid-glow: 0.14;
  --mecha-grid-glow2: 0.10;
  --mecha-scan-rgb: 255 255 255;
  --mecha-scan-alpha: 0.01;
  --mecha-frame-opacity: 0.94;
}
html[data-mecha-theme="cryo"] {
  --mecha-accent: 53 242 255;
  --mecha-accent-2: 120 167 255;
  --mecha-hot: 255 79 163;
}
html[data-mecha-theme="ember"] {
  --mecha-accent: 255 159 46;
  --mecha-accent-2: 255 107 53;
  --mecha-hot: 255 95 143;
}
html[data-mecha-theme="synth"] {
  --mecha-accent: 217 107 255;
  --mecha-accent-2: 124 140 255;
  --mecha-hot: 255 95 200;
}
html[data-mecha-theme="rheinmetall"] {
  --mecha-accent: 170 128 46;
  --mecha-accent-2: 101 113 127;
  --mecha-hot: 166 67 58;
  --mecha-selection-fg: #16202a;
  --mecha-flow-speed: 60s;
  --mecha-breathe-speed: 7.333s;
  --mecha-grid-alpha: 0.055;
  --mecha-grid-glow: 0.12;
  --mecha-grid-glow2: 0.08;
  --mecha-scan-rgb: 40 52 66;
  --mecha-scan-alpha: 0.03;
}
html[data-mecha-theme="future"] {
  --mecha-accent: 16 126 255;
  --mecha-accent-2: 0 190 255;
  --mecha-hot: 232 62 140;
  --mecha-selection-fg: #071a33;
  --mecha-flow-speed: 16s;
  --mecha-line-width: 3px;
  --mecha-breathe-speed: 3s;
  --mecha-grid-alpha: 0.035;
  --mecha-grid-glow: 0.22;
  --mecha-grid-glow2: 0.18;
  --mecha-scan-rgb: 0 110 220;
  --mecha-scan-alpha: 0.028;
  --mecha-frame-opacity: 1;
}
html[data-mecha-theme="ocean"] {
  --mecha-accent: 61 139 255;
  --mecha-accent-2: 107 124 255;
  --mecha-hot: 122 215 255;
  --mecha-selection-fg: #04122e;
  --mecha-flow-speed: 54s;
  --mecha-breathe-speed: 6.4s;
  --mecha-grid-alpha: 0.028;
  --mecha-grid-glow: 0.09;
  --mecha-grid-glow2: 0.10;
  --mecha-scan-rgb: 100 160 255;
  --mecha-scan-alpha: 0.018;
  --mecha-frame-opacity: 0.96;
}
html[data-mecha-theme] ::selection {
  background: rgb(var(--mecha-accent) / 0.34);
  color: var(--mecha-selection-fg);
}
html[data-mecha-theme] ::-webkit-scrollbar-thumb {
  background-color: rgb(var(--mecha-accent) / 0.28);
}
html[data-mecha-theme] ::-webkit-scrollbar-thumb:hover {
  background-color: rgb(var(--mecha-accent) / 0.5);
}
html[data-mecha-theme] :where([role="dialog"], [role="menu"], [role="listbox"]) {
  border-color: rgb(var(--mecha-accent) / 0.22);
}

.mecha-fx {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
  contain: strict;
}
.mecha-wallpaper {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
  contain: strict;
}
.mecha-wallpaper__armor {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="cryo"] .mecha-wallpaper__armor {
  display: block;
  opacity: var(--mecha-armor-opacity, 0.92);
}
.mecha-wallpaper__ember {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="ember"] .mecha-wallpaper__ember {
  display: block;
  opacity: var(--mecha-ember-opacity, 0.98);
}
.mecha-wallpaper__future {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="future"] .mecha-wallpaper__future {
  display: block;
  opacity: var(--mecha-future-opacity, 0.98);
}
.mecha-wallpaper__rhein {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="rheinmetall"] .mecha-wallpaper__rhein {
  display: block;
  opacity: var(--mecha-rhein-opacity, 0.98);
}
.mecha-wallpaper__synth {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="synth"] .mecha-wallpaper__synth {
  display: block;
  opacity: var(--mecha-synth-opacity, 0.96);
}
.mecha-wallpaper__ocean {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="ocean"] .mecha-wallpaper__ocean {
  display: block;
  opacity: var(--mecha-ocean-opacity, 0.98);
}
.mecha-host-frame {
  isolation: isolate;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(7 13 23 / 0.42) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.16) !important;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(7 13 23 / 0.28) !important;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(7 13 23 / 0.40) !important;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(7 13 23 / 0.46) !important;
}
html[data-mecha-theme="cryo"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(7 13 23 / 0.10) !important;
}
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="cryo"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(11 8 8 / 0.40) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.15) !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(11 8 8 / 0.25) !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(11 8 8 / 0.38) !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(11 8 8 / 0.44) !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(11 8 8 / 0.09) !important;
}
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="ember"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(243 249 255 / 0.56) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.16) !important;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(246 251 255 / 0.34) !important;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(246 251 255 / 0.50) !important;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(246 251 255 / 0.56) !important;
}
html[data-mecha-theme="future"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(247 251 255 / 0.04) !important;
}
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="future"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(232 236 239 / 0.62) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.20) !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(244 246 248 / 0.36) !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(244 246 248 / 0.52) !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(244 246 248 / 0.58) !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(244 246 247 / 0.05) !important;
}
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="rheinmetall"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(9 6 17 / 0.62) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.18) !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(9 6 17 / 0.42) !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(9 6 17 / 0.54) !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(9 6 17 / 0.58) !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(8 5 16 / 0.07) !important;
}
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="synth"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: rgb(5 13 32 / 0.56) !important;
  border-right-color: rgb(var(--mecha-accent) / 0.18) !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(5 15 38 / 0.26) !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(5 15 38 / 0.48) !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(5 15 38 / 0.54) !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: rgb(5 10 30 / 0.04) !important;
}
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="ocean"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}
.mecha-armor-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.mecha-armor-svg--base {
  contain: layout paint style;
}
.mecha-armor-svg--fx {
  pointer-events: none;
  contain: strict;
}
.mecha-armor-svg path,
.mecha-armor-svg circle {
  vector-effect: non-scaling-stroke;
}
.armor-panel {
  stroke: rgb(144 204 255 / 0.10);
  stroke-width: 0.8;
}
.armor-groove {
  fill: none;
  stroke: #01060d;
  stroke-opacity: 0.55;
  stroke-width: 8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.armor-seam {
  fill: none;
  stroke: rgb(144 204 255 / 0.27);
  stroke-width: 1.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.armor-fine {
  fill: none;
  stroke: rgb(150 214 255 / 0.28);
  stroke-width: 0.85;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.armor-fine--dim {
  stroke-opacity: 0.15;
}
.armor-circuit {
  fill: none;
  stroke: rgb(var(--mecha-accent) / 0.36);
  stroke-width: 1;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.armor-neon {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.55;
  will-change: opacity;
  animation: mecha-armor-neon 7.5s ease-in-out infinite;
}
.armor-neon__glow {
  stroke: rgb(var(--mecha-accent) / 0.24);
  stroke-width: 5.5;
}
.armor-neon__core {
  stroke: rgb(var(--mecha-accent) / 0.8);
  stroke-width: 1.5;
}
.armor-neon--blue .armor-neon__glow {
  stroke: rgb(var(--mecha-accent-2) / 0.22);
}
.armor-neon--blue .armor-neon__core {
  stroke: rgb(var(--mecha-accent-2) / 0.85);
}
.armor-pulse {
  fill: none;
  stroke: rgb(165 248 255 / 0.95);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 8 92;
  animation: mecha-armor-pulse var(--armor-speed, 20s) linear infinite;
  animation-delay: var(--armor-delay, 0s);
}
.armor-pulse--b {
  stroke-dasharray: 5 95;
  stroke: rgb(230 252 255 / 0.95);
}
.armor-pulse--c {
  stroke-dasharray: 11 89;
}
.armor-pulse--thin {
  stroke-width: 1.5;
}
.armor-pulse--blue {
  stroke: rgb(160 202 255 / 0.95);
}
.armor-node {
  fill: rgb(var(--mecha-accent) / 0.85);
  opacity: 0.35;
  animation: mecha-armor-node 4.8s ease-in-out infinite;
  animation-delay: var(--armor-delay, 0s);
}
.armor-node--blue {
  fill: rgb(var(--mecha-accent-2) / 0.9);
}
.armor-dot {
  fill: rgb(150 210 255 / 0.4);
}
.mecha-ember-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.mecha-ember-svg--base {
  contain: layout paint style;
}
.mecha-ember-svg--fx {
  pointer-events: none;
  contain: strict;
}
.ember-honey-inner {
  fill: none;
  stroke: #d7b18d;
  stroke-opacity: 0.16;
  stroke-width: 1.05;
  stroke-linejoin: round;
}
.ember-honey-seam {
  fill: none;
  stroke: #080708;
  stroke-width: 10.5;
  stroke-linejoin: round;
}
.ember-honey-rail {
  fill: none;
  stroke: #373232;
  stroke-width: 6.2;
  stroke-linejoin: round;
}
.ember-honey-trim {
  fill: none;
  stroke: #8e5d3a;
  stroke-width: 1.9;
  stroke-linejoin: round;
}
.ember-honey-copper {
  fill: none;
  stroke: #b47d54;
  stroke-width: 0.72;
  stroke-linejoin: round;
}
.ember-rivet-ring {
  fill: #121011;
  stroke: #6b4e39;
  stroke-width: 0.85;
}
.ember-rivet-cap {
  fill: #8f6442;
}
.ember-rivet-core {
  fill: #dca66d;
}
.ember-flow__glow,
.ember-flow__core {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: var(--ember-dash, 7 93);
  animation: mecha-ember-flow var(--ember-speed, 26s) linear infinite;
  animation-delay: var(--ember-delay, 0s);
  animation-direction: var(--ember-dir, normal);
}
.ember-flow__glow {
  stroke: rgb(255 100 32 / 0.38);
  stroke-width: 8.5;
}
.ember-flow__core {
  stroke: rgb(255 198 112 / 0.98);
  stroke-width: 2.6;
}
.ember-flow--deep .ember-flow__glow {
  stroke: rgb(255 78 22 / 0.38);
}
.ember-flow--deep .ember-flow__core {
  stroke: rgb(255 128 56 / 0.98);
}
.ember-flow--gold .ember-flow__glow {
  stroke: rgb(255 136 38 / 0.34);
}
.ember-flow--gold .ember-flow__core {
  stroke: rgb(255 224 148 / 1);
}
.ember-flow--soft .ember-flow__glow {
  stroke: rgb(255 96 30 / 0.27);
}
.ember-flow--soft .ember-flow__core {
  stroke: rgb(255 170 86 / 0.9);
}
.ember-node {
  opacity: 0.3;
  animation: mecha-ember-node 5.8s var(--mecha-breath-ease) infinite;
  animation-delay: var(--ember-delay, 0s);
}
.ember-node__halo {
  fill: rgb(255 124 48 / 0.32);
}
.ember-node__core {
  fill: rgb(255 208 128 / 0.96);
}
/* SYNTH // VIOLET PROTOCOL: four parallel PCB bus traces connect the
   lower-left and upper-right through a horizontal mid-screen corridor.
   Static traces, fine branches, pads and terminals stay in the base SVG;
   only the four synchronized violet surges animate in the contained fx SVG. */
.mecha-synth-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.mecha-synth-svg--base {
  contain: layout paint style;
}
.mecha-synth-svg--fx {
  pointer-events: none;
  contain: strict;
}
.synth-trace-glow {
  fill: none;
  stroke: #8d4dff;
  stroke-opacity: 0.14;
  stroke-width: 9;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.synth-trace-bed {
  fill: none;
  stroke: #080310;
  stroke-opacity: 0.62;
  stroke-width: 4.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.synth-trace {
  fill: none;
  stroke: url(#mechaSynthBus);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.synth-trace-core {
  fill: none;
  stroke: #f6e8ff;
  stroke-opacity: 0.44;
  stroke-width: 0.72;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.synth-tail {
  fill: none;
  stroke: #b777ff;
  stroke-opacity: 0.62;
  stroke-width: 1.6;
  stroke-linecap: round;
}
.synth-branch {
  fill: none;
  stroke: #a56cf2;
  stroke-opacity: 0.54;
  stroke-width: 1.05;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.synth-branch--soft {
  stroke: #7c5bc4;
  stroke-opacity: 0.46;
}
.synth-pad-outer {
  fill: #090611;
  stroke: #b67cff;
  stroke-opacity: 0.8;
  stroke-width: 1.1;
}
.synth-pad-inner {
  fill: #eed9ff;
  fill-opacity: 0.9;
}
.synth-terminal-outer {
  fill: #0a0612;
  stroke: #d49aff;
  stroke-opacity: 0.9;
  stroke-width: 1.4;
}
.synth-terminal-core {
  fill: #e3b4ff;
  fill-opacity: 0.94;
}
.synth-via-ring {
  fill: none;
  stroke: #c18cff;
  stroke-opacity: 0.76;
  stroke-width: 1.3;
}
.synth-via-core {
  fill: #f0d6ff;
  fill-opacity: 0.9;
}
.synth-sync-ring {
  fill: #090611;
  stroke: #d6a0ff;
  stroke-opacity: 0.66;
  stroke-width: 1.25;
}
.synth-sync-core {
  fill: #f2dcff;
  fill-opacity: 0.92;
}
.synth-tag {
  fill: #c593ff;
  fill-opacity: 0.5;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 2.6px;
}
.synth-pulse {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: var(--synth-dash);
  animation: mecha-synth-flow 10s linear infinite;
  will-change: stroke-dashoffset, opacity;
}
.synth-pulse--halo {
  stroke: #9d55ff;
  stroke-opacity: 0.24;
  stroke-width: 12;
}
.synth-pulse--beam {
  stroke: #d286ff;
  stroke-opacity: 0.84;
  stroke-width: 4.6;
}
.synth-pulse--core {
  stroke: #fff2ff;
  stroke-opacity: 0.96;
  stroke-width: 1.8;
}
@keyframes mecha-synth-flow {
  0% { stroke-dashoffset: 20; opacity: 0; }
  4% { opacity: 1; }
  44% { opacity: 1; }
  52% { stroke-dashoffset: -100; opacity: 0; }
  100% { stroke-dashoffset: -100; opacity: 0; }
}
/* FUTURE // ORBITAL AEGIS: light orbital gantry, chrome wing blades and a
   diagonal mag-rail. The static drawing is isolated in its own SVG; only the
   radar sweep, orbit beacons, core pulse and rail packets animate. */
.mecha-future-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.mecha-future-svg--base {
  contain: layout paint style;
}
.mecha-future-svg--fx {
  pointer-events: none;
  contain: strict;
}
.future-orbit-disc { fill: url(#mechaFutureOrbitGlow); }
.future-orbit-hatch { fill: url(#mechaFutureHatch); opacity: 0.62; }
.future-orbit-arc {
  fill: none;
  stroke: #0a72dc;
  stroke-linecap: round;
}
.future-orbit-arc--major { stroke-width: 2.4; stroke-opacity: 0.70; }
.future-orbit-arc--minor { stroke-width: 1.4; stroke-opacity: 0.48; }
.future-orbit-arc--fine { stroke-width: 1.1; stroke-opacity: 0.32; }
.future-orbit-arc--bright { stroke: #0084e8; stroke-width: 3; stroke-opacity: 0.86; }
.future-orbit-arc--hot { stroke: #e33a87; stroke-width: 2.6; stroke-opacity: 0.9; }
.future-orbit-ring { fill: none; }
.future-orbit-ring--dash {
  stroke: #147fe6;
  stroke-width: 1.3;
  stroke-opacity: 0.58;
  stroke-dasharray: 2 11;
}
.future-orbit-ring--thin { stroke: #1f84e8; stroke-width: 1.2; stroke-opacity: 0.42; }
.future-orbit-tick { stroke: #0d76e2; stroke-linecap: round; }
.future-orbit-tick--major { stroke-width: 1.6; stroke-opacity: 0.62; }
.future-orbit-tick--minor { stroke-width: 1.1; stroke-opacity: 0.38; }
.future-orbit-node { fill: #0b7ce8; fill-opacity: 0.78; }
.future-orbit-node--hot { fill: #e33a87; fill-opacity: 0.94; }
.future-orbit-cross {
  fill: none;
  stroke: #1a7fe2;
  stroke-width: 1.2;
  stroke-opacity: 0.38;
  stroke-dasharray: 8 8;
}
.future-rail__bed {
  fill: #ffffff;
  fill-opacity: 0.64;
  stroke: #2584e8;
  stroke-opacity: 0.52;
  stroke-width: 1.3;
}
.future-rail__plate {
  fill: #f7fbff;
  fill-opacity: 0.68;
  stroke: #2c8be8;
  stroke-opacity: 0.46;
  stroke-width: 1.1;
}
.future-rail__plate--alt { fill: #cfe6ff; fill-opacity: 0.62; }
.future-rail__groove {
  fill: none;
  stroke: #1582ea;
  stroke-opacity: 0.44;
  stroke-width: 1.1;
}
.future-rail__trace {
  fill: none;
  stroke: #006ee8;
  stroke-opacity: 0.74;
  stroke-width: 1.5;
  stroke-dasharray: 3 9;
}
.future-rail__bolt { fill: #187ee6; fill-opacity: 0.68; }
.future-blade {
  stroke: #147fe8;
  stroke-opacity: 0.58;
  stroke-width: 1.35;
}
.future-blade--a { fill: url(#mechaFutureBladeA); }
.future-blade--b { fill: url(#mechaFutureBladeB); }
.future-blade--c { fill: url(#mechaFutureBladeC); }
.future-blade__rim {
  fill: none;
  stroke: #ffffff;
  stroke-opacity: 0.95;
  stroke-width: 1.6;
  stroke-linecap: round;
}
.future-blade__rim--blue { stroke: #1fa4ff; stroke-opacity: 0.32; stroke-width: 1.1; }
.future-mark {
  fill: #0c5fb8;
  fill-opacity: 0.6;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 2.2px;
}
.future-mark--title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3.4px;
  fill-opacity: 0.72;
}
.future-mark--hot { fill: #cc2d79; fill-opacity: 0.82; }
.future-fx__sweep {
  fill: url(#mechaFutureSweep);
  transform-box: view-box;
  transform-origin: 1150px 395px;
  will-change: transform;
  animation: mecha-future-spin 42s linear infinite;
}
.future-fx__sweep-line {
  fill: none;
  stroke: #0b86f2;
  stroke-opacity: 0.62;
  stroke-width: 1.8;
}
.future-fx__orbit {
  transform-box: view-box;
  transform-origin: 1150px 395px;
  will-change: transform;
}
.future-fx__orbit--outer { animation: mecha-future-spin 26s linear infinite; }
.future-fx__orbit--inner { animation: mecha-future-spin 18s linear infinite reverse; }
.future-fx__beacon {
  animation: mecha-future-beacon 3.8s var(--mecha-breath-ease) infinite;
  animation-delay: var(--future-delay, 0s);
}
.future-fx__beacon-halo { fill: #19a6ff; fill-opacity: 0.24; }
.future-fx__beacon-ring {
  fill: none;
  stroke: #0888f2;
  stroke-opacity: 0.85;
  stroke-width: 1.4;
}
.future-fx__beacon-core { fill: #0572e8; }
.future-fx__beacon-spark { fill: #f2fdff; }
.future-fx__packet {
  fill: none;
  stroke: #007ef0;
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-dasharray: var(--future-dash, 7 93);
  animation: mecha-future-packet var(--future-speed, 9s) linear infinite;
  animation-delay: var(--future-delay, 0s);
  animation-direction: var(--future-dir, normal);
}
.future-fx__packet--glow {
  stroke: #38b4ff;
  stroke-opacity: 0.44;
  stroke-width: 8.5;
}
.future-fx__packet--soft { stroke: #1b98f7; stroke-opacity: 0.8; }
.future-fx__packet--hot { stroke: #e33a87; stroke-opacity: 0.92; }
.future-fx__core {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-future-core 4.8s var(--mecha-breath-ease) infinite;
}
.future-fx__core-outer {
  fill: none;
  stroke: #0578e8;
  stroke-opacity: 0.82;
  stroke-width: 1.8;
}
.future-fx__core-inner {
  fill: #0d93ff;
  fill-opacity: 0.36;
  stroke: #0a86ed;
  stroke-opacity: 0.84;
  stroke-width: 1.2;
}
.future-fx__core-dot {
  fill: #f6fdff;
  stroke: #0578e8;
  stroke-opacity: 0.85;
  stroke-width: 1.3;
}
.future-fx__core-tick {
  fill: none;
  stroke: #0b7eea;
  stroke-opacity: 0.78;
  stroke-width: 1.4;
}
.future-fx__core-hot { fill: #e33a87; fill-opacity: 0.95; }
/* FUTURE // AEGIS HELM — pure line-art wireframe mecha head (no fills or color blocks). */
.future-head__aura {
  fill: none;
  stroke: #1682ea;
  stroke-width: 1.1;
  stroke-opacity: 0.52;
  stroke-dasharray: 2.5 11;
  stroke-linecap: round;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.3;
  animation: mecha-future-head-aura var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
  will-change: opacity, transform;
}
.future-head__breath-ring {
  fill: none;
  stroke: #2b9bf2;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-dasharray: 18 9 3 9;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: mecha-future-head-breath-ring var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
  will-change: opacity, transform;
}
.future-head__breath-ring--b {
  stroke-width: 1.2;
  stroke-dasharray: 2.5 8;
  animation-delay: calc(var(--mecha-breathe-speed, 3s) * -0.16);
}
.future-head__orbit {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform;
}
.future-head__orbit--outer { animation: mecha-future-spin 78s linear infinite; }
.future-head__orbit--inner { animation: mecha-future-spin 54s linear infinite reverse; }
.future-head__ring { fill: none; stroke: #1682ea; }
.future-head__ring--thin { stroke-width: 1.2; stroke-opacity: 0.42; }
.future-head__ring--dash { stroke-width: 1.2; stroke-opacity: 0.5; stroke-dasharray: 2.5 9; }
.future-head__ring--arc { stroke-width: 2; stroke-opacity: 0.72; stroke-linecap: round; }
.future-head__ring--fine { stroke-width: 1; stroke-opacity: 0.4; stroke-linecap: round; }
.future-head__ring--arc-hot { stroke: #e33a87; stroke-width: 1.8; stroke-opacity: 0.84; stroke-linecap: round; }
.future-head__tick { fill: none; stroke: #137ee8; stroke-width: 1.2; stroke-opacity: 0.55; stroke-linecap: round; }
.future-head__ring-node { fill: none; stroke: #137ee8; stroke-width: 1.15; }
.future-head__ring-node--hot { fill: none; stroke: #e33a87; stroke-width: 1.3; }
.future-head__lift {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-future-head-lift var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
  will-change: transform;
}
.future-head__shell,
.future-head__silver,
.future-head__blue,
.future-head__deep,
.future-head__seam,
.future-head__visor,
.future-head__eye,
.future-head__eye-core,
.future-head__eye-lid,
.future-head__gem,
.future-head__hot,
.future-head__node,
.future-head__vent,
.future-head__grille,
.future-head__tip { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.future-head__shell { stroke: #147ce4; stroke-opacity: 0.95; stroke-width: 1.85; }
.future-head__silver { stroke: #369bf2; stroke-opacity: 0.88; stroke-width: 1.45; }
.future-head__blue { stroke: #6fc4ff; stroke-opacity: 0.78; stroke-width: 1.15; }
.future-head__deep { stroke: #1175dd; stroke-opacity: 0.86; stroke-width: 1.35; }
.future-head__seam { fill: none; stroke: #2a88e6; stroke-opacity: 0.58; stroke-width: 1; }
.future-head__seam--bright { stroke: #78ccff; stroke-opacity: 0.88; stroke-width: 1.1; }
.future-head__visor { stroke: #137fe9; stroke-opacity: 0.95; stroke-width: 1.85; }
.future-head__eye { stroke: #2ba9f3; stroke-opacity: 0.86; stroke-width: 1.25; }
.future-head__eye-core { stroke: #92e3ff; stroke-opacity: 0.9; stroke-width: 1.1; }
.future-head__eye-lid { stroke: #7ed6ff; stroke-opacity: 0.65; stroke-width: 1.1; }
.future-head__eyes {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-future-head-eyes var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
  will-change: opacity, transform;
}
.future-head__gem { stroke: #e33a87; stroke-opacity: 0.92; stroke-width: 1.35; }
.future-head__hot { stroke: #e33a87; stroke-opacity: 0.88; stroke-width: 1.25; }
.future-head__node { stroke: #137ee8; stroke-width: 1.15; }
.future-head__vent { stroke: #3e9eef; stroke-opacity: 0.75; stroke-width: 1.05; }
.future-head__grille { stroke: #5cbbf6; stroke-opacity: 0.72; stroke-width: 1.45; }
.future-head__tip {
  stroke: #2a9df3;
  stroke-width: 1.5;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.62;
  animation: mecha-future-head-tip var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
}
.future-head__pulse {
  pointer-events: none;
  fill: none;
  animation-duration: var(--mecha-breathe-speed, 3s);
  animation-timing-function: var(--mecha-breath-ease);
  animation-iteration-count: infinite;
}
.future-head__pulse--eye {
  stroke: #58cfff;
  stroke-width: 1.4;
  stroke-dasharray: 4 6;
  stroke-linecap: round;
  opacity: 0.2;
  animation-name: mecha-future-head-eye;
}
.future-head__pulse--core {
  stroke: #7fe1ff;
  stroke-width: 1.3;
  stroke-linecap: round;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.3;
  animation-name: mecha-future-head-core;
  will-change: opacity, transform;
}
.future-head__pulse--flare {
  fill: none;
  stroke: #8ae2ff;
  stroke-width: 1.8;
  stroke-linecap: round;
  opacity: 0.18;
  animation-name: mecha-future-head-flare;
  will-change: opacity;
}
.future-head__pulse--gem {
  stroke: #e33a87;
  stroke-width: 1.4;
  stroke-dasharray: 3 4;
  stroke-linecap: round;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.2;
  animation-name: mecha-future-head-gem;
  will-change: opacity, transform;
}
.future-head__pulse--chest {
  stroke: #e33a87;
  stroke-width: 1.4;
  stroke-dasharray: 3 4;
  stroke-linecap: round;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.2;
  animation-name: mecha-future-head-chest;
  will-change: opacity, transform;
}
.future-head__pulse--vent {
  fill: none;
  stroke: #56c8ff;
  stroke-width: 1.5;
  stroke-linecap: round;
  opacity: 0.2;
  animation-name: mecha-future-head-vent;
  will-change: opacity;
}
@keyframes mecha-future-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes mecha-future-packet {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -100; }
}
@keyframes mecha-future-beacon {
  0%, 100% { opacity: 0.38; }
  50% { opacity: 1; }
}
@keyframes mecha-future-core {
  0%, 100% { opacity: 0.8; transform: scale(0.94); }
  50% { opacity: 1; transform: scale(1.06); }
}
@keyframes mecha-future-head-aura {
  0%, 100% { opacity: 0.26; transform: scale(0.9); }
  50% { opacity: 0.96; transform: scale(1.08); }
}
@keyframes mecha-future-head-lift {
  0%, 100% { transform: translateY(1px) scale(0.99); }
  50% { transform: translateY(-3.4px) scale(1.02); }
}
@keyframes mecha-future-head-breath-ring {
  0% { opacity: 0; transform: scale(0.82); }
  28% { opacity: 0.72; }
  100% { opacity: 0; transform: scale(1.22); }
}
@keyframes mecha-future-head-eyes {
  0%, 100% { opacity: 0.64; transform: scale(0.98); }
  50% { opacity: 1; transform: scale(1.03); }
}
@keyframes mecha-future-head-eye {
  0%, 100% { opacity: 0.16; }
  50% { opacity: 1; }
}
@keyframes mecha-future-head-core {
  0%, 100% { opacity: 0.24; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.25); }
}
@keyframes mecha-future-head-flare {
  0%, 100% { opacity: 0.18; }
  50% { opacity: 1; }
}
@keyframes mecha-future-head-gem {
  0%, 100% { opacity: 0.16; transform: scale(0.72); }
  50% { opacity: 1; transform: scale(1.28); }
}
@keyframes mecha-future-head-chest {
  0%, 100% { opacity: 0.16; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.16); }
}
@keyframes mecha-future-head-vent {
  0%, 100% { opacity: 0.14; }
  50% { opacity: 0.95; }
}
@keyframes mecha-future-head-tip {
  0%, 100% { opacity: 0.35; transform: scale(0.82); }
  50% { opacity: 1; transform: scale(1.22); }
}
/* RHEINMETALL // GYRO-RING 04 — rotating gimbal shells with concentric orbital tracks */
.mecha-rhein-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.mecha-rhein-svg--base { contain: layout paint style; }
.mecha-rhein-svg--fx { pointer-events: none; contain: strict; }
.rhein-mark {
  fill: #3e4953;
  fill-opacity: 0.5;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 2.3px;
}
.rhein-mark--title {
  fill: #26313a;
  fill-opacity: 0.62;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3.2px;
}
.rhein-mark--gold { fill: #7e5c1f; fill-opacity: 0.74; }
.rhein-bracket { fill: none; stroke: #8c6820; stroke-opacity: 0.55; stroke-width: 1.5; }
.rhein-axis { fill: none; stroke: #42505d; stroke-opacity: 0.24; stroke-width: 1.1; stroke-dasharray: 2 7; }
.rhein-axis-mark { fill: #8c6820; fill-opacity: 0.6; }
.rhein-measure { fill: none; stroke: #4d5c69; stroke-opacity: 0.2; stroke-width: 1; stroke-dasharray: 2 12; }
.rhein-measure--gold { stroke: #8c6820; stroke-opacity: 0.28; stroke-dasharray: 1 18; }
.rhein-gear-tick { stroke: #35414c; stroke-opacity: 0.46; stroke-width: 1.25; stroke-linecap: round; }
.rhein-gear-tick--major { stroke: #8c6820; stroke-opacity: 0.7; stroke-width: 2.1; }
.rhein-ring__ghost { fill: none; stroke: #172028; stroke-opacity: 0.13; stroke-width: 44; }
.rhein-ring__halo { fill: none; stroke: #bb944d; stroke-opacity: 0.17; stroke-width: 28; }
.rhein-ring__band { fill: none; stroke: url(#mechaRheinSteelBand); stroke-width: 36; }
.rhein-ring__edge { fill: none; stroke: #1c242b; stroke-opacity: 0.88; stroke-width: 2.2; }
.rhein-ring__bevel { fill: none; stroke: #f3f5f6; stroke-opacity: 0.42; stroke-width: 1.5; }
.rhein-ring__bevel--dim { stroke-opacity: 0.24; }
.rhein-ring__band-mark { fill: none; stroke: #f6e3bb; stroke-opacity: 0.32; stroke-width: 1.3; }
.rhein-ring__channel { fill: none; stroke: #161c22; stroke-opacity: 0.92; stroke-width: 24; }
.rhein-ring__channel-wall { fill: none; stroke: url(#mechaRheinSteelDark); stroke-width: 18; }
.rhein-ring__brass-track { fill: none; stroke: url(#mechaRheinBrass); stroke-width: 3.2; }
.rhein-ring__brass-hairline { fill: none; stroke: #f1d9a4; stroke-opacity: 0.45; stroke-width: 1; }
.rhein-ring__inner-bezel { fill: none; stroke: url(#mechaRheinSteelDark); stroke-width: 28; }
.rhein-ring__inner-bevel { fill: none; stroke: #eef1f4; stroke-opacity: 0.32; stroke-width: 1.5; }
.rhein-ring__lens { fill: url(#mechaRheinDish); }
.rhein-ring__lens-edge { fill: none; stroke: #141b21; stroke-opacity: 0.9; stroke-width: 3; }
.rhein-ring__lens-shadow { fill: none; stroke: #10161b; stroke-opacity: 0.26; stroke-width: 14; }
.rhein-ring__lens-hairline { fill: none; stroke: #8c6820; stroke-opacity: 0.55; stroke-width: 1.2; }
.rhein-ring__bolt { fill: #151c22; stroke: #cfd5da; stroke-opacity: 0.72; stroke-width: 1.15; }
.rhein-gauge-tick { stroke: #2f3942; stroke-opacity: 0.45; stroke-width: 1.15; stroke-linecap: round; }
.rhein-gauge-tick--major { stroke: #8c6820; stroke-opacity: 0.78; stroke-width: 1.9; }
.rhein-lens__ring { fill: none; stroke: #34414c; stroke-opacity: 0.24; stroke-width: 1.1; }
.rhein-lens__ring--outer { stroke: #3a4956; stroke-opacity: 0.3; stroke-width: 1.4; }
.rhein-lens__ring--dash { stroke: #8c6820; stroke-opacity: 0.44; stroke-dasharray: 6 8 2 8 14 8; }
.rhein-lens__ring--thin { stroke-opacity: 0.2; stroke-width: 1; }
.rhein-hub__rim { fill: none; stroke: #8c6820; stroke-opacity: 0.42; stroke-width: 1.1; }
.rhein-hub__body { fill: url(#mechaRheinHub); stroke: url(#mechaRheinBrass); stroke-width: 2.2; }
.rhein-hub__diamond { fill: #e2c17c; stroke: #5d4316; stroke-width: 0.8; }
.rhein-hub__dot { fill: #fff6de; }
.rhein-hub__index { fill: #f2d494; stroke: #7e5b20; stroke-width: 0.9; }
.rhein-shell {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform;
  animation: mecha-rhein-rotor var(--rhein-shell-speed, 80s) linear infinite;
}
.rhein-shell--reverse { animation-direction: reverse; }
/* RHEINMETALL // two counter-rotating circular orbit rings beyond the gyro ring */
.rhein-frame-orbit {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform;
  animation: mecha-rhein-rotor var(--rhein-frame-speed, 124s) linear infinite;
  animation-delay: var(--rhein-frame-delay, 0s);
}
.rhein-frame-orbit--reverse { animation-direction: reverse; }
.rhein-frame__halo,
.rhein-frame__glow,
.rhein-frame__core,
.rhein-frame__corner,
.rhein-frame__segments,
.rhein-frame__tick {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.rhein-frame--outer .rhein-frame__halo { stroke: rgb(164 119 44 / 0.16); stroke-width: 10; }
.rhein-frame--outer .rhein-frame__glow { stroke: rgb(190 146 68 / 0.22); stroke-width: 4.6; }
.rhein-frame--outer .rhein-frame__core { stroke: url(#mechaRheinFrameGoldFx); stroke-width: 1.65; }
.rhein-frame--outer .rhein-frame__corner { stroke: #d4ac63; stroke-opacity: 0.78; stroke-width: 2.9; }
.rhein-frame--outer .rhein-frame__segments {
  stroke: #f6e2ae;
  stroke-opacity: 0.62;
  stroke-width: 2.2;
  stroke-dasharray: 11 5 2 4 16 62;
}
.rhein-frame--outer .rhein-frame__tick { stroke: #8a6524; stroke-opacity: 0.48; stroke-width: 1.25; }
.rhein-frame--outer .rhein-frame__node { fill: #f4dfab; stroke: #7a5a20; stroke-width: 1; stroke-linejoin: round; }
.rhein-frame--inner .rhein-frame__halo { stroke: rgb(58 79 99 / 0.15); stroke-width: 8.5; }
.rhein-frame--inner .rhein-frame__glow { stroke: rgb(83 110 134 / 0.24); stroke-width: 4.1; }
.rhein-frame--inner .rhein-frame__core { stroke: url(#mechaRheinFrameSteelFx); stroke-width: 1.45; }
.rhein-frame--inner .rhein-frame__corner { stroke: #5e778c; stroke-opacity: 0.78; stroke-width: 2.4; }
.rhein-frame--inner .rhein-frame__segments {
  stroke: #d2e1ec;
  stroke-opacity: 0.68;
  stroke-width: 1.95;
  stroke-dasharray: 6 5 1 7 10 71;
}
.rhein-frame--inner .rhein-frame__tick { stroke: #445a6c; stroke-opacity: 0.5; stroke-width: 1.15; }
.rhein-frame--inner .rhein-frame__node { fill: #d2e2ed; stroke: #354b5d; stroke-width: 0.95; stroke-linejoin: round; }
.rhein-frame--crest .rhein-frame__halo { stroke: rgb(74 101 124 / 0.12); stroke-width: 11; }
.rhein-frame--crest .rhein-frame__glow { stroke: rgb(136 113 70 / 0.18); stroke-width: 4.6; }
.rhein-frame--crest .rhein-frame__core { stroke: url(#mechaRheinCrestFx); stroke-width: 1.5; }
.rhein-frame--crest .rhein-frame__corner { stroke: #c2a261; stroke-opacity: 0.72; stroke-width: 2.5; }
.rhein-frame--crest .rhein-frame__segments {
  stroke: #dce7ef;
  stroke-opacity: 0.5;
  stroke-width: 1.9;
  stroke-dasharray: 7 7 2 6 13 67;
}
.rhein-frame--crest .rhein-frame__tick { stroke: #526574; stroke-opacity: 0.42; stroke-width: 1.15; }
.rhein-frame--crest .rhein-frame__node { fill: #e9d8ad; stroke: #4e5f6c; stroke-width: 0.95; stroke-linejoin: round; }
.rhein-ring__index { fill: none; stroke-linecap: round; }
.rhein-ring__index--gold { stroke: #b58c42; stroke-opacity: 0.65; stroke-width: 2.8; }
.rhein-ring__index--steel { stroke: #425766; stroke-opacity: 0.45; stroke-width: 2.4; }
.rhein-ring__index--hot { stroke: #a84f43; stroke-opacity: 0.6; stroke-width: 2.2; }
.rhein-fx__orbit {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform;
  animation: mecha-rhein-rotor var(--rhein-orbit-speed, 22s) linear infinite;
  animation-delay: var(--rhein-orbit-delay, 0s);
}
.rhein-fx__orbit--reverse { animation-direction: reverse; }
.rhein-fx__orbit-glow,
.rhein-fx__orbit-core { fill: none; stroke-linecap: round; }
.rhein-fx__orbit--gold .rhein-fx__orbit-glow { stroke: rgb(164 119 44 / 0.26); stroke-width: 8.5; }
.rhein-fx__orbit--gold .rhein-fx__orbit-core { stroke: url(#mechaRheinGoldRailFx); stroke-width: 2.5; }
.rhein-fx__orbit--steel .rhein-fx__orbit-glow { stroke: rgb(62 82 100 / 0.20); stroke-width: 7; }
.rhein-fx__orbit--steel .rhein-fx__orbit-core { stroke: url(#mechaRheinSteelRailFx); stroke-width: 2.05; }
.rhein-fx__orbit--hot .rhein-fx__orbit-glow { stroke: rgb(166 67 58 / 0.22); stroke-width: 7.5; }
.rhein-fx__orbit--hot .rhein-fx__orbit-core { stroke: #b04b40; stroke-width: 1.95; }
.rhein-fx__orbit--shell .rhein-fx__orbit-glow { stroke-width: 9; }
.rhein-fx__orbit--shell .rhein-fx__orbit-core { stroke-width: 2.4; }
.rhein-fx__orbit-head-glow { fill: rgb(174 130 50 / 0.22); }
.rhein-fx__orbit-head { fill: #f4dfab; stroke: #8a6523; stroke-width: 0.9; stroke-linejoin: round; }
.rhein-fx__orbit--steel .rhein-fx__orbit-head-glow { fill: rgb(74 98 118 / 0.22); }
.rhein-fx__orbit--steel .rhein-fx__orbit-head { fill: #c9dbe8; stroke: #41586b; }
.rhein-fx__orbit--hot .rhein-fx__orbit-head-glow { fill: rgb(177 74 64 / 0.22); }
.rhein-fx__orbit--hot .rhein-fx__orbit-head { fill: #f3b4a7; stroke: #84382e; }
.rhein-fx__hub-pulse {
  fill: none;
  stroke: #c89d55;
  stroke-opacity: 0.6;
  stroke-width: 1.4;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-rhein-hub-pulse var(--mecha-breathe-speed, 7.333s) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.rhein-fx__hub-spark {
  fill: #f4dfae;
  stroke: #8c6820;
  stroke-width: 0.8;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-rhein-hub-spark var(--mecha-breathe-speed, 7.333s) var(--mecha-breath-ease) infinite;
  will-change: opacity, transform;
}
@keyframes mecha-rhein-rotor {
  to { transform: rotate(360deg); }
}
@keyframes mecha-rhein-hub-pulse {
  0%, 100% { opacity: 0.15; transform: scale(0.85); }
  50% { opacity: 0.7; transform: scale(1.2); }
}
@keyframes mecha-rhein-hub-spark {
  0%, 100% { opacity: 0.35; transform: scale(0.72) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.08) rotate(45deg); }
}
/* OCEAN // ABYSSAL TIDE · 深海呼吸与磷光潮汐 */
.ocean-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.ocean-svg--base { contain: layout paint style; }
.ocean-svg--fx { pointer-events: none; contain: strict; }
.ocean-base__caustic {
  fill: none;
  stroke: url(#mechaOceanCaustic);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-dasharray: 6 14 28 22;
  opacity: 0.24;
}
.ocean-base__spark { fill: #e6f2ff; opacity: 0.5; }
.ocean-base__contour {
  fill: none;
  stroke: url(#mechaOceanContour);
  stroke-width: 1;
  stroke-linejoin: round;
}
.ocean-base__fan {
  fill: none;
  stroke: #4d8cff;
  stroke-width: 1.3;
  stroke-linecap: round;
  opacity: 0.34;
}
.ocean-base__fan-tip { fill: #b5d6ff; opacity: 0.5; }
.ocean-base__kelp-tip { fill: #c0ddff; opacity: 0.6; }
.ocean-base__ruler { fill: none; stroke: rgb(120 168 255 / 0.22); stroke-width: 1; }
.ocean-base__tick { fill: none; stroke: rgb(146 188 255 / 0.34); stroke-width: 1; }
.ocean-base__tick-label {
  fill: rgb(164 204 255 / 0.56);
  font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
  font-size: 9px;
  letter-spacing: 1.6px;
}
.ocean-base__label {
  fill: rgb(178 212 255 / 0.68);
  font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
  font-size: 10px;
  letter-spacing: 2.2px;
}
.ocean-base__label--title {
  fill: rgb(228 242 255 / 0.88);
  font-size: 13px;
  letter-spacing: 3.2px;
}
.ocean-base__label--stamp {
  fill: rgb(150 196 255 / 0.74);
  font-weight: 600;
  letter-spacing: 4px;
}
.ocean-fx__caustic {
  animation: mecha-ocean-caustic-drift var(--ocean-caustic-duration, 15s) ease-in-out infinite alternate;
  animation-delay: var(--ocean-delay, 0s);
}
.ocean-fx__caustic--a { --ocean-caustic-duration: 14s; --ocean-delay: -3s; }
.ocean-fx__caustic--b { --ocean-caustic-duration: 18s; --ocean-delay: -9s; }
.ocean-fx__caustic--c { --ocean-caustic-duration: 12s; --ocean-delay: -6s; }
.ocean-fx__shimmer {
  fill: none;
  stroke: url(#mechaOceanCausticBright);
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-dasharray: 6 14 28 22;
  animation: mecha-ocean-caustic-shimmer var(--ocean-shimmer-duration, 9s) linear infinite;
  animation-delay: var(--ocean-delay, 0s);
}
@keyframes mecha-ocean-caustic-drift {
  from { transform: translate3d(-26px, 0, 0); }
  to { transform: translate3d(26px, 0, 0); }
}
@keyframes mecha-ocean-caustic-shimmer {
  to { stroke-dashoffset: -70; }
}
.ocean-fx__swell {
  animation: mecha-ocean-swell var(--ocean-swell-duration, 13s) ease-in-out infinite alternate;
  animation-delay: var(--ocean-swell-delay, 0s);
}
.ocean-fx__swell--w1 { --ocean-swell-duration: 12s; --ocean-swell-delay: -2s; }
.ocean-fx__swell--w2 { --ocean-swell-duration: 15s; --ocean-swell-delay: -7s; }
.ocean-fx__swell--w3 { --ocean-swell-duration: 11s; --ocean-swell-delay: -4s; }
.ocean-fx__swell--w4 { --ocean-swell-duration: 17s; --ocean-swell-delay: -10s; }
@keyframes mecha-ocean-swell {
  from { transform: translate3d(-18px, 0, 0); }
  to { transform: translate3d(18px, 0, 0); }
}
.ocean-fx__current,
.ocean-fx__current-glow {
  fill: none;
  stroke: url(#mechaOceanFlow);
  stroke-linecap: round;
  stroke-dasharray: 5 18 30 9 12 36;
  animation: mecha-ocean-current var(--ocean-current-duration, 15s) linear infinite;
  animation-delay: var(--ocean-current-delay, 0s);
}
.ocean-fx__current { stroke-width: 3.2; }
.ocean-fx__current-glow { stroke-width: 13; opacity: 0.22; }
.ocean-fx__waveflow--w1 { --ocean-current-duration: 15s; --ocean-current-delay: -3s; }
.ocean-fx__waveflow--w2 { --ocean-current-duration: 19s; --ocean-current-delay: -9s; }
.ocean-fx__waveflow--w3 { --ocean-current-duration: 13s; --ocean-current-delay: -6s; }
.ocean-fx__waveflow--w4 { --ocean-current-duration: 23s; --ocean-current-delay: -14s; }
@keyframes mecha-ocean-current {
  to { stroke-dashoffset: -110; }
}
.ocean-fx__drift {
  animation: mecha-ocean-drift var(--ocean-drift-duration, 46s) linear infinite;
  animation-delay: var(--ocean-drift-delay, 0s);
}
.ocean-fx__drift--far { --ocean-drift-duration: 72s; --ocean-drift-delay: -22s; }
.ocean-fx__drift--mid { --ocean-drift-duration: 46s; --ocean-drift-delay: -12s; }
.ocean-fx__drift--near { --ocean-drift-duration: 30s; --ocean-drift-delay: -6s; }
@keyframes mecha-ocean-drift {
  from { transform: translate3d(0px, 0px, 0px); }
  to { transform: translate3d(0px, -1000px, 0px); }
}
.ocean-fx__mote {
  animation: mecha-ocean-twinkle var(--mecha-breathe-speed, 6.4s) ease-in-out infinite alternate;
  animation-delay: var(--ocean-twinkle-delay, 0s);
}
@keyframes mecha-ocean-twinkle {
  from { opacity: 0.22; }
  to { opacity: 0.88; }
}
.ocean-fx__bubble {
  fill: none;
  stroke: #b8d8ff;
  stroke-width: 1;
  opacity: 0.36;
}
.ocean-fx__jelly { opacity: 0.66; }
.ocean-fx__jelly--a { animation: mecha-ocean-jelly-float-a 17s ease-in-out infinite alternate; }
.ocean-fx__jelly--b { animation: mecha-ocean-jelly-float-b 21s ease-in-out infinite alternate; }
.ocean-fx__jelly-bell {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ocean-jelly-bell var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite;
}
.ocean-fx__jelly-tentacles {
  transform-box: fill-box;
  transform-origin: 50% 0%;
  animation: mecha-ocean-jelly-sway 8s ease-in-out infinite alternate;
}
.ocean-fx__jelly--b .ocean-fx__jelly-tentacles { animation-duration: 9.5s; animation-delay: -3s; }
.ocean-fx__jelly--b .ocean-fx__jelly-bell { animation-delay: calc(var(--mecha-breathe-speed, 6.4s) * -0.35); }
@keyframes mecha-ocean-jelly-float-a {
  from { transform: translate3d(0px, -12px, 0px); }
  to { transform: translate3d(8px, 14px, 0px); }
}
@keyframes mecha-ocean-jelly-float-b {
  from { transform: translate3d(0px, 10px, 0px); }
  to { transform: translate3d(-8px, -12px, 0px); }
}
@keyframes mecha-ocean-jelly-bell {
  0%, 100% { transform: scale(1, 0.94); }
  46% { transform: scale(1.05, 1.05); }
  58% { transform: scale(1.02, 0.98); }
}
@keyframes mecha-ocean-jelly-sway {
  from { transform: rotate(-5deg) skewX(3deg); }
  to { transform: rotate(5deg) skewX(-3deg); }
}
.ocean-fx__ray { opacity: 0.72; }
.ocean-fx__ray--major {
  animation: mecha-ocean-ray-major 46s linear infinite;
  animation-delay: -15s;
}
.ocean-fx__ray--minor {
  animation: mecha-ocean-ray-minor 62s linear infinite;
  animation-delay: -36s;
}
@keyframes mecha-ocean-ray-major {
  from { transform: translate3d(-500px, 0px, 0px); }
  to { transform: translate3d(1960px, 0px, 0px); }
}
@keyframes mecha-ocean-ray-minor {
  from { transform: translate3d(1920px, 0px, 0px); }
  to { transform: translate3d(-520px, 0px, 0px); }
}
.ocean-ray__glow { animation: mecha-ocean-ray-glow var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite; }
.ocean-ray__node { animation: mecha-ocean-ray-node var(--mecha-breathe-speed, 6.4s) ease-in-out infinite alternate; }
@keyframes mecha-ocean-ray-glow {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}
@keyframes mecha-ocean-ray-node {
  from { opacity: 0.25; }
  to { opacity: 1; }
}

/* OCEAN // JELLY-TIDE · 潮汐水母呼吸灯特效 */
.mecha-ocean-breath-tide {
  position: absolute;
  top: 50%;
  right: -76px;
  width: 152px;
  height: 172px;
  margin-top: -86px;
  display: none;
  overflow: visible;
  pointer-events: none;
  z-index: 2;
}
html[data-mecha-theme="ocean"] .mecha-ocean-breath-tide { display: block; }
html[data-mecha-theme="ocean"] .mecha-frame__breathe { z-index: 2; }
.mecha-ocean-breath-tide > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.ocean-tide__aura,
.ocean-tide__ring,
.ocean-tide__bell,
.ocean-tide__star {
  transform-box: view-box;
  transform-origin: 76px 86px;
}
.ocean-tide__aura {
  opacity: 0;
  animation: mecha-ocean-tide-aura var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite;
}
.ocean-tide__ring {
  fill: none;
  stroke: url(#mechaOceanTideRing);
  stroke-width: 1.5;
  opacity: 0;
  animation: mecha-ocean-tide-ring var(--mecha-breathe-speed, 6.4s) cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.ocean-tide__ring--b { animation-delay: calc(var(--mecha-breathe-speed, 6.4s) * 0.22); }
.ocean-tide__bell {
  opacity: 0;
  animation: mecha-ocean-tide-bell var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite;
}
.ocean-tide__core { opacity: 0; animation: mecha-ocean-tide-core var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite; }
.ocean-tide__star {
  fill: #f3f9ff;
  opacity: 0;
  animation: mecha-ocean-tide-star var(--mecha-breathe-speed, 6.4s) var(--mecha-breath-ease, ease) infinite;
}
.ocean-tide__tentacle {
  fill: none;
  stroke: url(#mechaOceanTideTentacle);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 26 112;
  stroke-dashoffset: 110;
  opacity: 0;
  animation: mecha-ocean-tide-tentacle var(--mecha-breathe-speed, 6.4s) cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
}
.ocean-tide__tentacle--2 { animation-delay: 0.08s; }
.ocean-tide__tentacle--3 { animation-delay: 0.16s; }
.ocean-tide__tentacle--4 { animation-delay: 0.24s; }
.ocean-tide__tentacle--5 { animation-delay: 0.32s; }
.ocean-tide__tentacle--6 { animation-delay: 0.4s; }
.ocean-tide__mote {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ocean-tide-mote var(--mecha-breathe-speed, 6.4s) cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
}
.ocean-tide__mote--2 { animation-delay: 0.14s; }
.ocean-tide__mote--3 { animation-delay: 0.28s; }
.ocean-tide__mote--4 { animation-delay: 0.42s; }
.ocean-tide__mote--5 { animation-delay: 0.56s; }
.ocean-tide__mote--6 { animation-delay: 0.7s; }
@keyframes mecha-ocean-tide-aura {
  0%, 100% { opacity: 0; transform: scale(0.62); }
  26% { opacity: 0.12; }
  50% { opacity: 0.8; transform: scale(0.9); }
  64% { opacity: 0.98; transform: scale(1.06); }
  82% { opacity: 0.14; transform: scale(1.28); }
}
@keyframes mecha-ocean-tide-ring {
  0%, 14%, 100% { opacity: 0; transform: scale(0.2); }
  22% { opacity: 0.62; }
  46% { opacity: 0.42; transform: scale(0.88); }
  72% { opacity: 0.2; transform: scale(1.38); }
  86% { opacity: 0; transform: scale(1.62); }
}
@keyframes mecha-ocean-tide-bell {
  0%, 100% { opacity: 0; transform: scale(0.18, 0.18); }
  32% { opacity: 0.08; }
  54% { opacity: 0.82; transform: scale(0.92, 0.88); }
  64% { opacity: 0.96; transform: scale(1.06, 1.02); }
  78% { opacity: 0.3; transform: scale(1.02, 0.98); }
  88% { opacity: 0; transform: scale(0.94, 0.9); }
}
@keyframes mecha-ocean-tide-core {
  0%, 100% { opacity: 0; transform: scale(0.6); }
  44% { opacity: 0.2; }
  62% { opacity: 0.96; transform: scale(1.06); }
  78% { opacity: 0.24; transform: scale(1.2); }
}
@keyframes mecha-ocean-tide-star {
  0%, 42%, 100% { opacity: 0; transform: rotate(0deg) scale(0.2); }
  60% { opacity: 0.95; transform: rotate(18deg) scale(1.08); }
  68% { opacity: 0.86; transform: rotate(36deg) scale(0.96); }
  84% { opacity: 0; transform: rotate(64deg) scale(0.32); }
}
@keyframes mecha-ocean-tide-tentacle {
  0%, 22% { opacity: 0; stroke-dashoffset: 110; }
  34% { opacity: 0.65; }
  62% { opacity: 0.9; stroke-dashoffset: 22; }
  78% { opacity: 0.28; stroke-dashoffset: 0; }
  90%, 100% { opacity: 0; stroke-dashoffset: 0; }
}
@keyframes mecha-ocean-tide-mote {
  0%, 22%, 100% { opacity: 0; transform: translate3d(0px, 0px, 0px) scale(0.3); }
  36% { opacity: 0.76; }
  62% { opacity: 0.9; transform: translate3d(-14px, -12px, 0px) scale(1); }
  84% { opacity: 0; transform: translate3d(-28px, -26px, 0px) scale(0.66); }
}
.ocean-tide__mote--2 { animation-name: mecha-ocean-tide-mote-b; }
.ocean-tide__mote--3 { animation-name: mecha-ocean-tide-mote-c; }
.ocean-tide__mote--4 { animation-name: mecha-ocean-tide-mote-b; }
.ocean-tide__mote--5 { animation-name: mecha-ocean-tide-mote-c; }
.ocean-tide__mote--6 { animation-name: mecha-ocean-tide-mote; }
@keyframes mecha-ocean-tide-mote-b {
  0%, 22%, 100% { opacity: 0; transform: translate3d(0px, 0px, 0px) scale(0.3); }
  36% { opacity: 0.72; }
  62% { opacity: 0.88; transform: translate3d(-24px, 6px, 0px) scale(1); }
  84% { opacity: 0; transform: translate3d(-48px, 12px, 0px) scale(0.66); }
}
@keyframes mecha-ocean-tide-mote-c {
  0%, 22%, 100% { opacity: 0; transform: translate3d(0px, 0px, 0px) scale(0.3); }
  36% { opacity: 0.7; }
  62% { opacity: 0.86; transform: translate3d(-10px, 22px, 0px) scale(1); }
  84% { opacity: 0; transform: translate3d(-20px, 44px, 0px) scale(0.66); }
}
.mecha-fx__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgb(var(--mecha-accent) / var(--mecha-grid-alpha)) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--mecha-accent) / var(--mecha-grid-alpha)) 1px, transparent 1px),
    radial-gradient(ellipse at 78% 8%, rgb(var(--mecha-accent) / var(--mecha-grid-glow)), transparent 46%),
    radial-gradient(ellipse at 15% 95%, rgb(var(--mecha-accent-2) / var(--mecha-grid-glow2)), transparent 44%);
  background-size: 52px 52px, 52px 52px, 100% 100%, 100% 100%;
  -webkit-mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.9), rgb(0 0 0 / 0.32));
  mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.9), rgb(0 0 0 / 0.32));
}
.mecha-fx__scan {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(to bottom, rgb(var(--mecha-scan-rgb) / var(--mecha-scan-alpha)) 0px, rgb(var(--mecha-scan-rgb) / var(--mecha-scan-alpha)) 1px, transparent 1px, transparent 4px);
  mix-blend-mode: normal;
}
.mecha-topline {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  opacity: 0.42;
  background: linear-gradient(90deg, transparent 0%, rgb(var(--mecha-accent) / 0.95) 12%, rgb(var(--mecha-accent-2) / 0.8) 32%, transparent 48%, transparent 100%);
}
.mecha-corner {
  position: absolute;
  width: 22px;
  height: 22px;
  opacity: 0.72;
  filter: drop-shadow(0 0 6px rgb(var(--mecha-accent) / 0.5));
}
.mecha-corner--tl {
  top: 10px;
  left: 10px;
  border-top: 2px solid rgb(var(--mecha-accent) / 0.8);
  border-left: 2px solid rgb(var(--mecha-accent) / 0.8);
}
.mecha-corner--tr {
  top: 10px;
  right: 10px;
  border-top: 2px solid rgb(var(--mecha-accent) / 0.8);
  border-right: 2px solid rgb(var(--mecha-accent) / 0.8);
}
.mecha-corner--bl {
  bottom: 10px;
  left: 10px;
  border-bottom: 2px solid rgb(var(--mecha-accent) / 0.8);
  border-left: 2px solid rgb(var(--mecha-accent) / 0.8);
}
.mecha-corner--br {
  bottom: 10px;
  right: 10px;
  border-bottom: 2px solid rgb(var(--mecha-accent) / 0.8);
  border-right: 2px solid rgb(var(--mecha-accent) / 0.8);
}
.mecha-corner { will-change: opacity; animation: mecha-corner-breathe var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite; }

.mecha-frame {
  position: fixed;
  inset: 4px;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
  border-radius: 12px;
  opacity: var(--mecha-frame-opacity);
  box-shadow: 0 0 6px rgb(var(--mecha-accent) / 0.32);
  contain: layout paint style;
}
.mecha-frame::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0 0 18px rgb(var(--mecha-accent) / 0.16),
    inset 0 0 42px rgb(var(--mecha-accent) / 0.06);
  will-change: opacity;
  animation: mecha-frame-breathe var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}
html[data-mecha-theme="future"] .mecha-frame::after {
  content: "";
  position: absolute;
  inset: 5px;
  border: 1px solid rgb(var(--mecha-accent-2) / 0.32);
  border-radius: 8px;
  box-shadow: inset 0 0 16px rgb(var(--mecha-accent) / 0.12);
  will-change: opacity;
  animation: mecha-frame-breathe calc(var(--mecha-breathe-speed) * 0.8) var(--mecha-breath-ease) infinite;
}
.mecha-frame__edge {
  position: absolute;
  display: block;
  overflow: hidden;
  opacity: 0.94;
  contain: layout paint style;
}
.mecha-frame__edge--top,
.mecha-frame__edge--bottom {
  left: 0;
  right: 0;
  height: var(--mecha-line-width);
}
.mecha-frame__edge--left,
.mecha-frame__edge--right {
  top: 0;
  bottom: 0;
  width: 1px;
  opacity: 0.32;
  background: linear-gradient(180deg, transparent 0%, rgb(var(--mecha-accent) / 0.45) 14%, rgb(var(--mecha-accent) / 0.45) 86%, transparent 100%);
}
.mecha-frame__edge--top::before,
.mecha-frame__edge--bottom::before {
  content: "";
  position: absolute;
  display: block;
  top: 0;
  left: 0;
  width: 500px;
  height: 100%;
  background-image: linear-gradient(90deg, transparent 0px, rgb(var(--mecha-accent) / 0.05) 18px, rgb(var(--mecha-accent) / 0.28) 120px, rgb(var(--mecha-accent) / 0.85) 220px, rgb(var(--mecha-accent) / 0.98) 280px, rgb(var(--mecha-accent-2) / 0.94) 340px, rgb(var(--mecha-accent) / 0.62) 396px, rgb(var(--mecha-accent) / 0.18) 452px, transparent 500px);
  background-repeat: no-repeat;
  will-change: transform;
  transform: translate3d(-500px, 0, 0);
  animation: mecha-flow-x var(--mecha-flow-speed) linear infinite;
}
.mecha-frame__edge--top { top: 0; }
.mecha-frame__edge--bottom { bottom: 0; }
.mecha-frame__edge--right { right: 0; }
.mecha-frame__edge--left { left: 0; }
.mecha-frame__breathe {
  position: absolute;
  z-index: 2;
  right: 0;
  top: 50%;
  width: calc(var(--mecha-line-width) + 2px);
  height: 66px;
  border-radius: 999px 0 0 999px;
  transform: translateY(-50%);
  background: linear-gradient(180deg, transparent 0%, rgb(var(--mecha-accent) / 0.95) 28%, rgb(var(--mecha-accent-2) / 0.95) 72%, transparent 100%);
  box-shadow: 0 0 8px rgb(var(--mecha-accent) / 0.8), 0 0 22px rgb(var(--mecha-accent) / 0.5);
  will-change: opacity;
  backface-visibility: hidden;
  animation: mecha-breathe var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}
.mecha-frame__breathe::after {
  content: "";
  position: absolute;
  right: 1px;
  top: 50%;
  width: 8px;
  height: 8px;
  border: 1px solid rgb(255 255 255 / 0.7);
  border-radius: 1px;
  background: rgb(var(--mecha-accent-2));
  box-shadow: 0 0 8px rgb(var(--mecha-accent-2)), 0 0 18px rgb(var(--mecha-accent) / 0.8);
  transform: translateY(-50%) rotate(45deg);
  will-change: transform, opacity;
  backface-visibility: hidden;
  animation: mecha-breathe-core var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}
/* SYNTH // violet lightning arcs crackle around the shared breathing diamond.
   Each breath flips the right-center beacon into a small violet thunderhead:
   three synchronised bolts flicker through the peak, bright runners climb the
   main forks, and pin-point sparks flash at the tips. Static SVG geometry only;
   animation touches opacity and stroke-dashoffset. */
.mecha-synth-breath-lightning {
  display: none;
  position: absolute;
  z-index: 1;
  right: -12.25px;
  top: 50%;
  width: 35px;
  height: 47px;
  margin-top: -23.5px;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="synth"] .mecha-synth-breath-lightning {
  display: block;
}
.mecha-synth-breath-lightning > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.synth-lightning__flash {
  fill: url(#mechaSynthFlashHalo);
  opacity: 0;
  will-change: opacity;
  animation: mecha-synth-flash-halo var(--mecha-breathe-speed, 5.333s) linear infinite;
}
.synth-lightning__charge {
  fill: none;
  stroke: #d9aeff;
  stroke-width: 1.05;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.1;
  will-change: opacity;
  animation: mecha-synth-charge var(--mecha-breathe-speed, 5.333s) linear infinite;
}
.synth-lightning__charge--cool {
  stroke: #9fbeff;
  stroke-width: 0.8;
}
.synth-bolt {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  animation-duration: var(--mecha-breathe-speed, 5.333s);
  animation-timing-function: steps(1, end);
  animation-iteration-count: infinite;
  will-change: opacity;
}
.synth-bolt--a { animation-name: mecha-synth-bolt-a; }
.synth-bolt--b { animation-name: mecha-synth-bolt-b; }
.synth-bolt--c { animation-name: mecha-synth-bolt-c; }
.synth-bolt__halo {
  stroke: url(#mechaSynthBoltGlow);
  stroke-width: 7.4;
  stroke-opacity: 0.42;
}
.synth-bolt__beam {
  stroke: url(#mechaSynthBoltBeam);
  stroke-width: 3;
  stroke-opacity: 0.9;
}
.synth-bolt__core {
  stroke: #fff3ff;
  stroke-width: 1.1;
  stroke-opacity: 0.98;
}
.synth-bolt--b .synth-bolt__halo { stroke-width: 6.4; }
.synth-bolt--b .synth-bolt__beam { stroke-width: 2.5; }
.synth-bolt--b .synth-bolt__core { stroke-width: 0.95; }
.synth-bolt--c .synth-bolt__halo { stroke-width: 5.8; }
.synth-bolt--c .synth-bolt__beam { stroke-width: 2.2; }
.synth-bolt--c .synth-bolt__core { stroke-width: 0.85; }
.synth-bolt__runner {
  fill: none;
  stroke: #ffffff;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-dasharray: 16 140;
  stroke-dashoffset: 8;
  opacity: 0;
  will-change: opacity, stroke-dashoffset;
  animation: mecha-synth-arc-run var(--mecha-breathe-speed, 5.333s) linear infinite;
}
.synth-spark {
  fill: #f7e8ff;
  stroke: none;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation-duration: var(--mecha-breathe-speed, 5.333s);
  animation-timing-function: steps(1, end);
  animation-iteration-count: infinite;
  will-change: opacity;
}
.synth-spark--a { animation-name: mecha-synth-bolt-a; }
.synth-spark--b { animation-name: mecha-synth-bolt-b; fill: #d8c6ff; }
.synth-spark--c { animation-name: mecha-synth-bolt-c; fill: #ffffff; }
@keyframes mecha-synth-flash-halo {
  0%, 38% { opacity: 0; }
  44% { opacity: 0.5; }
  48% { opacity: 0.92; }
  51% { opacity: 0.3; }
  54% { opacity: 0.8; }
  58% { opacity: 0.18; }
  63% { opacity: 0.42; }
  70%, 100% { opacity: 0; }
}
@keyframes mecha-synth-charge {
  0%, 100% { opacity: 0.1; }
  35% { opacity: 0.16; }
  50% { opacity: 0.55; }
  62% { opacity: 0.25; }
  78% { opacity: 0.12; }
}
@keyframes mecha-synth-bolt-a {
  0%, 39% { opacity: 0; }
  40% { opacity: 0.96; }
  43% { opacity: 0.2; }
  46% { opacity: 1; }
  49% { opacity: 0.14; }
  52% { opacity: 0.92; }
  56% { opacity: 0.18; }
  60% { opacity: 0.78; }
  62% { opacity: 0.12; }
  65% { opacity: 0.44; }
  67%, 100% { opacity: 0; }
}
@keyframes mecha-synth-bolt-b {
  0%, 42% { opacity: 0; }
  43% { opacity: 0.85; }
  45% { opacity: 0.12; }
  48% { opacity: 0.92; }
  51% { opacity: 0.16; }
  54% { opacity: 1; }
  57% { opacity: 0.22; }
  60% { opacity: 0.62; }
  63% { opacity: 0.14; }
  66% { opacity: 0.36; }
  68%, 100% { opacity: 0; }
}
@keyframes mecha-synth-bolt-c {
  0%, 37% { opacity: 0; }
  38% { opacity: 0.55; }
  40% { opacity: 0.18; }
  42% { opacity: 0.9; }
  44% { opacity: 0.25; }
  46% { opacity: 0.8; }
  48% { opacity: 0.14; }
  50% { opacity: 1; }
  52% { opacity: 0.3; }
  54% { opacity: 0.95; }
  56% { opacity: 0.2; }
  58% { opacity: 0.74; }
  60% { opacity: 0.22; }
  62% { opacity: 0.8; }
  64% { opacity: 0.28; }
  66% { opacity: 0.58; }
  68% { opacity: 0.18; }
  70%, 100% { opacity: 0; }
}
@keyframes mecha-synth-arc-run {
  0%, 42% { opacity: 0; stroke-dashoffset: 8; }
  43% { opacity: 0.94; }
  50% { opacity: 0.88; stroke-dashoffset: -18; }
  58% { opacity: 0.64; stroke-dashoffset: -52; }
  64% { opacity: 0.32; stroke-dashoffset: -78; }
  67%, 100% { opacity: 0; stroke-dashoffset: -100; }
}
.mecha-cryo-breath-frost {
  display: none;
  position: absolute;
  right: -26px;
  top: 50%;
  width: 64px;
  height: 64px;
  margin-top: -32px;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="cryo"] .mecha-cryo-breath-frost {
  display: block;
}
.mecha-cryo-breath-frost > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.mecha-cryo-breath-mist {
  display: none;
  position: absolute;
  right: -42px;
  top: 50%;
  width: 96px;
  height: 96px;
  margin-top: -48px;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="cryo"] .mecha-cryo-breath-mist {
  --mecha-mist-speed: var(--mecha-breathe-speed, 5.333s);
  display: block;
}
.mecha-cryo-breath-mist > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.mecha-ember-breath-circuit {
  --mecha-ember-circuit-scale: 0.34;
  display: none;
  position: absolute;
  z-index: 1;
  right: -63px;
  top: 50%;
  width: 136px;
  height: 120px;
  margin-top: -60px;
  transform: scale(var(--mecha-ember-circuit-scale));
  transform-origin: 50% 50%;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="ember"] .mecha-ember-breath-circuit {
  display: block;
}
.mecha-ember-breath-circuit > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.ember-circuit__glow,
.ember-circuit__core {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 73;
  stroke-dashoffset: 73;
  opacity: 0;
  animation-duration: var(--mecha-breathe-speed, 5.333s);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
.ember-circuit__glow {
  stroke: url(#mechaEmberBreathGlow);
  stroke-width: 6.2;
  animation-name: mecha-ember-circuit-glow;
}
.ember-circuit__core {
  stroke: url(#mechaEmberBreathCore);
  stroke-width: 1.65;
  animation-name: mecha-ember-circuit-core;
}
.ember-circuit__pad {
  opacity: 0;
  will-change: opacity;
}
.ember-circuit__pad-halo { fill: rgb(255 92 28 / 0.24); }
.ember-circuit__pad-ring {
  fill: rgb(255 88 24 / 0.18);
  stroke: #ffc46e;
  stroke-width: 1.05;
}
.ember-circuit__pad-core { fill: #ffe7b0; }
.ember-circuit__pad--near {
  animation: mecha-ember-circuit-pad-near var(--mecha-breathe-speed, 5.333s) linear infinite;
}
.ember-circuit__pad--far {
  animation: mecha-ember-circuit-pad-far var(--mecha-breathe-speed, 5.333s) linear infinite;
}
.mecha-future-breath-vector {
  --mecha-future-wing-scale: 0.48;
  display: none;
  position: absolute;
  z-index: 1;
  right: -61px;
  top: 50%;
  width: 132px;
  height: 140px;
  margin-top: -70px;
  transform: scale(var(--mecha-future-wing-scale));
  transform-origin: 50% 50%;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="future"] .mecha-future-breath-vector {
  display: block;
}
.mecha-future-breath-vector > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
/* RHEINMETALL // radar-pulse breathing lamp mounted around the shared diamond */
.mecha-rhein-breath-radar {
  --mecha-rhein-radar-scale: 0.47;
  --mecha-rhein-radar-speed: var(--mecha-breathe-speed, 7.333s);
  display: none;
  position: absolute;
  z-index: 1;
  right: -64px;
  top: 50%;
  width: 140px;
  height: 140px;
  margin-top: -70px;
  transform: scale(var(--mecha-rhein-radar-scale));
  transform-origin: 50% 50%;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="rheinmetall"] .mecha-rhein-breath-radar { display: block; }
.mecha-rhein-breath-radar > svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.rhein-radar__plate { fill: url(#mechaRheinRadarPlate); }
.rhein-radar__ring { fill: none; stroke: #d7b673; }
.rhein-radar__ring--outer { stroke: url(#mechaRheinRadarRim); stroke-width: 2.2; }
.rhein-radar__ring--rim { stroke-width: 0.9; stroke-opacity: 0.62; }
.rhein-radar__ring--dash { stroke-width: 1.25; stroke-opacity: 0.62; stroke-dasharray: 2 4; }
.rhein-radar__ring--mid { stroke-width: 1.05; stroke-opacity: 0.56; }
.rhein-radar__ring--inner { stroke-width: 0.95; stroke-opacity: 0.46; }
.rhein-radar__ring--core { stroke-width: 1; stroke-opacity: 0.72; }
.rhein-radar__spoke { fill: none; stroke: #ccb17c; stroke-opacity: 0.38; stroke-width: 0.85; }
.rhein-radar__spoke--main { stroke: #e2c27d; stroke-opacity: 0.58; stroke-width: 1.05; }
.rhein-radar__tick { fill: none; stroke: #dbc17f; stroke-opacity: 0.7; stroke-width: 0.95; stroke-linecap: round; }
.rhein-radar__tick--major { stroke: #f0d699; stroke-opacity: 0.9; stroke-width: 1.35; }
.rhein-radar__bracket { fill: none; stroke: #e7c882; stroke-opacity: 0.52; stroke-width: 1.7; stroke-linecap: round; }
.rhein-radar__center-ring { fill: #1c2229; stroke: #d7b26c; stroke-width: 1.2; }
.rhein-radar__center-diamond { fill: #e7c27b; stroke: #644917; stroke-width: 0.7; }
.rhein-radar__scan {
  opacity: 0.24;
  animation: mecha-rhein-radar-breathe var(--mecha-rhein-radar-speed) var(--mecha-breath-ease) infinite;
  will-change: opacity;
}
.rhein-radar__rotor {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-rhein-radar-spin var(--mecha-rhein-radar-speed) linear infinite;
  will-change: transform;
}
.rhein-radar__wedge--broad { fill: rgb(230 197 130 / 0.16); }
.rhein-radar__wedge--near { fill: rgb(246 220 170 / 0.24); }
.rhein-radar__sweep-line { fill: none; stroke: #f7e2ae; stroke-opacity: 0.9; stroke-width: 1.4; }
.rhein-radar__sweep-dot { fill: #fff2cd; }
.rhein-radar__pulse {
  fill: none;
  stroke: #e5c47e;
  stroke-width: 1.35;
  stroke-opacity: 0.55;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-rhein-radar-pulse var(--mecha-rhein-radar-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.rhein-radar__pulse--late { animation-delay: calc(var(--mecha-rhein-radar-speed) * -0.5); }
.rhein-radar__blip {
  opacity: 0.25;
  animation: mecha-rhein-radar-blip var(--mecha-rhein-radar-speed) var(--mecha-breath-ease) infinite;
  animation-delay: var(--rhein-blip-delay, 0s);
}
.rhein-radar__blip-halo { fill: rgb(235 193 108 / 0.24); }
.rhein-radar__blip-ring { fill: none; stroke: #eacb8e; stroke-opacity: 0.65; stroke-width: 0.85; }
.rhein-radar__blip-core { fill: #f4d99e; }
.rhein-radar__blip--hot .rhein-radar__blip-halo { fill: rgb(213 104 86 / 0.32); }
.rhein-radar__blip--hot .rhein-radar__blip-ring { stroke: #e39a8c; }
.rhein-radar__blip--hot .rhein-radar__blip-core { fill: #ff9b86; }
.rhein-radar__blip--steel .rhein-radar__blip-ring { stroke: #a8c1d4; }
.rhein-radar__blip--steel .rhein-radar__blip-core { fill: #b9d4e9; }
.rhein-radar__glint {
  fill: #fff1d0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-rhein-radar-glint var(--mecha-rhein-radar-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
@keyframes mecha-rhein-radar-spin {
  to { transform: rotate(360deg); }
}
@keyframes mecha-rhein-radar-breathe {
  0%, 100% { opacity: 0.2; }
  50% { opacity: 0.96; }
}
@keyframes mecha-rhein-radar-pulse {
  0% { transform: scale(0.35); opacity: 0; }
  10% { opacity: 0.55; }
  48% { transform: scale(2.65); opacity: 0; }
  100% { transform: scale(2.65); opacity: 0; }
}
@keyframes mecha-rhein-radar-blip {
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
}
@keyframes mecha-rhein-radar-glint {
  0%, 100% { opacity: 0.45; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.25); }
}
.future-vector__halo {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-future-vector-halo var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
}
.future-vector__blade {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: 100% 50%;
  will-change: transform, opacity;
  animation: mecha-future-vector-fill var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
}
.future-vector__wing--upper .future-vector__blade { fill: url(#mechaFutureVectorFillU); }
.future-vector__wing--lower .future-vector__blade { fill: url(#mechaFutureVectorFillL); }
.future-vector__edge-glow,
.future-vector__edge {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  animation-duration: var(--mecha-breathe-speed, 3s);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
.future-vector__edge-glow {
  stroke: #2aa9ff;
  stroke-opacity: 0.34;
  stroke-width: 5.2;
  animation-name: mecha-future-vector-edge;
}
.future-vector__edge {
  stroke: #0b7dff;
  stroke-width: 1.35;
  animation-name: mecha-future-vector-edge;
}
.future-vector__rib {
  fill: none;
  stroke: #e8fcff;
  stroke-opacity: 0.78;
  stroke-width: 0.8;
  stroke-linecap: round;
  opacity: 0;
  will-change: opacity;
  animation: mecha-future-vector-rib var(--mecha-breathe-speed, 3s) linear infinite;
}
.future-vector__reticle {
  fill: none;
  stroke: #0f7fff;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  transform-box: view-box;
  transform-origin: 66px 70px;
  will-change: transform, opacity;
  animation: mecha-future-vector-reticle var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
}
.future-vector__reticle--inner { stroke-width: 0.95; stroke-opacity: 0.8; }
.future-vector__reticle-spark {
  fill: #e83e8c;
  stroke: none;
}
.future-vector__streak {
  fill: none;
  stroke: url(#mechaFutureVectorStreak);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-dasharray: 24 100;
  stroke-dashoffset: 0;
  opacity: 0;
  animation: mecha-future-vector-streak var(--mecha-breathe-speed, 3s) linear infinite;
}
.future-vector__tip {
  opacity: 0;
  animation: mecha-future-vector-tip var(--mecha-breathe-speed, 3s) var(--mecha-breath-ease) infinite;
}
.future-vector__tip-halo { fill: #29a9ff; fill-opacity: 0.22; }
.future-vector__tip-halo--hot { fill: #ff3e97; fill-opacity: 0.28; }
.future-vector__tip-core { fill: #eafcff; }
.future-vector__tip-core--hot { fill: #ff4ea2; }
.mecha-cryo-mist__light {
  fill: url(#mechaCryoMistLight);
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-cryo-mist-light var(--mecha-mist-speed, 5.333s) var(--mecha-breath-ease) infinite;
}
.mecha-cryo-mist__puff {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-cryo-mist-exhale var(--mecha-mist-speed, 5.333s) cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
}
.mecha-cryo-mist__core { fill: url(#mechaCryoMistCore); }
.mecha-cryo-mist__body { fill: url(#mechaCryoMistBody); }
.mecha-cryo-mist__wisp { fill: url(#mechaCryoMistWisp); }
.mecha-cryo-frost__growth {
  opacity: 0.95;
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-cryo-frost-grow var(--mecha-breathe-speed, 5.333s) var(--mecha-breath-ease) infinite;
}
.mecha-cryo-frost__ice {
  fill: url(#mechaCryoFrostGlaze);
  stroke: rgb(215 246 255 / 0.55);
  stroke-width: 0.46;
  stroke-linejoin: round;
}
.mecha-cryo-frost__ice-edge {
  fill: none;
  stroke: rgb(226 249 255 / 0.7);
  stroke-width: 0.68;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.mecha-cryo-frost__ice-facet {
  fill: rgb(190 239 255 / 0.22);
  stroke: rgb(238 252 255 / 0.72);
  stroke-width: 0.44;
  stroke-linejoin: round;
}
.mecha-cryo-frost__bloom {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: mecha-cryo-frost-bloom var(--mecha-breathe-speed, 5.333s) var(--mecha-breath-ease) infinite;
}
.mecha-cryo-frost__growth-flake {
  fill: none;
  stroke: rgb(242 253 255 / 0.94);
  stroke-width: 0.68;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.mecha-cryo-frost__flake-branch {
  stroke-width: 0.52;
}
.mecha-cryo-frost__growth-spur {
  fill: rgb(180 236 255 / 0.26);
  stroke: rgb(232 250 255 / 0.84);
  stroke-width: 0.58;
  stroke-linejoin: round;
}
.mecha-cryo-frost__growth-wisp {
  fill: none;
  stroke: rgb(220 247 255 / 0.76);
  stroke-width: 0.66;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.mecha-cryo-frost__growth-dot {
  fill: rgb(246 254 255 / 0.90);
  stroke: none;
}
@keyframes mecha-flow-x {
  from { transform: translate3d(-500px, 0, 0); }
  to { transform: translate3d(100vw, 0, 0); }
}
@keyframes mecha-frame-breathe {
  0%, 100% { opacity: 0.38; }
  50% { opacity: 1; }
}
@keyframes mecha-breathe {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
@keyframes mecha-breathe-core {
  0%, 100% { opacity: 0.35; transform: translateY(-50%) rotate(45deg) scale(0.72); }
  50% { opacity: 1; transform: translateY(-50%) rotate(45deg) scale(1.2); }
}
@keyframes mecha-cryo-frost-grow {
  0% { opacity: 0.95; transform: scale(1); }
  8% { opacity: 0.88; transform: scale(0.96); }
  50%, 56% { opacity: 0; transform: scale(0.72); }
  92% { opacity: 0.88; transform: scale(0.985); }
  100% { opacity: 0.95; transform: scale(1); }
}
@keyframes mecha-cryo-frost-bloom {
  0%, 4% { opacity: 1; transform: scale(1); }
  14% { opacity: 0.82; transform: scale(0.95); }
  50%, 72% { opacity: 0; transform: scale(0.62); }
  92% { opacity: 0.82; transform: scale(0.93); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes mecha-cryo-mist-light {
  0%, 6% { opacity: 0; transform: scale(0.84); }
  16% { opacity: 0.26; transform: scale(0.96); }
  30% { opacity: 0.30; transform: scale(1.04); }
  40% { opacity: 0.18; transform: scale(1.11); }
  46% { opacity: 0.07; transform: scale(1.15); }
  50%, 100% { opacity: 0; transform: scale(1.20); }
}
@keyframes mecha-cryo-mist-exhale {
  0%, 6% { opacity: 0; transform: translate(0px, 0px) scale(0.56); }
  12% { opacity: 0.22; transform: translate(-0.2px, 0px) scale(0.66); }
  22% { opacity: 0.56; transform: translate(-0.8px, -0.1px) scale(0.82); }
  32% { opacity: 0.64; transform: translate(-1.6px, -0.2px) scale(0.95); }
  40% { opacity: 0.58; transform: translate(-2.5px, -0.3px) scale(1.06); }
  45% { opacity: 0.38; transform: translate(-3.2px, -0.4px) scale(1.16); }
  48% { opacity: 0.14; transform: translate(-3.7px, -0.45px) scale(1.23); }
  50%, 100% { opacity: 0; transform: translate(-4.0px, -0.5px) scale(1.28); }
}
@keyframes mecha-ember-circuit-core {
  0% { opacity: 0; stroke-dashoffset: 73; }
  3% { opacity: 0.35; }
  10% { opacity: 0.96; }
  44% { opacity: 1; stroke-dashoffset: 0; }
  50% { opacity: 1; stroke-dashoffset: 0; }
  56% { opacity: 1; stroke-dashoffset: 0; }
  66% { opacity: 0.82; }
  86% { opacity: 0.22; }
  95%, 100% { opacity: 0; stroke-dashoffset: 0; }
}
@keyframes mecha-ember-circuit-glow {
  0% { opacity: 0; stroke-dashoffset: 73; }
  8% { opacity: 0.25; }
  42% { opacity: 0.58; stroke-dashoffset: 0; }
  50% { opacity: 0.58; stroke-dashoffset: 0; }
  57% { opacity: 0.98; stroke-dashoffset: 0; }
  68% { opacity: 0.72; }
  86% { opacity: 0.26; }
  96%, 100% { opacity: 0; stroke-dashoffset: 0; }
}
@keyframes mecha-ember-circuit-pad-near {
  0%, 16% { opacity: 0; }
  24%, 50% { opacity: 1; }
  57% { opacity: 1; }
  72% { opacity: 0.62; }
  90%, 100% { opacity: 0; }
}
@keyframes mecha-ember-circuit-pad-far {
  0%, 30% { opacity: 0; }
  42%, 50% { opacity: 1; }
  57% { opacity: 1; }
  72% { opacity: 0.64; }
  93%, 100% { opacity: 0; }
}
@keyframes mecha-future-vector-halo {
  0%, 100% { opacity: 0; transform: scale(0.72); }
  16% { opacity: 0.42; transform: scale(0.9); }
  38% { opacity: 0.9; transform: scale(1.08); }
  50% { opacity: 1; transform: scale(1.16); }
  58% { opacity: 0.8; transform: scale(1.12); }
  82% { opacity: 0.22; transform: scale(1.04); }
  94% { opacity: 0; transform: scale(0.98); }
}
@keyframes mecha-future-vector-fill {
  0% { opacity: 0; transform: scale(0.76); }
  6% { opacity: 0.12; transform: scale(0.82); }
  22% { opacity: 0.62; transform: scale(0.94); }
  42%, 54% { opacity: 1; transform: scale(1); }
  64% { opacity: 0.82; transform: scale(1.025); }
  82% { opacity: 0.2; transform: scale(1.04); }
  94%, 100% { opacity: 0; transform: scale(1.045); }
}
@keyframes mecha-future-vector-edge {
  0% { opacity: 0; stroke-dashoffset: 100; }
  4% { opacity: 0.8; }
  10% { opacity: 1; }
  40% { opacity: 1; stroke-dashoffset: 0; }
  54% { opacity: 1; stroke-dashoffset: 0; }
  64% { opacity: 0.9; stroke-dashoffset: 0; }
  84% { opacity: 0.25; stroke-dashoffset: 0; }
  95%, 100% { opacity: 0; stroke-dashoffset: 0; }
}
@keyframes mecha-future-vector-rib {
  0%, 12% { opacity: 0; }
  38%, 54% { opacity: 0.78; }
  72% { opacity: 0.38; }
  90%, 100% { opacity: 0; }
}
@keyframes mecha-future-vector-reticle {
  0% { opacity: 0; transform: scale(0.82); }
  10% { opacity: 0.55; transform: scale(0.89); }
  30% { opacity: 0.92; transform: scale(1); }
  44%, 50% { opacity: 1; transform: scale(1.06); }
  60% { opacity: 0.8; transform: scale(1.1); }
  84% { opacity: 0.18; transform: scale(1.14); }
  94%, 100% { opacity: 0; transform: scale(1.15); }
}
@keyframes mecha-future-vector-streak {
  0%, 43% { opacity: 0; stroke-dashoffset: 0; }
  47% { opacity: 0.9; }
  55% { opacity: 1; stroke-dashoffset: -62; }
  64% { opacity: 0; stroke-dashoffset: -100; }
  100% { opacity: 0; stroke-dashoffset: -100; }
}
@keyframes mecha-future-vector-tip {
  0%, 24% { opacity: 0; }
  38% { opacity: 1; }
  50%, 56% { opacity: 1; }
  68% { opacity: 0.72; }
  88%, 100% { opacity: 0; }
}
@keyframes mecha-corner-breathe {
  0%, 100% { opacity: 0.42; }
  50% { opacity: 1; }
}
@keyframes mecha-armor-pulse {
  to { stroke-dashoffset: -100; }
}
@keyframes mecha-armor-neon {
  0%, 100% { opacity: 0.42; }
  50% { opacity: 0.72; }
}
@keyframes mecha-armor-node {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 0.9; }
}
@keyframes mecha-ember-flow {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -100; }
}
@keyframes mecha-ember-node {
  0%, 100% { opacity: 0.24; }
  50% { opacity: 0.96; }
}
@keyframes mecha-hud-mark {
  0%, 100% { opacity: 0.68; }
  50% { opacity: 1; }
}
html[data-mecha-theme] .mecha-trigger__mark {
  filter: drop-shadow(0 0 5px rgb(var(--hud-accent) / 0.55));
  will-change: opacity;
  animation: mecha-hud-mark var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}

.mecha-dock {
  position: absolute;
  right: 12px;
  bottom: 4px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
  color: rgb(var(--hud-accent));
  font-family: "Bahnschrift", "Segoe UI", "Microsoft YaHei UI", sans-serif;
  user-select: none;
  -webkit-user-select: none;
}
.mecha-dock > * { pointer-events: auto; }
.mecha-dock * { box-sizing: border-box; }
.mecha-trigger {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 8px 0 7px;
  margin: 0;
  overflow: hidden;
  color: rgb(var(--hud-accent));
  cursor: pointer;
  outline: none;
  border: 1px solid rgb(var(--hud-accent) / 0.5);
  background: linear-gradient(135deg, rgb(var(--hud-bg) / 0.97), rgb(var(--hud-bg2) / 0.92));
  clip-path: polygon(9px 0, 100% 0, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0 100%, 0 9px);
  box-shadow: inset 0 0 18px rgb(var(--hud-accent) / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.06);
  transition: border-color 0.18s ease, background 0.18s ease;
}
.mecha-trigger::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgb(var(--hud-accent) / 0.16) 45%, transparent 65%);
  transform: translateX(-120%);
  transition: transform 0.55s ease;
  pointer-events: none;
}
.mecha-trigger:hover {
  border-color: rgb(var(--hud-accent) / 0.95);
  background: linear-gradient(135deg, rgb(var(--hud-bg) / 0.97), rgb(var(--hud-bg2) / 0.95));
  filter: drop-shadow(0 0 9px rgb(var(--hud-accent) / 0.32));
}
.mecha-trigger:hover::before { transform: translateX(120%); }
.mecha-trigger:focus-visible { outline: 2px solid rgb(var(--hud-accent) / 0.95); outline-offset: 3px; }
.mecha-trigger__mark {
  position: relative;
  z-index: 1;
  display: inline-flex;
  width: 15px;
  height: 15px;
  filter: drop-shadow(0 0 5px rgb(var(--hud-accent) / 0.6));
}
.mecha-trigger__title {
  position: relative;
  z-index: 1;
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: 0.14em;
}
.mecha-trigger__code {
  position: relative;
  z-index: 1;
  padding-left: 5px;
  border-left: 1px solid rgb(var(--hud-accent) / 0.32);
  font-size: 8px;
  line-height: 1;
  letter-spacing: 0.12em;
  opacity: 0.8;
}
.mecha-trigger__chev {
  position: relative;
  z-index: 1;
  display: inline-flex;
  width: 8px;
  height: 8px;
  opacity: 0.85;
  transition: transform 0.2s ease;
}
.mecha-trigger[aria-expanded="true"] .mecha-trigger__chev { transform: rotate(180deg); }

.mecha-panel {
  position: relative;
  width: 254px;
  padding: 14px 14px 12px;
  color: var(--hud-text, #e2eef8);
  border: 1px solid rgb(var(--hud-accent) / 0.4);
  background: linear-gradient(155deg, rgb(var(--hud-bg2) / 0.98), rgb(var(--hud-bg) / 0.985));
  clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);
  box-shadow: inset 0 0 32px rgb(var(--hud-accent) / 0.07);
  animation: mecha-panel-in 0.18s ease-out;
  transform-origin: bottom right;
}
.mecha-panel::before {
  content: "";
  position: absolute;
  top: 0;
  left: 14px;
  width: 72px;
  height: 2px;
  background: rgb(var(--hud-accent));
  box-shadow: 0 0 12px rgb(var(--hud-accent) / 0.8);
}
@keyframes mecha-panel-in {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.mecha-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 11px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgb(var(--hud-accent) / 0.16);
}
.mecha-panel__eyebrow {
  margin-bottom: 4px;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.16em;
  color: rgb(var(--hud-accent) / 0.8);
}
.mecha-panel__title {
  color: var(--hud-strong, #f1f7ff);
  font-size: 14px;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.mecha-panel__signal {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 2px;
  white-space: nowrap;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.12em;
  color: rgb(var(--hud-accent) / 0.85);
}
.mecha-panel__dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  background: rgb(var(--hud-accent));
  box-shadow: 0 0 8px rgb(var(--hud-accent) / 0.9);
  animation: mecha-pulse 2.4s ease-in-out infinite;
}
@keyframes mecha-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
.mecha-panel__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mecha-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-height: 74px;
  margin: 0;
  padding: 11px 10px 9px;
  overflow: hidden;
  text-align: left;
  color: var(--hud-text, #e4eefa);
  cursor: pointer;
  outline: none;
  font-family: inherit;
  border: 1px solid color-mix(in srgb, var(--hud-text, #e4eefa) 16%, transparent);
  background: rgb(var(--hud-tile-bg, 8 14 22) / 0.62);
  clip-path: polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px);
  transition: border-color 0.16s ease, background 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}
.mecha-tile::before {
  content: "";
  position: absolute;
  top: 0;
  left: 8px;
  width: 26px;
  height: 2px;
  background: rgb(var(--tile-accent));
  box-shadow: 0 0 8px rgb(var(--tile-accent) / 0.75);
  opacity: 0.8;
}
.mecha-tile:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: rgb(var(--tile-accent) / 0.65);
  background: rgb(var(--tile-accent) / 0.12);
}
.mecha-tile[data-selected="true"] {
  border-color: rgb(var(--tile-accent) / 0.9);
  background: linear-gradient(145deg, rgb(var(--tile-accent) / 0.20), rgb(var(--hud-tile-bg, 8 14 22) / 0.72));
  box-shadow: inset 0 0 22px rgb(var(--tile-accent) / 0.08);
}
.mecha-tile:focus-visible { outline: 2px solid rgb(var(--tile-accent) / 0.9); outline-offset: 2px; }
.mecha-tile:disabled { opacity: 0.48; cursor: not-allowed; transform: none; }
.mecha-tile__code {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.12em;
  color: rgb(var(--tile-accent) / 0.92);
}
.mecha-tile__name {
  color: var(--hud-strong, #f1f7ff);
  font-size: 12.5px;
  line-height: 1.3;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.mecha-tile__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: auto;
  min-height: 9px;
}
.mecha-tile__dots { display: inline-flex; align-items: center; gap: 4px; }
.mecha-tile__dots i {
  display: inline-block;
  width: 10px;
  height: 3px;
  opacity: 0.9;
}
.mecha-tile__check {
  font-size: 8px;
  line-height: 1;
  color: rgb(var(--tile-accent));
  opacity: 0;
  transition: opacity 0.16s ease;
}
.mecha-tile[data-selected="true"] .mecha-tile__check { opacity: 1; }
.mecha-panel__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid rgb(var(--hud-accent) / 0.12);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.3;
  letter-spacing: 0.06em;
  color: var(--hud-muted, #8298ad);
}
.mecha-panel__status { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mecha-panel__status i {
  display: inline-block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #62e6b3;
  box-shadow: 0 0 6px rgb(98 230 179 / 0.7);
}
.mecha-panel__status[data-state="error"] i { background: #ff6b81; box-shadow: 0 0 6px rgb(255 107 129 / 0.7); }
.mecha-panel__status[data-state="readonly"] i,
.mecha-panel__status[data-state="unavailable"] i { background: #ffc16e; box-shadow: 0 0 6px rgb(255 193 110 / 0.6); }
.mecha-panel__status[data-state="syncing"] i,
.mecha-panel__status[data-state="loading"] i { background: rgb(var(--hud-accent)); box-shadow: 0 0 6px rgb(var(--hud-accent) / 0.7); animation: mecha-pulse 1.2s ease-in-out infinite; }
.mecha-panel__current { white-space: nowrap; color: var(--hud-muted, #8298ad); }
.mecha-panel__current b { font-weight: 500; letter-spacing: 0.1em; color: var(--hud-strong, #eaf5ff); }

.mecha-settings {
  position: relative;
  margin: 14px 0 16px;
  padding: 18px 20px 16px;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background:
    linear-gradient(135deg, rgb(var(--ui-accent) / 0.09) 0%, transparent 34%),
    var(--dsw-alias-bg-layer-1);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.03);
}
.mecha-settings::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 96px;
  height: 2px;
  background: linear-gradient(90deg, rgb(var(--ui-accent)), rgb(var(--ui-accent2) / 0.5), transparent);
  box-shadow: 0 0 12px rgb(var(--ui-accent) / 0.45);
  pointer-events: none;
}
.mecha-settings::after {
  content: "";
  position: absolute;
  top: -34px;
  right: -34px;
  width: 240px;
  height: 150px;
  opacity: 0.5;
  pointer-events: none;
  background-image:
    linear-gradient(rgb(var(--ui-accent) / 0.18) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--ui-accent) / 0.18) 1px, transparent 1px);
  background-size: 14px 14px;
  -webkit-mask-image: radial-gradient(ellipse at 70% 30%, #000 0%, transparent 72%);
  mask-image: radial-gradient(ellipse at 70% 30%, #000 0%, transparent 72%);
}
.mecha-settings__head,
.mecha-settings__desc,
.mecha-settings__grid,
.mecha-settings__foot {
  position: relative;
  z-index: 1;
}
.mecha-settings__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.mecha-settings__lead { display: flex; align-items: center; gap: 11px; min-width: 0; }
.mecha-settings__emblem {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  color: rgb(var(--ui-accent));
  border: 1px solid rgb(var(--ui-accent) / 0.5);
  background: rgb(var(--ui-accent) / 0.08);
  clip-path: polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px);
  filter: drop-shadow(0 0 8px rgb(var(--ui-accent) / 0.25));
}
.mecha-settings__title {
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  line-height: 1.4;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.mecha-settings__sub {
  margin-top: 2px;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.3;
  letter-spacing: 0.22em;
  color: rgb(var(--ui-accent) / 0.85);
  text-transform: uppercase;
}
.mecha-settings__badge {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  padding: 4px 9px;
  white-space: nowrap;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.1em;
  color: rgb(var(--ui-accent) / 0.92);
  border: 1px solid rgb(var(--ui-accent) / 0.3);
  background: rgb(var(--ui-accent) / 0.07);
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
}
@media (max-width: 760px) {
  .mecha-settings { padding: 15px 14px 13px; }
  .mecha-settings__badge { display: none; }
}
.mecha-settings__desc {
  max-width: 780px;
  margin: 8px 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.65;
}
.mecha-settings__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 900px) {
  .mecha-settings__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mecha-trigger__title { display: none; }
}
@media (max-width: 760px) {
  .mecha-trigger__code, .mecha-trigger__chev { display: none; }
  .mecha-trigger { width: 30px; padding: 0; justify-content: center; gap: 0; }
}
.mecha-card {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  overflow: hidden;
  text-align: left;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
  outline: none;
  font-family: inherit;
  border: 1px solid rgb(255 255 255 / 0.1);
  border-radius: calc(var(--dsw-radius-md) + 1px);
  background: linear-gradient(160deg, rgb(var(--card-accent) / 0.07), transparent 45%), var(--dsw-alias-bg-layer-1);
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.mecha-card:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: rgb(var(--card-accent) / 0.55);
  box-shadow: 0 10px 24px rgb(0 0 0 / 0.28);
}
.mecha-card[data-selected="true"] {
  border-color: rgb(var(--card-accent) / 0.9);
  background: linear-gradient(160deg, rgb(var(--card-accent) / 0.15), transparent 55%), var(--dsw-alias-bg-layer-1);
  box-shadow: 0 0 0 1px rgb(var(--card-accent) / 0.2), 0 10px 30px rgb(var(--card-accent) / 0.11), inset 0 0 24px rgb(var(--card-accent) / 0.05);
}
.mecha-card:focus-visible { outline: 2px solid rgb(var(--card-accent) / 0.85); outline-offset: 2px; }
.mecha-card:disabled { opacity: 0.55; cursor: not-allowed; }
.mecha-card__preview {
  position: relative;
  display: block;
  height: 72px;
  margin: 8px 8px 0;
  overflow: hidden;
  border: 1px solid rgb(var(--card-accent) / 0.22);
  border-radius: var(--dsw-radius-sm);
  background:
    radial-gradient(ellipse at 82% 12%, rgb(var(--card-accent) / 0.25), transparent 56%),
    linear-gradient(145deg, var(--card-bg0), var(--card-bg1));
}
.mecha-card__preview::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.55;
  background-image:
    linear-gradient(rgb(var(--card-accent) / 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--card-accent) / 0.14) 1px, transparent 1px);
  background-size: 12px 12px;
  -webkit-mask-image: linear-gradient(135deg, rgb(0 0 0 / 0.9), transparent 82%);
  mask-image: linear-gradient(135deg, rgb(0 0 0 / 0.9), transparent 82%);
}
.mecha-card__preview::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, rgb(var(--card-accent)), rgb(var(--card-accent2) / 0.4), transparent);
  box-shadow: 0 0 8px rgb(var(--card-accent) / 0.5);
}
.mecha-card__emblem {
  position: absolute;
  top: 10px;
  left: 10px;
  display: inline-flex;
  color: rgb(var(--card-accent));
  filter: drop-shadow(0 0 6px rgb(var(--card-accent) / 0.55));
}
.mecha-card__bars {
  position: absolute;
  left: 11px;
  bottom: 11px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.mecha-card__bars i { display: block; height: 2px; background: rgb(var(--card-accent) / 0.65); }
.mecha-card__bars i:nth-child(1) { width: 34px; }
.mecha-card__bars i:nth-child(2) { width: 22px; opacity: 0.6; }
.mecha-card__bars i:nth-child(3) { width: 14px; opacity: 0.4; }
.mecha-card__mini {
  position: absolute;
  right: 7px;
  bottom: 7px;
  padding: 2px 5px;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 7px;
  line-height: 1.2;
  letter-spacing: 0.12em;
  color: rgb(var(--card-accent) / 0.9);
  border: 1px solid rgb(var(--card-accent) / 0.45);
  background: rgb(var(--card-bg0) / 0.72);
}
.mecha-card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 11px 11px;
}
.mecha-card__code {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.1em;
  color: rgb(var(--card-accent) / 0.9);
}
.mecha-card__state {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  white-space: nowrap;
  font-size: 8px;
  letter-spacing: 0.08em;
  color: rgb(var(--card-accent) / 0.95);
  transition: opacity 0.16s ease;
}
.mecha-card__state i {
  display: inline-block;
  width: 4px;
  height: 4px;
  background: rgb(var(--card-accent));
  box-shadow: 0 0 5px rgb(var(--card-accent) / 0.8);
}
.mecha-card[data-selected="true"] .mecha-card__state { opacity: 1; }
.mecha-card__name {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 2px 8px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.4;
  font-weight: 600;
  letter-spacing: 0.03em;
}
.mecha-card__en {
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  line-height: 1.3;
  font-weight: 400;
  letter-spacing: 0.03em;
}
.mecha-card__tag {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 1.45;
}
.mecha-settings__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  line-height: 1.3;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-label-caption);
}
.mecha-settings__status { display: inline-flex; align-items: center; gap: 6px; }
.mecha-settings__status i {
  display: inline-block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-success-primary);
  box-shadow: 0 0 6px var(--dsw-alias-state-success-primary);
}
.mecha-settings__status[data-state="error"] i { background: var(--dsw-alias-state-error-primary); box-shadow: 0 0 6px var(--dsw-alias-state-error-primary); }
.mecha-settings__status[data-state="readonly"] i,
.mecha-settings__status[data-state="unavailable"] i { background: var(--dsw-alias-state-warn-primary); box-shadow: 0 0 6px var(--dsw-alias-state-warn-primary); }
.mecha-settings__status[data-state="syncing"] i,
.mecha-settings__status[data-state="loading"] i { background: rgb(var(--ui-accent)); box-shadow: 0 0 6px rgb(var(--ui-accent) / 0.7); animation: mecha-pulse 1.2s ease-in-out infinite; }
.mecha-settings__code { white-space: nowrap; color: rgb(var(--ui-accent) / 0.72); }

/* Compositor-only finish switch: commit the new theme immediately and cover
   the cut with one target-tinted veil + diagonal sweep. Unlike View
   Transitions this never snapshots the page, so animated SVGs never freeze
   for a cross-fade and rapid clicks simply restart the same light layer. */
.mecha-switch-veil {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  pointer-events: none;
  overflow: hidden;
  contain: strict;
  background:
    radial-gradient(115% 95% at 50% 42%,
      rgb(var(--switch-accent2-rgb, 112 172 255) / 0.30) 0%,
      rgb(var(--switch-accent-rgb, 90 150 255) / 0.28) 30%,
      rgb(var(--switch-bg-rgb, 8 14 28) / 0.94) 68%,
      rgb(var(--switch-bg-rgb, 8 14 28) / 0.985) 100%);
  opacity: 0;
  transform: translateZ(0);
  animation: mecha-switch-veil-out 380ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
  will-change: opacity;
}
.mecha-switch-veil::before {
  content: '';
  position: absolute;
  top: -24%;
  bottom: -24%;
  left: 0;
  width: min(34vw, 460px);
  background: linear-gradient(90deg, transparent 0%,
    rgb(var(--switch-accent-rgb, 120 180 255) / 0.22) 26%,
    rgba(255, 255, 255, 0.34) 50%,
    rgb(var(--switch-accent2-rgb, 140 190 255) / 0.22) 74%, transparent 100%);
  transform: translate3d(-55vw, 0, 0) skewX(-16deg);
  animation: mecha-switch-sweep 460ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
  will-change: transform, opacity;
}
.mecha-switch-veil::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent,
    rgb(var(--switch-accent-rgb, 120 180 255) / 0.9) 24%,
    rgba(255, 255, 255, 0.75) 50%,
    rgb(var(--switch-accent2-rgb, 140 190 255) / 0.9) 76%, transparent);
  opacity: 0.85;
  animation: mecha-switch-seam 380ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
  will-change: transform, opacity;
}
@keyframes mecha-switch-veil-out {
  0% { opacity: 0.94; }
  30% { opacity: 0.62; }
  100% { opacity: 0; }
}
@keyframes mecha-switch-sweep {
  0% { transform: translate3d(-55vw, 0, 0) skewX(-16deg); opacity: 0; }
  14% { opacity: 0.95; }
  78% { opacity: 0.75; }
  100% { transform: translate3d(128vw, 0, 0) skewX(-16deg); opacity: 0; }
}
@keyframes mecha-switch-seam {
  0% { transform: translate3d(0, 0, 0); opacity: 0.9; }
  100% { transform: translate3d(0, 100vh, 0); opacity: 0; }
}

/* CRYO // FIRST DESCENT: daily opening ceremony. Wind rushes toward the
   viewer, the blue protocol title emerges, then every armor circuit flashes
   once while the title dissolves. */
.mecha-cryo-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  color: #6bcbff;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-cryo-entrance-out 6240ms linear both;
  will-change: opacity;
}
.mecha-cryo-entrance__flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(64% 62% at 50% 46%, rgb(224 248 255 / 0.80) 0%, rgb(118 211 255 / 0.48) 34%, rgb(56 147 235 / 0.22) 58%, transparent 78%);
  opacity: 0;
  animation: mecha-cryo-entrance-flash 728ms cubic-bezier(0.2, 0.65, 0.3, 1) both;
  will-change: opacity;
}
.mecha-cryo-entrance__vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(74% 70% at 50% 46%, rgb(13 55 96 / 0.06) 0%, rgb(4 20 38 / 0.26) 55%, rgb(1 7 16 / 0.88) 100%),
    linear-gradient(180deg, rgb(2 11 24 / 0.52) 0%, transparent 24%, transparent 68%, rgb(1 6 14 / 0.84) 100%);
}
.mecha-cryo-entrance__vignette::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(44% 38% at 7% 5%, rgb(156 232 255 / 0.20), transparent 72%),
    radial-gradient(42% 38% at 93% 95%, rgb(118 207 255 / 0.17), transparent 72%),
    linear-gradient(90deg, rgb(24 93 146 / 0.18), transparent 12%, transparent 88%, rgb(24 93 146 / 0.18));
}
.mecha-cryo-entrance__gale {
  position: absolute;
  left: -30%;
  width: 160%;
  height: 25%;
  pointer-events: none;
  opacity: 0;
  background: repeating-linear-gradient(94deg, transparent 0 15px, rgb(205 244 255 / 0.36) 16px, rgb(123 213 255 / 0.16) 19px, transparent 21px 38px);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
  will-change: transform, opacity;
}
.mecha-cryo-entrance__gale--a {
  top: 10%;
  animation: mecha-cryo-gale-a 2158ms cubic-bezier(0.16, 0.62, 0.28, 1) 52ms both;
}
.mecha-cryo-entrance__gale--b {
  top: 56%;
  height: 29%;
  background: repeating-linear-gradient(84deg, transparent 0 19px, rgb(191 236 255 / 0.32) 20px, rgb(76 183 255 / 0.15) 23px, transparent 25px 44px);
  animation: mecha-cryo-gale-b 2288ms cubic-bezier(0.16, 0.62, 0.28, 1) 195ms both;
}
@keyframes mecha-cryo-gale-a {
  0% { transform: translate3d(-55%, 0, 0) skewX(-9deg) scaleY(0.64); opacity: 0; }
  18% { opacity: 0.34; }
  64% { opacity: 0.24; }
  100% { transform: translate3d(55%, 0, 0) skewX(-9deg) scaleY(1.25); opacity: 0; }
}
@keyframes mecha-cryo-gale-b {
  0% { transform: translate3d(55%, 0, 0) skewX(7deg) scaleY(0.7); opacity: 0; }
  20% { opacity: 0.28; }
  66% { opacity: 0.18; }
  100% { transform: translate3d(-55%, 0, 0) skewX(7deg) scaleY(1.2); opacity: 0; }
}
.mecha-cryo-entrance__wind { position: absolute; inset: 0; pointer-events: none; }
.mecha-cryo-entrance__wind > svg { display: block; width: 100%; height: 100%; }
.mecha-cryo-entrance__corners { position: absolute; inset: 0; pointer-events: none; }
.mecha-cryo-entrance__corners > svg { display: block; width: 100%; height: 100%; }
.cryo-corner {
  opacity: 0;
  animation: mecha-cryo-corner-fade 6240ms linear both;
  will-change: opacity;
}
.cryo-corner__draw {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: mecha-cryo-corner-draw var(--cryo-draw-dur, 1690ms) cubic-bezier(0.16, 0.66, 0.3, 1) var(--cryo-draw-delay, 0ms) both;
}
.cryo-corner__halo { stroke: rgb(39 149 255 / 0.30); stroke-width: 7.5; }
.cryo-corner__core { stroke: rgb(230 250 255 / 0.94); stroke-width: 2; }
.cryo-corner__branch { stroke: rgb(164 232 255 / 0.80); stroke-width: 1.35; }
.cryo-corner__ring { stroke: rgb(105 203 255 / 0.62); stroke-width: 1.2; }
.cryo-corner__arc { stroke: rgb(159 229 255 / 0.70); stroke-width: 1.4; }
.cryo-corner__fan-halo { stroke: rgb(42 150 255 / 0.30); stroke-width: 7; }
.cryo-corner__fan { stroke: rgb(189 239 255 / 0.72); stroke-width: 1.5; }
.cryo-corner__gem {
  fill: rgb(236 252 255 / 0.95);
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-cryo-corner-gem 780ms ease-out var(--cryo-gem-delay, 0ms) both;
}
@keyframes mecha-cryo-corner-fade {
  0%, 11% { opacity: 0; }
  23% { opacity: 1; }
  52% { opacity: 1; }
  88%, 100% { opacity: 0; }
}
@keyframes mecha-cryo-corner-draw {
  0% { stroke-dashoffset: 100; }
  100% { stroke-dashoffset: 0; }
}
@keyframes mecha-cryo-corner-gem {
  0% { opacity: 0; transform: scale(0.2) rotate(0deg); }
  100% { opacity: 1; transform: scale(1) rotate(90deg); }
}
.cryo-wind__streak {
  transform-box: view-box;
  transform-origin: 800px 470px;
  animation: mecha-cryo-wind-rush var(--cryo-dur, 1560ms) cubic-bezier(0.16, 0.64, 0.28, 1) var(--cryo-delay, 0ms) both;
  will-change: transform, opacity;
}
.cryo-wind__line { fill: none; stroke-linecap: round; }
.cryo-wind__line--white { stroke: rgb(244 253 255 / 0.96); }
.cryo-wind__line--ice { stroke: rgb(178 236 255 / 0.86); }
.cryo-wind__line--cyan { stroke: rgb(74 198 255 / 0.82); }
.cryo-wind__line--blue { stroke: rgb(38 139 255 / 0.72); }
@keyframes mecha-cryo-wind-rush {
  0% { transform: rotate(var(--cryo-angle, 0deg)) scale(0.08); opacity: 0; }
  12% { opacity: var(--cryo-opacity, 0.8); }
  68% { opacity: var(--cryo-opacity, 0.8); }
  100% { transform: rotate(calc(var(--cryo-angle, 0deg) + var(--cryo-spin, 0deg))) scale(var(--cryo-scale, 2.8)); opacity: 0; }
}
.cryo-wind__flake {
  transform-box: view-box;
  transform-origin: 800px 470px;
  animation: mecha-cryo-wind-flake var(--cryo-dur, 1560ms) cubic-bezier(0.2, 0.62, 0.3, 1) var(--cryo-delay, 0ms) both;
  will-change: transform, opacity;
}
@keyframes mecha-cryo-wind-flake {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
  14% { opacity: var(--cryo-opacity, 0.85); }
  68% { opacity: var(--cryo-opacity, 0.85); }
  100% { transform: translate3d(var(--cryo-dx, 0px), var(--cryo-dy, 0px), 0) rotate(var(--cryo-rot, 90deg)); opacity: 0; }
}
.mecha-cryo-entrance__title {
  position: absolute;
  left: 50%;
  top: 45%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  width: min(92vw, 1180px);
  text-align: center;
  pointer-events: none;
  transform: translate3d(-50%, -50%, 0);
  will-change: transform, opacity;
  animation: mecha-cryo-title 6240ms linear both;
}
.mecha-cryo-entrance__eyebrow {
  display: block;
  padding-left: 0.44em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 1vw, 14px);
  letter-spacing: 0.44em;
  color: rgb(160 228 255 / 0.82);
  text-shadow: 0 0 14px rgb(61 180 255 / 0.55);
}
.mecha-cryo-entrance__main {
  display: block;
  padding-left: 0.15em;
  font-size: clamp(76px, 8.6vw, 146px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #6bcbff;
  text-shadow:
    0 0 14px rgb(111 213 255 / 0.68),
    0 0 46px rgb(47 155 255 / 0.56),
    0 0 112px rgb(22 108 255 / 0.38),
    0 2px 0 rgb(4 24 48 / 0.72);
}
.mecha-cryo-entrance__rule {
  display: block;
  width: min(44vw, 430px);
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(132 224 255 / 0.82) 28%, rgb(225 250 255 / 0.96) 50%, rgb(132 224 255 / 0.82) 72%, transparent);
  box-shadow: 0 0 14px rgb(74 190 255 / 0.62);
}
.mecha-cryo-entrance__sub {
  display: block;
  padding-left: 0.46em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  letter-spacing: 0.46em;
  color: rgb(174 232 255 / 0.82);
  text-shadow: 0 0 12px rgb(61 180 255 / 0.48);
}
.mecha-cryo-entrance__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@keyframes mecha-cryo-entrance-out {
  0%, 86% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes mecha-cryo-entrance-flash {
  0% { opacity: 0.78; }
  100% { opacity: 0; }
}
@keyframes mecha-cryo-title {
  0%, 11% { opacity: 0; transform: translate3d(-50%, calc(-50% + 22px), 0) scale(0.986); }
  23% { opacity: 1; transform: translate3d(-50%, -50%, 0) scale(1); }
  52% { opacity: 1; transform: translate3d(-50%, calc(-50% - 5px), 0) scale(1.012); }
  88%, 100% { opacity: 0; transform: translate3d(-50%, calc(-50% - 17px), 0) scale(1.03); }
}
.mecha-cryo-surge-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0;
  contain: strict;
}
html[data-cryo-entrance="surge"] .mecha-cryo-surge-svg {
  opacity: 1;
  animation: mecha-cryo-surge-envelope 2340ms cubic-bezier(0.25, 0.5, 0.4, 1) both;
}
.mecha-cryo-surge-svg path {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 30 70;
  stroke-dashoffset: 30;
}
.cryo-surge__halo { stroke: rgb(61 184 255 / 0.54); stroke-width: 6.4; }
.cryo-surge__core { stroke: rgb(231 251 255 / 0.96); stroke-width: 1.9; }
.cryo-surge__pair--fine .cryo-surge__halo { stroke-width: 4.9; }
.cryo-surge__pair--dim .cryo-surge__halo { stroke-width: 4.4; }
.cryo-surge__pair--groove .cryo-surge__halo { stroke-width: 7.2; }
html[data-cryo-entrance="surge"] .cryo-surge__halo { animation: mecha-cryo-surge-halo 1846ms linear var(--surge-delay, 0ms) both; }
html[data-cryo-entrance="surge"] .cryo-surge__core { animation: mecha-cryo-surge-core 1846ms linear var(--surge-delay, 0ms) both; }
.cryo-surge__node { fill: rgb(232 252 255 / 0.96); opacity: 0; transform-box: fill-box; transform-origin: center; }
html[data-cryo-entrance="surge"] .cryo-surge__node { animation: mecha-cryo-surge-node 1274ms ease-out var(--surge-delay, 78ms) both; }
@keyframes mecha-cryo-surge-envelope {
  0% { opacity: 0; }
  7% { opacity: 1; }
  78% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes mecha-cryo-surge-halo {
  0% { stroke-dashoffset: 30; opacity: 0.35; }
  40% { opacity: 0.88; }
  100% { stroke-dashoffset: -70; opacity: 0.42; }
}
@keyframes mecha-cryo-surge-core {
  0% { stroke-dashoffset: 30; opacity: 0; }
  9% { opacity: 1; }
  86% { opacity: 1; }
  100% { stroke-dashoffset: -70; opacity: 0.8; }
}
@keyframes mecha-cryo-surge-node {
  0% { opacity: 0; transform: scale(0.3); }
  26% { opacity: 1; transform: scale(2); }
  100% { opacity: 0; transform: scale(1); }
}

/* OCEAN // ABYSSAL DESCENT: daily opening ceremony. The view plunges beneath
   a bioluminescent tide: a slowly turning spiral current, expanding sonar
   rings, rising bubbles, gliding mantas, drifting jellyfish, rolling waves
   and a water-wrought title that dissolves while the real tide-jelly lamp
   answers with a bright pulse. */
.mecha-ocean-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  color: #8fd8ff;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-ocean-entrance-out 6000ms linear both;
  will-change: opacity;
}
@keyframes mecha-ocean-entrance-out {
  0%, 86% { opacity: 1; }
100% { opacity: 0; }
}
.mecha-ocean-entrance__depth {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background:
    radial-gradient(92% 72% at 50% 18%, rgb(42 118 255 / 0.38) 0%, rgb(18 63 172 / 0.24) 38%, transparent 70%),
    linear-gradient(180deg, rgb(4 19 52 / 0.80) 0%, rgb(3 15 44 / 0.56) 30%, rgb(2 11 34 / 0.66) 63%, rgb(1 7 22 / 0.94) 100%);
  animation: mecha-ocean-depth-in 1400ms cubic-bezier(0.2, 0.65, 0.3, 1) both;
  will-change: opacity;
}
@keyframes mecha-ocean-depth-in {
  0% { opacity: 0; }
100% { opacity: 1; }
}
.mecha-ocean-entrance__surface {
  position: absolute;
  left: 50%;
  top: -26%;
  width: 116%;
  height: 62%;
  pointer-events: none;
  background: radial-gradient(ellipse at 50% 50%, rgb(192 240 255 / 0.76) 0%, rgb(98 192 255 / 0.40) 26%, rgb(42 112 244 / 0.17) 50%, transparent 72%);
  opacity: 0;
  transform: translate3d(-50%, 0, 0);
  animation: mecha-ocean-surface 1700ms cubic-bezier(0.2, 0.65, 0.3, 1) both;
  will-change: transform, opacity;
}
@keyframes mecha-ocean-surface {
  0% { opacity: 0; transform: translate3d(-50%, -8%, 0) scale(0.88); }
  18% { opacity: 1; }
100% { opacity: 0; transform: translate3d(-50%, 4%, 0) scale(1.12); }
}
.mecha-ocean-entrance__flash {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(72% 68% at 50% 42%, rgb(112 205 255 / 0.62) 0%, rgb(40 108 236 / 0.30) 38%, transparent 72%);
  opacity: 0;
  animation: mecha-ocean-flash 900ms cubic-bezier(0.2, 0.65, 0.3, 1) both;
  will-change: opacity;
}
@keyframes mecha-ocean-flash {
  0% { opacity: 0.86; }
100% { opacity: 0; }
}
.mecha-ocean-entrance__shafts {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(107deg, transparent 0 68px, rgb(120 211 255 / 0.11) 72px, transparent 88px 128px, rgb(82 179 255 / 0.07) 132px, transparent 156px 220px);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, rgb(0 0 0 / 0.72) 28%, rgb(0 0 0 / 0.22) 62%, transparent 88%);
  mask-image: linear-gradient(180deg, #000 0%, rgb(0 0 0 / 0.72) 28%, rgb(0 0 0 / 0.22) 62%, transparent 88%);
  opacity: 0;
  animation: mecha-ocean-shafts-in 6000ms cubic-bezier(0.2, 0.6, 0.3, 1) both;
  will-change: transform, opacity;
}
@keyframes mecha-ocean-shafts-in {
  0% { opacity: 0; transform: translate3d(-4%, -2%, 0) scale(1.04); }
  14% { opacity: 1; }
  58% { opacity: 0.8; }
  86%, 100% { opacity: 0; transform: translate3d(4%, 1%, 0) scale(1); }
}
.mecha-ocean-entrance__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 27% at 50% 45%, rgb(2 13 44 / 0.48) 0%, rgb(2 13 44 / 0.2) 56%, transparent 78%),
    radial-gradient(78% 72% at 50% 46%, transparent 32%, rgb(1 7 20 / 0.42) 76%, rgb(0 4 14 / 0.8) 100%);
}
.mecha-ocean-entrance__vortex {
  position: absolute;
  inset: -6%;
  pointer-events: none;
  opacity: 0;
  animation: mecha-ocean-vortex-life 6000ms linear both;
}
.mecha-ocean-entrance__vortex > svg { display: block; width: 100%; height: 100%; }
@keyframes mecha-ocean-vortex-life {
  0% { opacity: 0; }
  11% { opacity: 0.86; }
  26% { opacity: 1; }
  60% { opacity: 0.7; }
  86%, 100% { opacity: 0; }
}
.ocean-vortex__spin {
  transform-box: view-box;
  transform-origin: 800px 480px;
  animation: mecha-ocean-vortex-spin 24s linear infinite;
  will-change: transform;
}
@keyframes mecha-ocean-vortex-spin {
  0% { transform: rotate(0deg); }
100% { transform: rotate(360deg); }
}
.ocean-vortex__halo { fill: none; stroke: rgb(61 139 255 / 0.18); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
.ocean-vortex__core { fill: none; stroke: rgb(135 213 255 / 0.44); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.ocean-vortex__fine { fill: none; stroke: rgb(112 200 255 / 0.28); stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 2 14; }
.ocean-vortex__node {
  fill: rgb(225 247 255 / 0.9);
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ocean-vortex-node 2200ms ease-in-out var(--nd, 0ms) both;
}
@keyframes mecha-ocean-vortex-node {
  0% { opacity: 0; transform: scale(0.35); }
  30% { opacity: 0.95; transform: scale(1.25); }
100% { opacity: 0; transform: scale(0.7); }
}
.ocean-ripple {
  fill: none;
  stroke: rgb(125 211 255 / 0.46);
  stroke-width: 1.6;
  vector-effect: non-scaling-stroke;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ocean-ripple 2900ms cubic-bezier(0.16, 0.6, 0.24, 1) var(--rd, 0ms) both;
}
@keyframes mecha-ocean-ripple {
  0% { opacity: 0; transform: scale(0.1); }
  14% { opacity: 0.82; }
  55% { opacity: 0.48; }
100% { opacity: 0; transform: scale(1.16); }
}
.mecha-ocean-entrance__waves {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.mecha-ocean-entrance__waves > svg { display: block; width: 100%; height: 100%; }
.ocean-wave-layer {
  animation: mecha-ocean-wave-rise 6000ms cubic-bezier(0.2, 0.65, 0.25, 1) var(--wave-delay, 0ms) both;
  will-change: transform, opacity;
}
@keyframes mecha-ocean-wave-rise {
  0% { opacity: 0; transform: translate3d(0, 230px, 0); }
  14% { opacity: 1; }
  28% { opacity: 1; transform: translate3d(-16px, -6px, 0); }
  52% { opacity: 0.95; transform: translate3d(12px, -16px, 0); }
  76% { opacity: 0.86; transform: translate3d(-8px, 0, 0); }
  86% { opacity: 0.7; }
100% { opacity: 0; transform: translate3d(10px, 64px, 0); }
}
.ocean-wave__foam, .ocean-wave__foam-halo {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: mecha-ocean-foam-draw 1700ms cubic-bezier(0.16, 0.68, 0.26, 1) var(--foam-delay, 520ms) both;
}
.ocean-wave__foam-halo { stroke-width: 8; stroke: rgb(92 185 255 / 0.16); }
.ocean-wave__foam { stroke-width: 1.8; stroke: rgb(188 235 255 / 0.72); }
@keyframes mecha-ocean-foam-draw {
  0% { stroke-dashoffset: 100; }
100% { stroke-dashoffset: 0; }
}
.mecha-ocean-entrance__bubbles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.ocean-bubble {
  position: absolute;
  left: var(--x, 50%);
  bottom: -40px;
  width: var(--s, 6px);
  height: var(--s, 6px);
  border-radius: 50%;
  border: 1px solid rgb(169 230 255 / 0.48);
  background: radial-gradient(circle at 32% 30%, rgb(235 250 255 / 0.92), rgb(122 215 255 / 0.26) 42%, rgb(50 140 255 / 0.08) 68%, transparent 74%);
  box-shadow: inset 0 0 5px rgb(130 220 255 / 0.35);
  opacity: 0;
  animation: mecha-ocean-bubble-rise var(--dur, 3600ms) linear var(--delay, 0ms) both;
  will-change: transform, opacity;
}
@keyframes mecha-ocean-bubble-rise {
  0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.55); }
  9% { opacity: 0.85; }
  72% { opacity: 0.66; }
100% { opacity: 0; transform: translate3d(var(--drift, 0px), -112vh, 0) scale(1.16); }
}
.mecha-ocean-entrance__manta {
  position: absolute;
  top: 10.5%;
  left: 0;
  width: clamp(220px, 26vw, 408px);
  opacity: 0;
  pointer-events: none;
  animation: mecha-ocean-manta-glide var(--manta-dur, 5400ms) cubic-bezier(0.24, 0.45, 0.32, 1) var(--manta-delay, 180ms) both;
  will-change: transform, opacity;
}
.mecha-ocean-entrance__manta > svg { display: block; width: 100%; height: auto; overflow: visible; }
.mecha-ocean-entrance__manta--small {
  top: 24%;
  width: clamp(104px, 12vw, 176px);
  --manta-delay: 880ms;
  --manta-dur: 4900ms;
}
@keyframes mecha-ocean-manta-glide {
  0% { opacity: 0; transform: translate3d(-30vw, 34px, 0) rotate(-10deg) scale(0.9); }
  8%, 78% { opacity: 0.94; }
  50% { transform: translate3d(46vw, -12px, 0) rotate(-3deg) scale(1); }
100% { opacity: 0; transform: translate3d(126vw, -36px, 0) rotate(5deg) scale(1.04); }
}
.ocean-manta__wings {
  transform-box: view-box;
  transform-origin: 180px 112px;
  animation: mecha-ocean-manta-flap 1500ms ease-in-out infinite alternate;
}
@keyframes mecha-ocean-manta-flap {
  0% { transform: translateY(4px) scaleY(0.92); }
100% { transform: translateY(-5px) scaleY(1.04); }
}
.ocean-manta__halo { fill: rgb(92 186 255 / 0.08); stroke: rgb(122 215 255 / 0.22); stroke-width: 8; stroke-linejoin: round; }
.ocean-manta__body { stroke: rgb(187 234 255 / 0.72); stroke-width: 1.6; stroke-linejoin: round; }
.ocean-manta__vein { fill: none; stroke: rgb(196 236 255 / 0.36); stroke-width: 1.15; stroke-linecap: round; }
.ocean-manta__rim { fill: none; stroke: rgb(234 250 255 / 0.68); stroke-width: 1.6; stroke-linecap: round; }
.ocean-manta__cephalic { fill: rgb(113 199 255 / 0.5); stroke: rgb(203 238 255 / 0.6); stroke-width: 1.2; stroke-linejoin: round; }
.ocean-manta__tail { fill: rgb(150 218 255 / 0.48); }
.ocean-manta__eye { fill: #f1fbff; opacity: 0.85; }
.ocean-manta__spark { fill: none; stroke: rgb(203 240 255 / 0.6); stroke-width: 1.3; stroke-linecap: round; }
.mecha-ocean-entrance__jelly {
  position: absolute;
  width: clamp(128px, 15vw, 222px);
  opacity: 0;
  pointer-events: none;
  animation: mecha-ocean-jelly-life 6000ms ease-in-out var(--jelly-delay, 0ms) both;
  will-change: transform, opacity;
}
.mecha-ocean-entrance__jelly > svg { display: block; width: 100%; height: auto; overflow: visible; }
.mecha-ocean-entrance__jelly--left { left: 4.2%; top: 29%; --jelly-delay: 160ms; }
.mecha-ocean-entrance__jelly--right { right: 4%; top: 9%; width: clamp(108px, 12.5vw, 184px); --jelly-delay: 420ms; }
@keyframes mecha-ocean-jelly-life {
  0% { opacity: 0; transform: translate3d(0, 46px, 0) scale(0.93); }
  14% { opacity: 0.88; }
  28% { opacity: 0.90; transform: translate3d(12px, -16px, 0) scale(1); }
  55% { opacity: 0.72; transform: translate3d(-8px, -46px, 0) scale(1.03); }
  76% { opacity: 0.50; transform: translate3d(9px, -74px, 0) scale(1.06); }
  86% { opacity: 0; transform: translate3d(13px, -96px, 0) scale(1.08); }
100% { opacity: 0; transform: translate3d(13px, -100px, 0) scale(1.08); }
}
.ocean-jelly__bell {
  transform-box: view-box;
  transform-origin: 110px 136px;
  animation: mecha-ocean-jelly-bell 2500ms ease-in-out infinite alternate;
}
@keyframes mecha-ocean-jelly-bell {
  0% { transform: scale(0.97, 0.94); }
100% { transform: scale(1.02, 1.04); }
}
.ocean-jelly__tentacles {
  transform-box: view-box;
  transform-origin: 110px 138px;
  animation: mecha-ocean-jelly-sway-a 2800ms ease-in-out infinite alternate;
}
.ocean-jelly__arms {
  transform-box: view-box;
  transform-origin: 110px 136px;
  animation: mecha-ocean-jelly-sway-b 2300ms ease-in-out infinite alternate;
}
@keyframes mecha-ocean-jelly-sway-a {
  0% { transform: rotate(-2.4deg); }
100% { transform: rotate(2.4deg); }
}
@keyframes mecha-ocean-jelly-sway-b {
  0% { transform: rotate(2deg); }
100% { transform: rotate(-2deg); }
}
.ocean-jelly__glow { opacity: 0.78; }
.ocean-jelly__body { stroke: rgb(206 241 255 / 0.7); stroke-width: 1.8; stroke-linejoin: round; }
.ocean-jelly__halo { fill: none; stroke: rgb(122 216 255 / 0.24); stroke-width: 8; stroke-linejoin: round; }
.ocean-jelly__rib { fill: none; stroke: rgb(184 232 255 / 0.34); stroke-width: 1.2; stroke-linecap: round; }
.ocean-jelly__rim { fill: none; stroke: rgb(233 250 255 / 0.68); stroke-width: 1.7; stroke-linecap: round; }
.ocean-jelly__spark { fill: rgb(230 248 255 / 0.82); }
.ocean-jelly__tentacle { stroke-width: 1.9; stroke-linecap: round; opacity: 0.62; }
.ocean-jelly__arm { stroke-width: 3.2; stroke-linecap: round; opacity: 0.5; }
.mecha-ocean-entrance__title {
  position: absolute;
  left: 50%;
  top: 43.5%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(92vw, 1140px);
  text-align: center;
  pointer-events: none;
  opacity: 0;
  animation: mecha-ocean-title-life 6000ms cubic-bezier(0.22, 0.55, 0.26, 1) both;
  will-change: transform, opacity;
}
@keyframes mecha-ocean-title-life {
  0% { opacity: 0; transform: translate3d(-50%, calc(-50% + 34px), 0); }
  9% { opacity: 1; transform: translate3d(-50%, calc(-50% + 8px), 0); }
  20% { opacity: 1; transform: translate3d(-50%, -50%, 0); }
  58% { opacity: 1; transform: translate3d(-50%, calc(-50% - 5px), 0); }
  76% { opacity: 1; transform: translate3d(-50%, calc(-50% - 10px), 0); }
  86% { opacity: 0; transform: translate3d(-50%, calc(-50% - 24px), 0); }
100% { opacity: 0; transform: translate3d(-50%, calc(-50% - 24px), 0); }
}
.mecha-ocean-entrance__eyebrow {
  display: block;
  padding-left: 0.42em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 1vw, 14px);
  letter-spacing: 0.42em;
  color: rgb(160 223 255 / 0.86);
  text-shadow: 0 0 14px rgb(61 160 255 / 0.55);
  opacity: 0;
  animation: mecha-ocean-caption-in 1000ms cubic-bezier(0.16, 0.7, 0.24, 1) 140ms both;
}
.mecha-ocean-entrance__main {
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: clamp(8px, 1.1vw, 20px);
  font-size: clamp(78px, 10.6vw, 154px);
  line-height: 1;
  font-weight: 700;
}
.ocean-title__char {
  display: inline-block;
  opacity: 0;
  animation: mecha-ocean-char-rise 1000ms cubic-bezier(0.16, 0.72, 0.24, 1) calc(300ms + var(--i, 0) * 96ms) both;
  will-change: transform, opacity;
}
.ocean-title__ink {
  display: block;
  padding: 0.02em 0.02em 0.1em;
  background: linear-gradient(180deg, #f2fcff 0%, #c6ecff 24%, #7fd2ff 54%, #4b9cff 80%, #2a61d8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 16px rgb(100 195 255 / 0.48)) drop-shadow(0 12px 26px rgb(6 28 96 / 0.55));
  animation: mecha-ocean-char-bob 3000ms ease-in-out calc(1380ms + var(--i, 0) * 130ms) infinite alternate;
}
@keyframes mecha-ocean-char-rise {
  0% { opacity: 0; transform: translate3d(0, 0.48em, 0) scale(0.9) rotate(2.2deg); }
  58% { opacity: 1; }
100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
}
@keyframes mecha-ocean-char-bob {
  0% { transform: translate3d(0, 0, 0); }
100% { transform: translate3d(0, -5px, 0); }
}
.mecha-ocean-entrance__rule {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(46vw, 460px);
  height: 14px;
  opacity: 0;
  animation: mecha-ocean-rule-in 1200ms cubic-bezier(0.16, 0.7, 0.26, 1) 660ms both;
}
.mecha-ocean-entrance__rule::before,
.mecha-ocean-entrance__rule::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(122 211 255 / 0.75) 30%, rgb(214 246 255 / 0.94));
  box-shadow: 0 0 10px rgb(64 163 255 / 0.45);
}
.mecha-ocean-entrance__rule::after {
  background: linear-gradient(90deg, rgb(214 246 255 / 0.94), rgb(122 211 255 / 0.75) 70%, transparent);
}
.mecha-ocean-entrance__rule i {
  width: 7px;
  height: 7px;
  margin: 0 13px;
  transform: rotate(45deg);
  background: #e2f7ff;
  box-shadow: 0 0 12px #7ad7ff, 0 0 26px rgb(61 139 255 / 0.7);
}
@keyframes mecha-ocean-rule-in {
  0% { opacity: 0; transform: scaleX(0.12); }
100% { opacity: 1; transform: scaleX(1); }
}
.mecha-ocean-entrance__sub {
  display: block;
  padding-left: 0.46em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  letter-spacing: 0.46em;
  color: rgb(174 225 255 / 0.86);
  text-shadow: 0 0 12px rgb(61 154 255 / 0.48);
  opacity: 0;
  animation: mecha-ocean-caption-in 1000ms cubic-bezier(0.16, 0.7, 0.24, 1) 820ms both;
}
@keyframes mecha-ocean-caption-in {
  0% { opacity: 0; transform: translate3d(0, 12px, 0); }
100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
.mecha-ocean-entrance__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
html[data-ocean-entrance="pulse"] .ocean-tide__aura { animation: mecha-ocean-pulse-aura 2200ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-ocean-entrance="pulse"] .ocean-tide__bell { animation: mecha-ocean-pulse-bell 2200ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-ocean-entrance="pulse"] .ocean-tide__ring--a { animation: mecha-ocean-pulse-ring 1800ms cubic-bezier(0.18, 0.7, 0.25, 1) 120ms both; }
html[data-ocean-entrance="pulse"] .ocean-tide__ring--b { animation: mecha-ocean-pulse-ring 1800ms cubic-bezier(0.18, 0.7, 0.25, 1) 460ms both; }
@keyframes mecha-ocean-pulse-aura {
  0% { opacity: 0; transform: scale(0.72); }
  20% { opacity: 0.95; transform: scale(1.14); }
  52% { opacity: 0.72; transform: scale(1.42); }
100% { opacity: 0; transform: scale(1.8); }
}
@keyframes mecha-ocean-pulse-bell {
  0% { opacity: 0; transform: scale(0.84); }
  18% { opacity: 1; transform: scale(1.17); }
  36% { transform: scale(0.96); }
  54% { opacity: 1; transform: scale(1.1); }
  78% { opacity: 0.95; transform: scale(1); }
100% { opacity: 0; transform: scale(1.04); }
}
@keyframes mecha-ocean-pulse-ring {
  0% { opacity: 0; transform: scale(0.55); }
  16% { opacity: 1; }
100% { opacity: 0; transform: scale(2.1); }
}
/* EMBER // FORGE CONVERGENCE: daily forge ceremony. Twin banks of molten
   lanes race inward from both edges at the same instant and in the same lava
   orange, fuse in a hexagonal crucible at the centre, unveil the gold title
   at an unhurried pace, then let the title fade before every lane drops away
   from top to bottom. */
.mecha-ember-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  color: #ffc46e;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-ember-entrance-out 7200ms linear both;
  will-change: opacity;
}
@keyframes mecha-ember-entrance-out {
  0%, 88% { opacity: 1; }
 100% { opacity: 0; }
}
.mecha-ember-entrance__depth {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  background:
    radial-gradient(64% 58% at 50% 50%, rgb(98 44 14 / 0.44) 0%, rgb(46 22 9 / 0.62) 36%, rgb(15 8 4 / 0.86) 72%, rgb(7 4 2 / 0.97) 100%),
    linear-gradient(180deg, rgb(20 10 4 / 0.92) 0%, rgb(12 6 3 / 0.88) 42%, rgb(6 3 1 / 0.96) 100%);
  animation: mecha-ember-depth-in 520ms ease-out both;
  will-change: opacity;
}
@keyframes mecha-ember-depth-in {
  0% { opacity: 0; }
 100% { opacity: 1; }
}
.mecha-ember-entrance__ambient {
  position: absolute;
  inset: -10%;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(36% 46% at 12% 48%, rgb(255 115 32 / 0.20) 0%, transparent 72%),
    radial-gradient(36% 46% at 88% 48%, rgb(255 115 32 / 0.20) 0%, transparent 72%),
    radial-gradient(34% 38% at 50% 50%, rgb(255 162 64 / 0.22) 0%, transparent 72%);
  opacity: 0;
  animation: mecha-ember-depth-in 700ms ease-out both;
  will-change: opacity;
}
.mecha-ember-entrance__lanes {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.mecha-ember-entrance__svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.ember-lane {
  animation: mecha-ember-lane-drop 1450ms cubic-bezier(0.45, 0, 0.78, 0.55) calc(5050ms + var(--row, 0) * 66ms) both;
  will-change: transform, opacity;
}
.ember-lane__bed {
  fill: none;
  stroke: rgb(255 160 82 / 0.22);
  stroke-width: 1.1;
  stroke-linejoin: round;
}
.ember-lane__hot {
  fill: none;
  stroke: #ff9a3d;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  animation: mecha-ember-lane-hot 1650ms cubic-bezier(0.3, 0.02, 0.2, 1) 150ms both;
}
@keyframes mecha-ember-lane-hot {
  0%, 86% { opacity: 0; }
 100% { opacity: 0.78; }
}
.ember-lane__flow {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 24 14 5 81;
  stroke-dashoffset: 29;
  opacity: 0;
  animation: mecha-ember-lane-flow 1650ms cubic-bezier(0.3, 0.02, 0.2, 1) 150ms both;
}
.ember-lane__flow--glow {
  stroke: rgb(255 106 31 / 0.42);
  stroke-width: 10;
}
.ember-lane__flow--core {
  stroke: #ffb347;
  stroke-width: 2.8;
}
@keyframes mecha-ember-lane-flow {
  0% { stroke-dashoffset: 29; opacity: 0; }
  7% { opacity: 1; }
  88% { opacity: 1; }
 100% { stroke-dashoffset: -100; opacity: 0; }
}
@keyframes mecha-ember-lane-drop {
  0% { transform: translateY(0); opacity: 1; }
  12% { opacity: 1; }
 100% { transform: translateY(1140px); opacity: 0; }
}
.ember-core {
  animation: mecha-ember-lane-drop 1450ms cubic-bezier(0.45, 0, 0.78, 0.55) calc(5050ms + 3.5 * 66ms) both;
  will-change: transform, opacity;
}
.ember-core__aura {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ember-core-aura 1900ms ease-out 1650ms both;
}
@keyframes mecha-ember-core-aura {
  0% { opacity: 0; transform: scale(0.35); }
  20% { opacity: 1; transform: scale(1.08); }
  46% { opacity: 0.72; transform: scale(1.24); }
 100% { opacity: 0; transform: scale(1.58); }
}
.ember-core__sigil {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ember-core-sigil 2700ms cubic-bezier(0.2, 0.7, 0.2, 1) 1750ms both;
}
@keyframes mecha-ember-core-sigil {
  0% { opacity: 0; transform: scale(0.58) rotate(-24deg); }
  20% { opacity: 1; transform: scale(1.14) rotate(0deg); }
  34% { opacity: 1; transform: scale(1) rotate(0deg); }
 100% { opacity: 0.55; transform: scale(1) rotate(0deg); }
}
.ember-core__hex {
  fill: none;
  stroke: #ff9a3d;
  stroke-width: 2.2;
  stroke-linejoin: round;
}
.ember-core__hex--inner {
  stroke: #ffd27a;
  stroke-width: 1.2;
  opacity: 0.78;
}
.ember-core__spine {
  fill: none;
  stroke: #ffc45c;
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.85;
}
.ember-core__diamond {
  fill: url(#mechaEmberEntranceCore);
  stroke: #fff2c9;
  stroke-width: 1.2;
}
.ember-core__vertex { fill: #ffe2a3; }
.ember-core__flash {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ember-core-flash 1500ms cubic-bezier(0.16, 0.7, 0.3, 1) 1720ms both;
}
@keyframes mecha-ember-core-flash {
  0% { opacity: 0; transform: scale(0.2); }
  18% { opacity: 1; transform: scale(2.2); }
 100% { opacity: 0; transform: scale(3.2); }
}
.ember-spark {
  fill: #ffb347;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-ember-spark var(--t, 2800ms) ease-out var(--d, 0ms) both;
}
@keyframes mecha-ember-spark {
  0% { opacity: 0; transform: translateY(18px) scale(0.5); }
  18% { opacity: 0.9; }
  75% { opacity: 0.65; }
 100% { opacity: 0; transform: translateY(-96px) scale(0.2); }
}
.mecha-ember-entrance__pool {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 2;
  width: min(80vw, 1140px);
  height: min(42vh, 360px);
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, -50%);
  background: radial-gradient(ellipse at center, rgb(18 9 4 / 0.88) 0%, rgb(22 11 5 / 0.72) 38%, rgb(22 11 5 / 0.34) 62%, transparent 78%);
  animation: mecha-ember-pool 3100ms cubic-bezier(0.22, 0.61, 0.25, 1) 1950ms both;
  will-change: opacity;
}
@keyframes mecha-ember-pool {
  0% { opacity: 0; }
  29% { opacity: 1; }
  69% { opacity: 1; }
 100% { opacity: 0; }
}
.mecha-ember-entrance__title {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 1.7vh, 18px);
  pointer-events: none;
  text-align: center;
  opacity: 0;
  transform-origin: center;
  animation: mecha-ember-title 3100ms cubic-bezier(0.22, 0.61, 0.25, 1) 1950ms both;
  will-change: opacity, transform;
}
@keyframes mecha-ember-title {
  0% { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.97); }
  29% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  69% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
 100% { opacity: 0; transform: translate3d(0, -7px, 0) scale(1.015); }
}
.mecha-ember-entrance__eyebrow {
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 16px);
  letter-spacing: 0.44em;
  padding-left: 0.44em;
  color: rgb(255 211 135 / 0.9);
  text-shadow: 0 0 12px rgb(255 138 46 / 0.45);
}
.mecha-ember-entrance__main {
  display: block;
  padding: 0.02em 0.12em 0.08em;
  font-size: clamp(64px, 8.8vw, 142px);
  line-height: 1.06;
  font-weight: 900;
  letter-spacing: 0.12em;
}
.ember-title__ink {
  display: block;
  background: linear-gradient(180deg, #fff9db 0%, #ffe9a6 24%, #ffd166 48%, #f5a63a 72%, #d47a22 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 18px rgb(255 166 64 / 0.58)) drop-shadow(0 12px 24px rgb(24 9 2 / 0.75));
}
.mecha-ember-entrance__rule {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(48vw, 480px);
  height: 14px;
}
.mecha-ember-entrance__rule::before,
.mecha-ember-entrance__rule::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(255 180 78 / 0.8) 30%, rgb(255 236 181 / 0.95));
  box-shadow: 0 0 10px rgb(255 123 36 / 0.5);
}
.mecha-ember-entrance__rule::after {
  background: linear-gradient(90deg, rgb(255 236 181 / 0.95), rgb(255 180 78 / 0.8) 70%, transparent);
}
.mecha-ember-entrance__rule i {
  width: 8px;
  height: 8px;
  margin: 0 14px;
  transform: rotate(45deg);
  background: #ffe9b0;
  box-shadow: 0 0 12px #ffb347, 0 0 26px rgb(255 107 31 / 0.75);
}
.mecha-ember-entrance__sub {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1.05em;
  padding-left: 0.46em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  letter-spacing: 0.46em;
  color: rgb(255 216 150 / 0.92);
  text-shadow: 0 0 12px rgb(255 118 32 / 0.48);
}
.mecha-ember-entrance__sub span { display: block; }
.mecha-ember-entrance__vignette {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  background: radial-gradient(72% 68% at 50% 50%, transparent 48%, rgb(8 4 2 / 0.52) 100%);
  box-shadow: inset 0 0 140px 30px rgb(6 3 1 / 0.62);
}
.mecha-ember-entrance__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
/* RHEINMETALL // AURUM-VITRUM GATE PROTOCOL: two satin dark-gold and ivory
   light gates glide in from above and below. The complete lock disc is carried
   directly by the upper gate (no exposed bracket) and meets its lower twin on
   the seam. A crisp dark-gold / white nameplate breathes in, the whole disc
   turns one full revolution, and only then do the gates part. */
.mecha-rhein-entrance {
  --rhein-disc-size: clamp(176px, min(21vw, 33vh), 304px);
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  color: #e7d8bc;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  background: #060504;
  animation: mecha-rhein-entrance-out 8400ms linear both;
  will-change: opacity;
}
@keyframes mecha-rhein-entrance-out {
  0%, 93% { opacity: 1; }
 100% { opacity: 0; }
}
.mecha-rhein-entrance__depth {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(54% 48% at 50% 50%, rgb(198 168 118 / 0.24) 0%, rgb(29 24 17 / 0.93) 46%, rgb(6 5 4 / 0.99) 100%),
    repeating-linear-gradient(90deg, transparent 0 118px, rgb(246 232 208 / 0.06) 118px 120px, transparent 120px 240px),
    linear-gradient(180deg, #1b1710 0%, #080706 100%);
  animation: mecha-rhein-depth-in 340ms ease-out both;
}
@keyframes mecha-rhein-depth-in {
  0% { opacity: 0; }
 100% { opacity: 1; }
}
.mecha-rhein-entrance__ambient {
  position: absolute;
  inset: -8%;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(28% 58% at 7% 50%, rgb(221 190 132 / 0.22) 0%, transparent 70%),
    radial-gradient(28% 58% at 93% 50%, rgb(188 154 98 / 0.2) 0%, transparent 70%),
    radial-gradient(34% 38% at 50% 50%, rgb(255 247 234 / 0.13) 0%, transparent 72%),
    linear-gradient(116deg, transparent 34%, rgb(255 248 234 / 0.065) 48%, transparent 58%);
  opacity: 0;
  animation: mecha-rhein-depth-in 760ms ease-out both;
}
.mecha-rhein-entrance__doors {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.mecha-rhein-door {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  will-change: transform;
  backface-visibility: hidden;
}
.mecha-rhein-door--upper {
  top: 0;
  z-index: 3;
  transform-origin: 50% 100%;
  animation: mecha-rhein-gate-upper 8400ms linear both;
}
.mecha-rhein-door--lower {
  bottom: 0;
  z-index: 2;
  transform-origin: 50% 0%;
  animation: mecha-rhein-gate-lower 8400ms linear both;
}
@keyframes mecha-rhein-gate-upper {
  0% { transform: translate3d(0, -142%, 0); animation-timing-function: cubic-bezier(0.42, 0, 0.16, 1); }
  16% { transform: translate3d(0, 0, 0); animation-timing-function: linear; }
  74% { transform: translate3d(0, 0, 0); animation-timing-function: cubic-bezier(0.48, 0, 0.2, 1); }
  95%, 100% { transform: translate3d(0, -142%, 0); }
}
@keyframes mecha-rhein-gate-lower {
  0% { transform: translate3d(0, 142%, 0); animation-timing-function: cubic-bezier(0.42, 0, 0.16, 1); }
  16% { transform: translate3d(0, 0, 0); animation-timing-function: linear; }
  74% { transform: translate3d(0, 0, 0); animation-timing-function: cubic-bezier(0.48, 0, 0.2, 1); }
  95%, 100% { transform: translate3d(0, 142%, 0); }
}
.mecha-rhein-door__plate {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(118deg, transparent 0 15%, rgb(255 250 240 / 0.09) 24%, transparent 34% 57%, rgb(244 227 194 / 0.065) 68%, transparent 80%),
    radial-gradient(76% 125% at 50% 100%, rgb(191 153 88 / 0.24) 0%, transparent 62%),
    repeating-linear-gradient(0deg, transparent 0 38px, rgb(240 226 198 / 0.045) 38px 39px),
    repeating-linear-gradient(90deg, transparent 0 56px, rgb(240 226 198 / 0.035) 56px 57px),
    linear-gradient(90deg,
      rgb(8 7 5 / 0.86) 0%, rgb(140 115 73 / 0.24) 4%, rgb(255 248 234 / 0.13) 8%, rgb(25 21 15 / 0.72) 15%,
      rgb(0 0 0 / 0.78) 16.5%, rgb(142 116 73 / 0.25) 21%, rgb(27 22 15 / 0.62) 35%, rgb(0 0 0 / 0.82) 37%,
      rgb(137 110 68 / 0.24) 42%, rgb(26 21 14 / 0.72) 49.2%, rgb(0 0 0 / 0.82) 50%,
      rgb(0 0 0 / 0.82) 50.8%, rgb(26 21 14 / 0.72) 50.8%, rgb(137 110 68 / 0.24) 58%, rgb(0 0 0 / 0.82) 63%,
      rgb(27 22 15 / 0.62) 65%, rgb(142 116 73 / 0.25) 79%, rgb(0 0 0 / 0.74) 83.5%, rgb(25 21 15 / 0.72) 85%,
      rgb(255 248 234 / 0.13) 92%, rgb(140 115 73 / 0.24) 96%, rgb(8 7 5 / 0.86) 100%),
    linear-gradient(180deg, #342c20 0%, #272118 2%, #1a1610 8%, #14110d 24%, #0f0d0a 58%, #100d0a 82%, #18140e 95%, #070605 100%);
}
.mecha-rhein-door--lower .mecha-rhein-door__plate { transform: scaleY(-1); }
.mecha-rhein-door__ribs {
  position: absolute;
  top: 10%;
  bottom: 10%;
  width: 7.5%;
  opacity: 0.78;
  background:
    repeating-linear-gradient(90deg, transparent 0 9px, rgb(244 231 207 / 0.24) 9px 10px, transparent 10px 23px, rgb(211 177 114 / 0.32) 23px 24px, transparent 24px 38px),
    linear-gradient(180deg, transparent 0%, rgb(255 248 234 / 0.08) 14%, transparent 30% 70%, rgb(255 248 234 / 0.08) 86%, transparent 100%);
}
.mecha-rhein-door__ribs--left { left: 12.6%; }
.mecha-rhein-door__ribs--right { right: 12.6%; }
.mecha-rhein-door__frame {
  position: absolute;
  inset: 3.4% 11%;
  border: 1.5px solid rgb(238 222 194 / 0.42);
  background: linear-gradient(118deg, rgb(255 250 238 / 0.055) 0%, transparent 28% 70%, rgb(222 192 138 / 0.045) 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 248 234 / 0.12),
    inset 0 0 48px rgb(0 0 0 / 0.42),
    0 0 0 1px rgb(225 196 145 / 0.13),
    0 0 26px rgb(221 191 137 / 0.12);
  clip-path: polygon(3% 0, 97% 0, 100% 24%, 100% 76%, 97% 100%, 3% 100%, 0 76%, 0 24%);
}
.mecha-rhein-door__hazard {
  position: absolute;
  left: 11%;
  right: 11%;
  height: 5px;
  opacity: 0.86;
  background: repeating-linear-gradient(90deg, #fff6e4 0 24px, transparent 24px 36px, #d2ad6c 36px 45px, transparent 45px 54px);
  box-shadow: 0 0 14px rgb(255 240 214 / 0.26), 0 0 0 1px rgb(255 248 234 / 0.08);
}
.mecha-rhein-door--upper .mecha-rhein-door__hazard { bottom: 4.6%; }
.mecha-rhein-door--lower .mecha-rhein-door__hazard { top: 4.6%; }
.mecha-rhein-door__rivets {
  position: absolute;
  left: 12%;
  right: 12%;
  height: 12px;
  opacity: 0.82;
  background: radial-gradient(circle at 8px 6px, #fff9ed 0 1.5px, rgb(227 199 148 / 0.8) 1.9px 2.9px, transparent 3.2px) 0 0 / 48px 12px repeat-x;
}
.mecha-rhein-door__rivets--a { top: 2.4%; }
.mecha-rhein-door__rivets--b { bottom: 7.5%; background-position: 22px 0; }
.mecha-rhein-door--lower .mecha-rhein-door__rivets--a { top: auto; bottom: 2.4%; }
.mecha-rhein-door--lower .mecha-rhein-door__rivets--b { bottom: auto; top: 7.5%; }
.mecha-rhein-door__stamp {
  position: absolute;
  top: 14%;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(8px, 0.72vw, 11px);
  line-height: 1.55;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgb(236 224 203 / 0.56);
  text-shadow: 0 1px 0 rgb(0 0 0 / 0.85), 0 0 10px rgb(235 212 170 / 0.22);
  white-space: nowrap;
}
.mecha-rhein-door__stamp b {
  display: block;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: rgb(255 246 229 / 0.84);
  text-shadow: 0 0 10px rgb(236 211 163 / 0.32);
}
.mecha-rhein-door__stamp--left { left: 2.2%; }
.mecha-rhein-door__stamp--right { right: 2.2%; text-align: right; }
.mecha-rhein-door--lower .mecha-rhein-door__stamp { top: auto; bottom: 14%; }
.mecha-rhein-door__seam {
  position: absolute;
  left: 0;
  right: 0;
  height: 14px;
  pointer-events: none;
}
.mecha-rhein-door--upper .mecha-rhein-door__seam {
  bottom: -7px;
  background: linear-gradient(180deg, transparent 0%, rgb(0 0 0 / 0.56) 20%, rgb(209 178 118 / 0.6) 40%, #fff8ea 54%, rgb(209 178 118 / 0.6) 68%, transparent 100%);
  box-shadow: 0 0 20px rgb(253 241 219 / 0.45), 0 0 44px rgb(193 155 89 / 0.32);
}
.mecha-rhein-door--lower .mecha-rhein-door__seam {
  top: -7px;
  background: linear-gradient(0deg, transparent 0%, rgb(0 0 0 / 0.56) 20%, rgb(209 178 118 / 0.6) 40%, #fff8ea 54%, rgb(209 178 118 / 0.6) 68%, transparent 100%);
  box-shadow: 0 0 20px rgb(253 241 219 / 0.45), 0 0 44px rgb(193 155 89 / 0.32);
}
.mecha-rhein-entrance__carrier {
  position: absolute;
  left: 50%;
  top: 100%;
  z-index: 6;
  width: var(--rhein-disc-size);
  height: var(--rhein-disc-size);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.mecha-rhein-entrance__disc {
  position: absolute;
  inset: 0;
  transform-origin: 50% 50%;
  filter: drop-shadow(0 14px 20px rgb(0 0 0 / 0.7)) drop-shadow(0 0 22px rgb(199 162 96 / 0.34)) drop-shadow(0 0 34px rgb(255 245 224 / 0.16));
  animation: mecha-rhein-disc-spin 1650ms cubic-bezier(0.32, 0.04, 0.2, 1) 4550ms both;
  will-change: transform;
}
.mecha-rhein-entrance__disc-svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
@keyframes mecha-rhein-disc-spin {
  0% { transform: rotate(0deg); }
 100% { transform: rotate(360deg); }
}
.rhein-disc__tick { stroke: rgb(248 239 221 / 0.45); stroke-width: 1; stroke-linecap: round; }
.rhein-disc__tick--major { stroke: rgb(255 250 240 / 0.92); stroke-width: 1.6; }
.rhein-disc__spoke { fill: url(#mechaRheinDiscSpoke); stroke: #0b0803; stroke-width: 1.6; stroke-linejoin: round; }
.rhein-disc__spoke-edge { fill: none; stroke: rgb(255 248 234 / 0.5); stroke-width: 1.1; stroke-linecap: round; }
.rhein-disc__spoke-gold { fill: #fff2dc; opacity: 0.88; }
.rhein-disc__spin-ring {
  animation: mecha-rhein-spin-ring 1650ms ease-in-out 4550ms both;
}
@keyframes mecha-rhein-spin-ring {
  0%, 100% { stroke: #b99a67; stroke-opacity: 0.55; }
  46% { stroke: #fff7e8; stroke-opacity: 1; }
}
.mecha-rhein-entrance__impact {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 5;
  width: min(94vw, 1500px);
  height: 2px;
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(90deg, transparent 0%, rgb(190 157 103 / 0.24) 12%, rgb(232 208 164 / 0.88) 36%, #fffaf0 50%, rgb(232 208 164 / 0.88) 64%, rgb(190 157 103 / 0.24) 88%, transparent 100%);
  box-shadow: 0 0 18px rgb(255 244 224 / 0.5), 0 0 46px rgb(189 152 88 / 0.35);
  animation: mecha-rhein-impact 620ms cubic-bezier(0.16, 0.7, 0.3, 1) 1250ms both;
}
@keyframes mecha-rhein-impact {
  0% { opacity: 0; clip-path: inset(0 50% 0 50%); }
  25% { opacity: 1; clip-path: inset(0 0 0 0); }
 100% { opacity: 0; clip-path: inset(0 0 0 0); }
}
.mecha-rhein-entrance__lock-glow {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 5;
  width: var(--rhein-disc-size);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid rgb(247 232 207 / 0.62);
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0;
  box-shadow: 0 0 34px rgb(248 231 204 / 0.28), 0 0 52px rgb(189 152 88 / 0.22), inset 0 0 28px rgb(248 231 204 / 0.16);
  animation: mecha-rhein-lock-glow 780ms cubic-bezier(0.16, 0.7, 0.3, 1) 1220ms both;
}
@keyframes mecha-rhein-lock-glow {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.65); }
  22% { opacity: 0.95; }
 100% { opacity: 0; transform: translate(-50%, -50%) scale(1.32); }
}
.mecha-rhein-entrance__sparks {
  position: absolute;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  pointer-events: none;
}
.mecha-rhein-entrance__sparks i {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--s);
  height: var(--s);
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff 0%, #e8cc9c 44%, transparent 72%);
  box-shadow: 0 0 10px rgb(244 224 186 / 0.72), 0 0 18px rgb(191 151 80 / 0.31);
  opacity: 0;
  animation: mecha-rhein-mote var(--t) linear var(--d) both;
}
@keyframes mecha-rhein-mote {
  0% { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.5); }
  15% { opacity: 0.78; }
  75% { opacity: 0.46; }
 100% { opacity: 0; transform: translate3d(-14px, -66px, 0) scale(0.3); }
}
.mecha-rhein-entrance__title {
  position: absolute;
  inset: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(8px, 1.5vh, 16px);
  pointer-events: none;
  text-align: center;
  opacity: 0;
  animation: mecha-rhein-title 3000ms cubic-bezier(0.22, 0.61, 0.25, 1) 1500ms both;
  will-change: opacity, transform;
}
@keyframes mecha-rhein-title {
  0% { opacity: 0; transform: translate3d(0, 16px, 0); }
  25% { opacity: 1; transform: translate3d(0, 0, 0); }
  70% { opacity: 1; transform: translate3d(0, 0, 0); }
 100% { opacity: 0; transform: translate3d(0, -5px, 0); }
}
.mecha-rhein-entrance__eyebrow {
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 1.05vw, 15px);
  letter-spacing: 0.46em;
  padding-left: 0.46em;
  color: rgb(245 236 220 / 0.9);
  text-shadow: 0 2px 6px rgb(0 0 0 / 0.85), 0 0 16px rgb(238 213 168 / 0.3);
}
.mecha-rhein-entrance__main {
  display: block;
  padding: 0.03em 0.14em 0.09em;
  font-size: clamp(66px, 8.6vw, 138px);
  line-height: 1.06;
  font-weight: 900;
  letter-spacing: 0.12em;
}
.rhein-title__ink {
  display: block;
  background: linear-gradient(180deg, #fffaf0 0%, #f7ebd7 18%, #e6cb9f 40%, #c8a466 62%, #93703c 84%, #5e4520 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter:
    drop-shadow(0 2px 0 rgb(16 11 5 / 0.96))
    drop-shadow(0 0 18px rgb(250 235 209 / 0.25))
    drop-shadow(0 0 34px rgb(196 158 92 / 0.28))
    drop-shadow(0 14px 22px rgb(0 0 0 / 0.88));
}
.mecha-rhein-entrance__rule {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(48vw, 480px);
  height: 14px;
}
.mecha-rhein-entrance__rule::before,
.mecha-rhein-entrance__rule::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(255 248 234 / 0.42) 28%, rgb(226 197 149 / 0.92));
  box-shadow: 0 0 10px rgb(238 214 175 / 0.35);
}
.mecha-rhein-entrance__rule::after {
  background: linear-gradient(90deg, rgb(226 197 149 / 0.92), rgb(255 248 234 / 0.42) 72%, transparent);
}
.mecha-rhein-entrance__rule i {
  width: 8px;
  height: 8px;
  margin: 0 14px;
  transform: rotate(45deg);
  background: #fff7e8;
  box-shadow: 0 0 14px #f6e3c0, 0 0 26px rgb(196 158 92 / 0.55);
}
.mecha-rhein-entrance__sub {
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 1.05vw, 15px);
  letter-spacing: 0.46em;
  padding-left: 0.46em;
  color: rgb(241 232 216 / 0.86);
  text-shadow: 0 2px 6px rgb(0 0 0 / 0.85), 0 0 14px rgb(236 211 165 / 0.28);
}
.mecha-rhein-entrance__vignette {
  position: absolute;
  inset: 0;
  z-index: 7;
  pointer-events: none;
  background: radial-gradient(72% 68% at 50% 50%, transparent 48%, rgb(5 4 3 / 0.56) 100%);
  box-shadow: inset 0 0 150px 34px rgb(4 3 2 / 0.62);
}
.mecha-rhein-entrance__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.mecha-trigger:disabled { opacity: 0.5; cursor: progress; }
.mecha-panel__entrance {
  display: grid;
  gap: 6px;
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid rgb(var(--hud-accent) / 0.14);
}
.mecha-panel__entrance-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: 8.5px;
  letter-spacing: 0.09em;
  color: var(--hud-muted, #8298ad);
}
.mecha-panel__entrance-head b {
  font-weight: 600;
  letter-spacing: 0.12em;
  color: rgb(var(--hud-accent) / 0.9);
}
.mecha-panel__entrance-head span[data-on="true"] { color: rgb(var(--hud-accent) / 0.9); }
.mecha-panel__entrance-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.mecha-mini {
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 26px;
  padding: 0 6px;
  margin: 0;
  border: 1px solid rgb(var(--hud-accent) / 0.22);
  background: rgb(var(--hud-bg) / 0.55);
  color: var(--hud-muted, #8ea5ba);
  font-family: "Cascadia Mono", "Microsoft YaHei UI", monospace;
  font-size: 9px;
  line-height: 1.1;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px);
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}
.mecha-mini:hover:not(:disabled) {
  border-color: rgb(var(--hud-accent) / 0.58);
  color: var(--hud-text, #e5f2fc);
}
.mecha-mini[data-on="true"] {
  border-color: rgb(var(--hud-accent) / 0.72);
  color: rgb(var(--hud-accent) / 0.98);
  background: rgb(var(--hud-accent) / 0.12);
}
.mecha-mini[data-muted="true"] { opacity: 0.58; }
.mecha-mini:focus-visible { outline: 2px solid rgb(var(--hud-accent) / 0.9); outline-offset: 2px; }
.mecha-mini:disabled { opacity: 0.4; cursor: not-allowed; }

/* AI DREAM // ONEIRIC SYNTHESIS: the seventh skin. A deep-indigo dreamfield
   with aurora ribbons, a turning multi-layer neural rosette, floating memory
   shards, drifting motes, EEG traces and data-rain. Its breathing beacon
   becomes a mint → peach → rose iris; the daily entrance opens like a lucid
   dream portal, unveils an iridescent title and then draws the veil back
   from the beacon so the real neural iris blooms in its place. */
html[data-mecha-theme="dream"] {
  --mecha-accent: #68f5d0;
  --mecha-accent-2: #ffae7a;
  --mecha-hot: #ff7ad4;
  --mecha-bg-0: #080b17;
  --mecha-bg-1: #0d1122;
  --mecha-bg-2: #141a33;
  --mecha-bg-3: #1d2545;
  --mecha-breathe-speed: 7.2s;
  --mecha-flow-speed: 38s;
}
.mecha-wallpaper__dream {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="dream"] .mecha-wallpaper__dream { display: block; }
.mecha-wallpaper__dream::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgb(104 245 208 / 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgb(104 245 208 / 0.045) 1px, transparent 1px);
  background-size: 82px 82px;
  -webkit-mask-image: radial-gradient(ellipse 74% 68% at 50% 50%, transparent 0%, transparent 28%, #000 88%);
  mask-image: radial-gradient(ellipse 74% 68% at 50% 50%, transparent 0%, transparent 28%, #000 88%);
}
.mecha-dream-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
}
.dream-base__halo { fill: url(#mechaDreamHalo); }
.dream-base__horizon { fill: url(#mechaDreamHorizon); opacity: 0.72; }
.dream-base__gridline { fill: none; stroke: rgb(151 232 226 / 0.07); stroke-width: 1; }
.dream-base__constellation { fill: none; stroke: rgb(169 240 231 / 0.16); stroke-width: 1; }
.dream-base__constellation--warm { stroke: rgb(255 174 122 / 0.17); }
.dream-base__node { fill: #141b34; stroke: rgb(155 247 232 / 0.56); stroke-width: 1; }
.dream-base__node--warm { stroke: rgb(255 174 122 / 0.62); }
.dream-base__twinkle {
  animation: mecha-dream-twinkle var(--dur, 7s) ease-in-out var(--delay, 0s) infinite alternate;
  will-change: opacity;
}
.dream-base__petal { fill: none; stroke-linejoin: round; }
.dream-base__petal--long { stroke: url(#mechaDreamPetals); stroke-width: 1.35; opacity: 0.58; }
.dream-base__petal--short { stroke: url(#mechaDreamThin); stroke-width: 1.05; opacity: 0.42; }
.dream-base__vein { fill: none; stroke: rgb(207 255 243 / 0.36); stroke-width: 0.9; stroke-linecap: round; }
.dream-base__vein--warm { stroke: rgb(255 199 162 / 0.4); }
.dream-base__orbit { fill: none; stroke: rgb(167 243 232 / 0.24); stroke-width: 1.1; }
.dream-base__orbit--dotted { stroke: rgb(189 244 236 / 0.3); stroke-dasharray: 2 10; }
.dream-base__orbit--warm { stroke: rgb(255 177 134 / 0.3); stroke-dasharray: 16 12 2 12; }
.dream-base__orbit--rose { stroke: rgb(255 134 220 / 0.28); stroke-dasharray: 3 9; }
.dream-base__ring { fill: none; stroke: rgb(175 244 234 / 0.22); stroke-width: 1; }
.dream-base__ring--dotted { stroke-dasharray: 1 9; opacity: 0.82; }
.dream-base__ring--warm { stroke: rgb(255 188 147 / 0.3); stroke-dasharray: 22 18 3 18; }
.dream-base__shard { fill: rgb(168 244 236 / 0.08); stroke: rgb(182 247 238 / 0.38); stroke-width: 1; }
.dream-base__shard--warm { fill: rgb(255 183 143 / 0.07); stroke: rgb(255 195 160 / 0.4); }
.dream-base__shard--rose { fill: rgb(255 142 226 / 0.06); stroke: rgb(255 153 227 / 0.36); }
.dream-base__label {
  fill: rgb(190 228 228 / 0.62);
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: 14px;
  letter-spacing: 3.6px;
}
.dream-base__label--dim { fill: rgb(165 197 216 / 0.46); font-size: 11px; letter-spacing: 3.1px; }
.dream-base__label--warm { fill: rgb(255 206 171 / 0.56); }
.dream-base__code { fill: rgb(180 246 234 / 0.2); font-family: "Cascadia Mono", "Consolas", monospace; font-size: 9px; letter-spacing: 2.4px; }

.dream-ribbon__base { fill: none; stroke-width: 2.2; stroke-linecap: round; opacity: 0.24; }
.dream-ribbon--a .dream-ribbon__base { stroke: #68f5d0; }
.dream-ribbon--b .dream-ribbon__base { stroke: #ff9bd9; opacity: 0.2; }
.dream-ribbon--c .dream-ribbon__base { stroke: #ffae7a; opacity: 0.22; }
.dream-ribbon__drift {
  animation: mecha-dream-drift var(--drift, 18s) ease-in-out var(--drift-delay, 0s) infinite alternate;
  will-change: transform;
}
.dream-ribbon__halo {
  fill: none;
  stroke-width: 26;
  stroke-linecap: round;
  opacity: 0.07;
}
.dream-ribbon--a .dream-ribbon__halo { stroke: #68f5d0; }
.dream-ribbon--b .dream-ribbon__halo { stroke: #ff8ed6; }
.dream-ribbon--c .dream-ribbon__halo { stroke: #ffae7a; }
.dream-fx__flow {
  fill: none;
  stroke-linecap: round;
  stroke-width: 2.6;
  stroke-dasharray: 4 96;
  opacity: 0.86;
  animation: mecha-dream-dash var(--dur, 9s) linear var(--delay, 0s) infinite;
  will-change: stroke-dashoffset;
}
.dream-fx__flow--mint { stroke: #afffec; filter: drop-shadow(0 0 3px rgb(104 245 208 / 0.7)); }
.dream-fx__flow--peach { stroke: #ffd3b3; filter: drop-shadow(0 0 3px rgb(255 174 122 / 0.7)); }
.dream-fx__flow--rose { stroke: #ffb8ec; filter: drop-shadow(0 0 3px rgb(255 122 212 / 0.65)); }
.dream-fx__flow--white { stroke: #f8fffb; }
.dream-rosette__spin {
  transform-box: fill-box;
  transform-origin: center;
  backface-visibility: hidden;
  will-change: transform;
}
.dream-rosette__spin--outer { animation: mecha-dream-spin 112s linear infinite; }
.dream-rosette__spin--mid { animation: mecha-dream-spin-rev 84s linear infinite; }
.dream-rosette__spin--inner { animation: mecha-dream-spin 58s linear infinite; }
.dream-rosette__spin--orbit-a { animation: mecha-dream-spin 62s linear infinite; }
.dream-rosette__spin--orbit-b { animation: mecha-dream-spin-rev 46s linear infinite; }
.dream-rosette__petal { fill: rgb(104 245 208 / 0.05); stroke: rgb(152 255 235 / 0.72); stroke-width: 1.25; stroke-linejoin: round; }
.dream-rosette__petal--mid { fill: rgb(255 174 122 / 0.05); stroke: rgb(255 194 151 / 0.7); stroke-width: 1.3; }
.dream-rosette__petal--inner { fill: rgb(255 122 212 / 0.065); stroke: rgb(255 157 228 / 0.74); stroke-width: 1.35; }
.dream-rosette__filament {
  fill: none;
  stroke: rgb(206 255 246 / 0.56);
  stroke-width: 1;
  stroke-linecap: round;
}
.dream-rosette__filament--warm { stroke: rgb(255 214 184 / 0.52); }
.dream-rosette__filament--rose { stroke: rgb(255 186 238 / 0.52); }
.dream-rosette__bead { fill: #effffb; }
.dream-rosette__bead--warm { fill: #ffd9bd; }
.dream-rosette__bead--rose { fill: #ffc7ee; }
.dream-rosette__bead--hollow { fill: #0a1022; stroke: rgb(183 247 236 / 0.6); stroke-width: 1.1; }
.dream-rosette__orbit { fill: none; stroke: rgb(171 243 233 / 0.28); stroke-width: 1.2; }
.dream-rosette__orbit--dotted { stroke-dasharray: 2 12; stroke: rgb(190 245 237 / 0.33); }
.dream-rosette__orbit--warm { stroke: rgb(255 180 138 / 0.32); stroke-dasharray: 26 16 3 16; }
.dream-rosette__orbit--rose { stroke: rgb(255 136 221 / 0.32); stroke-dasharray: 4 14; }
.dream-rosette__core {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-core var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.dream-rosette__pupil {
  fill: #07121f;
  stroke: #d6fff5;
  stroke-width: 1.4;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-pupil var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}
.dream-rosette__aperture { fill: rgb(255 255 255 / 0.84); }
.dream-rosette__spark {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-spark 3.4s ease-in-out var(--delay, 0s) infinite;
  will-change: transform, opacity;
}
.dream-fx__shard {
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-shard var(--dur, 18s) ease-in-out var(--delay, 0s) infinite alternate;
  will-change: transform, opacity;
}
.dream-fx__shard--mint { fill: rgb(123 247 220 / 0.12); stroke: rgb(187 255 240 / 0.72); stroke-width: 1.1; }
.dream-fx__shard--peach { fill: rgb(255 185 144 / 0.12); stroke: rgb(255 215 183 / 0.72); stroke-width: 1.1; }
.dream-fx__shard--rose { fill: rgb(255 141 224 / 0.11); stroke: rgb(255 186 237 / 0.7); stroke-width: 1.1; }
.dream-fx__mote {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: mecha-dream-mote var(--dur, 14s) linear var(--delay, 0s) infinite;
  will-change: transform, opacity;
}
.dream-fx__eeg {
  fill: none;
  stroke-width: 1.3;
  stroke-linecap: round;
  stroke-dasharray: 2 4;
  opacity: 0.6;
  animation: mecha-dream-dash var(--dur, 10s) linear var(--delay, 0s) infinite;
  will-change: stroke-dashoffset;
}
.dream-fx__eeg--mint { stroke: rgb(132 246 224 / 0.6); }
.dream-fx__eeg--warm { stroke: rgb(255 181 139 / 0.54); }
.dream-fx__rain {
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-dasharray: 1 10 4 16 1 22;
  animation: mecha-dream-dash var(--dur, 9s) linear var(--delay, 0s) infinite;
  will-change: stroke-dashoffset;
}
.dream-fx__rain--mint { stroke: rgb(132 247 223 / 0.4); }
.dream-fx__rain--rose { stroke: rgb(255 153 224 / 0.34); }
.dream-fx__rain--warm { stroke: rgb(255 193 151 / 0.34); }

@keyframes mecha-dream-dash { to { stroke-dashoffset: -100; } }
@keyframes mecha-dream-spin { to { transform: rotate(360deg); } }
@keyframes mecha-dream-spin-rev { to { transform: rotate(-360deg); } }
@keyframes mecha-dream-drift {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(var(--drift-x, 26px), var(--drift-y, -12px), 0); }
}
@keyframes mecha-dream-twinkle { 0% { opacity: 0.28; } 100% { opacity: 1; } }
@keyframes mecha-dream-core {
  0%, 100% { opacity: 0.72; transform: scale(0.93); }
  50% { opacity: 1; transform: scale(1.08); }
}
@keyframes mecha-dream-pupil {
  0%, 100% { opacity: 0.72; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1.12); }
}
@keyframes mecha-dream-spark {
  0%, 100% { opacity: 0.16; transform: scale(0.58); }
  50% { opacity: 0.95; transform: scale(1.24); }
}
@keyframes mecha-dream-shard {
  0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(0.86); opacity: 0.22; }
  50% { opacity: 0.88; }
  100% { transform: translate3d(var(--dx, 16px), var(--dy, -22px), 0) rotate(var(--rot, 24deg)) scale(1.12); opacity: 0.42; }
}
@keyframes mecha-dream-mote {
  0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.6); }
  12% { opacity: 0.72; }
  55% { opacity: 0.9; }
  100% { opacity: 0; transform: translate3d(var(--dx, 18px), -150px, 0) scale(1.15); }
}

/* AI DREAM // NEURAL IRIS: a six-petal breathing beacon whose petals, dual
   counter-rotating rings, pupil and orbiting sparks expand and contract on
   the shared 7.2s breath clock. The surge variant is used during the entrance. */
.mecha-dream-breath-iris {
  position: absolute;
  z-index: 3;
  right: -90px;
  top: 50%;
  width: 180px;
  height: 184px;
  margin-top: -92px;
  display: none;
  overflow: visible;
  pointer-events: none;
  contain: layout paint style;
}
html[data-mecha-theme="dream"] .mecha-dream-breath-iris { display: block; }
html[data-mecha-theme="dream"] .mecha-frame__breathe { z-index: 2; }
.mecha-dream-breath-iris > svg { display: block; width: 100%; height: 100%; overflow: visible; }
.dream-iris__halo { fill: url(#mechaDreamIrisHalo); }
.dream-iris__aura {
  fill: url(#mechaDreamIrisAura);
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-iris-aura var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.dream-iris__petal {
  fill: url(#mechaDreamIrisPetal);
  stroke: rgb(212 255 246 / 0.7);
  stroke-width: 0.8;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-iris-petal var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.dream-iris__petal--back {
  fill: rgb(104 245 208 / 0.12);
  stroke: rgb(255 190 152 / 0.55);
  stroke-width: 0.75;
  animation: mecha-dream-iris-petal-back var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
}
.dream-iris__orbit {
  fill: none;
  stroke: rgb(173 246 235 / 0.55);
  stroke-width: 1;
  transform-box: fill-box;
  transform-origin: center;
  backface-visibility: hidden;
  will-change: transform;
}
.dream-iris__orbit--a { stroke-dasharray: 10 7 2 7; animation: mecha-dream-spin 17s linear infinite; }
.dream-iris__orbit--b { stroke: rgb(255 178 137 / 0.6); stroke-dasharray: 4 8; animation: mecha-dream-spin-rev 11s linear infinite; }
.dream-iris__ring { fill: none; stroke: rgb(185 246 237 / 0.34); stroke-width: 0.8; }
.dream-iris__ring--dotted { stroke-dasharray: 1 5; }
.dream-iris__ring--warm { stroke: rgb(255 187 147 / 0.46); stroke-dasharray: 13 8 2 8; }
.dream-iris__pupil {
  fill: url(#mechaDreamIrisPupil);
  stroke: #ecfffb;
  stroke-width: 1.2;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-iris-pupil var(--mecha-breathe-speed) var(--mecha-breath-ease) infinite;
  will-change: transform, opacity;
}
.dream-iris__star {
  fill: #f4fffb;
  transform-box: fill-box;
  transform-origin: center;
  animation: mecha-dream-iris-star 2.8s ease-in-out infinite;
  will-change: transform, opacity;
}
.dream-iris__star--warm { fill: #ffd5b6; }
.dream-iris__star--rose { fill: #ffc1ee; }

@keyframes mecha-dream-iris-aura {
  0%, 100% { opacity: 0.18; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1.18); }
}
@keyframes mecha-dream-iris-petal {
  0%, 100% { opacity: 0.58; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.06); }
}
@keyframes mecha-dream-iris-petal-back {
  0%, 100% { opacity: 0.3; transform: scale(0.9); }
  50% { opacity: 0.82; transform: scale(1.08); }
}
@keyframes mecha-dream-iris-pupil {
  0%, 100% { opacity: 0.74; transform: scale(0.82); }
  50% { opacity: 1; transform: scale(1.13); }
}
@keyframes mecha-dream-iris-star {
  0%, 100% { opacity: 0.14; transform: scale(0.58); }
  50% { opacity: 1; transform: scale(1.25); }
}
html[data-dream-entrance="bloom"] .dream-iris__aura { animation: mecha-dream-surge-aura 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-dream-entrance="bloom"] .dream-iris__petal { animation: mecha-dream-surge-petal 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-dream-entrance="bloom"] .dream-iris__petal--back { animation: mecha-dream-surge-petal-back 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) 100ms both; }
html[data-dream-entrance="bloom"] .dream-iris__orbit--a { animation: mecha-dream-surge-spin 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-dream-entrance="bloom"] .dream-iris__orbit--b { animation: mecha-dream-surge-spin-rev 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
html[data-dream-entrance="bloom"] .dream-iris__pupil { animation: mecha-dream-surge-pupil 2600ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes mecha-dream-surge-aura {
  0% { opacity: 0.5; transform: scale(0.72); }
  22% { opacity: 1; transform: scale(1.32); }
  55% { opacity: 0.85; transform: scale(1.9); }
  100% { opacity: 0; transform: scale(2.65); }
}
@keyframes mecha-dream-surge-petal {
  0% { opacity: 0.55; transform: scale(0.86); }
  20% { opacity: 1; transform: scale(1.25); }
  48% { opacity: 1; transform: scale(1.04); }
  72% { opacity: 1; transform: scale(1.18); }
  100% { opacity: 0.58; transform: scale(1.04); }
}
@keyframes mecha-dream-surge-petal-back {
  0% { opacity: 0.35; transform: scale(0.82); }
  24% { opacity: 0.95; transform: scale(1.28); }
  58% { opacity: 0.8; transform: scale(1.06); }
  100% { opacity: 0.3; transform: scale(0.94); }
}
@keyframes mecha-dream-surge-spin { 0% { transform: rotate(0deg) scale(0.8); } 35% { transform: rotate(220deg) scale(1.22); } 100% { transform: rotate(360deg) scale(1.05); } }
@keyframes mecha-dream-surge-spin-rev { 0% { transform: rotate(0deg) scale(1.12); } 45% { transform: rotate(-240deg) scale(0.88); } 100% { transform: rotate(-360deg) scale(1.08); } }
@keyframes mecha-dream-surge-pupil {
  0% { opacity: 0.8; transform: scale(0.7); }
  18% { opacity: 1; transform: scale(1.34); }
  36% { transform: scale(0.94); }
  54% { opacity: 1; transform: scale(1.2); }
  78% { opacity: 0.95; transform: scale(1); }
  100% { opacity: 0.74; transform: scale(1.02); }
}

/* AI DREAM // LUCID PORTAL: the daily entrance ceremony. */
.mecha-dream-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  clip-path: inset(0 0 0 0);
  color: #eafffa;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-dream-entrance-exit 7600ms linear both;
  will-change: clip-path;
}
@keyframes mecha-dream-entrance-exit {
  0%, 66% { clip-path: inset(0 0 0 0); opacity: 1; }
  100% { clip-path: inset(0 0 0 100%); opacity: 1; }
}
.mecha-dream-entrance__backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(46% 42% at 50% 46%, rgb(74 84 170 / 0.5) 0%, rgb(37 39 89 / 0.62) 34%, rgb(13 15 38 / 0.94) 70%, rgb(5 7 18 / 0.99) 100%),
    linear-gradient(122deg, rgb(9 13 30 / 0.98) 0%, rgb(21 17 48 / 0.96) 42%, rgb(11 16 38 / 0.98) 70%, rgb(23 14 41 / 0.97) 100%);
  opacity: 0;
  animation: mecha-dream-depth-in 560ms ease-out both;
  will-change: opacity;
}
@keyframes mecha-dream-depth-in { 0% { opacity: 0; } 100% { opacity: 1; } }
.mecha-dream-entrance__aurora,
.mecha-dream-entrance__rain,
.mecha-dream-entrance__veil {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.mecha-dream-entrance__aurora { z-index: 1; }
.mecha-dream-entrance__aurora > svg,
.mecha-dream-entrance__rain > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.mecha-dream-entrance__rain { z-index: 2; opacity: 0.74; }
.dream-ea__band { fill: none; stroke-width: 2.4; stroke-linecap: round; opacity: 0.5; }
.dream-ea__band--a { stroke: #68f5d0; }
.dream-ea__band--b { stroke: #ff8ed8; }
.dream-ea__band--c { stroke: #ffae7a; }
.dream-ea__band--d { stroke: #bda6ff; }
.dream-ea__stream {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 5 95;
  animation: mecha-dream-dash var(--dur, 8s) linear var(--delay, 0s) infinite;
  will-change: stroke-dashoffset;
}
.dream-ea__stream--mint { stroke: #c2fff1; filter: drop-shadow(0 0 4px rgb(104 245 208 / 0.8)); }
.dream-ea__stream--peach { stroke: #ffe0c6; filter: drop-shadow(0 0 4px rgb(255 174 122 / 0.75)); }
.dream-ea__stream--rose { stroke: #ffd0f1; filter: drop-shadow(0 0 4px rgb(255 122 212 / 0.75)); }
.dream-ea__stream--white { stroke: #f6fffc; }
.dream-ea__drift { animation: mecha-dream-drift var(--drift, 9s) ease-in-out var(--drift-delay, 0s) infinite alternate; will-change: transform; }
.dream-entrance__portal {
  position: absolute;
  left: 50%;
  top: 47.5%;
  z-index: 3;
  width: min(74vw, 880px);
  height: min(74vw, 880px);
  transform: translate(-50%, -50%) scale(0.28) rotate(-42deg);
  opacity: 0;
  pointer-events: none;
  animation: mecha-dream-portal 7600ms linear both;
  will-change: transform, opacity;
}
.dream-entrance__portal > svg { display: block; width: 100%; height: 100%; overflow: visible; }
@keyframes mecha-dream-portal {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.24) rotate(-42deg); }
  13% { opacity: 1; transform: translate(-50%, -50%) scale(1.02) rotate(0deg); }
  34% { opacity: 1; transform: translate(-50%, -50%) scale(1.05) rotate(15deg); }
  52% { opacity: 0.95; transform: translate(-50%, -50%) scale(1.1) rotate(32deg); }
  69% { opacity: 0; transform: translate(-50%, -50%) scale(1.66) rotate(76deg); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(1.8) rotate(92deg); }
}
.dream-portal__spin { transform-box: fill-box; transform-origin: center; backface-visibility: hidden; will-change: transform; }
.dream-portal__spin--outer { animation: mecha-dream-spin 28s linear infinite; }
.dream-portal__spin--mid { animation: mecha-dream-spin-rev 20s linear infinite; }
.dream-portal__spin--inner { animation: mecha-dream-spin 12s linear infinite; }
.dream-portal__petal { fill: rgb(104 245 208 / 0.06); stroke: url(#mechaDreamPortalPetals); stroke-width: 1.7; }
.dream-portal__petal--mid { fill: rgb(255 174 122 / 0.07); stroke: rgb(255 191 146 / 0.72); }
.dream-portal__petal--inner { fill: rgb(255 122 212 / 0.1); stroke: rgb(255 163 229 / 0.8); }
.dream-portal__vein { fill: none; stroke: rgb(220 255 247 / 0.55); stroke-width: 1.2; stroke-linecap: round; }
.dream-portal__ring { fill: none; stroke: rgb(179 246 237 / 0.55); stroke-width: 1.6; }
.dream-portal__ring--dotted { stroke-dasharray: 2 12; stroke: rgb(196 249 241 / 0.6); }
.dream-portal__ring--warm { stroke: rgb(255 188 145 / 0.72); stroke-dasharray: 36 16 4 16; }
.dream-portal__ring--rose { stroke: rgb(255 155 226 / 0.7); stroke-dasharray: 5 13; }
.dream-portal__iris { fill: url(#mechaDreamPortalIris); }
.dream-portal__core { fill: url(#mechaDreamPortalCore); }
.dream-portal__slit { fill: rgb(6 11 26 / 0.86); }
.dream-portal__lash { fill: none; stroke: rgb(227 255 250 / 0.7); stroke-width: 1.4; stroke-linecap: round; }
.dream-entrance__title {
  position: absolute;
  left: 50%;
  top: 48%;
  z-index: 5;
  width: min(94vw, 1100px);
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  pointer-events: none;
  animation: mecha-dream-title-dissolve 1500ms cubic-bezier(0.45, 0, 0.7, 0.35) 3900ms both;
  will-change: opacity, transform, filter;
}
@keyframes mecha-dream-title-dissolve {
  0% { opacity: 1; filter: blur(0); transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; filter: blur(9px); transform: translate(-50%, -54%) scale(1.035); }
}
.dream-et__eyebrow {
  display: block;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  letter-spacing: 0.44em;
  color: rgb(188 248 236 / 0.86);
  text-shadow: 0 0 15px rgb(104 245 208 / 0.42);
  opacity: 0;
  animation: mecha-dream-caption-in 900ms cubic-bezier(0.16, 0.7, 0.24, 1) 760ms both;
}
.dream-et__main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.04em;
  font-size: clamp(72px, 11.2vw, 178px);
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: 0.03em;
  white-space: nowrap;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
}
.dream-et__main i {
  display: inline-block;
  font-style: normal;
  background: linear-gradient(116deg, #fbfffc 0%, #a5ffeb 24%, #ffd0aa 50%, #ff9ee4 73%, #d9cdff 92%, #fbfffc 100%);
  background-size: 230% 100%;
  background-position: calc(var(--ci, 0) * 26%) 0;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 20px rgb(104 245 208 / 0.32)) drop-shadow(0 0 46px rgb(255 122 212 / 0.22));
  opacity: 0;
  transform: translate3d(0, 40px, 0) scale(0.86);
  filter: blur(9px) drop-shadow(0 0 20px rgb(104 245 208 / 0.32));
  animation: mecha-dream-char-in 820ms cubic-bezier(0.16, 0.74, 0.24, 1) calc(980ms + var(--ci, 0) * 155ms) both;
  will-change: transform, opacity, filter;
}
@keyframes mecha-dream-char-in {
  0% { opacity: 0; transform: translate3d(0, 44px, 0) scale(0.82); filter: blur(10px) drop-shadow(0 0 20px rgb(104 245 208 / 0.32)); }
  55% { opacity: 1; }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0) drop-shadow(0 0 20px rgb(104 245 208 / 0.32)) drop-shadow(0 0 46px rgb(255 122 212 / 0.22)); }
}
.dream-et__rule {
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(62vw, 660px);
  height: 14px;
  opacity: 0;
  animation: mecha-dream-rule-in 1100ms cubic-bezier(0.16, 0.7, 0.24, 1) 1300ms both;
}
.dream-et__rule::before,
.dream-et__rule::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(159 255 236 / 0.8), rgb(255 183 147 / 0.7));
}
.dream-et__rule::after { background: linear-gradient(90deg, rgb(255 183 147 / 0.7), rgb(255 159 228 / 0.72), transparent); }
.dream-et__rule i {
  width: 11px;
  height: 11px;
  transform: rotate(45deg);
  background: #e5fff9;
  box-shadow: 0 0 12px #68f5d0, 0 0 26px rgb(255 122 212 / 0.6);
}
@keyframes mecha-dream-rule-in {
  0% { opacity: 0; transform: scaleX(0.12); }
  100% { opacity: 1; transform: scaleX(1); }
}
.dream-et__sub {
  display: block;
  padding-left: 0.46em;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.2vw, 18px);
  letter-spacing: 0.46em;
  color: rgb(232 215 255 / 0.88);
  text-shadow: 0 0 13px rgb(255 122 212 / 0.4);
  opacity: 0;
  animation: mecha-dream-caption-in 1000ms cubic-bezier(0.16, 0.7, 0.24, 1) 1520ms both;
}
@keyframes mecha-dream-caption-in {
  0% { opacity: 0; transform: translate3d(0, 12px, 0); }
  100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
.mecha-dream-entrance__veil {
  z-index: 6;
  background:
    radial-gradient(52% 78% at 100% 50%, rgb(164 255 236 / 0.36) 0%, rgb(255 160 226 / 0.16) 34%, transparent 74%),
    linear-gradient(90deg, transparent 55%, rgb(255 255 255 / 0.08) 100%);
  mix-blend-mode: screen;
  opacity: 0;
  animation: mecha-dream-reveal-veil 7600ms ease both;
  will-change: opacity;
}
@keyframes mecha-dream-reveal-veil {
  0%, 61% { opacity: 0; }
  68% { opacity: 0.85; }
  84% { opacity: 0.3; }
  100% { opacity: 0; }
}
.mecha-dream-entrance__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Host surfaces: keep the dreamfield visible through every layout layer while
   keeping labels readable. Mirrors the multi-layer display:contents roots in
   current DSH builds. */
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_sidebarCol"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_centerCol"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_rightbarCol"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_bottomRow"] {
  position: relative;
  z-index: 1;
}
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_sidebarCol"] {
  background: linear-gradient(180deg, rgb(10 15 33 / 0.58), rgb(8 12 28 / 0.48) 54%, rgb(12 17 37 / 0.56)) !important;
  border-right-color: rgb(113 238 215 / 0.16) !important;
  backdrop-filter: blur(4px);
}
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_centerCol"] {
  background: rgb(8 11 24 / 0.20) !important;
}
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_rightbarCol"] {
  background: rgb(9 13 30 / 0.42) !important;
  border-left-color: rgb(113 238 215 / 0.14) !important;
  backdrop-filter: blur(4px);
}
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_bottomRow"] {
  background: rgb(8 11 25 / 0.52) !important;
  border-top-color: rgb(113 238 215 / 0.14) !important;
}
html[data-mecha-theme="dream"] .mecha-host-frame::before {
  z-index: 1 !important;
  background: radial-gradient(120% 80% at 64% 42%, transparent 34%, rgb(4 7 18 / 0.34) 100%) !important;
}
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_sidebarCol"] > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_sidebarCol"] > div > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_centerCol"] > [class*="_mainPanel"] > div > div > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_rightbarCol"] > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_rightbarCol"] > div > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_bottomRow"] > [class*="_root"],
html[data-mecha-theme="dream"] .mecha-host-frame > [class*="_bottomRow"] > div > [class*="_root"] {
  background: transparent !important;
}

/* FUTURE // ORBITAL AEGIS BOOT: the daily entrance ceremony (white-cyan holo field). */
.mecha-future-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  clip-path: inset(0 0 0 0);
  background: #eaf6ff;
  color: #0b4a9c;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-future-entrance-exit 7000ms linear both;
  will-change: clip-path;
}
@keyframes mecha-future-entrance-exit {
  0%, 93% { clip-path: inset(0 0 0 0); opacity: 1; }
  100% { clip-path: inset(0 0 0 100%); opacity: 1; }
}
.mecha-future-entrance__scene,
.mecha-future-entrance__scene > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.future-es__svg { display: block; width: 100%; height: 100%; }
.future-es__gridline { stroke: #136fd8; stroke-opacity: 0.14; stroke-width: 1; }
.future-es__rail { fill: none; stroke: #0062e6; stroke-opacity: 0.26; stroke-width: 1.3; }
.future-es__rail-hot { fill: none; stroke: #e83e8c; stroke-opacity: 0.32; stroke-width: 1.4; }
.future-es__hudline { fill: none; stroke: #0c63d8; stroke-opacity: 0.30; stroke-width: 1.2; }
.future-es__hudtick { fill: #0b64df; fill-opacity: 0.46; }
.future-es__label { font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace; font-size: 13px; font-weight: 600; letter-spacing: 2.4px; fill: #104f9d; fill-opacity: 0.82; }
.future-es__label--accent { fill: #d52b78; fill-opacity: 0.82; }
.future-es__orbit { transform-origin: 800px 500px; animation: mecha-future-orbit-in 1500ms cubic-bezier(0.16, 0.78, 0.22, 1) both; }
@keyframes mecha-future-orbit-in {
  0% { opacity: 0; transform: scale(0.86) rotate(-14deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
.future-es__ring { fill: none; vector-effect: non-scaling-stroke; transform-origin: 800px 500px; }
.future-es__ring--outer { stroke: #0062e6; stroke-width: 2.4; stroke-opacity: 0.72; stroke-dasharray: 280 34 132 26 62 20; animation: mecha-future-spin 16s linear infinite; }
.future-es__ring--fine { stroke: #00a0dc; stroke-width: 1.5; stroke-opacity: 0.7; stroke-dasharray: 8 12; animation: mecha-future-spin-rev 26s linear infinite; }
.future-es__ring--mid { stroke: #0085e8; stroke-width: 3.2; stroke-opacity: 0.7; stroke-dasharray: 116 24 42 16; animation: mecha-future-spin-rev 11s linear infinite; }
.future-es__ring--inner { stroke: #009fd8; stroke-width: 1.2; stroke-opacity: 0.6; stroke-dasharray: 3 8; animation: mecha-future-spin 9s linear infinite; }
.future-es__ring--hot { stroke: #e83e8c; stroke-width: 4; stroke-opacity: 0.74; stroke-dasharray: 46 560; stroke-linecap: round; animation: mecha-future-spin 7s linear infinite; }
.future-es__tick { stroke: #0b5fd6; stroke-opacity: 0.66; stroke-width: 2; stroke-linecap: round; }
.future-es__tick--major { stroke: #008ad8; stroke-opacity: 0.85; stroke-width: 3; }
.future-es__node { fill: #ffffff; stroke: #0062e6; stroke-width: 2.4; }
.future-es__node--hot { fill: #e83e8c; stroke: #ffffff; stroke-width: 1.4; }
.future-es__node--cyan { fill: #23d9ff; stroke: #ffffff; stroke-width: 1.4; }
.future-es__bracket { fill: none; stroke: #0062e6; stroke-opacity: 0.45; stroke-width: 2; stroke-linecap: round; }
.future-es__diamond { fill: none; stroke: #008fda; stroke-opacity: 0.55; stroke-width: 2; }
.future-es__head { animation: mecha-future-head-in 1350ms cubic-bezier(0.16, 0.78, 0.22, 1) 160ms both; }
@keyframes mecha-future-head-in {
  0% { opacity: 0; transform: scale(0.78); filter: blur(10px); }
  62% { opacity: 1; }
  100% { opacity: 1; transform: scale(1); filter: blur(0); }
}
.future-es__pulse { fill: none; stroke: #22cbff; stroke-width: 2.2; opacity: 0; transform-origin: 0 0; animation: mecha-future-pulse 2.8s ease-out 1s infinite; }
@keyframes mecha-future-pulse {
  0% { opacity: 0.62; transform: scale(0.78); }
  78%, 100% { opacity: 0; transform: scale(1.42); }
}
.future-es__head-halo { fill: none; stroke: #0b79e6; stroke-opacity: 0.42; stroke-width: 1.8; stroke-dasharray: 4 14; transform-origin: 0 0; animation: mecha-future-spin 28s linear infinite; }
.future-es__shield { fill: rgb(255 255 255 / 0.18); stroke: #0062e6; stroke-opacity: 0.48; stroke-width: 2.4; stroke-linejoin: round; stroke-dasharray: 520 60 120 40; transform-origin: 0 0; animation: mecha-future-spin-rev 24s linear infinite; }
.future-es__skull { animation: mecha-future-skull 4.2s ease-in-out infinite; }
@keyframes mecha-future-skull {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
.future-es__antenna { fill: none; stroke: #0062e6; stroke-width: 5; stroke-linecap: round; }
.future-es__shell { filter: drop-shadow(0 8px 14px rgb(0 80 190 / 0.16)); }
.future-es__fins { fill: #e7f6ff; stroke: #0062e6; stroke-width: 5; stroke-linejoin: round; }
.future-es__eyes { fill: url(#mechaFeEye); filter: drop-shadow(0 0 8px rgb(24 214 255 / 0.85)); animation: mecha-future-eyes 1.6s ease-in-out 0.55s infinite alternate; }
@keyframes mecha-future-eyes {
  0% { opacity: 0.76; }
  100% { opacity: 1; filter: drop-shadow(0 0 14px rgb(24 214 255 / 1)); }
}
.future-es__scan { stroke: #14d4ff; stroke-width: 5; stroke-linecap: round; stroke-opacity: 0.82; filter: drop-shadow(0 0 8px rgb(20 212 255 / 0.9)); animation: mecha-future-headscan 1.9s cubic-bezier(0.4, 0, 0.6, 1) 0.8s infinite; }
@keyframes mecha-future-headscan {
  0% { opacity: 0; transform: translateY(0px); }
  12% { opacity: 0.9; }
  82% { opacity: 0.8; }
  100% { opacity: 0; transform: translateY(250px); }
}
.future-es__mote { fill: #1db7ff; }
.future-es__mote--hot { fill: #e83e8c; }
.future-es__mote--cyan { fill: #48e3ff; animation: mecha-future-mote 3s ease-in-out infinite alternate; }
@keyframes mecha-future-mote {
  0% { opacity: 0.2; transform: translateY(8px) scale(0.7); }
  100% { opacity: 0.9; transform: translateY(-12px) scale(1.15); }
}
.future-es__sweep { fill: none; stroke: #0f7ee8; stroke-opacity: 0.02; stroke-width: 1.5; animation: mecha-future-vec-fade 3.2s ease-in-out infinite; }
@keyframes mecha-future-vec-fade {
  0%, 100% { stroke-opacity: 0.18; }
  50% { stroke-opacity: 0.62; }
}
.future-es__flare { animation: mecha-future-flare 4.6s ease-in-out 0.25s infinite alternate; }
@keyframes mecha-future-flare {
  0% { opacity: 0.25; }
  100% { opacity: 0.62; }
}
.mecha-future-entrance__flare {
  position: absolute;
  inset: -20%;
  z-index: 1;
  pointer-events: none;
  background: conic-gradient(from 18deg at 50% 50%, transparent 0deg, rgb(0 157 216 / 0.10) 26deg, transparent 64deg, rgb(232 62 140 / 0.07) 134deg, transparent 178deg, rgb(0 98 230 / 0.10) 256deg, transparent 308deg);
  mix-blend-mode: multiply;
  opacity: 0.55;
  animation: mecha-future-halo-spin 11s linear infinite;
}
@keyframes mecha-future-halo-spin { to { transform: rotate(360deg); } }
.mecha-future-entrance__scan {
  position: absolute;
  left: 0;
  right: 0;
  top: -20%;
  height: 150px;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent 0%, rgb(28 167 255 / 0.10) 40%, rgb(255 255 255 / 0.62) 50%, rgb(28 167 255 / 0.08) 59%, transparent 100%);
  mix-blend-mode: screen;
  animation: mecha-future-bigscan 3.1s cubic-bezier(0.36, 0, 0.22, 1) 0.55s infinite;
}
@keyframes mecha-future-bigscan {
  0% { transform: translateY(0); opacity: 0; }
  10% { opacity: 0.9; }
  85% { opacity: 0.55; }
  100% { transform: translateY(126vh); opacity: 0; }
}
.mecha-future-entrance__frame {
  position: absolute;
  inset: 20px;
  z-index: 4;
  border: 1px solid rgb(0 98 230 / 0.25);
  pointer-events: none;
  clip-path: polygon(0 0, 84px 0, 84px 1px, 1px 1px, 1px 84px, 0 84px, 0 0, 100% 0, 100% 84px, calc(100% - 1px) 84px, calc(100% - 1px) 1px, calc(100% - 84px) 1px, calc(100% - 84px) 0, 100% 0, 100% 100%, calc(100% - 84px) 100%, calc(100% - 84px) calc(100% - 1px), calc(100% - 1px) calc(100% - 1px), calc(100% - 1px) calc(100% - 84px), 100% calc(100% - 84px), 100% 100%, 0 100%, 0 calc(100% - 84px), 1px calc(100% - 84px), 1px calc(100% - 1px), 84px calc(100% - 1px), 84px 100%, 0 100%, 0 0);
}
.mecha-future-entrance__hud {
  position: absolute;
  left: 38px;
  right: 38px;
  top: 30px;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 0.9vw, 13px);
  font-weight: 700;
  letter-spacing: 0.24em;
  color: rgb(9 65 145 / 0.78);
  pointer-events: none;
  opacity: 0;
  animation: mecha-future-ui-in 700ms ease-out 260ms both;
}
.mecha-future-entrance__telemetry {
  position: absolute;
  left: 38px;
  right: 38px;
  bottom: 30px;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 0.9vw, 13px);
  font-weight: 700;
  letter-spacing: 0.24em;
  color: rgb(9 65 145 / 0.78);
  pointer-events: none;
  opacity: 0;
  animation: mecha-future-ui-in 700ms ease-out 540ms both;
}
@keyframes mecha-future-ui-in {
  0% { opacity: 0; transform: translateY(-8px); }
  100% { opacity: 1; transform: translateY(0); }
}
.mecha-future-entrance__title {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 5;
  width: 96vw;
  text-align: center;
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: mecha-future-title-out 1050ms cubic-bezier(0.48, 0, 0.72, 0.24) 5300ms both;
}
@keyframes mecha-future-title-out {
  0% { opacity: 1; filter: blur(0); transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; filter: blur(9px); transform: translate(-50%, -53%) scale(1.035); }
}
.future-et__eyebrow {
  display: block;
  margin-bottom: 16px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  font-weight: 700;
  letter-spacing: 0.42em;
  color: #0a4fa4;
  text-shadow: 0 0 16px rgb(0 159 216 / 0.34);
  opacity: 0;
  animation: mecha-future-caption-in 760ms cubic-bezier(0.16, 0.72, 0.24, 1) 880ms both;
}
@keyframes mecha-future-caption-in {
  0% { opacity: 0; letter-spacing: 0.64em; }
  100% { opacity: 1; letter-spacing: 0.42em; }
}
.future-et__main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.02em;
  font-size: clamp(82px, 12.6vw, 194px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.015em;
  white-space: nowrap;
}
.future-et__main i {
  display: inline-block;
  font-style: normal;
  background: linear-gradient(180deg, #07255d 0%, #0050cc 34%, #008fe0 64%, #52e2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-stroke: 0.5px rgb(255 255 255 / 0.34);
  filter: drop-shadow(0 6px 0 rgb(255 255 255 / 0.86)) drop-shadow(0 0 22px rgb(0 131 255 / 0.38)) drop-shadow(0 0 48px rgb(0 208 255 / 0.26));
  opacity: 0;
  transform: translate3d(0, 52px, 0) scale(1.16);
  animation: mecha-future-char-in 680ms cubic-bezier(0.16, 0.8, 0.22, 1) calc(980ms + var(--ci, 0) * 95ms) both;
  will-change: transform, opacity, filter;
}
@keyframes mecha-future-char-in {
  0% { opacity: 0; transform: translate3d(0, 54px, 0) scale(1.16); filter: blur(9px) drop-shadow(0 0 22px rgb(0 131 255 / 0.2)); }
  58% { opacity: 1; }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: drop-shadow(0 6px 0 rgb(255 255 255 / 0.86)) drop-shadow(0 0 22px rgb(0 131 255 / 0.38)) drop-shadow(0 0 48px rgb(0 208 255 / 0.26)); }
}
.future-et__sub {
  display: block;
  margin-top: 18px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.2vw, 18px);
  font-weight: 700;
  letter-spacing: 0.5em;
  color: #0750a6;
  text-shadow: 0 0 16px rgb(0 159 216 / 0.3);
  opacity: 0;
  animation: mecha-future-ui-in 800ms ease-out 1320ms both;
}

/* SYNTH // THUNDER PROTOCOL: violet storm, hot-pink arc lightning and a
   glitching title. The overlay fades in its last beat; timers are safety net. */
.mecha-synth-entrance {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  overflow: hidden;
  pointer-events: auto;
  cursor: progress;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  background:
    radial-gradient(ellipse at 50% 48%, #2e0c66 0%, #19073d 38%, #0b0420 73%, #04020c 100%);
  color: #f5e9ff;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  animation: mecha-synth-entrance-out 7200ms linear both;
  will-change: opacity, filter;
}
@keyframes mecha-synth-entrance-out {
  0%, 86% { opacity: 1; filter: brightness(1) contrast(1); transform: scale(1); }
  92% { opacity: 1; filter: brightness(1.35) contrast(1.08); transform: scale(1.012); }
  100% { opacity: 0; filter: brightness(1.18) contrast(1.04); transform: scale(1.03); }
}
.mecha-synth-entrance__sky {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(56% 42% at 50% 46%, rgb(152 78 255 / 0.32), transparent 70%),
    radial-gradient(42% 32% at 16% 24%, rgb(69 27 180 / 0.42), transparent 72%),
    radial-gradient(42% 34% at 86% 70%, rgb(207 57 219 / 0.22), transparent 72%),
    linear-gradient(180deg, rgb(7 2 22 / 0.78) 0%, transparent 26%, transparent 70%, rgb(6 2 18 / 0.82) 100%);
}
.mecha-synth-entrance__storm,
.mecha-synth-entrance__storm > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.mecha-synth-entrance__storm { z-index: 1; pointer-events: none; }
.synth-es__svg { display: block; width: 100%; height: 100%; }
.synth-es__skyglow {
  transform-origin: 800px 420px;
  animation: mecha-synth-glow 4.6s ease-in-out infinite;
}
@keyframes mecha-synth-glow {
  0%, 100% { opacity: 0.5; }
  39% { opacity: 0.86; }
  44% { opacity: 0.45; }
  49% { opacity: 0.92; }
  56% { opacity: 0.58; }
  78% { opacity: 0.74; }
}
.synth-es__gridline { stroke: #c17cff; stroke-opacity: 0.10; stroke-width: 1; }
.synth-es__hz { fill: none; stroke: #b266ff; stroke-opacity: 0.18; stroke-width: 1.2; }
.synth-es__hz--hot { stroke: #ff58dd; stroke-opacity: 0.22; }
.synth-es__cloud { transform-box: fill-box; transform-origin: 50% 50%; }
.synth-es__cloud--back {
  fill: url(#mechaSesCloudBack);
  animation: mecha-synth-cloud 9s ease-in-out infinite alternate;
}
.synth-es__cloud--front {
  fill: url(#mechaSesCloudFront);
  animation: mecha-synth-cloud 7s ease-in-out -2.4s infinite alternate-reverse;
}
.synth-es__cloud--low { fill: url(#mechaSesCloudLow); opacity: 0.9; animation: mecha-synth-cloud 11s ease-in-out -4s infinite alternate; }
@keyframes mecha-synth-cloud {
  0% { transform: translateX(-18px); }
  100% { transform: translateX(18px); }
}
.synth-es__orbit {
  transform-origin: 800px 500px;
  animation: mecha-synth-spin 28s linear infinite;
}
@keyframes mecha-synth-spin { to { transform: rotate(360deg); } }
@keyframes mecha-synth-spin-rev { to { transform: rotate(-360deg); } }
.synth-es__ring { fill: none; vector-effect: non-scaling-stroke; }
.synth-es__ring--outer { stroke: #f06aff; stroke-width: 2.2; stroke-opacity: 0.7; stroke-dasharray: 300 32 118 24 54 20; }
.synth-es__ring--fine { stroke: #bc91ff; stroke-width: 1.3; stroke-opacity: 0.72; stroke-dasharray: 4 12; animation: mecha-synth-spin-rev 22s linear infinite; transform-origin: 800px 500px; }
.synth-es__ring--mid { stroke: url(#mechaSesRing); stroke-width: 3; stroke-opacity: 0.78; stroke-dasharray: 142 28 56 16; }
.synth-es__ring--inner { stroke: #da8cff; stroke-width: 1.4; stroke-opacity: 0.64; stroke-dasharray: 2 9; }
.synth-es__ring--hot { stroke: #ff58d6; stroke-width: 4; stroke-opacity: 0.84; stroke-dasharray: 58 740; stroke-linecap: round; }
.synth-es__tick { stroke: #c38aff; stroke-opacity: 0.55; stroke-width: 2; stroke-linecap: round; }
.synth-es__tick--major { stroke: #ff78e8; stroke-opacity: 0.9; stroke-width: 3.2; }
.synth-es__node { fill: #f3dcff; stroke: #a25bff; stroke-width: 2; }
.synth-es__node--hot { fill: #ff76da; stroke: #fff3ff; stroke-width: 1.4; }
.synth-es__node--cyan { fill: #7cecff; stroke: #ffffff; stroke-width: 1.3; }
.synth-es__bolt {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: var(--blen, 2200);
  stroke-dashoffset: var(--blen, 2200);
  opacity: 0;
  animation: mecha-synth-bolt 7200ms cubic-bezier(0.22, 0.72, 0.3, 1) var(--bd, 0ms) both;
}
.synth-es__bolt--hot {
  stroke: #ff5edb;
  stroke-width: 5.2;
  filter: drop-shadow(0 0 5px #ff4acb) drop-shadow(0 0 16px rgb(198 80 255 / 0.82)) drop-shadow(0 0 36px rgb(255 79 211 / 0.35));
}
.synth-es__bolt--white {
  stroke: #fff4ff;
  stroke-width: 2.1;
  filter: drop-shadow(0 0 5px #ffffff) drop-shadow(0 0 13px #e07cff);
}
.synth-es__bolt--violet {
  stroke: #c59bff;
  stroke-width: 2.6;
  filter: drop-shadow(0 0 7px #9b62ff);
}
.synth-es__bolt--cyan {
  stroke: #8be9ff;
  stroke-width: 2.2;
  filter: drop-shadow(0 0 7px #6ddcff);
}
@keyframes mecha-synth-bolt {
  0% { stroke-dashoffset: var(--blen, 2200); opacity: 0; }
  1.2% { opacity: 1; }
  4.6% { stroke-dashoffset: 0; opacity: 1; }
  6.4% { opacity: 0.26; }
  8.1% { opacity: 1; }
  12.5% { opacity: 0.62; }
  16% { opacity: 1; }
  32% { stroke-dashoffset: 0; opacity: 0.88; }
  37% { opacity: 0.36; }
  41% { opacity: 1; }
  58% { stroke-dashoffset: 0; opacity: 0.78; }
  73% { stroke-dashoffset: -2400; opacity: 0; }
  100% { stroke-dashoffset: -2400; opacity: 0; }
}
.synth-es__sigil-bg { fill: url(#mechaSesSigilBg); stroke: #e3a8ff; stroke-width: 2.4; stroke-opacity: 0.82; filter: drop-shadow(0 0 18px rgb(192 104 255 / 0.55)); }
.synth-es__sigil-ring { fill: none; stroke: #bc8cff; stroke-width: 1.6; stroke-opacity: 0.62; stroke-dasharray: 5 8; transform-origin: 0 0; animation: mecha-synth-spin 14s linear infinite; }
.synth-es__sigil-rune { fill: url(#mechaSesBolt); filter: drop-shadow(0 0 8px #ff6ee2) drop-shadow(0 0 26px rgb(187 101 255 / 0.75)); animation: mecha-synth-sigil 2.4s ease-in-out infinite; transform-origin: 0 0; }
@keyframes mecha-synth-sigil {
  0%, 100% { opacity: 0.86; transform: scale(0.97); }
  45% { opacity: 1; transform: scale(1.06); }
  52% { opacity: 0.72; transform: scale(1); }
}
.synth-es__glyph { fill: none; stroke: #d5a8ff; stroke-opacity: 0.6; stroke-width: 1.4; stroke-linecap: round; }
.synth-es__flare { fill: url(#mechaSesGlow); animation: mecha-synth-glow 3.8s ease-in-out infinite; }
.mecha-synth-entrance__rounds {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background:
    repeating-linear-gradient(90deg, rgb(205 130 255 / 0.035) 0 1px, transparent 1px 86px),
    linear-gradient(180deg, transparent 0%, transparent 48%, rgb(8 2 24 / 0.34) 100%);
  mix-blend-mode: screen;
}
.mecha-synth-entrance__rain {
  position: absolute;
  inset: -10% -10%;
  z-index: 2;
  pointer-events: none;
  background-image:
    repeating-linear-gradient(102deg, transparent 0 68px, rgb(216 168 255 / 0.22) 68px 69px, transparent 69px 104px),
    repeating-linear-gradient(102deg, transparent 0 143px, rgb(255 126 226 / 0.15) 143px 144px, transparent 144px 196px);
  background-size: 280px 190px, 440px 300px;
  opacity: 0.42;
  animation: mecha-synth-rain 1.5s linear infinite;
  mix-blend-mode: screen;
}
@keyframes mecha-synth-rain {
  0% { background-position: 0 0, 0 0; opacity: 0.22; }
  16% { opacity: 0.48; }
  80% { opacity: 0.4; }
  100% { background-position: 190px 620px, -240px 880px; opacity: 0.18; }
}
.mecha-synth-entrance__flash {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 50% 42%, #fffaff 0%, #f2d3ff 23%, #b36bff 48%, rgb(112 44 220 / 0.42) 66%, transparent 84%);
  mix-blend-mode: screen;
  opacity: 0;
  animation: mecha-synth-flash 7200ms linear both;
}
@keyframes mecha-synth-flash {
  0%, 0.8% { opacity: 0; }
  1.5% { opacity: 0.7; }
  2.4% { opacity: 0.12; }
  3.1% { opacity: 0.54; }
  4% { opacity: 0.04; }
  5.2% { opacity: 0.22; }
  6% { opacity: 0; }
  35.5% { opacity: 0; }
  38% { opacity: 0.2; }
  39.5% { opacity: 0.08; }
  41.4% { opacity: 0.64; }
  42.8% { opacity: 0.1; }
  44.8% { opacity: 0.4; }
  47.5% { opacity: 0; }
  100% { opacity: 0; }
}
.mecha-synth-entrance__glitch {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  background:
    repeating-linear-gradient(0deg, rgb(255 255 255 / 0.045) 0 1px, transparent 1px 4px),
    linear-gradient(180deg, transparent 0 46%, rgb(255 93 219 / 0.06) 46% 46.4%, transparent 46.4% 100%);
  mix-blend-mode: screen;
  opacity: 0.68;
  animation: mecha-synth-scan 7200ms steps(1, end) both;
}
@keyframes mecha-synth-scan {
  0%, 60% { opacity: 0.52; transform: translateY(0); filter: none; }
  63% { opacity: 0.9; transform: translateY(4px); filter: hue-rotate(18deg); }
  64% { opacity: 0.46; transform: translateY(-2px); }
  66% { opacity: 0.88; transform: translateY(8px); }
  67% { opacity: 0.55; transform: translateY(0); }
  86% { opacity: 0.72; }
  90% { opacity: 0.95; transform: translateY(14px) skewX(1deg); }
  92% { opacity: 0.5; transform: translateY(-5px); }
  95% { opacity: 0.82; transform: translateY(0); }
  100% { opacity: 0; }
}
.mecha-synth-entrance__frame {
  position: absolute;
  inset: 22px;
  z-index: 5;
  pointer-events: none;
  border: 1px solid rgb(211 143 255 / 0.26);
  box-shadow: inset 0 0 80px rgb(112 44 220 / 0.12);
  clip-path: polygon(0 0, 92px 0, 92px 1px, 1px 1px, 1px 92px, 0 92px, 0 0, 100% 0, 100% 92px, calc(100% - 1px) 92px, calc(100% - 1px) 1px, calc(100% - 92px) 1px, calc(100% - 92px) 0, 100% 0, 100% 100%, calc(100% - 92px) 100%, calc(100% - 92px) calc(100% - 1px), calc(100% - 1px) calc(100% - 1px), calc(100% - 1px) calc(100% - 92px), 100% calc(100% - 92px), 100% 100%, 0 100%, 0 calc(100% - 92px), 1px calc(100% - 92px), 1px calc(100% - 1px), 92px calc(100% - 1px), 92px 100%, 0 100%, 0 0);
  opacity: 0;
  animation: mecha-synth-frame 7200ms linear both;
}
@keyframes mecha-synth-frame {
  0% { opacity: 0; }
  4% { opacity: 1; }
  86% { opacity: 1; }
  96% { opacity: 0.35; }
  100% { opacity: 0; }
}
.mecha-synth-entrance__hud,
.mecha-synth-entrance__telemetry {
  position: absolute;
  left: 38px;
  right: 38px;
  z-index: 6;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(10px, 0.9vw, 13px);
  font-weight: 700;
  letter-spacing: 0.24em;
  color: rgb(222 180 255 / 0.76);
  text-shadow: 0 0 12px rgb(160 82 255 / 0.5);
  pointer-events: none;
  opacity: 0;
}
.mecha-synth-entrance__hud { top: 30px; animation: mecha-synth-ui-in 700ms ease-out 340ms both; }
.mecha-synth-entrance__telemetry { bottom: 30px; animation: mecha-synth-ui-in 700ms ease-out 1000ms both; color: rgb(255 173 236 / 0.74); }
@keyframes mecha-synth-ui-in {
  0% { opacity: 0; transform: translateY(-8px); }
  100% { opacity: 1; transform: translateY(0); }
}
.mecha-synth-entrance__title {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 7;
  width: 96vw;
  text-align: center;
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: mecha-synth-title-out 1100ms cubic-bezier(0.5, 0, 0.72, 0.28) 4520ms both;
}
@keyframes mecha-synth-title-out {
  0% { opacity: 1; filter: blur(0); transform: translate(-50%, -50%) skewX(0deg) scale(1); }
  18% { opacity: 0.35; filter: blur(1px); transform: translate(-50%, -50%) skewX(5deg) scale(1.015); }
  27% { opacity: 1; filter: none; transform: translate(-50%, -50%) skewX(-5deg) scale(1.015); }
  37% { opacity: 0.55; transform: translate(-50%, -50%) skewX(3deg) scale(1.01); }
  100% { opacity: 0; filter: blur(14px); transform: translate(-50%, -53%) skewX(-8deg) scale(1.08); }
}
.synth-et__eyebrow {
  display: block;
  margin-bottom: 14px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.12vw, 16px);
  font-weight: 700;
  letter-spacing: 0.42em;
  color: #e5c4ff;
  text-shadow: 0 0 14px rgb(196 120 255 / 0.72), 0 0 34px rgb(121 47 255 / 0.45);
  opacity: 0;
  animation: mecha-synth-caption-in 820ms cubic-bezier(0.16, 0.72, 0.24, 1) 820ms both;
}
@keyframes mecha-synth-caption-in {
  0% { opacity: 0; letter-spacing: 0.7em; }
  100% { opacity: 1; letter-spacing: 0.42em; }
}
.synth-et__main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.025em;
  font-size: clamp(76px, 11.8vw, 186px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.05em;
  white-space: nowrap;
  transform: skew(-7deg);
  filter: drop-shadow(0 0 30px rgb(117 42 255 / 0.48));
}
.synth-et__main i {
  position: relative;
  display: inline-block;
  font-style: normal;
  background: linear-gradient(180deg, #fff8ff 0%, #f1d0ff 26%, #b972ff 57%, #ff5cd6 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-stroke: 0.6px rgb(255 255 255 / 0.32);
  filter: drop-shadow(0 0 3px rgb(255 255 255 / 0.92)) drop-shadow(0 0 20px rgb(195 95 255 / 0.9)) drop-shadow(0 0 48px rgb(255 79 211 / 0.58));
  opacity: 0;
  transform: translate3d(0, 48px, 0) skew(-3deg) scale(1.16);
  animation: mecha-synth-char-in 720ms cubic-bezier(0.16, 0.86, 0.22, 1) calc(860ms + var(--ci, 0) * 105ms) both;
  will-change: transform, opacity, filter;
}
.synth-et__main i::before,
.synth-et__main i::after {
  content: attr(data-ch);
  position: absolute;
  inset: 0;
  background: none;
  -webkit-background-clip: border-box;
  background-clip: border-box;
  pointer-events: none;
  clip-path: inset(0 0 100% 0);
  opacity: 0.82;
  mix-blend-mode: screen;
}
.synth-et__main i::before {
  color: #6ee9ff;
  -webkit-text-fill-color: #6ee9ff;
  -webkit-text-stroke: 0;
  animation: mecha-synth-glitch-a 2.9s steps(1, end) infinite;
}
.synth-et__main i::after {
  color: #ff4ac6;
  -webkit-text-fill-color: #ff4ac6;
  -webkit-text-stroke: 0;
  animation: mecha-synth-glitch-b 2.2s steps(1, end) infinite;
}
@keyframes mecha-synth-glitch-a {
  0%, 84%, 100% { clip-path: inset(0 0 100% 0); transform: translate(0, 0); }
  86% { clip-path: inset(12% 0 63% 0); transform: translate(6px, -2px); }
  89% { clip-path: inset(46% 0 30% 0); transform: translate(-7px, 1px); }
  92% { clip-path: inset(74% 0 8% 0); transform: translate(5px, 2px); }
  95% { clip-path: inset(28% 0 48% 0); transform: translate(-4px, -1px); }
}
@keyframes mecha-synth-glitch-b {
  0%, 80%, 100% { clip-path: inset(100% 0 0 0); transform: translate(0, 0); }
  82% { clip-path: inset(64% 0 14% 0); transform: translate(-6px, 2px); }
  85% { clip-path: inset(22% 0 62% 0); transform: translate(7px, -2px); }
  88% { clip-path: inset(50% 0 40% 0); transform: translate(-4px, 1px); }
  91% { clip-path: inset(8% 0 82% 0); transform: translate(4px, 1px); }
}
@keyframes mecha-synth-char-in {
  0% { opacity: 0; transform: translate3d(0, 56px, 0) skew(-7deg) scale(1.2); filter: blur(10px) drop-shadow(0 0 24px rgb(190 95 255 / 0.25)); }
  58% { opacity: 1; }
  100% { opacity: 1; transform: translate3d(0, 0, 0) skew(-3deg) scale(1); filter: drop-shadow(0 0 3px rgb(255 255 255 / 0.92)) drop-shadow(0 0 20px rgb(195 95 255 / 0.9)) drop-shadow(0 0 48px rgb(255 79 211 / 0.58)); }
}
.synth-et__rule {
  display: block;
  width: min(700px, 66vw);
  height: 2px;
  margin: 18px auto 0;
  background: linear-gradient(90deg, transparent 0%, rgb(185 116 255 / 0.65) 20%, #fff5ff 50%, rgb(255 92 214 / 0.72) 80%, transparent 100%);
  box-shadow: 0 0 16px rgb(184 91 255 / 0.8), 0 0 42px rgb(255 79 211 / 0.32);
  opacity: 0;
  animation: mecha-synth-rule-in 760ms cubic-bezier(0.16, 0.78, 0.22, 1) 1320ms both;
}
@keyframes mecha-synth-rule-in {
  0% { opacity: 0; transform: scaleX(0.24); }
  58% { opacity: 0.7; }
  100% { opacity: 0.9; transform: scaleX(1); }
}
.synth-et__sub {
  display: block;
  margin-top: 16px;
  font-family: "Cascadia Mono", "Consolas", "Bahnschrift", monospace;
  font-size: clamp(11px, 1.15vw, 17px);
  font-weight: 700;
  letter-spacing: 0.48em;
  color: #e3bcff;
  text-shadow: 0 0 14px rgb(183 104 255 / 0.66);
  opacity: 0;
  animation: mecha-synth-ui-in 800ms ease-out 1420ms both;
}

`;

    function MechaMark({ size = 18 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, focusable: 'false', style: { display: 'block' },
      },
      h('path', { d: 'M12 1.8 21.1 6.9v10.2L12 22.2 2.9 17.1V6.9L12 1.8Z', stroke: 'currentColor', strokeWidth: '1.35', strokeLinejoin: 'round' }),
      h('path', { d: 'M8.2 12.2h3.4l1.35-3.8h3.2l-3.15 7.6h-3.3l-1.5-3.8Z', fill: 'currentColor' }),
      h('path', { d: 'M4.3 7.4v-1h1M19.7 16.6v1h-1', stroke: 'currentColor', strokeWidth: '1.2', strokeLinecap: 'square' }));
    }

    function useForm(form) {
      const subscribe = useCallback((cb) => form.subscribe(cb), [form]);
      const getSnapshot = useCallback(() => form.getSnapshot(), [form]);
      return useSyncExternalStore(subscribe, getSnapshot);
    }

    function useEntranceState(bridge, source = 'entrance') {
      const store = bridge && bridge[source];
      const subscribe = useCallback((cb) => {
        if (!store || typeof store.subscribe !== 'function') return () => {};
        return store.subscribe(cb);
      }, [store]);
      const getSnapshot = useCallback(() => (
        store && typeof store.getSnapshot === 'function' ? store.getSnapshot() : EMPTY_ENTRANCE_STATE
      ), [store]);
      return useSyncExternalStore(subscribe, getSnapshot);
    }

    function readPreset(snapshot) {
      if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) return null;
      const value = snapshot.value.preset;
      return PRESET_BY_KEY[value] ? value : null;
    }

    function usePresetWriter(form, snapshot, presetValue, bridge) {
      const [busy, setBusy] = useState(false);
      const [pendingValue, setPendingValue] = useState(null);
      const [failed, setFailed] = useState(false);
      const desiredRef = useRef(null);
      const busyRef = useRef(false);
      const persistedValue = readPreset(snapshot);
      useEffect(() => {
        if (snapshot && snapshot.status === 'ready') setFailed(false);
      }, [snapshot && snapshot.revision, snapshot && snapshot.status]);
      useEffect(() => {
        if (pendingValue && persistedValue === pendingValue) setPendingValue(null);
      }, [pendingValue, persistedValue]);
      const displayValue = pendingValue || presetValue;
      const choose = useCallback((value) => {
        if (bridge && bridge.entrance && typeof bridge.entrance.isLocked === 'function' && bridge.entrance.isLocked()) return;
        if (value === (desiredRef.current || displayValue)) return;
        if (!snapshot || snapshot.status !== 'ready' || !snapshot.writable) return;
        desiredRef.current = value;
        setFailed(false);
        setPendingValue(value);
        // Paint the new finish immediately; persistence catches up in the background.
        if (bridge && typeof bridge.preview === 'function') {
          try { bridge.preview(value); } catch (_) { /* visual preview must never block saving */ }
        }
        // If another write is already in flight, remember only the latest click;
        // this loop persists it as soon as the previous save settles.
        if (busyRef.current) return;
        const run = (target) => {
          busyRef.current = true;
          setBusy(true);
          Promise.resolve(form.set('preset', target)).then((accepted) => {
            const next = desiredRef.current;
            if (next && next !== target) { run(next); return; }
            busyRef.current = false;
            setBusy(false);
            if (accepted) {
              desiredRef.current = null;
              if (readPreset(form.getSnapshot()) === target) setPendingValue(null);
              return;
            }
            desiredRef.current = null;
            setFailed(true);
            setPendingValue(null);
            if (bridge && typeof bridge.revert === 'function') bridge.revert(target);
          }, () => {
            const next = desiredRef.current;
            if (next && next !== target) { run(next); return; }
            busyRef.current = false;
            setBusy(false);
            desiredRef.current = null;
            setFailed(true);
            setPendingValue(null);
            if (bridge && typeof bridge.revert === 'function') bridge.revert(target);
          });
        };
        run(value);
      }, [displayValue, snapshot, form, bridge]);
      return { busy, failed, choose, displayValue };
    }

    function statusTone(snapshot, busy, failed) {
      if (busy) return 'syncing';
      if (failed) return 'error';
      if (!snapshot) return 'loading';
      if (snapshot.status === 'loading') return 'loading';
      if (snapshot.status === 'ready') return snapshot.writable ? 'ready' : 'readonly';
      return 'unavailable';
    }

    function hudStyle(def) {
      const p = def || NEUTRAL;
      return {
        '--hud-accent': p.accentRgb,
        '--hud-accent2': p.accent2Rgb,
        '--hud-bg': p.bgRgb,
        '--hud-bg2': p.bg2Rgb,
        '--hud-text': p.text,
        '--hud-strong': p.text,
        '--hud-muted': p.text3,
        '--hud-tile-bg': p.scheme === 'light' ? p.bg2Rgb : p.bgRgb,
      };
    }

    function MechaOverlay({ form, t, bridge }) {
      const snapshot = useForm(form);
      const presetValue = readPreset(snapshot);
      const ready = snapshot && snapshot.status === 'ready';
      const { busy, failed, choose, displayValue } = usePresetWriter(form, snapshot, presetValue, bridge);
      const activeDef = displayValue && displayValue !== 'off' ? PRESET_BY_KEY[displayValue] : null;
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      const tone = statusTone(snapshot, busy, failed);
      const entrance = useEntranceState(bridge);
      const disabled = !ready || !snapshot.writable || entrance.locked;

      useEffect(() => {
        if (!open) return undefined;
        const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
        const onDown = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDown, true);
        return () => {
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onDown, true);
        };
      }, [open]);

      useEffect(() => {
        if (entrance.locked) setOpen(false);
      }, [entrance.locked]);

      const activeCode = activeDef ? activeDef.code : (ready && displayValue === 'off' ? 'OFF' : '···');
      const triggerLabel = `${t('dock.toggle')}${activeDef ? ' · ' + activeDef.code : ''}`;

      const tiles = open ? PRESET_LIST.map((def) => {
        const selected = ready && displayValue === def.value;
        return h('button', {
          key: def.value, type: 'button', className: 'mecha-tile',
          'data-selected': selected ? 'true' : 'false', 'aria-pressed': selected,
          disabled, title: t('preset.' + def.value), onClick: () => choose(def.value),
          style: { '--tile-accent': def.accentRgb },
        },
        h('span', { className: 'mecha-tile__code' }, `${def.index} / ${def.code}`),
        h('span', { className: 'mecha-tile__name' }, t('preset.' + def.value)),
        h('span', { className: 'mecha-tile__foot' },
          h('span', { className: 'mecha-tile__dots', 'aria-hidden': true }, def.swatches.map((color, index) => h('i', { key: index, style: { background: color } }))),
          h('span', { className: 'mecha-tile__check', 'aria-hidden': true }, '◆')));
      }) : null;

      const renderEntrance = (prefs, source, labelKey) => h('div', { className: 'mecha-panel__entrance' },
        h('div', { className: 'mecha-panel__entrance-head' },
          h('b', null, t(labelKey)),
          h('span', { 'data-on': !prefs.disabled ? 'true' : 'false' },
            prefs.disabled ? t('dock.entrance.statusOff')
              : (prefs.loop ? t('dock.entrance.statusLoop') : t('dock.entrance.statusDaily')))),
        h('div', { className: 'mecha-panel__entrance-grid' },
          h('button', {
            type: 'button', className: 'mecha-mini',
            'data-on': !prefs.disabled ? 'true' : 'false',
            'aria-pressed': !prefs.disabled,
            disabled: prefs.locked,
            title: t(labelKey + (prefs.disabled ? '.toggleOffTitle' : '.toggleOnTitle')),
            onClick: () => bridge[source].toggleDisabled(),
          }, t(prefs.disabled ? 'dock.entrance.disabledBtn' : 'dock.entrance.enabledBtn')),
          h('button', {
            type: 'button', className: 'mecha-mini',
            'data-on': prefs.loop ? 'true' : 'false',
            'data-muted': prefs.disabled ? 'true' : 'false',
            'aria-pressed': prefs.loop,
            disabled: prefs.locked,
            title: t(labelKey + (prefs.loop ? '.loopOnTitle' : '.loopOffTitle')),
            onClick: () => bridge[source].toggleLoop(),
          }, t(prefs.loop ? 'dock.entrance.loopOnBtn' : 'dock.entrance.loopOffBtn'))));

      const panel = open ? h('div', {
        id: PANEL_ID, className: 'mecha-panel', role: 'group', 'aria-label': t('dock.panelLabel'),
      },
      h('div', { className: 'mecha-panel__head' },
        h('div', null,
          h('div', { className: 'mecha-panel__eyebrow' }, t('dock.eyebrow')),
          h('div', { className: 'mecha-panel__title' }, t('dock.title'))),
        h('div', { className: 'mecha-panel__signal' },
          h('span', { className: 'mecha-panel__dot', 'aria-hidden': true }),
          t('dock.live'))),
      h('div', { className: 'mecha-panel__grid' }, tiles),
      renderEntrance(entrance, 'entrance', 'dock.entrance'),
      h('div', { className: 'mecha-panel__foot' },
        h('span', { className: 'mecha-panel__status', 'data-state': tone },
          h('i', { 'aria-hidden': true }),
          t('dock.status.' + tone)),
        h('span', { className: 'mecha-panel__current' },
          t('dock.current') + ' ',
          h('b', null, activeCode)))) : null;

      return h('div', { className: 'mecha-dock', ref: rootRef, style: hudStyle(activeDef) },
        panel,
        h('button', {
          type: 'button', className: 'mecha-trigger', 'aria-expanded': open,
          'aria-controls': PANEL_ID, 'aria-label': triggerLabel, title: triggerLabel,
          disabled: entrance.locked,
          onClick: () => setOpen((value) => !value),
        },
        h('span', { className: 'mecha-trigger__mark', 'aria-hidden': true }, h(MechaMark, { size: 15 })),
        h('span', { className: 'mecha-trigger__title' }, 'MECHA'),
        h('span', { className: 'mecha-trigger__code' }, activeCode),
        h('span', { className: 'mecha-trigger__chev', 'aria-hidden': true },
          h('svg', { width: 8, height: 8, viewBox: '0 0 10 10', fill: 'none' },
            h('path', { d: 'M2 3.5 5 6.5 8 3.5', stroke: 'currentColor', strokeWidth: '1.4', strokeLinecap: 'round', strokeLinejoin: 'round' })))));
    }

    function buildArmorSvg() {
      const A = CRYO_ARMOR;
      const fills = [
        ['#13283d', '0.62'],
        ['#102438', '0.58'],
        ['#0b1a2a', '0.66'],
        ['#16304a', '0.52'],
      ];
      const gradientMarkup = fills.map((entry, i) =>
        `<linearGradient id="mechaArmorFill${i}" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="${entry[0]}" stop-opacity="${entry[1]}"></stop>` +
        `<stop offset="100%" stop-color="#040b13" stop-opacity="0.66"></stop>` +
        '</linearGradient>').join('');
      const pathMarkup = (list, className) => list.map((d) => `<path class="${className}" d="${d}"></path>`).join('');
      const panels = A.panels.map((d, i) =>
        `<path class="armor-panel" fill="url(#mechaArmorFill${i % fills.length})" d="${d}"></path>`).join('');
      const pulses = A.pulses.map((p) =>
        `<path class="armor-pulse ${p.cls}${p.blue ? ' armor-pulse--blue' : ''}" pathLength="100" ` +
        `style="--armor-speed:${p.speed};--armor-delay:${p.delay}" d="${p.d}"></path>`).join('');
      const nodes = A.nodes.map((n) =>
        `<circle class="armor-node${n.blue ? ' armor-node--blue' : ''}" cx="${n.x}" cy="${n.y}" r="2.4" ` +
        `style="--armor-delay:${n.delay}"></circle>`).join('');
      const dots = A.dots.map((p) => `<circle class="armor-dot" cx="${p[0]}" cy="${p[1]}" r="1.2"></circle>`).join('');
      const neonGroup = (list, blue) => {
        const extra = blue ? ' armor-neon--blue' : '';
        return `<g class="armor-neon${extra}">` +
          pathMarkup(list, 'armor-neon__glow') +
          pathMarkup(list, 'armor-neon__core') +
          '</g>';
      };
      // Keep the large static armor plate in its own SVG. Only the eight small
      // moving pulses and the handful of breathing nodes live in the second SVG,
      // so their paint invalidation never re-rasterizes the whole armor drawing.
      const base = `<svg class="mecha-armor-svg mecha-armor-svg--base" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<defs>${gradientMarkup}</defs>` +
        `<g>${panels}</g>` +
        `<g>${pathMarkup(A.grooves, 'armor-groove')}</g>` +
        `<g>${pathMarkup(A.grooves, 'armor-seam')}</g>` +
        `<g>${pathMarkup(A.fine, 'armor-fine')}</g>` +
        `<g>${pathMarkup(A.dimFine, 'armor-fine armor-fine--dim')}</g>` +
        `<g>${pathMarkup(A.circuits, 'armor-circuit')}</g>` +
        neonGroup(A.neonCyan, false) +
        neonGroup(A.neonBlue, true) +
        `<g>${dots}</g>` +
        '</svg>';
      const fx = `<svg class="mecha-armor-svg mecha-armor-svg--fx" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<g>${pulses}</g><g>${nodes}</g>` +
        '</svg>';
      return base + fx;
    }

    function buildEmberHoneycombSvg() {
      const VW = 1600;
      const VH = 1000;
      const R = 86;
      const W = Math.sqrt(3) * R;
      const ROW = 1.5 * R;
      const rows = Math.ceil((VH - R) / ROW) + 2;
      const cols = Math.ceil(VW / W) + 1;
      const x0 = (VW - (cols - 1) * W) / 2;
      const y0 = (VH - (rows - 1) * ROW) / 2;
      const SIDES = [[0, -1], [0.5, -0.5], [0.5, 0.5], [0, 1], [-0.5, 0.5], [-0.5, -0.5]];
      const round = (v) => (Math.round(v * 100) / 100).toString();
      const hexD = (cx, cy, r) => SIDES.map((s, k) =>
        `${k === 0 ? 'M' : 'L'}${round(cx + s[0] * W * (r / R))} ${round(cy + s[1] * r)}`).join('') + 'Z';
      const circleD = (cx, cy, r) => {
        const rr = Number(round(r));
        return `M${round(cx - rr)} ${round(cy)}a${rr} ${rr} 0 1 0 ${round(2 * rr)} 0a${rr} ${rr} 0 1 0 ${round(-2 * rr)} 0Z`;
      };
      const tiles = [[], [], []];
      const allHex = [];
      const insetHex = [];
      const cells = [];
      const vertexMap = new Map();
      for (let j = 0; j < rows; j++) {
        const cy = y0 + j * ROW;
        const shift = j % 2 ? W / 2 : 0;
        for (let i = -1; i <= cols; i++) {
          const cx = x0 + shift + i * W;
          if (cx < -W || cx > VW + W || cy < -R || cy > VH + R) continue;
          const d = hexD(cx, cy, R);
          const hash = Math.abs(i * 37 + j * 53 + i * j * 11) % 23;
          tiles[hash < 13 ? 0 : hash < 19 ? 1 : 2].push(d);
          allHex.push(d);
          insetHex.push(hexD(cx, cy, R * 0.835));
          cells.push({ i, j, cx, cy });
          for (const s of SIDES) {
            const vx = cx + s[0] * W;
            const vy = cy + s[1] * R;
            if (vx < -2 || vx > VW + 2 || vy < -2 || vy > VH + 2) continue;
            const key = `${Math.round(vx * 10)}_${Math.round(vy * 10)}`;
            if (!vertexMap.has(key)) vertexMap.set(key, { x: vx, y: vy });
          }
        }
      }
      const vertices = Array.from(vertexMap.values());
      const verticesD = (r) => vertices.map((v) => circleD(v.x, v.y, r)).join('');
      const polylineD = (pts) => pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${round(p[0])} ${round(p[1])}`).join('');
      const zigzagPath = (j) => {
        const cy = y0 + j * ROW;
        const shift = j % 2 ? W / 2 : 0;
        const startX = x0 + shift - 2 * W;
        const pts = [];
        for (let k = 0; ; k++) {
          const x = startX + k * (W / 2);
          if (x > VW + 2 * W) break;
          pts.push([x, k % 2 === 0 ? cy + R : cy + R / 2]);
        }
        return polylineD(pts);
      };
      const nearestCell = (tx, ty) => cells.reduce((best, c) => {
        const dist = (c.cx - tx) * (c.cx - tx) + (c.cy - ty) * (c.cy - ty);
        return dist < best.dist ? { cell: c, dist } : best;
      }, { cell: cells[0], dist: Infinity }).cell;
      const flowGroup = (d, f, reversed) =>
        `<g class="ember-flow ${f.cls}" style="--ember-speed:${f.speed};--ember-delay:${f.delay};--ember-dash:${f.dash};--ember-dir:${reversed ? 'reverse' : 'normal'}">` +
          `<path class="ember-flow__glow" pathLength="100" d="${d}"></path>` +
          `<path class="ember-flow__core" pathLength="100" d="${d}"></path>` +
        '</g>';
      const flows = [
        { j: 3, cls: '', speed: '26s', delay: '-3s', dash: '8 92', reversed: false },
        { j: 6, cls: 'ember-flow--deep', speed: '34s', delay: '-14s', dash: '10 90', reversed: true },
        { j: 1, cls: 'ember-flow--gold', speed: '30s', delay: '-19s', dash: '6 94', reversed: false },
        { j: 7, cls: 'ember-flow--soft', speed: '38s', delay: '-8s', dash: '12 88', reversed: false },
        { j: 4, cls: 'ember-flow--soft', speed: '31s', delay: '-24s', dash: '5 95', reversed: true },
      ];
      const chainMarkup = flows.map((f) => flowGroup(zigzagPath(f.j), f, f.reversed)).join('');
      const loops = [
        { cell: nearestCell(300, 250), cls: '', speed: '18s', delay: '-5s', dash: '14 86', reversed: false },
        { cell: nearestCell(1120, 520), cls: 'ember-flow--deep', speed: '23s', delay: '-13s', dash: '12 88', reversed: false },
        { cell: nearestCell(680, 820), cls: 'ember-flow--gold', speed: '20s', delay: '-9s', dash: '15 85', reversed: true },
      ];
      const loopMarkup = loops.map((l) => flowGroup(hexD(l.cell.cx, l.cell.cy, R), l, l.reversed)).join('');
      const glowPool = vertices
        .filter((v) => v.x > 90 && v.x < VW - 90 && v.y > 90 && v.y < VH - 90)
        .sort((a, b) => (a.x + a.y * 1.618) - (b.x + b.y * 1.618));
      const stride = Math.max(1, Math.floor(glowPool.length / 14));
      const glowMarkup = glowPool.filter((_, idx) => idx % stride === 0).slice(0, 14).map((v, idx) =>
        `<g class="ember-node" style="--ember-delay:-${(idx * 1.37).toFixed(2)}s">` +
          `<circle class="ember-node__halo" cx="${round(v.x)}" cy="${round(v.y)}" r="7.4"></circle>` +
          `<circle class="ember-node__core" cx="${round(v.x)}" cy="${round(v.y)}" r="1.95"></circle>` +
        '</g>').join('');
      const defs =
        '<linearGradient id="mechaEmberPanelA" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="1000">' +
          '<stop offset="0" stop-color="#2e2b2e"></stop><stop offset="0.52" stop-color="#222024"></stop><stop offset="1" stop-color="#2c2520"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaEmberPanelB" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="1000">' +
          '<stop offset="0" stop-color="#28262b"></stop><stop offset="0.52" stop-color="#1c1b1f"></stop><stop offset="1" stop-color="#231e1c"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaEmberPanelC" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="1000">' +
          '<stop offset="0" stop-color="#302b29"></stop><stop offset="0.52" stop-color="#221e1f"></stop><stop offset="1" stop-color="#30251d"></stop>' +
        '</linearGradient>' +
        '<pattern id="mechaEmberBrush" width="18" height="40" patternUnits="userSpaceOnUse">' +
          '<path d="M3 0V40M8 0V40M13 0V40M17 0V40" fill="none" stroke="#e0c8b1" stroke-opacity="0.16" stroke-width="0.55"></path>' +
          '<path d="M5 0V40M11 0V40M15 0V40" fill="none" stroke="#000000" stroke-opacity="0.32" stroke-width="0.8"></path>' +
        '</pattern>' +
        '<radialGradient id="mechaEmberAtmos" cx="0.72" cy="0.18" r="0.78">' +
          '<stop offset="0" stop-color="#ff8a3d" stop-opacity="0.13"></stop>' +
          '<stop offset="0.5" stop-color="#ff7a32" stop-opacity="0.04"></stop>' +
          '<stop offset="1" stop-color="#ff7a32" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        `<path id="mechaEmberTilesA" d="${tiles[0].join('')}"></path>` +
        `<path id="mechaEmberTilesB" d="${tiles[1].join('')}"></path>` +
        `<path id="mechaEmberTilesC" d="${tiles[2].join('')}"></path>` +
        `<path id="mechaEmberGrid" d="${allHex.join('')}"></path>` +
        `<path id="mechaEmberInset" d="${insetHex.join('')}"></path>` +
        `<path id="mechaEmberRivetsOuter" d="${verticesD(4.1)}"></path>` +
        `<path id="mechaEmberRivetsCap" d="${verticesD(2.45)}"></path>` +
        `<path id="mechaEmberRivetsCore" d="${verticesD(0.85)}"></path>`;
      const base = `<svg class="mecha-ember-svg mecha-ember-svg--base" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<defs>${defs}</defs>` +
        '<rect x="0" y="0" width="1600" height="1000" fill="#0b090b"></rect>' +
        '<use href="#mechaEmberTilesA" fill="url(#mechaEmberPanelA)"></use>' +
        '<use href="#mechaEmberTilesB" fill="url(#mechaEmberPanelB)"></use>' +
        '<use href="#mechaEmberTilesC" fill="url(#mechaEmberPanelC)"></use>' +
        '<use href="#mechaEmberGrid" fill="url(#mechaEmberBrush)" opacity="0.72"></use>' +
        '<rect x="0" y="0" width="1600" height="1000" fill="url(#mechaEmberAtmos)"></rect>' +
        '<use href="#mechaEmberInset" class="ember-honey-inner"></use>' +
        '<use href="#mechaEmberGrid" class="ember-honey-seam"></use>' +
        '<use href="#mechaEmberGrid" class="ember-honey-rail"></use>' +
        '<use href="#mechaEmberGrid" class="ember-honey-trim"></use>' +
        '<use href="#mechaEmberGrid" class="ember-honey-copper"></use>' +
        '<use href="#mechaEmberRivetsOuter" class="ember-rivet-ring"></use>' +
        '<use href="#mechaEmberRivetsCap" class="ember-rivet-cap"></use>' +
        '<use href="#mechaEmberRivetsCore" class="ember-rivet-core"></use>' +
        '</svg>';
      // Static honeycomb panels stay in the base SVG. Only the sparse edge
      // flows and breathing rivets enter the contained fx SVG layer.
      const fx = `<svg class="mecha-ember-svg mecha-ember-svg--fx" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<g>${chainMarkup}</g><g>${loopMarkup}</g><g>${glowMarkup}</g>` +
        '</svg>';
      return base + fx;
    }

    function buildSynthWallpaperSvg() {
      const VW = 1600;
      const VH = 1000;
      // Four parallel PCB buses: lower-left diagonal -> horizontal mid-screen
      // corridor -> upper-right diagonal. Each lane is offset by 22px and
      // stays symmetric around (800, 500).
      const laneYs = [467, 489, 511, 533];
      const pathFor = (y) => `M170 ${y + 350}L500 ${y + 20}L520 ${y}H1080L1100 ${y - 20}L1430 ${y - 350}`;
      const rnd = (v) => Math.round(v * 100) / 100;
      const SCALE = 1.14;
      const assemblyTf = `translate(800 500) scale(${SCALE}) translate(-800 -500)`;
      const lower = [];
      const upper = [];
      const horizontal = [];
      const addBranch = (target, y, pts, pad, soft = false) => {
        const d = pts.map(([x, dy], idx) => `${idx === 0 ? 'M' : 'L'}${rnd(x)} ${rnd(y + dy)}`).join('');
        target.push({ d, x: rnd(pad[0]), y: rnd(y + pad[1]), soft });
      };

      // Fine PCB whiskers hanging off the lower-left diagonals. The upper-right
      // counterparts mirror these through the screen centre onto the opposite lane.
      const s0Defs = [
        [
          { pts: [[262, 258], [242, 258], [242, 238], [232, 238]], pad: [232, 238] },
          { pts: [[346, 174], [328, 174], [318, 164], [318, 150]], pad: [318, 150] },
          { pts: [[430, 90], [430, 73], [414, 73], [404, 63], [392, 63]], pad: [392, 63] },
          { pts: [[374, 146], [374, 154]], pad: [374, 154], soft: true },
        ],
        [
          { pts: [[310, 210], [310, 202]], pad: [310, 202], soft: true },
          { pts: [[410, 110], [401, 110]], pad: [401, 110], soft: true },
        ],
        [
          { pts: [[340, 180], [340, 188]], pad: [340, 188], soft: true },
          { pts: [[446, 74], [455, 74]], pad: [455, 74], soft: true },
        ],
        [
          { pts: [[262, 258], [282, 258], [282, 278], [292, 278]], pad: [292, 278] },
          { pts: [[346, 174], [364, 174], [374, 184], [374, 198]], pad: [374, 198] },
          { pts: [[430, 90], [430, 107], [446, 107], [456, 117], [468, 117]], pad: [468, 117] },
          { pts: [[296, 224], [296, 216]], pad: [296, 216], soft: true },
        ],
      ];
      for (let lane = 0; lane < 4; lane += 1) {
        const y = laneYs[lane];
        for (const b of s0Defs[lane]) {
          addBranch(lower, y, b.pts, b.pad, b.soft);
          const yM = laneYs[3 - lane];
          const ptsM = b.pts.map(([x, dy]) => [1600 - x, -dy]);
          addBranch(upper, yM, ptsM, [1600 - b.pad[0], -b.pad[1]], b.soft);
        }
      }

      // Small orthogonal / 45-degree circuit stubs branching off the horizontal
      // mid-screen corridor. Outer lanes reach further outward; inner lanes keep
      // their whiskers short so the four main conductors stay clean and legible.
      const hDefs = [
        [
          { pts: [[566, 0], [566, -15], [550, -15], [550, -24]], pad: [550, -24] },
          { pts: [[648, 0], [648, -10], [660, -22], [678, -22]], pad: [678, -22] },
          { pts: [[922, 0], [922, -18], [938, -18], [948, -28], [948, -32]], pad: [948, -32] },
          { pts: [[1024, 0], [1024, -9], [1038, -9], [1038, -18]], pad: [1038, -18] },
          { pts: [[604, 0], [604, 6], [598, 6], [598, 10]], pad: [598, 10], soft: true },
          { pts: [[766, 0], [766, 6], [772, 12], [786, 12]], pad: [786, 12], soft: true },
          { pts: [[874, 0], [874, 6], [884, 6]], pad: [884, 6], soft: true },
          { pts: [[992, 0], [992, 6], [985, 12]], pad: [985, 12], soft: true },
        ],
        [
          { pts: [[584, 0], [584, -7], [572, -7], [572, -12]], pad: [572, -12], soft: true },
          { pts: [[742, 0], [742, -6], [736, -12], [724, -12]], pad: [724, -12], soft: true },
          { pts: [[968, 0], [968, -8], [980, -8], [980, -13]], pad: [980, -13], soft: true },
          { pts: [[622, 0], [622, 6], [629, 13], [643, 13]], pad: [643, 13], soft: true },
          { pts: [[846, 0], [846, 6], [858, 6]], pad: [858, 6], soft: true },
          { pts: [[1044, 0], [1044, 6], [1039, 11], [1026, 11]], pad: [1026, 11], soft: true },
        ],
        [
          { pts: [[602, 0], [602, -7], [590, -7], [590, -13]], pad: [590, -13], soft: true },
          { pts: [[828, 0], [828, -6], [834, -12], [846, -12]], pad: [846, -12], soft: true },
          { pts: [[1002, 0], [1002, -7], [990, -7], [990, -12]], pad: [990, -12], soft: true },
          { pts: [[664, 0], [664, 6], [677, 6], [677, 13]], pad: [677, 13], soft: true },
          { pts: [[904, 0], [904, 6], [897, 13], [884, 13]], pad: [884, 13], soft: true },
          { pts: [[1040, 0], [1040, 6], [1048, 13], [1058, 13]], pad: [1058, 13], soft: true },
        ],
        [
          { pts: [[576, 0], [576, 16], [558, 16], [558, 26]], pad: [558, 26] },
          { pts: [[670, 0], [670, 10], [682, 22], [700, 22]], pad: [700, 22] },
          { pts: [[934, 0], [934, 18], [952, 18], [960, 26], [960, 30]], pad: [960, 30] },
          { pts: [[1022, 0], [1022, 9], [1036, 9], [1036, 19]], pad: [1036, 19] },
          { pts: [[612, 0], [612, -6], [600, -6], [600, -11]], pad: [600, -11], soft: true },
          { pts: [[750, 0], [750, -6], [756, -12], [770, -12]], pad: [770, -12], soft: true },
          { pts: [[866, 0], [866, -6], [878, -6]], pad: [878, -6], soft: true },
          { pts: [[992, 0], [992, -7], [986, -13], [972, -13]], pad: [972, -13], soft: true },
        ],
      ];
      for (let lane = 0; lane < 4; lane += 1) {
        for (const b of hDefs[lane]) addBranch(horizontal, laneYs[lane], b.pts, b.pad, b.soft);
      }

      const allBranches = [...lower, ...upper, ...horizontal];
      const branchMarkup = allBranches.map((b) =>
        `<path class="synth-branch${b.soft ? ' synth-branch--soft' : ''}" d="${b.d}"></path>` +
        `<circle class="synth-pad-outer" cx="${b.x}" cy="${b.y}" r="2.6"></circle>` +
        `<circle class="synth-pad-inner" cx="${b.x}" cy="${b.y}" r="0.95"></circle>`).join('');

      const mainMarkup = laneYs.map((y) => {
        const d = pathFor(y);
        return `<path class="synth-trace-glow" d="${d}"></path>` +
          `<path class="synth-trace-bed" d="${d}"></path>` +
          `<path class="synth-trace" d="${d}"></path>` +
          `<path class="synth-trace-core" d="${d}"></path>`;
      }).join('');

      const tailMarkup = laneYs.map((y) =>
        `<path class="synth-tail" d="M170 ${y + 350}L156 ${y + 364}"></path>` +
        `<path class="synth-tail" d="M1430 ${y - 350}L1444 ${y - 364}"></path>`).join('');

      const terminalMarkup = laneYs.map((y) => {
        const ports = [
          [170, y + 350, 'synth-terminal-outer', 'synth-terminal-core', 5.4, 1.9],
          [1430, y - 350, 'synth-terminal-outer', 'synth-terminal-core', 5.4, 1.9],
          [156, y + 364, 'synth-pad-outer', 'synth-pad-inner', 2.8, 1],
          [1444, y - 364, 'synth-pad-outer', 'synth-pad-inner', 2.8, 1],
        ];
        return ports.map(([x, py, outer, inner, r0, r1]) =>
          `<circle class="${outer}" cx="${x}" cy="${py}" r="${r0}"></circle>` +
          `<circle class="${inner}" cx="${x}" cy="${py}" r="${r1}"></circle>`).join('');
      }).join('');

      const viaMarkup = [[706, 0], [790, 1], [756, 2], [818, 3]].map(([x, lane]) => {
        const y = laneYs[lane];
        return `<circle class="synth-via-ring" cx="${x}" cy="${y}" r="3.8"></circle>` +
          `<circle class="synth-via-core" cx="${x}" cy="${y}" r="1.3"></circle>`;
      }).join('');

      // Four sync nodes directly on the centre line, one per lane. The surge
      // sweep passes all four at the same instant every 10s cycle.
      const syncMarkup = laneYs.map((y) =>
        `<circle class="synth-sync-ring" cx="800" cy="${y}" r="5.4"></circle>` +
        `<circle class="synth-sync-core" cx="800" cy="${y}" r="1.5"></circle>`).join('');

      const viaDefs = [[706, 0], [790, 1], [756, 2], [818, 3]];
      const unionShape = (color) => {
        const mains = laneYs.map((y) =>
          `<path d="${pathFor(y)}" fill="none" stroke="${color}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"></path>`).join('');
        const tails = laneYs.map((y) =>
          `<path d="M170 ${y + 350}L156 ${y + 364}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round"></path>` +
          `<path d="M1430 ${y - 350}L1444 ${y - 364}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round"></path>`).join('');
        const branches = allBranches.map((b) =>
          `<path d="${b.d}" fill="none" stroke="${color}" stroke-width="${b.soft ? 11 : 15}" stroke-linecap="round" stroke-linejoin="round"></path>` +
          `<circle cx="${b.x}" cy="${b.y}" r="9" fill="${color}"></circle>`).join('');
        const ports = laneYs.map((y) =>
          `<circle cx="170" cy="${y + 350}" r="16" fill="${color}"></circle>` +
          `<circle cx="1430" cy="${y - 350}" r="16" fill="${color}"></circle>` +
          `<circle cx="156" cy="${y + 364}" r="10" fill="${color}"></circle>` +
          `<circle cx="1444" cy="${y - 364}" r="10" fill="${color}"></circle>`).join('');
        const vias = viaDefs.map(([x, lane]) =>
          `<circle cx="${x}" cy="${laneYs[lane]}" r="9" fill="${color}"></circle>`).join('');
        const sync = laneYs.map((y) =>
          `<circle cx="800" cy="${y}" r="11" fill="${color}"></circle>`).join('');
        return mains + tails + branches + ports + vias + sync;
      };
      const unionWhite = unionShape('#ffffff');
      const unionBlack = unionShape('#000000');
      const maskBox = 'maskUnits="userSpaceOnUse" x="-220" y="-220" width="2040" height="1440"';
      const masks =
        `<mask id="mechaSynthRecessMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#000000"></rect>${unionWhite}` +
        '</mask>' +
        `<mask id="mechaSynthInnerShadowMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#000000"></rect>${unionWhite}` +
          `<g transform="translate(3.4 3.4)">${unionBlack}</g>` +
        '</mask>' +
        `<mask id="mechaSynthInnerLightMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#000000"></rect>${unionWhite}` +
          `<g transform="translate(-2.6 -2.6)">${unionBlack}</g>` +
        '</mask>' +
        `<mask id="mechaSynthOuterLightMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#000000"></rect>` +
          `<g transform="translate(-2.4 -2.4)">${unionWhite}</g>${unionBlack}` +
        '</mask>' +
        `<mask id="mechaSynthOuterShadowMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#000000"></rect>` +
          `<g transform="translate(2.6 2.6)">${unionWhite}</g>${unionBlack}` +
        '</mask>' +
        `<mask id="mechaSynthRaisedMask" ${maskBox} style="mask-type:luminance">` +
          `<rect x="-220" y="-220" width="2040" height="1440" fill="#ffffff"></rect>${unionBlack}` +
        '</mask>';

      // Embossed relief decks on the raised (non-recessed) surface. The whole
      // deck is rotated 180° around the centre so the top-left and bottom-right
      // plates mirror each other, while the centre rails repeat at top/bottom.
      const bolt = (cx, cy, r = 4.6) =>
        `<circle cx="${cx}" cy="${cy}" r="${r + 1.4}" fill="#020007" fill-opacity="0.55"></circle>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#201334" stroke="#d0adff" stroke-opacity="0.32" stroke-width="0.9"></circle>` +
        `<circle cx="${cx + 0.7}" cy="${cy + 0.9}" r="${r - 1.7}" fill="#05020d" fill-opacity="0.7"></circle>` +
        `<path d="M${rnd(cx - r * 0.5)} ${rnd(cy - r * 0.5)}L${rnd(cx + r * 0.5)} ${rnd(cy + r * 0.5)}M${rnd(cx + r * 0.5)} ${rnd(cy - r * 0.5)}L${rnd(cx - r * 0.5)} ${rnd(cy + r * 0.5)}" stroke="#dcc1ff" stroke-opacity="0.38" stroke-width="0.85" stroke-linecap="round"></path>`;
      const deckPlateOutline = 'M158 96H512L552 136V276L512 316H158L118 276V136Z';
      const deckGrooves = [];
      for (let i = 0; i < 5; i += 1) {
        const x0 = 158 + i * 45;
        const y0 = 282;
        const x1 = x0 + 112;
        const y1 = 148;
        deckGrooves.push(
          `<path d="M${x0} ${y0}L${x1} ${y1}" fill="none" stroke="#030108" stroke-opacity="0.8" stroke-width="6" stroke-linecap="round"></path>` +
          `<path d="M${x0 + 1.5} ${y0 + 1.7}L${x1 + 1.5} ${y1 + 1.7}" fill="none" stroke="#d0acff" stroke-opacity="0.24" stroke-width="1.05" stroke-linecap="round"></path>` +
          `<path d="M${x0 - 1.2} ${y0 - 1.4}L${x1 - 1.2} ${y1 - 1.4}" fill="none" stroke="#05020c" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"></path>`);
      }
      const deckPlate =
        '<g class="synth-deck-plate">' +
          `<path d="${deckPlateOutline}" fill="#a67bff" fill-opacity="0.04" stroke="#030108" stroke-opacity="0.65" stroke-width="3.4" stroke-linejoin="round"></path>` +
          `<path d="${deckPlateOutline}" fill="none" stroke="#d5b8ff" stroke-opacity="0.26" stroke-width="1.15" stroke-linejoin="round" transform="translate(-1.2 -1.4)"></path>` +
          '<path d="M170 114H500L534 148V264L500 298H170L136 264V148Z" fill="none" stroke="#d0acff" stroke-opacity="0.17" stroke-width="0.9" transform="translate(-0.8 -0.9)"></path>' +
          '<path d="M170 116H500L534 150V266L500 300H170L136 266V150Z" fill="none" stroke="#020007" stroke-opacity="0.48" stroke-width="1.15" transform="translate(0.9 1.1)"></path>' +
          `<g clip-path="url(#mechaSynthDeckPlateClip)">${deckGrooves.join('')}</g>` +
          '<path d="M464 136V278" fill="none" stroke="#020007" stroke-opacity="0.62" stroke-width="2.4"></path>' +
          '<path d="M462.3 136V278" fill="none" stroke="#d4b0ff" stroke-opacity="0.2" stroke-width="0.9"></path>' +
          bolt(492, 160) + bolt(492, 207) + bolt(492, 254) +
          bolt(142, 126) + bolt(526, 126) + bolt(526, 287) + bolt(142, 287) +
        '</g>';
      const deckRailGroove = (y, half) =>
        `<path d="M${800 - half} ${y}H${800 + half}" fill="none" stroke="#030108" stroke-opacity="0.8" stroke-width="5.6" stroke-linecap="round"></path>` +
        `<path d="M${802 - half} ${rnd(y + 1.3)}H${802 + half}" fill="none" stroke="#d0acff" stroke-opacity="0.25" stroke-width="1.05" stroke-linecap="round"></path>` +
        `<circle cx="${800 - half}" cy="${y}" r="2.2" fill="#070313" stroke="#cdaaff" stroke-opacity="0.38" stroke-width="0.8"></circle>` +
        `<circle cx="${800 + half}" cy="${y}" r="2.2" fill="#070313" stroke="#cdaaff" stroke-opacity="0.38" stroke-width="0.8"></circle>`;
      const deckRail =
        '<g class="synth-deck-rail">' +
          '<rect x="584" y="128" width="432" height="76" rx="18" fill="#9f73ff" fill-opacity="0.035" stroke="#030108" stroke-opacity="0.52" stroke-width="2.4"></rect>' +
          '<rect x="584" y="128" width="432" height="76" rx="18" fill="none" stroke="#d4b6ff" stroke-opacity="0.22" stroke-width="1.05" transform="translate(-1.1 -1.2)"></rect>' +
          deckRailGroove(148, 176) + deckRailGroove(184, 144) +
          '<path d="M800 149L818 164L800 179L782 164Z" fill="#0a0518" fill-opacity="0.82" stroke="#d5b5ff" stroke-opacity="0.26" stroke-width="1"></path>' +
          '<path d="M800 155L809 164L800 173L791 164Z" fill="#a77bff" fill-opacity="0.18" stroke="#e0c8ff" stroke-opacity="0.28" stroke-width="0.75"></path>' +
          '<circle cx="608" cy="166" r="3" fill="#0a0518" stroke="#cba7ff" stroke-opacity="0.34" stroke-width="0.85"></circle>' +
          '<circle cx="992" cy="166" r="3" fill="#0a0518" stroke="#cba7ff" stroke-opacity="0.34" stroke-width="0.85"></circle>' +
        '</g>';

      const defs =
        '<radialGradient id="mechaSynthBackdrop" cx="0.5" cy="0.5" r="0.78">' +
          '<stop offset="0" stop-color="#151024"></stop>' +
          '<stop offset="0.58" stop-color="#0c0817"></stop>' +
          '<stop offset="1" stop-color="#070410"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaSynthGlowA" cx="0.12" cy="0.88" r="0.55">' +
          '<stop offset="0" stop-color="#9a4dff" stop-opacity="0.18"></stop>' +
          '<stop offset="0.55" stop-color="#7a3fe0" stop-opacity="0.05"></stop>' +
          '<stop offset="1" stop-color="#7a3fe0" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaSynthGlowB" cx="0.88" cy="0.12" r="0.55">' +
          '<stop offset="0" stop-color="#7c8cff" stop-opacity="0.16"></stop>' +
          '<stop offset="0.55" stop-color="#6b7df2" stop-opacity="0.045"></stop>' +
          '<stop offset="1" stop-color="#6b7df2" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<linearGradient id="mechaSynthPanelGrad" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#30204f"></stop>' +
          '<stop offset="0.42" stop-color="#1e1434"></stop>' +
          '<stop offset="0.78" stop-color="#120b22"></stop>' +
          '<stop offset="1" stop-color="#080513"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaSynthRecessFloor" cx="0.5" cy="0.5" r="0.64">' +
          '<stop offset="0" stop-color="#120a26"></stop>' +
          '<stop offset="0.55" stop-color="#090416"></stop>' +
          '<stop offset="1" stop-color="#030108"></stop>' +
        '</radialGradient>' +
        '<pattern id="mechaSynthPanelGrain" width="9" height="9" patternUnits="userSpaceOnUse">' +
          '<path d="M0 9L9 0" fill="none" stroke="#c9a8ff" stroke-opacity="0.06" stroke-width="0.75"></path>' +
        '</pattern>' +
        '<pattern id="mechaSynthDeckWeave" width="64" height="36" patternUnits="userSpaceOnUse">' +
          '<path d="M0 18L32 0L64 18L32 36Z" fill="none" stroke="#020007" stroke-opacity="0.42" stroke-width="1.5"></path>' +
          '<path d="M0 18L32 0L64 18L32 36Z" fill="none" stroke="#d1b0ff" stroke-opacity="0.105" stroke-width="0.85" transform="translate(-0.9 -1.1)"></path>' +
          '<circle cx="32" cy="18" r="1.15" fill="#e0c5ff" fill-opacity="0.12"></circle>' +
          '<circle cx="0" cy="18" r="1.05" fill="#d4b4ff" fill-opacity="0.11"></circle>' +
        '</pattern>' +
        '<pattern id="mechaSynthDeckDots" width="28" height="28" patternUnits="userSpaceOnUse">' +
          '<circle cx="4" cy="4" r="1.45" fill="#020007" fill-opacity="0.42"></circle>' +
          '<circle cx="3.2" cy="3.2" r="0.95" fill="#dcbfff" fill-opacity="0.14"></circle>' +
          '<circle cx="18" cy="18" r="0.85" fill="#c9a3ff" fill-opacity="0.11"></circle>' +
        '</pattern>' +
        '<clipPath id="mechaSynthDeckPlateClip">' +
          '<path d="M136 148L170 114H500L534 148V264L500 298H170L136 264Z"></path>' +
        '</clipPath>' +
        '<pattern id="mechaSynthFloorMesh" width="16" height="16" patternUnits="userSpaceOnUse">' +
          '<path d="M16 0H0V16" fill="none" stroke="#a168ff" stroke-opacity="0.09" stroke-width="0.65"></path>' +
          '<circle cx="0" cy="0" r="0.9" fill="#b88aff" fill-opacity="0.16"></circle>' +
        '</pattern>' +
        '<linearGradient id="mechaSynthBus" x1="0" y1="1" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#6b47d9"></stop>' +
          '<stop offset="0.38" stop-color="#a25cff"></stop>' +
          '<stop offset="0.72" stop-color="#dc8fff"></stop>' +
          '<stop offset="1" stop-color="#8398ff"></stop>' +
        '</linearGradient>' +
        masks;

      const base = `<svg class="mecha-synth-svg mecha-synth-svg--base" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<defs>${defs}</defs>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaSynthBackdrop)"></rect>` +
        `<g transform="${assemblyTf}" class="synth-assembly">` +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthPanelGrad)"></rect>' +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthPanelGrain)"></rect>' +
          '<g mask="url(#mechaSynthRaisedMask)">' +
            '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthDeckWeave)"></rect>' +
            '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthDeckDots)"></rect>' +
            `${deckPlate}${deckRail}` +
            `<g transform="rotate(180 800 500)">${deckPlate}${deckRail}</g>` +
          '</g>' +
          '<g mask="url(#mechaSynthRecessMask)">' +
            '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthRecessFloor)"></rect>' +
            '<rect x="-160" y="-160" width="1920" height="1320" fill="url(#mechaSynthFloorMesh)"></rect>' +
          '</g>' +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="#020008" opacity="0.88" mask="url(#mechaSynthInnerShadowMask)"></rect>' +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="#d6b6ff" opacity="0.56" mask="url(#mechaSynthInnerLightMask)"></rect>' +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="#dbc4ff" opacity="0.48" mask="url(#mechaSynthOuterLightMask)"></rect>' +
          '<rect x="-160" y="-160" width="1920" height="1320" fill="#020006" opacity="0.8" mask="url(#mechaSynthOuterShadowMask)"></rect>' +
          `<g class="synth-wiring">${branchMarkup}${tailMarkup}</g>` +
          `<g class="synth-buses">${mainMarkup}</g>` +
          `<g class="synth-terminals">${terminalMarkup}</g>` +
          `<g class="synth-nodes">${viaMarkup}${syncMarkup}</g>` +
        '</g>' +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaSynthGlowA)"></rect>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaSynthGlowB)"></rect>` +
        '<text class="synth-tag" x="138" y="974">SYNTH PROTOCOL // IO-BUS 04</text>' +
        '<text class="synth-tag" x="1482" y="36" text-anchor="end">TX-SYNC // VIOLET LINK</text>' +
        '</svg>';

      // The surges move start -> end along every lane at the same time. Three
      // aligned dash layers make a soft violet halo behind a brighter beam and a
      // white-violet leading core; the 20px break before each lane start and the
      // hold at -100 keep the packets hidden during the pause between sweeps.
      const pulseMarkup = laneYs.map((y) => {
        const d = pathFor(y);
        return `<path class="synth-pulse synth-pulse--halo" pathLength="100" style="--synth-dash:0 0 20 80" d="${d}"></path>` +
          `<path class="synth-pulse synth-pulse--beam" pathLength="100" style="--synth-dash:0 7 12 81" d="${d}"></path>` +
          `<path class="synth-pulse synth-pulse--core" pathLength="100" style="--synth-dash:0 16 4 80" d="${d}"></path>`;
      }).join('');
      const fx = `<svg class="mecha-synth-svg mecha-synth-svg--fx" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<g transform="${assemblyTf}"><g class="synth-pulses">${pulseMarkup}</g></g>` +
        '</svg>';
      return base + fx;
    }

    function buildFutureHeadMarkup() {
      const HX = 446;
      const HY = 210;
      const rad = (a) => (a * Math.PI) / 180;
      const xy = (r, a) => `${(Math.cos(rad(a)) * r).toFixed(2)} ${(Math.sin(rad(a)) * r).toFixed(2)}`;
      const arc = (r, a0, a1) => {
        const [x0, y0, x1, y1] = [xy(r, a0).split(' '), xy(r, a1).split(' ')].flat();
        const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
        const sweep = a1 > a0 ? 1 : 0;
        return `M${x0} ${y0}A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`;
      };
      const node = (r, a, size = 2.1, hot = false) => {
        const [x, y] = xy(r, a).split(' ');
        return `<circle class="future-head__ring-node${hot ? ' future-head__ring-node--hot' : ''}" cx="${x}" cy="${y}" r="${hot ? 3.2 : size}"></circle>`;
      };
      const pair = (markup) => `${markup}<g transform="scale(-1 1)">${markup}</g>`;

      let ticks = '';
      for (let i = 0; i < 36; i++) {
        const a = i * 10 + 5;
        const r1 = i % 3 === 0 ? 181 : 177;
        ticks += `<path class="future-head__tick" d="M${xy(173, a)}L${xy(r1, a)}"></path>`;
      }
      const orbitOuter = '<g class="future-head__orbit future-head__orbit--outer">' +
        '<circle class="future-head__ring future-head__ring--thin" r="171"></circle>' +
        `<path class="future-head__ring future-head__ring--arc" d="${arc(171, 196, 318)}"></path>` +
        `<path class="future-head__ring future-head__ring--fine" d="${arc(171, 82, 150)}"></path>` +
        `<path class="future-head__ring future-head__ring--arc-hot" d="${arc(171, 22, 62)}"></path>` +
        ticks +
        node(171, 204) + node(171, 236) + node(171, 300) + node(171, 342) + node(171, 62, 2.4, true) +
        '</g>';
      const orbitInner = '<g class="future-head__orbit future-head__orbit--inner">' +
        '<circle class="future-head__ring future-head__ring--dash" r="151"></circle>' +
        `<path class="future-head__ring future-head__ring--fine" d="${arc(151, 130, 236)}"></path>` +
        `<path class="future-head__ring future-head__ring--arc-hot" d="${arc(151, -44, 14)}"></path>` +
        node(151, 96, 1.8) + node(151, 186, 1.8) + node(151, 276, 1.8) + node(151, 6, 2.2, true) +
        '</g>';

      const shoulder = pair(
        '<path class="future-head__blue" d="M -146 130 L -86 92 L -62 110 L -98 148 L -164 162 L -152 138 Z"></path>' +
        '<path class="future-head__silver" d="M -136 132 L -94 106 L -82 114 L -112 145 L -150 151 Z"></path>' +
        '<path class="future-head__seam" d="M -128 134 L -98 117 M -116 140 L -92 128"></path>' +
        '<path class="future-head__hot" d="M -148 142 L -138 138 L -142 152 L -153 154 Z"></path>'
      );
      const neck =
        '<path class="future-head__shell" d="M -44 86 L 44 86 L 56 122 L 28 140 L 0 144 L -28 140 L -56 122 Z"></path>' +
        '<path class="future-head__deep" d="M -26 90 L 26 90 L 34 132 L 0 148 L -34 132 Z"></path>' +
        pair('<path class="future-head__seam future-head__seam--bright" d="M -17 98 L -23 132 M -34 102 L -41 122"></path>') +
        '<path class="future-head__hot" d="M 0 124 L 7 134 L 0 144 L -7 134 Z"></path>';
      const chest = pair(
        '<path class="future-head__blue" d="M -84 132 L -40 106 L -22 110 L -24 130 L -58 150 L -94 144 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -77 134 L -44 117"></path>'
      ) +
        '<path class="future-head__silver" d="M -17 108 L 17 108 L 23 150 L 0 163 L -23 150 Z"></path>' +
        '<path class="future-head__deep" d="M -10 118 L 10 118 L 14 144 L 0 152 L -14 144 Z"></path>' +
        '<path class="future-head__gem" d="M 0 127 L 6 136 L 0 145 L -6 136 Z"></path>';
      const ear = pair(
        '<path class="future-head__silver" d="M -114 -28 L -166 -82 L -150 -28 L -132 -4 Z"></path>' +
        '<path class="future-head__seam" d="M -124 -32 L -154 -66"></path>' +
        '<path class="future-head__deep" d="M -96 -34 L -134 -20 L -150 12 L -144 48 L -118 64 L -94 40 Z"></path>' +
        '<path class="future-head__blue" d="M -104 -24 L -130 -12 L -140 12 L -134 38 L -118 48 L -106 32 Z"></path>' +
        '<path class="future-head__eye" d="M -122 -8 L -132 8 L -128 28 L -116 32 L -114 10 Z"></path>' +
        '<circle class="future-head__hot" cx="-134" cy="42" r="3.2"></circle>' +
        '<circle class="future-head__node" cx="-116" cy="-22" r="2.4"></circle>'
      );
      const shell =
        '<path class="future-head__shell" d="M 0 -130 C -46 -130 -84 -112 -102 -76 L -122 -34 L -124 26 L -110 68 L -88 98 L -48 118 L 0 128 L 48 118 L 88 98 L 110 68 L 124 26 L 122 -34 L 102 -76 C 84 -112 46 -130 0 -130 Z"></path>';
      const temple = pair(
        '<path class="future-head__blue" d="M -84 -78 L -102 -58 L -112 -24 L -96 -8 L -74 -22 L -62 -58 Z"></path>' +
        '<path class="future-head__silver" d="M -88 -68 L -98 -54 L -104 -30 L -94 -18 L -82 -28 L -72 -56 Z"></path>' +
        '<path class="future-head__seam" d="M -96 -50 L -78 -62"></path>' +
        '<path class="future-head__hot" d="M -108 -16 L -113 4 L -107 16 L -100 -2 Z"></path>' +
        '<circle class="future-head__node" cx="-88" cy="-44" r="2.2"></circle>'
      );
      const crown =
        '<path class="future-head__silver" d="M 0 -116 C -34 -116 -64 -104 -84 -78 L -62 -58 L -22 -72 L 0 -84 L 22 -72 L 62 -58 L 84 -78 C 64 -104 34 -116 0 -116 Z"></path>' +
        '<path class="future-head__seam" d="M -62 -80 L -22 -94 L 0 -101 L 22 -94 L 62 -80"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -36 -104 L -4 -112 M 36 -104 L 4 -112"></path>';
      const brow =
        '<path class="future-head__blue" d="M -64 -58 L -22 -72 L 0 -84 L 22 -72 L 64 -58 L 49 -32 L 22 -38 L 0 -46 L -22 -38 L -49 -32 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -52 -52 L -22 -64 L 0 -72 L 22 -64 L 52 -52"></path>' +
        pair('<path class="future-head__seam" d="M -48 -38 L -38 -22"></path>');
      const vfin = pair(
        '<path class="future-head__silver" d="M -5 -82 L -14 -97 L -104 -154 L -71 -112 L -30 -78 Z"></path>' +
        '<path class="future-head__blue" d="M -26 -88 L -68 -116 L -94 -140 L -43 -96 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -36 -92 L -88 -134"></path>' +
        '<path class="future-head__hot" d="M -82 -140 L -98 -150 L -92 -137 Z"></path>' +
        '<circle class="future-head__tip" cx="-104" cy="-154" r="4.2"></circle>'
      );
      const crest =
        '<path class="future-head__blue" d="M 0 -98 L 18 -78 L 0 -54 L -18 -78 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M 0 -94 L 0 -58"></path>' +
        '<path class="future-head__gem" d="M 0 -86 L 9 -76 L 0 -66 L -9 -76 Z"></path>';
      const visor =
        '<path class="future-head__visor" d="M -78 -26 L -56 -35 L -22 -37 L 0 -42 L 22 -37 L 56 -35 L 78 -26 L 75 14 L 55 33 L 25 24 L 12 9 L -12 9 L -25 24 L -55 33 L -75 14 Z"></path>' +
        '<path class="future-head__seam" d="M -72 -22 L -54 -30 L -22 -32 M 72 -22 L 54 -30 L 22 -32"></path>';
      const eyes = pair(
        '<path class="future-head__eye" d="M -66 -9 L -42 -22 L -16 -14 L -20 8 L -44 15 L -68 5 Z"></path>' +
        '<path class="future-head__eye-core" d="M -55 -6 L -40 -14 L -26 -9 L -28 0 L -42 5 L -55 1 Z"></path>' +
        '<path class="future-head__eye-lid" d="M -68 -4 L -44 -16 L -18 -10"></path>'
      );
      const nose =
        '<path class="future-head__silver" d="M -11 -36 L 11 -36 L 16 -10 L 8 12 L 0 30 L -8 12 L -16 -10 Z"></path>' +
        '<path class="future-head__seam" d="M 0 -32 V24"></path>' +
        '<path class="future-head__hot" d="M 0 -30 L 4 -24 L 0 -18 L -4 -24 Z"></path>';
      const cheek = pair(
        '<path class="future-head__silver" d="M -76 -8 L -96 8 L -106 42 L -88 80 L -54 92 L -34 68 L -28 24 L -54 30 L -72 20 Z"></path>' +
        '<path class="future-head__blue" d="M -88 12 L -99 42 L -84 71 L -62 81 L -48 65 L -42 34 L -63 41 L -79 31 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -94 14 L -86 42 L -74 66 L -58 76"></path>' +
        '<path class="future-head__vent" d="M -86 30 L -58 38 L -60 45 L -88 37 Z M -92 44 L -64 52 L -66 59 L -94 51 Z M -96 58 L -70 66 L -72 72 L -98 64 Z"></path>'
      );
      const jaw = pair(
        '<path class="future-head__deep" d="M -88 80 L -58 93 L -42 105 L -47 116 L -84 104 L -108 72 Z"></path>' +
        '<path class="future-head__seam" d="M -90 88 L -56 102"></path>'
      );
      const mouth =
        '<path class="future-head__blue" d="M -46 42 L -20 35 L 0 32 L 20 35 L 46 42 L 57 62 L 34 86 L 0 96 L -34 86 L -57 62 Z"></path>' +
        '<path class="future-head__seam future-head__seam--bright" d="M -44 45 L -20 40 M 44 45 L 20 40"></path>' +
        '<path class="future-head__deep" d="M -28 53 L 28 53 L 22 72 L 0 82 L -22 72 Z"></path>' +
        '<path class="future-head__grille" d="M -13 56 V77 M -4 56 V80 M 5 56 V80 M 14 56 V77"></path>' +
        '<path class="future-head__silver" d="M -24 82 L 0 88 L 24 82 L 13 94 L 0 98 L -13 94 Z"></path>' +
        '<path class="future-head__seam" d="M -8 86 L 0 91 L 8 86"></path>' +
        '<circle class="future-head__hot" cx="0" cy="71" r="3.2"></circle>';
      const glows =
        pair(
          '<ellipse class="future-head__pulse future-head__pulse--eye" cx="-42" cy="-2" rx="42" ry="24"></ellipse>' +
          '<ellipse class="future-head__pulse future-head__pulse--core" cx="-42" cy="-2" rx="13" ry="7"></ellipse>' +
          '<path class="future-head__pulse future-head__pulse--flare" d="M -78 -4 H -20 M -62 -13 L -24 -10"></path>'
        ) +
        '<circle class="future-head__pulse future-head__pulse--gem" cx="0" cy="-76" r="34"></circle>' +
        '<circle class="future-head__pulse future-head__pulse--chest" cx="0" cy="136" r="22"></circle>' +
        pair('<path class="future-head__pulse future-head__pulse--vent" d="M -86 30 L -58 38 L -60 45 L -88 37 Z M -92 44 L -64 52 L -66 59 L -94 51 Z M -96 58 L -70 66 L -72 72 L -98 64 Z"></path>');

      return `<g transform="translate(${HX} ${HY})">` +
        '<circle class="future-head__aura" r="206"></circle>' +
        '<circle class="future-head__breath-ring" r="158"></circle>' +
        '<circle class="future-head__breath-ring future-head__breath-ring--b" r="158"></circle>' +
        orbitOuter + orbitInner +
        '<g class="future-head__lift">' +
          shoulder + neck + chest + ear + shell + temple + crown + brow + vfin + crest + visor + '<g class="future-head__eyes">' + eyes + '</g>' + nose + cheek + jaw + mouth + glows +
        '</g>' +
      '</g>';
    }

    function buildFutureWallpaperSvg() {
      const VW = 1600;
      const VH = 1000;
      const OCX = 1150;
      const OCY = 395;
      const rnd = (v) => (Math.round(v * 100) / 100).toString();
      const xy = (x, y) => `${rnd(x)} ${rnd(y)}`;
      const rad = (a) => a * Math.PI / 180;
      const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
      const lineD = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xy(p[0], p[1])}`).join('');
      const polyD = (pts) => lineD(pts) + 'Z';
      const arcD = (cx, cy, r, a0, a1) => {
        const p0 = pol(cx, cy, r, a0);
        const p1 = pol(cx, cy, r, a1);
        const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
        return `M${xy(p0[0], p0[1])}A${rnd(r)} ${rnd(r)} 0 ${large} ${a1 > a0 ? 1 : 0} ${xy(p1[0], p1[1])}`;
      };

      // Orbital gantry: segmented rings, radial ticks, crosshair and soft halo.
      const arcs = [];
      const ringArc = (r, a0, a1, cls) =>
        `<path class="future-orbit-arc ${cls}" d="${arcD(OCX, OCY, r, a0, a1)}"></path>`;
      for (let k = 0; k < 4; k++) {
        const start = -68 + k * 90;
        arcs.push(ringArc(322, start, start + 74, 'future-orbit-arc--major'));
        arcs.push(ringArc(252, start + 14, start + 60, 'future-orbit-arc--minor'));
      }
      for (let k = 0; k < 3; k++) {
        arcs.push(ringArc(368, 18 + k * 120, 92 + k * 120, 'future-orbit-arc--fine'));
      }
      arcs.push(ringArc(322, 166, 204, 'future-orbit-arc--bright'));
      arcs.push(ringArc(252, 202, 232, 'future-orbit-arc--bright'));
      arcs.push(ringArc(322, 210, 234, 'future-orbit-arc--hot'));
      arcs.push(ringArc(252, -44, -32, 'future-orbit-arc--hot'));
      const ticks = [];
      for (let i = 0; i < 60; i++) {
        const a = i * 6 + 3;
        const major = i % 5 === 0;
        const p0 = pol(OCX, OCY, major ? 311 : 317, a);
        const p1 = pol(OCX, OCY, 330, a);
        ticks.push(`<path class="future-orbit-tick future-orbit-tick--${major ? 'major' : 'minor'}" d="${lineD([p0, p1])}"></path>`);
      }
      const nodes = [];
      for (let k = 0; k < 12; k++) {
        const p = pol(OCX, OCY, 322, k * 30 + 15);
        const hot = k === 2 || k === 8;
        nodes.push(`<circle class="future-orbit-node${hot ? ' future-orbit-node--hot' : ''}" cx="${rnd(p[0])}" cy="${rnd(p[1])}" r="${hot ? 3.4 : 2.6}"></circle>`);
      }
      for (let k = 0; k < 6; k++) {
        const p = pol(OCX, OCY, 252, k * 60);
        nodes.push(`<circle class="future-orbit-node" cx="${rnd(p[0])}" cy="${rnd(p[1])}" r="2"></circle>`);
      }
      const cross = `<path class="future-orbit-cross" d="M710 ${OCY}H860M1440 ${OCY}H1570M${OCX} 158V264M${OCX} 526V790"></path>`;

      // Diagonal mag-rail: broad pale bed, chamfered plates, grooves and bolts.
      const R0 = [-160, 1050];
      const R1 = [1760, 144];
      const rdx = R1[0] - R0[0];
      const rdy = R1[1] - R0[1];
      const rlen = Math.hypot(rdx, rdy);
      const rnx = -rdy / rlen;
      const rny = rdx / rlen;
      const railAt = (t, off) => [R0[0] + rdx * t + rnx * off, R0[1] + rdy * t + rny * off];
      const rail = [];
      rail.push(`<path class="future-rail__bed" d="${polyD([railAt(0, -58), railAt(1, -58), railAt(1, 58), railAt(0, 58)])}"></path>`);
      const SEGS = 18;
      for (let i = 0; i < SEGS; i++) {
        const t0 = i / SEGS + 0.0018;
        const t1 = (i + 1) / SEGS - 0.0018;
        const d = polyD([railAt(t0, -45), railAt(t1, -45), railAt(t1, 45), railAt(t0, 45)]);
        rail.push(`<path class="future-rail__plate${i % 2 ? ' future-rail__plate--alt' : ''}" d="${d}"></path>`);
      }
      for (const off of [-30, -14, 14, 30]) {
        rail.push(`<path class="future-rail__groove" d="${lineD([railAt(0.03, off), railAt(0.97, off)])}"></path>`);
      }
      rail.push(`<path class="future-rail__trace" d="${lineD([railAt(0.05, 0), railAt(0.95, 0)])}"></path>`);
      for (let i = 1; i < SEGS; i += 2) {
        const t = i / SEGS;
        for (const off of [-45, 45]) {
          const p = railAt(t, off);
          rail.push(`<circle class="future-rail__bolt" cx="${rnd(p[0])}" cy="${rnd(p[1])}" r="2.2"></circle>`);
        }
      }

      // Chrome wing blades framing the right and lower-left edges.
      const blades = [
        { cls: 'a', d: 'M 1600 52 L 1376 112 L 1452 176 L 1600 196 Z', rim: 'M 1600 78 L 1398 122 L 1468 164 L 1600 170' },
        { cls: 'b', d: 'M 1600 214 L 1456 238 L 1508 292 L 1600 306 Z', rim: 'M 1600 240 L 1470 252 L 1510 280 L 1600 282' },
        { cls: 'b', d: 'M 1600 680 L 1388 738 L 1468 806 L 1600 832 Z', rim: 'M 1600 706 L 1410 750 L 1472 790 L 1600 802' },
        { cls: 'c', d: 'M 1600 852 L 1470 884 L 1516 944 L 1600 962 Z', rim: 'M 1600 876 L 1486 900 L 1520 928 L 1600 938' },
        { cls: 'c', d: 'M 0 742 L 196 716 L 142 780 L 0 838 Z', rim: 'M 0 774 L 168 742 L 130 772 L 0 808' },
        { cls: 'c', d: 'M 0 898 L 122 874 L 86 928 L 0 966 Z', rim: 'M 0 930 L 98 900 L 76 920 L 0 946' },
      ];
      const bladeMarkup = blades.map((b) =>
        `<path class="future-blade future-blade--${b.cls}" d="${b.d}"></path>` +
        `<path class="future-blade__rim" d="${b.rim}"></path>`).join('');

      const labels =
        '<text class="future-mark future-mark--title" x="64" y="914">AERO FRAME // MK.V</text>' +
        '<text class="future-mark" x="64" y="934">ORBITAL GATE · AZURE CORE · 05</text>' +
        '<text class="future-mark" x="446" y="406" text-anchor="middle">AEGIS HEAD // PILOT LINK 05</text>' +
        '<text class="future-mark" x="800" y="782">MAG-RAIL 01 // AEGIS LANE</text>' +
        '<text class="future-mark" x="1150" y="790" text-anchor="middle">LINK 05 // ORBITAL AEGIS</text>' +
        '<text class="future-mark future-mark--hot" x="1034" y="206">SYNC 98.6</text>';

      const defs =
        '<linearGradient id="mechaFutureBg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#eaf4ff"></stop>' +
          '<stop offset="0.46" stop-color="#cfe5ff"></stop>' +
          '<stop offset="1" stop-color="#e1efff"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaFutureOrbitGlow" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"></stop>' +
          '<stop offset="0.46" stop-color="#d8efff" stop-opacity="0.72"></stop>' +
          '<stop offset="0.8" stop-color="#b5dcff" stop-opacity="0.34"></stop>' +
          '<stop offset="1" stop-color="#b5dcff" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<pattern id="mechaFutureDots" width="42" height="42" patternUnits="userSpaceOnUse">' +
          '<circle cx="21" cy="21" r="1.1" fill="#1a70d0" fill-opacity="0.42"></circle>' +
          '<path d="M21 7V10M21 32V35M7 21H10M32 21H35" fill="none" stroke="#1a70d0" stroke-opacity="0.28" stroke-width="0.85"></path>' +
        '</pattern>' +
        '<pattern id="mechaFutureHatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">' +
          '<path d="M0 0V11" fill="none" stroke="#217ad8" stroke-opacity="0.34" stroke-width="1"></path>' +
        '</pattern>' +
        '<linearGradient id="mechaFutureBladeA" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity="0.96"></stop>' +
          '<stop offset="0.58" stop-color="#d6e9ff" stop-opacity="0.88"></stop>' +
          '<stop offset="1" stop-color="#8fc4f8" stop-opacity="0.82"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaFutureBladeB" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#fdfeff" stop-opacity="0.94"></stop>' +
          '<stop offset="1" stop-color="#b6d9ff" stop-opacity="0.82"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaFutureBladeC" x1="0" y1="1" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity="0.92"></stop>' +
          '<stop offset="1" stop-color="#add4ff" stop-opacity="0.8"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaFutureSweep" gradientUnits="userSpaceOnUse" cx="1150" cy="395" r="322">' +
          '<stop offset="0.06" stop-color="#167ff0" stop-opacity="0.06"></stop>' +
          '<stop offset="0.62" stop-color="#167ff0" stop-opacity="0.26"></stop>' +
          '<stop offset="1" stop-color="#167ff0" stop-opacity="0.04"></stop>' +
        '</radialGradient>';

      const base = `<svg class="mecha-future-svg mecha-future-svg--base" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        `<defs>${defs}</defs>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaFutureBg)"></rect>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaFutureDots)"></rect>` +
        `<circle cx="${OCX}" cy="${OCY}" r="392" fill="#ffffff" fill-opacity="0.08"></circle>` +
        `<circle class="future-orbit-disc" cx="${OCX}" cy="${OCY}" r="392"></circle>` +
        `<circle class="future-orbit-hatch" cx="${OCX}" cy="${OCY}" r="171"></circle>` +
        '<g>' + arcs.join('') + '</g>' +
        `<circle class="future-orbit-ring future-orbit-ring--thin" cx="${OCX}" cy="${OCY}" r="292"></circle>` +
        `<circle class="future-orbit-ring future-orbit-ring--dash" cx="${OCX}" cy="${OCY}" r="176"></circle>` +
        `<circle class="future-orbit-ring future-orbit-ring--thin" cx="${OCX}" cy="${OCY}" r="96"></circle>` +
        '<g>' + ticks.join('') + '</g>' +
        cross +
        '<g>' + nodes.join('') + '</g>' +
        bladeMarkup +
        '<g>' + rail.join('') + '</g>' +
        labels +
        '</svg>';

      // Animated layer: one soft radar wedge, two beacon orbits, sparse rail
      // packets and a breathing core reticle. Everything else stays static.
      const sweepP0 = pol(OCX, OCY, 320, -68);
      const sweepP1 = pol(OCX, OCY, 320, -20);
      const sweepLead = pol(OCX, OCY, 327, -20);
      const sweep = `<g class="future-fx__sweep">` +
        `<path d="M${xy(OCX, OCY)}L${xy(sweepP0[0], sweepP0[1])}A320 320 0 0 1 ${xy(sweepP1[0], sweepP1[1])}Z"></path>` +
        `<path class="future-fx__sweep-line" d="M${xy(OCX, OCY)}L${xy(sweepLead[0], sweepLead[1])}"></path>` +
        '</g>';
      const beacon = (r, a, size, delay) => {
        const p = pol(OCX, OCY, r, a);
        return `<g transform="translate(${xy(p[0], p[1])})"><g class="future-fx__beacon" style="--future-delay:${delay}">` +
          `<circle class="future-fx__beacon-halo" r="${rnd(size * 3.1)}"></circle>` +
          `<circle class="future-fx__beacon-ring" r="${rnd(size * 1.9)}"></circle>` +
          `<circle class="future-fx__beacon-core" r="${rnd(size)}"></circle>` +
          `<circle class="future-fx__beacon-spark" r="${rnd(size * 0.42)}"></circle>` +
        '</g></g>';
      };
      const orbitOuter = '<g class="future-fx__orbit future-fx__orbit--outer">' +
        beacon(322, -34, 2.4, '-0.6s') + beacon(322, 86, 3, '-1.8s') + beacon(322, 206, 2.2, '-2.9s') + '</g>';
      const orbitInner = '<g class="future-fx__orbit future-fx__orbit--inner">' +
        beacon(252, 24, 1.9, '-1.1s') + beacon(252, 144, 2.3, '-2.4s') + beacon(252, 264, 1.8, '-0.2s') + '</g>';
      const packetLine = (off) => lineD([railAt(0.03, off), railAt(0.97, off)]);
      const packets = [
        { off: 0, dash: '8 92', speed: '7.6s', delay: '-1.1s', cls: 'future-fx__packet--glow', dir: 'normal' },
        { off: 0, dash: '8 92', speed: '7.6s', delay: '-1.1s', cls: '', dir: 'normal' },
        { off: -18, dash: '4 96', speed: '11.2s', delay: '-5.4s', cls: 'future-fx__packet--soft', dir: 'normal' },
        { off: 20, dash: '5 95', speed: '12.6s', delay: '-8.1s', cls: 'future-fx__packet--soft', dir: 'normal' },
        { off: -34, dash: '5 95', speed: '16.4s', delay: '-6.3s', cls: 'future-fx__packet--soft', dir: 'reverse' },
        { off: 36, dash: '2 98', speed: '19s', delay: '-11.2s', cls: 'future-fx__packet--hot', dir: 'normal' },
      ].map((p) =>
        `<path class="future-fx__packet ${p.cls}" pathLength="100" style="--future-dash:${p.dash};--future-speed:${p.speed};--future-delay:${p.delay};--future-dir:${p.dir}" d="${packetLine(p.off)}"></path>`).join('');
      const core = `<g transform="translate(${OCX} ${OCY})"><g class="future-fx__core">` +
        '<path class="future-fx__core-outer" d="M0 -36L36 0L0 36L-36 0Z"></path>' +
        '<path class="future-fx__core-inner" d="M0 -23L23 0L0 23L-23 0Z"></path>' +
        '<circle class="future-fx__core-dot" cx="0" cy="0" r="6.2"></circle>' +
        '<path class="future-fx__core-tick" d="M0 -48V-40M0 40V48M-48 0H-40M40 0H48"></path>' +
        '<path class="future-fx__core-hot" d="M0 -30L4 -26L0 -22L-4 -26Z"></path>' +
        '</g></g>';
      const fx = `<svg class="mecha-future-svg mecha-future-svg--fx" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        sweep + orbitOuter + orbitInner + packets + core + buildFutureHeadMarkup() +
        '</svg>';
      return base + fx;
    }

    function buildRheinWallpaperSvg() {
      const VW = 1600;
      const VH = 1000;
      const CX = 800;
      const CY = 500;
      const rnd = (v) => (Math.round(v * 100) / 100).toString();
      const xy = (x, y) => `${rnd(x)} ${rnd(y)}`;
      const rad = (a) => (a * Math.PI) / 180;
      const pol0 = (r, a) => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r];
      const pol = (r, a) => [CX + Math.cos(rad(a)) * r, CY + Math.sin(rad(a)) * r];
      const arcAt = (origin, r, a0, a1) => {
        const p0 = [origin[0] + Math.cos(rad(a0)) * r, origin[1] + Math.sin(rad(a0)) * r];
        const p1 = [origin[0] + Math.cos(rad(a1)) * r, origin[1] + Math.sin(rad(a1)) * r];
        return `M${xy(p0[0], p0[1])}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${xy(p1[0], p1[1])}`;
      };
      const poly0 = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xy(p[0], p[1])}`).join('') + 'Z';
      const defs = '<defs>' +
        '<linearGradient id="mechaRheinBg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#f4f5f3"></stop>' +
          '<stop offset="0.46" stop-color="#e2e7ea"></stop>' +
          '<stop offset="0.78" stop-color="#f0f2f3"></stop>' +
          '<stop offset="1" stop-color="#d1d9df"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaRheinAtmos" cx="50%" cy="50%" r="60%">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity="0.76"></stop>' +
          '<stop offset="0.52" stop-color="#e8edf0" stop-opacity="0.45"></stop>' +
          '<stop offset="0.8" stop-color="#c8ad74" stop-opacity="0.10"></stop>' +
          '<stop offset="1" stop-color="#c8ad74" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<pattern id="mechaRheinBrush" width="160" height="8" patternUnits="userSpaceOnUse">' +
          '<path d="M0 1H160M0 4H160M0 7H160" fill="none" stroke="#4d5b67" stroke-opacity="0.12" stroke-width="0.55"></path>' +
        '</pattern>' +
        '<pattern id="mechaRheinDots" width="36" height="36" patternUnits="userSpaceOnUse">' +
          '<circle cx="18" cy="18" r="1" fill="#3f4c58" fill-opacity="0.20"></circle>' +
          '<path d="M18 10V12M18 24V26M10 18H12M24 18H26" fill="none" stroke="#3f4c58" stroke-opacity="0.18" stroke-width="0.8"></path>' +
        '</pattern>' +
        '<linearGradient id="mechaRheinSteelBand" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#dfe4e8"></stop>' +
          '<stop offset="0.2" stop-color="#aab4bd"></stop>' +
          '<stop offset="0.42" stop-color="#eef1f3"></stop>' +
          '<stop offset="0.6" stop-color="#818e99"></stop>' +
          '<stop offset="0.8" stop-color="#c4cdd4"></stop>' +
          '<stop offset="1" stop-color="#66727e"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinSteelDark" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#6c7884"></stop>' +
          '<stop offset="0.28" stop-color="#2d3640"></stop>' +
          '<stop offset="0.55" stop-color="#66727e"></stop>' +
          '<stop offset="0.78" stop-color="#242c34"></stop>' +
          '<stop offset="1" stop-color="#505c68"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinBrass" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#6f511c"></stop>' +
          '<stop offset="0.3" stop-color="#b98e44"></stop>' +
          '<stop offset="0.55" stop-color="#f1d79f"></stop>' +
          '<stop offset="0.8" stop-color="#8a6524"></stop>' +
          '<stop offset="1" stop-color="#d8b36a"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaRheinDish" cx="50%" cy="50%" r="56%" fx="42%" fy="38%">' +
          '<stop offset="0" stop-color="#f7f8f6"></stop>' +
          '<stop offset="0.42" stop-color="#e8ecee"></stop>' +
          '<stop offset="0.76" stop-color="#c3ccd3"></stop>' +
          '<stop offset="1" stop-color="#7e8a95"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaRheinHub" cx="38%" cy="34%" r="70%">' +
          '<stop offset="0" stop-color="#f4f7f8"></stop>' +
          '<stop offset="0.5" stop-color="#b7c2cb"></stop>' +
          '<stop offset="1" stop-color="#55616d"></stop>' +
        '</radialGradient>' +
      '</defs>';

      let gearTicks = '';
      let gaugeTicks = '';
      for (let i = 0; i < 72; i += 1) {
        const a = i * 5;
        const majorGear = i % 6 === 0;
        const g0 = pol0(majorGear ? 399 : 403, a);
        const g1 = pol0(majorGear ? 415 : 410, a);
        gearTicks += `<path class="rhein-gear-tick${majorGear ? ' rhein-gear-tick--major' : ''}" d="M${xy(g0[0], g0[1])}L${xy(g1[0], g1[1])}"></path>`;
        const majorGauge = i % 3 === 0;
        const t0 = pol0(majorGauge ? 316 : 322, a);
        const t1 = pol0(334, a);
        gaugeTicks += `<path class="rhein-gauge-tick${majorGauge ? ' rhein-gauge-tick--major' : ''}" d="M${xy(t0[0], t0[1])}L${xy(t1[0], t1[1])}"></path>`;
      }
      const bandBolts = [15, 75, 105, 165, 195, 255, 285, 345].map((angle) => {
        const p = pol0(380, angle);
        return `<circle class="rhein-ring__bolt" cx="${rnd(p[0])}" cy="${rnd(p[1])}" r="3.8"></circle>`;
      }).join('');
      const lensRadii = [260, 238, 216, 194, 172, 150, 128, 106, 84, 62, 40];
      const lensTrackOuter = lensRadii.slice(0, 4).map((r, i) =>
        `<circle class="rhein-lens__ring ${i === 0 ? 'rhein-lens__ring--outer' : i % 2 === 0 ? 'rhein-lens__ring--thin' : 'rhein-lens__ring--dash'}" cx="0" cy="0" r="${r}"></circle>`).join('');
      const lensTrackInner = lensRadii.slice(4).map((r, i) =>
        `<circle class="rhein-lens__ring ${i % 2 === 1 ? 'rhein-lens__ring--dash' : i === 0 ? 'rhein-lens__ring--outer' : 'rhein-lens__ring--thin'}" cx="0" cy="0" r="${r}"></circle>`).join('');
      const hub = '<g class="rhein-hub">' +
        '<circle class="rhein-hub__rim" cx="0" cy="0" r="38"></circle>' +
        '<circle class="rhein-hub__body" cx="0" cy="0" r="26"></circle>' +
        '<circle class="rhein-hub__rim" cx="0" cy="0" r="14"></circle>' +
        '<path class="rhein-hub__diamond" d="M0 -10 L10 0 L0 10 L-10 0 Z"></path>' +
        '<circle class="rhein-hub__dot" cx="0" cy="0" r="2.2"></circle>' +
        '<circle class="rhein-hub__index" cx="0" cy="-20" r="2.2"></circle>' +
      '</g>';
      const ring = `<g class="rhein-ring" transform="translate(${CX} ${CY})">` +
        '<circle class="rhein-ring__ghost" cx="0" cy="14" r="414"></circle>' +
        '<circle class="rhein-ring__halo" cx="0" cy="0" r="406"></circle>' +
        '<g class="rhein-shell rhein-shell--outer" style="--rhein-shell-speed:88s">' +
          '<circle class="rhein-ring__band" cx="0" cy="0" r="380"></circle>' +
          '<circle class="rhein-ring__edge" cx="0" cy="0" r="398"></circle>' +
          '<circle class="rhein-ring__edge" cx="0" cy="0" r="362"></circle>' +
          '<circle class="rhein-ring__bevel" cx="0" cy="0" r="394"></circle>' +
          '<circle class="rhein-ring__bevel rhein-ring__bevel--dim" cx="0" cy="0" r="366"></circle>' +
          gearTicks + bandBolts +
          '<circle class="rhein-ring__band-mark" cx="0" cy="0" r="380" stroke-dasharray="46 38 12 28 68 42" transform="rotate(-14)"></circle>' +
          '<circle class="rhein-ring__index rhein-ring__index--gold" cx="0" cy="0" r="372" pathLength="100" stroke-dasharray="14 6 4 6 22 48"></circle>' +
        '</g>' +
        '<g class="rhein-shell rhein-shell--groove rhein-shell--reverse" style="--rhein-shell-speed:54s">' +
          '<circle class="rhein-ring__channel" cx="0" cy="0" r="348"></circle>' +
          '<circle class="rhein-ring__channel-wall" cx="0" cy="0" r="348"></circle>' +
          '<circle class="rhein-ring__brass-track" cx="0" cy="0" r="348" stroke-dasharray="8 4 2 4 18 4 2 4"></circle>' +
          '<circle class="rhein-ring__index rhein-ring__index--gold" cx="0" cy="0" r="354" pathLength="100" stroke-dasharray="7 4 2 9 14 64"></circle>' +
          '<circle class="rhein-ring__brass-hairline" cx="0" cy="0" r="342" stroke-dasharray="1 6 14 6"></circle>' +
        '</g>' +
        '<g class="rhein-shell rhein-shell--inner" style="--rhein-shell-speed:36s">' +
          '<circle class="rhein-ring__inner-bezel" cx="0" cy="0" r="304"></circle>' +
          '<circle class="rhein-ring__inner-bevel" cx="0" cy="0" r="313"></circle>' +
          '<circle class="rhein-ring__edge" cx="0" cy="0" r="290"></circle>' +
          gaugeTicks +
          '<circle class="rhein-ring__index rhein-ring__index--steel" cx="0" cy="0" r="298" pathLength="100" stroke-dasharray="10 5 3 10 16 56"></circle>' +
          '<circle class="rhein-ring__index rhein-ring__index--hot" cx="0" cy="0" r="304" pathLength="100" stroke-dasharray="1.5 92 2 4.5"></circle>' +
        '</g>' +
        '<circle class="rhein-ring__lens-shadow" cx="0" cy="0" r="278"></circle>' +
        '<circle class="rhein-ring__lens" cx="0" cy="0" r="288"></circle>' +
        '<circle class="rhein-ring__lens-edge" cx="0" cy="0" r="288"></circle>' +
        '<circle class="rhein-ring__lens-hairline" cx="0" cy="0" r="284"></circle>' +
        '<g class="rhein-shell rhein-shell--lens-outer rhein-shell--reverse" style="--rhein-shell-speed:70s">' + lensTrackOuter + '</g>' +
        '<g class="rhein-shell rhein-shell--lens-inner" style="--rhein-shell-speed:28s">' + lensTrackInner + '</g>' +
        '<g class="rhein-shell rhein-shell--hub rhein-shell--reverse" style="--rhein-shell-speed:18s">' + hub + '</g>' +
      '</g>';

      const brackets = '<path class="rhein-bracket" d="M40 82 V40 H82 M1518 40 H1560 V82 M40 918 V960 H82 M1518 960 H1560 V918"></path>';
      const marks = '<text class="rhein-mark rhein-mark--title" x="56" y="54">RHEINMETALL // GYRO-RING 04</text>' +
        '<text class="rhein-mark rhein-mark--gold" x="1544" y="80" text-anchor="end">SYS 04 // WERK NORM</text>' +
        '<text class="rhein-mark" x="1544" y="100" text-anchor="end">GUNNER OPTIC // GYRO STAB</text>' +
        '<text class="rhein-mark" x="56" y="904">PANZERWERK · PRÄZISION</text>' +
        '<text class="rhein-mark rhein-mark--gold" x="56" y="924">RHEINSTAHL // 360° FIRE CONTROL</text>' +
        '<text class="rhein-mark" x="56" y="944">GYRO STABIL // 04</text>' +
        '<text class="rhein-mark rhein-mark--gold" x="56" y="964">360° // RING LOCK</text>' +
        '<text class="rhein-mark rhein-mark--title" x="1544" y="950" text-anchor="end">RHEINMETALL</text>' +
        '<text class="rhein-mark" x="1544" y="970" text-anchor="end">WERK 04 // ARMOR WORKS</text>';

      const base = `<svg class="mecha-rhein-svg mecha-rhein-svg--base" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        defs +
        `<rect width="${VW}" height="${VH}" fill="url(#mechaRheinBg)"></rect>` +
        `<rect width="${VW}" height="${VH}" fill="url(#mechaRheinAtmos)"></rect>` +
        `<rect width="${VW}" height="${VH}" fill="url(#mechaRheinDots)"></rect>` +
        `<rect width="${VW}" height="${VH}" fill="url(#mechaRheinBrush)" opacity="0.55"></rect>` +
        `<circle class="rhein-measure" cx="${CX}" cy="${CY}" r="468"></circle>` +
        `<circle class="rhein-measure rhein-measure--gold" cx="${CX}" cy="${CY}" r="446"></circle>` +
        '<path class="rhein-axis" d="M24 500 H330 M1270 500 H1576 M800 28 V70 M800 932 V976"></path>' +
        '<path class="rhein-axis" d="M44 500 H44 M1556 500 H1556 M800 48 V48 M800 952 V952"></path>' +
        ring +
        brackets + marks +
      '</svg>';

      const lensOrbitDefs = [
        { r: 260, kind: 'gold', dash: '16 6 4 6 10 58', speed: '24s', delay: '-3s', dir: 'reverse', head: true },
        { r: 238, kind: 'steel', dash: '9 5 22 8 4 52', speed: '32s', delay: '-9s', dir: 'normal', head: true },
        { r: 216, kind: 'steel', dash: '6 4 14 6 3 67', speed: '20s', delay: '-5s', dir: 'reverse', head: false },
        { r: 194, kind: 'gold', dash: '11 5 3 81', speed: '28s', delay: '-12s', dir: 'normal', head: true },
        { r: 172, kind: 'steel', dash: '5 5 17 8 4 61', speed: '36s', delay: '-7s', dir: 'reverse', head: false },
        { r: 150, kind: 'gold', dash: '9 5 3 83', speed: '18s', delay: '-11s', dir: 'reverse', head: true },
        { r: 128, kind: 'steel', dash: '7 4 15 6 3 65', speed: '26s', delay: '-2s', dir: 'normal', head: true },
        { r: 106, kind: 'steel', dash: '5 4 11 6 3 71', speed: '30s', delay: '-6s', dir: 'reverse', head: false },
        { r: 84, kind: 'gold', dash: '7 4 12 6 3 68', speed: '15s', delay: '-4s', dir: 'normal', head: true },
        { r: 62, kind: 'hot', dash: '10 6 3 81', speed: '22s', delay: '-8s', dir: 'normal', head: true },
        { r: 40, kind: 'steel', dash: '8 5 10 6 4 67', speed: '12s', delay: '-1s', dir: 'reverse', head: true },
      ];
      const shellOrbitDefs = [
        { r: 423, kind: 'gold', dash: '13 5 3 5 8 66', speed: '26s', delay: '-4s', dir: 'normal', head: true },
        { r: 436, kind: 'steel', dash: '8 4 17 6 4 61', speed: '38s', delay: '-9s', dir: 'reverse', head: true },
        { r: 449, kind: 'hot', dash: '10 6 2 82', speed: '52s', delay: '-15s', dir: 'normal', head: true },
        { r: 461, kind: 'gold', dash: '4 7 1 7 9 72', speed: '68s', delay: '-22s', dir: 'reverse', head: false },
        { r: 474, kind: 'steel', dash: '3 9 1 8', speed: '84s', delay: '-18s', dir: 'normal', head: false },
      ];
      const renderRheinOrbit = (o, shell = false) =>
        `<g class="rhein-fx__orbit rhein-fx__orbit--${o.kind}${shell ? ' rhein-fx__orbit--shell' : ''}${o.dir === 'reverse' ? ' rhein-fx__orbit--reverse' : ''}" style="--rhein-orbit-speed:${o.speed};--rhein-orbit-delay:${o.delay}">` +
          `<circle class="rhein-fx__orbit-bounds" cx="0" cy="0" r="${o.r + 8}" fill="none" stroke="none"></circle>` +
          `<circle class="rhein-fx__orbit-glow" cx="0" cy="0" r="${o.r}" pathLength="100" stroke-dasharray="${o.dash}"></circle>` +
          `<circle class="rhein-fx__orbit-core" cx="0" cy="0" r="${o.r}" pathLength="100" stroke-dasharray="${o.dash}"></circle>` +
          (o.head ? `<circle class="rhein-fx__orbit-head-glow" cx="0" cy="${-o.r}" r="7"></circle><path class="rhein-fx__orbit-head" d="M0 ${-o.r - 5} L5 ${-o.r} L0 ${-o.r + 5} L-5 ${-o.r} Z"></path>` : '') +
        '</g>';
      const lensOrbits = lensOrbitDefs.map((o) => renderRheinOrbit(o)).join('');
      const shellOrbits = shellOrbitDefs.map((o) => renderRheinOrbit(o, true)).join('');
      const rheinFrameSpecs = [
        { kind: 'crest', r: 691, speed: '168s', delay: '0s', reverse: true },
        { kind: 'outer', r: 583, speed: '124s', delay: '0s', reverse: false },
        { kind: 'inner', r: 511, speed: '86s', delay: '0s', reverse: true },
      ];
      const renderRheinFrame = (f) => {
        const at = (angle, radius = f.r) => [Math.cos(rad(angle)) * radius, Math.sin(rad(angle)) * radius];
        let arcs = '';
        let nodes = '';
        for (const angle of [45, 135, 225, 315]) {
          const spread = f.kind === 'outer' ? 27 : f.kind === 'crest' ? 32 : 21;
          const [x1, y1] = at(angle - spread);
          const [x2, y2] = at(angle + spread);
          arcs += `<path class="rhein-frame__corner" d="M${xy(x1, y1)}A${f.r} ${f.r} 0 0 1 ${xy(x2, y2)}"></path>`;
          const [nx, ny] = at(angle);
          const s = f.kind === 'outer' ? 5.8 : f.kind === 'crest' ? 6.8 : 4.5;
          nodes += `<path class="rhein-frame__node" d="M${xy(nx, ny - s)}L${xy(nx + s, ny)}L${xy(nx, ny + s)}L${xy(nx - s, ny)}Z"></path>`;
        }
        let ticks = '';
        const tickAngles = [-60, -45, -30, -15, 0, 15, 30, 45, 60, 120, 135, 150, 165, 180, 195, 210, 225, 240];
        for (const angle of tickAngles) {
          const major = angle % 45 === 0;
          const len = major ? (f.kind === 'outer' ? 7 : f.kind === 'crest' ? 7.8 : 5.8) : (f.kind === 'outer' ? 4.2 : f.kind === 'crest' ? 4.7 : 3.5);
          const [x1, y1] = at(angle, f.r - len);
          const [x2, y2] = at(angle, f.r + len);
          ticks += `<path class="rhein-frame__tick" d="M${xy(x1, y1)}L${xy(x2, y2)}"></path>`;
        }
        const circleAttrs = `cx="0" cy="0" r="${f.r}"`;
        return `<g class="rhein-frame-orbit rhein-frame--${f.kind}${f.reverse ? ' rhein-frame-orbit--reverse' : ''}" style="--rhein-frame-speed:${f.speed};--rhein-frame-delay:${f.delay}">` +
          `<circle class="rhein-frame__halo" ${circleAttrs}></circle>` +
          `<circle class="rhein-frame__glow" ${circleAttrs}></circle>` +
          `<circle class="rhein-frame__core" ${circleAttrs}></circle>` +
          `<circle class="rhein-frame__segments" pathLength="100" ${circleAttrs}></circle>` +
          arcs + ticks + nodes +
        '</g>';
      };
      const rheinFrames = rheinFrameSpecs.map(renderRheinFrame).join('');
      const fxDefs = '<defs>' +
        '<clipPath id="mechaRheinLensClipFx"><circle cx="0" cy="0" r="279"></circle></clipPath>' +
        '<linearGradient id="mechaRheinGoldRailFx" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#7d5b20"></stop>' +
          '<stop offset="0.3" stop-color="#d4ac61"></stop>' +
          '<stop offset="0.55" stop-color="#f6e2ae"></stop>' +
          '<stop offset="0.8" stop-color="#9c742c"></stop>' +
          '<stop offset="1" stop-color="#d8b36a"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinSteelRailFx" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#273b4b"></stop>' +
          '<stop offset="0.3" stop-color="#61798c"></stop>' +
          '<stop offset="0.55" stop-color="#b6cad9"></stop>' +
          '<stop offset="0.8" stop-color="#435b6d"></stop>' +
          '<stop offset="1" stop-color="#86a0b3"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinFrameGoldFx" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#8a6625"></stop>' +
          '<stop offset="0.25" stop-color="#d7b46d"></stop>' +
          '<stop offset="0.5" stop-color="#f6e2b0"></stop>' +
          '<stop offset="0.75" stop-color="#a47c33"></stop>' +
          '<stop offset="1" stop-color="#e3c27d"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinFrameSteelFx" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#344657"></stop>' +
          '<stop offset="0.3" stop-color="#6c8599"></stop>' +
          '<stop offset="0.55" stop-color="#c4d4e0"></stop>' +
          '<stop offset="0.8" stop-color="#3e5669"></stop>' +
          '<stop offset="1" stop-color="#91a9ba"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaRheinCrestFx" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#344657"></stop>' +
          '<stop offset="0.28" stop-color="#7f97a8"></stop>' +
          '<stop offset="0.5" stop-color="#d7b46d"></stop>' +
          '<stop offset="0.72" stop-color="#465d70"></stop>' +
          '<stop offset="1" stop-color="#e3c27d"></stop>' +
        '</linearGradient>' +
      '</defs>';
      const fx = `<svg class="mecha-rhein-svg mecha-rhein-svg--fx" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">` +
        fxDefs +
        `<g transform="translate(${CX} ${CY})">` + shellOrbits + '</g>' +
        `<g class="rhein-frames"><g transform="translate(${CX} ${CY})">` + rheinFrames + '</g></g>' +
        `<g transform="translate(${CX} ${CY})" clip-path="url(#mechaRheinLensClipFx)">` + lensOrbits + '</g>' +
        `<g transform="translate(${CX} ${CY})">` +
          '<circle class="rhein-fx__hub-pulse" cx="0" cy="0" r="26"></circle>' +
          '<path class="rhein-fx__hub-spark" d="M0 -7 L7 0 L0 7 L-7 0 Z"></path>' +
        '</g>' +
      '</svg>';
      return base + fx;
    }

    function MechaFx() {
      return h('div', { className: 'mecha-fx', 'aria-hidden': true },
        h('div', { className: 'mecha-fx__grid' }),
        h('div', { className: 'mecha-fx__scan' }),
        h('div', { className: 'mecha-topline' }),
        h('span', { className: 'mecha-corner mecha-corner--tl' }),
        h('span', { className: 'mecha-corner mecha-corner--tr' }),
        h('span', { className: 'mecha-corner mecha-corner--bl' }),
        h('span', { className: 'mecha-corner mecha-corner--br' }));
    }

    function buildCryoBreathFrostSvg() {
      const flakeArms = [0, 60, 120, 180, 240, 300].map((deg) =>
        `<g transform="rotate(${deg})">` +
          '<path d="M 0 0 V -2.4"></path>' +
          '<path class="mecha-cryo-frost__flake-branch" d="M 0 -1.7 L 0.55 -1.15 M 0 -1.7 L -0.55 -1.15"></path>' +
        '</g>').join('');
      return '<svg class="mecha-cryo-frost-svg" viewBox="-32 -32 64 64" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="mechaCryoFrostGlaze" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#e8fbff" stop-opacity="0.32"></stop>' +
            '<stop offset="48%" stop-color="#b9efff" stop-opacity="0.14"></stop>' +
            '<stop offset="100%" stop-color="#86dcf6" stop-opacity="0.05"></stop>' +
          '</linearGradient>' +
          `<g id="mechaCryoBreathFlake">${flakeArms}</g>` +
        '</defs>' +
        // Dynamic frost only. There is deliberately no ring, disc, shell or
        // permanent snowflake decoration around the lamp: open ice slivers and
        // fine needles hug the lamp edge and exist only while it is dimming.
        '<g class="mecha-cryo-frost__growth">' +
          '<rect x="-18" y="-18" width="36" height="36" fill="none"></rect>' +
          // Thin translucent glaze hugging only a few stretches of the lamp edge.
          '<g class="mecha-cryo-frost__glaze">' +
            '<path class="mecha-cryo-frost__ice" d="M -11.4 -2.6 Q -10.2 -7.5 -5.6 -10.5 Q -8.6 -6.7 -9.8 -1.7 Z"></path>' +
            '<path class="mecha-cryo-frost__ice" d="M -10.1 1.4 Q -9.4 6.3 -5.6 9.7 Q -7.6 5.6 -8.6 1.2 Z"></path>' +
            '<path class="mecha-cryo-frost__ice-facet" d="M -2.8 -10.9 L -0.6 -12.6 L 1.1 -10.4 L -1.0 -9.6 Z"></path>' +
            '<path class="mecha-cryo-frost__ice-facet" d="M -10.8 -0.7 L -8.9 -4.4 L -7.9 -1.9 L -9.5 1.2 Z"></path>' +
            '<path class="mecha-cryo-frost__ice" d="M 2.8 9.5 Q 0.5 11.6 -3.3 11.1 Q -0.6 10.3 1.9 8.9 Z"></path>' +
            '<path class="mecha-cryo-frost__ice-edge" d="M -11.5 -2.5 Q -7.9 -8.9 -1.8 -10.8 M -10.1 1.5 Q -8.8 7.4 -3.3 11.3 M 2.1 -10.2 L 4.6 -12.0 M -8.7 10.6 L -6.4 12.1"></path>' +
          '</g>' +
          // Late-dimming bloom: frost needles, branches, tiny six-fold flowers
          // and specks creep outward just before the dimmest point.
          '<g class="mecha-cryo-frost__bloom">' +
            '<rect x="-18" y="-18" width="36" height="36" fill="none"></rect>' +
            '<path class="mecha-cryo-frost__growth-spur" d="M -4.4 -4.5 L -9.2 -10.9 L -3.5 -5.5 Z M -5.3 -1.1 L -12.1 -3.3 L -5.1 -0.1 Z M -4.2 4.2 L -8.4 11.4 L -3.2 4.9 Z M -1.2 5.6 L -2.4 13.4 L -0.3 5.9 Z M 1.3 -5.8 L 2.2 -14.2 L 2.2 -5.8 Z M 4.5 -4.5 L 9.2 -10.6 L 5.8 -4.1 Z"></path>' +
            '<path class="mecha-cryo-frost__growth-wisp" d="M -9.2 -10.9 L -11.2 -9.8 M -9.2 -10.9 L -9.8 -12.8 M -8.4 11.4 L -10.2 12.4 M -8.4 11.4 L -8.8 13.2 M -2.4 13.4 L -3.8 14.7 M -2.4 13.4 L -1.1 14.9 M 2.2 -14.2 L 0.8 -15.5 M 2.2 -14.2 L 3.7 -15.3 M -12.1 -3.3 L -13.8 -2.6 M -12.1 -3.3 L -13.0 -4.8"></path>' +
            '<use href="#mechaCryoBreathFlake" class="mecha-cryo-frost__growth-flake" transform="translate(-8.8 -10.4) rotate(16) scale(0.62)"></use>' +
            '<use href="#mechaCryoBreathFlake" class="mecha-cryo-frost__growth-flake" transform="translate(-7.9 11.3) rotate(-14) scale(0.56)"></use>' +
            '<use href="#mechaCryoBreathFlake" class="mecha-cryo-frost__growth-flake" transform="translate(-12.1 -2.9) rotate(24) scale(0.46)"></use>' +
            '<use href="#mechaCryoBreathFlake" class="mecha-cryo-frost__growth-flake" transform="translate(2.1 -13.4) rotate(8) scale(0.42)"></use>' +
            '<g class="mecha-cryo-frost__growth-dots">' +
              '<circle class="mecha-cryo-frost__growth-dot" cx="-10.8" cy="-6.5" r="0.31"></circle>' +
              '<circle class="mecha-cryo-frost__growth-dot" cx="-9.6" cy="5.9" r="0.29"></circle>' +
              '<circle class="mecha-cryo-frost__growth-dot" cx="0.7" cy="13.8" r="0.27"></circle>' +
              '<circle class="mecha-cryo-frost__growth-dot" cx="-3.7" cy="-12.5" r="0.26"></circle>' +
              '<circle class="mecha-cryo-frost__growth-dot" cx="4.6" cy="-11.0" r="0.24"></circle>' +
            '</g>' +
          '</g>' +
        '</g>' +
      '</svg>';
    }

    function buildCryoBreathMistSvg() {
      return '<svg class="mecha-cryo-mist-svg" viewBox="-48 -48 96 96" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaCryoMistLight" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="23">' +
            '<stop offset="0%" stop-color="#dff7ff" stop-opacity="0.38"></stop>' +
            '<stop offset="48%" stop-color="#9fe6ff" stop-opacity="0.12"></stop>' +
            '<stop offset="100%" stop-color="#7bdcff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaCryoMistWisp">' +
            '<stop offset="0%" stop-color="#daf4ff" stop-opacity="0.38"></stop>' +
            '<stop offset="46%" stop-color="#daf4ff" stop-opacity="0.25"></stop>' +
            '<stop offset="76%" stop-color="#daf4ff" stop-opacity="0.08"></stop>' +
            '<stop offset="100%" stop-color="#daf4ff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaCryoMistBody">' +
            '<stop offset="0%" stop-color="#e5f8ff" stop-opacity="0.54"></stop>' +
            '<stop offset="48%" stop-color="#e5f8ff" stop-opacity="0.38"></stop>' +
            '<stop offset="78%" stop-color="#e5f8ff" stop-opacity="0.12"></stop>' +
            '<stop offset="100%" stop-color="#e5f8ff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaCryoMistCore">' +
            '<stop offset="0%" stop-color="#f3fdff" stop-opacity="0.72"></stop>' +
            '<stop offset="44%" stop-color="#f3fdff" stop-opacity="0.56"></stop>' +
            '<stop offset="76%" stop-color="#f3fdff" stop-opacity="0.20"></stop>' +
            '<stop offset="100%" stop-color="#f3fdff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        '<circle class="mecha-cryo-mist__light" cx="0" cy="0" r="23"></circle>' +
        // A tiny cold breath cloud hugging the lamp's outer left arc. It expands
        // gently during the brightening half-cycle and vanishes before the peak.
        '<g class="mecha-cryo-mist__puff">' +
          '<rect x="-28" y="-28" width="56" height="56" fill="none"></rect>' +
          '<g opacity="0.82">' +
            '<ellipse class="mecha-cryo-mist__wisp" cx="-13.0" cy="-2.4" rx="8.8" ry="5.4" transform="rotate(-12 -13.0 -2.4)"></ellipse>' +
            '<ellipse class="mecha-cryo-mist__wisp" cx="-11.0" cy="5.6" rx="7.8" ry="5.0" transform="rotate(12 -11.0 5.6)"></ellipse>' +
            '<ellipse class="mecha-cryo-mist__wisp" cx="-6.6" cy="10.6" rx="5.4" ry="4.4" transform="rotate(34 -6.6 10.6)"></ellipse>' +
          '</g>' +
          '<g>' +
            '<ellipse class="mecha-cryo-mist__body" cx="-11.6" cy="-1.8" rx="6.2" ry="4.8" transform="rotate(-9 -11.6 -1.8)"></ellipse>' +
            '<ellipse class="mecha-cryo-mist__body" cx="-8.2" cy="4.4" rx="5.4" ry="3.9" transform="rotate(10 -8.2 4.4)"></ellipse>' +
            '<ellipse class="mecha-cryo-mist__body" cx="-5.4" cy="-7.4" rx="4.6" ry="3.1" transform="rotate(-34 -5.4 -7.4)"></ellipse>' +
            '<ellipse class="mecha-cryo-mist__core" cx="-3.9" cy="-0.2" rx="2.8" ry="2.2"></ellipse>' +
          '</g>' +
          '<g>' +
            '<circle class="mecha-cryo-mist__wisp" cx="-21.2" cy="-4.6" r="1.10"></circle>' +
            '<circle class="mecha-cryo-mist__wisp" cx="-18.6" cy="7.4" r="0.90"></circle>' +
            '<circle class="mecha-cryo-mist__core" cx="-15.4" cy="1.8" r="0.62"></circle>' +
          '</g>' +
        '</g>' +
      '</svg>';
    }

    function buildEmberBreathCircuitSvg() {
      // Every trace is anchored inside the lamp body/bar (x=2) and rendered
      // below the lamp, so it emerges cleanly from behind the diamond/bar
      // instead of leaving a visible cap or seam at the edge. Traces that
      // share a trunk reuse the same prefix geometry, so forks split naturally
      // when the growing tip reaches their junction.
      const traces = [
        { d: 'M 2 -11 L -15 -19 L -15 -27 L -24 -36 L -38 -36 L -44 -42', pad: [-44, -42], tone: 'far' },
        { d: 'M 2 -11 L -15 -19 L -15 -27 L -24 -36 L -38 -36 L -38 -46 L -32 -52', pad: [-32, -52], tone: 'far' },
        { d: 'M 2 -5 L -12 -11 L -24 -11 L -31 -18 L -45 -18 L -52 -25', pad: [-52, -25], tone: 'far' },
        { d: 'M 2 -5 L -12 -11 L -24 -11 L -24 -19 L -29 -24', pad: [-29, -24], tone: 'near' },
        { d: 'M 2 3 L -15 3 L -22 -4 L -36 -4 L -44 4 L -56 4', pad: [-56, 4], tone: 'far' },
        { d: 'M 2 3 L -15 3 L -22 -4 L -36 -4 L -42 -10 L -49 -10', pad: [-49, -10], tone: 'far' },
        { d: 'M 2 9 L -12 15 L -24 15 L -31 22 L -45 22 L -52 29', pad: [-52, 29], tone: 'far' },
        { d: 'M 2 9 L -12 15 L -24 15 L -24 23 L -29 28', pad: [-29, 28], tone: 'near' },
        { d: 'M 2 15 L -14 22 L -14 30 L -22 38 L -36 38 L -42 44', pad: [-42, 44], tone: 'far' },
        { d: 'M 2 15 L -14 22 L -14 30 L -22 38 L -36 38 L -36 46 L -31 51', pad: [-31, 51], tone: 'far' },
      ];
      const glowPaths = traces.map(({ d }) => `<path class="ember-circuit__glow" d="${d}"></path>`).join('');
      const corePaths = traces.map(({ d }) => `<path class="ember-circuit__core" d="${d}"></path>`).join('');
      const pads = traces.map(({ pad: [cx, cy], tone }) =>
        `<g class="ember-circuit__pad ember-circuit__pad--${tone}">` +
          `<circle class="ember-circuit__pad-halo" cx="${cx}" cy="${cy}" r="4.8"></circle>` +
          `<circle class="ember-circuit__pad-ring" cx="${cx}" cy="${cy}" r="2.5"></circle>` +
          `<circle class="ember-circuit__pad-core" cx="${cx}" cy="${cy}" r="0.95"></circle>` +
        '</g>').join('');
      return '<svg class="mecha-ember-breath-svg" viewBox="-68 -60 136 120" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="mechaEmberBreathCore" gradientUnits="userSpaceOnUse" x1="-68" y1="0" x2="0" y2="0">' +
            '<stop offset="0%" stop-color="#ff5b22"></stop>' +
            '<stop offset="38%" stop-color="#ff7e30"></stop>' +
            '<stop offset="72%" stop-color="#ffab50"></stop>' +
            '<stop offset="100%" stop-color="#ffe6b3"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaEmberBreathGlow" gradientUnits="userSpaceOnUse" x1="-68" y1="0" x2="0" y2="0">' +
            '<stop offset="0%" stop-color="#ff4518"></stop>' +
            '<stop offset="55%" stop-color="#ff6b26"></stop>' +
            '<stop offset="100%" stop-color="#ffb253"></stop>' +
          '</linearGradient>' +
        '</defs>' +
        `<g class="ember-circuit__glow-group">${glowPaths}</g>` +
        `<g class="ember-circuit__core-group">${corePaths}</g>` +
        pads +
      '</svg>';
    }

    function buildFutureBreathVectorSvg() {
      const rnd = (v) => (Math.round(v * 100) / 100).toString();
      const rad = (a) => a * Math.PI / 180;
      const pol = (r, a) => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r];
      const xy = (p) => `${rnd(p[0])} ${rnd(p[1])}`;
      const arcD = (r, a0, a1) => {
        const p0 = pol(r, a0);
        const p1 = pol(r, a1);
        const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
        return `M${xy(p0)}A${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${xy(p1)}`;
      };
      const feathersUpper = [
        { cls: 'outer', d: 'M 2 -2 L -20 -27 L -56 -46 L -42 -33 L -20 -15 L 0 1 Z', rib: 'M 1 -1 L -20 -20 L -48 -40' },
        { cls: 'mid', d: 'M 2 -3 L -15 -20 L -50 -28 L -34 -23 L -16 -9 L 0 1 Z', rib: 'M 1 -2 L -16 -16 L -42 -25' },
        { cls: 'inner', d: 'M 2 -1 L -9 -10 L -36 -14 L -24 -12 L -10 -4 L 0 2 Z', rib: 'M 1 0 L -10 -7 L -30 -12' },
      ];
      const feathersLower = [
        { cls: 'outer', d: 'M 2 2 L -20 27 L -56 46 L -42 33 L -20 15 L 0 -1 Z', rib: 'M 1 1 L -20 20 L -48 40' },
        { cls: 'mid', d: 'M 2 3 L -15 20 L -50 28 L -34 23 L -16 9 L 0 -1 Z', rib: 'M 1 2 L -16 16 L -42 25' },
        { cls: 'inner', d: 'M 2 1 L -9 10 L -36 14 L -24 12 L -10 4 L 0 -2 Z', rib: 'M 1 0 L -10 7 L -30 12' },
      ];
      const wing = (side, feathers) =>
        `<g class="future-vector__wing future-vector__wing--${side}">` +
          feathers.map((f) => `<path class="future-vector__blade future-vector__blade--${f.cls}" d="${f.d}"></path>`).join('') +
          feathers.map((f) => `<path class="future-vector__edge-glow" pathLength="100" d="${f.d}"></path>`).join('') +
          feathers.map((f) => `<path class="future-vector__edge" pathLength="100" d="${f.d}"></path>`).join('') +
          feathers.map((f) => `<path class="future-vector__rib" d="${f.rib}"></path>`).join('') +
        '</g>';
      const reticle = '<g class="future-vector__reticle">' +
        `<path d="${arcD(34, 122, 238)}"></path>` +
        `<path class="future-vector__reticle--inner" d="${arcD(27, 138, 222)}"></path>` +
        '<path d="M -16 -42 H -30 V -34 M -16 42 H -30 V 34"></path>' +
        '<path class="future-vector__reticle--inner" d="M -44 -7 H -48 M -44 7 H -48 M -44 0 H -50"></path>' +
        '<path class="future-vector__reticle-spark" d="M -34 -27 L -31 -30 L -28 -27 L -31 -24 Z"></path>' +
        '</g>';
      const streaks = [
        'M -7 -20 L -47 -20',
        'M -9 -10 L -56 -10',
        'M -8 0 L -42 0',
        'M -9 10 L -54 10',
        'M -7 20 L -45 20',
      ].map((d) => `<path class="future-vector__streak" pathLength="100" d="${d}"></path>`).join('');
      const tip = (x, y, hot) =>
        `<g class="future-vector__tip" transform="translate(${x} ${y})">` +
          `<circle class="future-vector__tip-halo${hot ? ' future-vector__tip-halo--hot' : ''}" r="${hot ? 5.6 : 4.2}"></circle>` +
          `<path class="future-vector__tip-core${hot ? ' future-vector__tip-core--hot' : ''}" d="M0 -3.2L3.2 0L0 3.2L-3.2 0Z"></path>` +
        '</g>';
      const tips = tip(-56, -46, true) + tip(-56, 46, true) + tip(-50, -28, false) + tip(-50, 28, false);
      return '<svg class="mecha-future-vector-svg" viewBox="-66 -70 132 140" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaFutureVectorHalo" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0" stop-color="#e9fbff" stop-opacity="0.85"></stop>' +
            '<stop offset="0.44" stop-color="#39b7ff" stop-opacity="0.38"></stop>' +
            '<stop offset="1" stop-color="#39b7ff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<linearGradient id="mechaFutureVectorFillU" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="-56" y2="-46">' +
            '<stop offset="0" stop-color="#003dff" stop-opacity="0.86"></stop>' +
            '<stop offset="0.34" stop-color="#007dff" stop-opacity="0.78"></stop>' +
            '<stop offset="0.68" stop-color="#00c2ff" stop-opacity="0.66"></stop>' +
            '<stop offset="1" stop-color="#e6fbff" stop-opacity="0.92"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaFutureVectorFillL" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="-56" y2="46">' +
            '<stop offset="0" stop-color="#003dff" stop-opacity="0.86"></stop>' +
            '<stop offset="0.34" stop-color="#007dff" stop-opacity="0.78"></stop>' +
            '<stop offset="0.68" stop-color="#00c2ff" stop-opacity="0.66"></stop>' +
            '<stop offset="1" stop-color="#e6fbff" stop-opacity="0.92"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaFutureVectorStreak" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-56" y2="0">' +
            '<stop offset="0" stop-color="#0b7dff" stop-opacity="0.95"></stop>' +
            '<stop offset="0.55" stop-color="#19b8ff" stop-opacity="0.85"></stop>' +
            '<stop offset="1" stop-color="#8feaff" stop-opacity="0"></stop>' +
          '</linearGradient>' +
        '</defs>' +
        '<circle class="future-vector__halo" cx="0" cy="0" r="20" fill="url(#mechaFutureVectorHalo)"></circle>' +
        wing('upper', feathersUpper) +
        wing('lower', feathersLower) +
        streaks +
        reticle +
        tips +
      '</svg>';
    }

    function buildRheinBreathRadarSvg() {
      const rnd = (v) => (Math.round(v * 100) / 100).toString();
      const xy = (x, y) => `${rnd(x)} ${rnd(y)}`;
      const rad = (a) => (a * Math.PI) / 180;
      const pol = (r, a) => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r];
      const arc = (r, a0, a1) => {
        const p0 = pol(r, a0);
        const p1 = pol(r, a1);
        return `M${xy(p0[0], p0[1])}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${xy(p1[0], p1[1])}`;
      };
      let spokes = '';
      for (let i = 0; i < 12; i += 1) {
        const a = i * 30;
        const p0 = pol(12, a);
        const p1 = pol(59, a);
        spokes += `<path class="rhein-radar__spoke${a % 90 === 0 ? ' rhein-radar__spoke--main' : ''}" d="M${xy(p0[0], p0[1])}L${xy(p1[0], p1[1])}"></path>`;
      }
      let ticks = '';
      for (let i = 0; i < 36; i += 1) {
        const a = i * 10;
        const major = i % 3 === 0;
        const p0 = pol(major ? 51 : 54, a);
        const p1 = pol(59, a);
        ticks += `<path class="rhein-radar__tick${major ? ' rhein-radar__tick--major' : ''}" d="M${xy(p0[0], p0[1])}L${xy(p1[0], p1[1])}"></path>`;
      }
      const brackets = [45, 135, 225, 315].map((a) =>
        `<path class="rhein-radar__bracket" d="${arc(66, a - 9, a + 9)}"></path>`).join('');
      const b0 = pol(58, -68);
      const n0 = pol(58, -26);
      const edge = pol(58, 0);
      const broadWedge = `M0 0L${xy(b0[0], b0[1])}A58 58 0 0 1 ${xy(edge[0], edge[1])}Z`;
      const nearWedge = `M0 0L${xy(n0[0], n0[1])}A58 58 0 0 1 ${xy(edge[0], edge[1])}Z`;
      const blips = [
        { a: -34, r: 38, cls: '', delay: '-0.4s', size: 1.9 },
        { a: 22, r: 47, cls: 'rhein-radar__blip--hot', delay: '-1.8s', size: 2.1 },
        { a: 96, r: 27, cls: 'rhein-radar__blip--steel', delay: '-3.0s', size: 1.7 },
        { a: 148, r: 45, cls: '', delay: '-4.4s', size: 1.9 },
        { a: 214, r: 35, cls: 'rhein-radar__blip--hot', delay: '-2.4s', size: 1.8 },
        { a: -122, r: 52, cls: 'rhein-radar__blip--steel', delay: '-5.2s', size: 1.6 },
      ].map((b) => {
        const p = pol(b.r, b.a);
        return `<g transform="translate(${xy(p[0], p[1])})">` +
          `<g class="rhein-radar__blip ${b.cls}" style="--rhein-blip-delay:${b.delay}">` +
            `<circle class="rhein-radar__blip-halo" cx="0" cy="0" r="${rnd(b.size * 2.8)}"></circle>` +
            `<circle class="rhein-radar__blip-ring" cx="0" cy="0" r="${rnd(b.size * 1.9)}"></circle>` +
            `<circle class="rhein-radar__blip-core" cx="0" cy="0" r="${rnd(b.size)}"></circle>` +
          '</g>' +
        '</g>';
      }).join('');
      const baseDefs = '<defs>' +
        '<radialGradient id="mechaRheinRadarPlate" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#2f3943" stop-opacity="0.86"></stop>' +
          '<stop offset="0.66" stop-color="#202830" stop-opacity="0.6"></stop>' +
          '<stop offset="1" stop-color="#1a2128" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<linearGradient id="mechaRheinRadarRim" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#f3e1b5"></stop>' +
          '<stop offset="0.42" stop-color="#b18a46"></stop>' +
          '<stop offset="1" stop-color="#6f5524"></stop>' +
        '</linearGradient>' +
      '</defs>';
      const base = '<svg viewBox="-70 -70 140 140" focusable="false" aria-hidden="true">' +
        baseDefs +
        '<circle class="rhein-radar__plate" cx="0" cy="0" r="67"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--outer" cx="0" cy="0" r="60"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--rim" cx="0" cy="0" r="57"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--dash" cx="0" cy="0" r="48"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--mid" cx="0" cy="0" r="36"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--inner" cx="0" cy="0" r="24"></circle>' +
        '<circle class="rhein-radar__ring rhein-radar__ring--core" cx="0" cy="0" r="12"></circle>' +
        spokes + ticks + brackets +
        '<circle class="rhein-radar__center-ring" cx="0" cy="0" r="5.4"></circle>' +
        '<path class="rhein-radar__center-diamond" d="M0 -3.4L3.4 0L0 3.4L-3.4 0Z"></path>' +
      '</svg>';
      const fx = '<svg viewBox="-70 -70 140 140" focusable="false" aria-hidden="true">' +
        '<g class="rhein-radar__scan">' +
          '<g class="rhein-radar__rotor">' +
            '<circle class="rhein-radar__bounds" cx="0" cy="0" r="60" fill="none" stroke="none"></circle>' +
            `<path class="rhein-radar__wedge rhein-radar__wedge--broad" d="${broadWedge}"></path>` +
            `<path class="rhein-radar__wedge rhein-radar__wedge--near" d="${nearWedge}"></path>` +
            `<path class="rhein-radar__sweep-line" d="M0 0L${xy(edge[0], edge[1])}"></path>` +
            '<circle class="rhein-radar__sweep-dot" cx="58" cy="0" r="1.7"></circle>' +
          '</g>' +
        '</g>' +
        '<circle class="rhein-radar__pulse" cx="0" cy="0" r="22"></circle>' +
        '<circle class="rhein-radar__pulse rhein-radar__pulse--late" cx="0" cy="0" r="22"></circle>' +
        blips +
        '<circle class="rhein-radar__glint" cx="0" cy="0" r="3"></circle>' +
      '</svg>';
      return base + fx;
    }

    function buildSynthBreathLightningSvg() {
      const boltLayer = (d) =>
        `<path class="synth-bolt__halo" d="${d}"></path>` +
        `<path class="synth-bolt__beam" d="${d}"></path>` +
        `<path class="synth-bolt__core" d="${d}"></path>`;
      const boltGroup = (kind, paths, runnerIdx) => {
        const runners = runnerIdx
          .map((idx) => `<path class="synth-bolt__runner" pathLength="100" d="${paths[idx]}"></path>`)
          .join('');
        return `<g class="synth-bolt synth-bolt--${kind}">` +
          paths.map(boltLayer).join('') + runners +
        '</g>';
      };
      const spark = (kind, x, y, s = 1) =>
        `<path class="synth-spark synth-spark--${kind}" d="M0 -3.3L1.5 -0.9L3.4 0L1.4 1.1L0 3.4L-1.3 1.2L-3.2 0L-1.3 -1Z" transform="translate(${x} ${y}) scale(${s})"></path>`;
      const aPaths = [
        'M71 94L63 84L54 86L49 73L37 66L40 52L23 41L27 28L11 19L8 7',
        'M49 73L58 64L46 57L51 46L37 38L33 27',
        'M40 52L51 50L57 40L68 37L64 27',
      ];
      const bPaths = [
        'M71 94L61 99L56 112L44 111L48 126L31 133L27 147L12 153L7 171L19 178',
        'M44 111L34 104L22 108L15 99L5 102',
        'M31 133L39 140L34 150L45 155L40 165',
        'M61 99L55 91L44 94L38 86L26 89',
      ];
      const cPaths = [
        'M71 94L66 86L57 90L52 82',
        'M71 94L75 87L70 81L75 74L68 69',
        'M71 94L66 102L57 99L52 108L42 104',
        'M71 94L75 101L70 108L75 115L69 121',
        'M66 86L74 78L65 73L67 64L56 58L60 48L48 42L52 33',
        'M66 102L74 111L64 117L67 127L55 134L59 145L47 151L51 160',
      ];
      const sparks =
        spark('a', 8, 7, 1.15) + spark('a', 33, 27, 0.82) + spark('a', 40, 52, 0.7) + spark('a', 64, 27, 0.78) +
        spark('b', 19, 178, 1.1) + spark('b', 5, 102, 0.8) + spark('b', 40, 165, 1.05) + spark('b', 26, 89, 0.7) +
        spark('b', 27, 147, 0.64) + spark('b', 48, 126, 0.62) +
        spark('c', 52, 33, 0.95) + spark('c', 51, 160, 0.95) + spark('c', 52, 82, 0.75) + spark('c', 42, 104, 0.75) +
        '<circle class="synth-spark synth-spark--a" cx="24" cy="34" r="1.05"></circle>' +
        '<circle class="synth-spark synth-spark--b" cx="38" cy="143" r="1"></circle>' +
        '<circle class="synth-spark synth-spark--c" cx="60" cy="64" r="1.1"></circle>' +
        '<circle class="synth-spark synth-spark--c" cx="58" cy="128" r="1.1"></circle>';
      const charge =
        '<g class="synth-lightning__charges">' +
          '<path class="synth-lightning__charge" d="M71 94L62 88L53 92L46 86L38 88L32 82"></path>' +
          '<path class="synth-lightning__charge synth-lightning__charge--cool" d="M71 94L62 100L55 98L48 106L40 104L34 112"></path>' +
          '<path class="synth-lightning__charge synth-lightning__charge--cool" d="M62 88L58 80L50 78"></path>' +
        '</g>';
      return '<svg class="mecha-synth-lightning-svg" viewBox="0 0 140 188" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaSynthFlashHalo" gradientUnits="userSpaceOnUse" cx="71" cy="94" r="42">' +
            '<stop offset="0" stop-color="#f6dcff" stop-opacity="0.62"></stop>' +
            '<stop offset="0.32" stop-color="#c178ff" stop-opacity="0.34"></stop>' +
            '<stop offset="0.68" stop-color="#7a6dff" stop-opacity="0.12"></stop>' +
            '<stop offset="1" stop-color="#7a6dff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaSynthBoltGlow" gradientUnits="userSpaceOnUse" cx="71" cy="94" r="96">' +
            '<stop offset="0" stop-color="#f0d4ff" stop-opacity="0.86"></stop>' +
            '<stop offset="0.28" stop-color="#d084ff" stop-opacity="0.62"></stop>' +
            '<stop offset="0.62" stop-color="#9c6aff" stop-opacity="0.36"></stop>' +
            '<stop offset="1" stop-color="#6f7dff" stop-opacity="0.16"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaSynthBoltBeam" gradientUnits="userSpaceOnUse" cx="71" cy="94" r="96">' +
            '<stop offset="0" stop-color="#ffffff" stop-opacity="0.96"></stop>' +
            '<stop offset="0.22" stop-color="#f0c6ff" stop-opacity="0.96"></stop>' +
            '<stop offset="0.55" stop-color="#c887ff" stop-opacity="0.92"></stop>' +
            '<stop offset="1" stop-color="#8a8cff" stop-opacity="0.78"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        '<circle class="synth-lightning__flash" cx="71" cy="94" r="42"></circle>' +
        charge +
        boltGroup('a', aPaths, [0, 1]) +
        boltGroup('b', bPaths, [0, 2]) +
        boltGroup('c', cPaths, [4, 5]) +
        sparks +
      '</svg>';
    }

    function buildOceanWallpaperSvg() {
      let seed = 0x0cea06;
      const rnd = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const f = (v) => Number(v.toFixed(1));
      const smoothClosed = (points) => {
        const count = points.length;
        let d = `M ${f(points[0][0])} ${f(points[0][1])}`;
        for (let i = 0; i < count; i++) {
          const p0 = points[(i - 1 + count) % count];
          const p1 = points[i];
          const p2 = points[(i + 1) % count];
          const p3 = points[(i + 2) % count];
          const c1x = p1[0] + (p2[0] - p0[0]) / 6;
          const c1y = p1[1] + (p2[1] - p0[1]) / 6;
          const c2x = p2[0] - (p3[0] - p1[0]) / 6;
          const c2y = p2[1] - (p3[1] - p1[1]) / 6;
          d += ` C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
        }
        return d + ' Z';
      };
      const contour = (cx, cy, rx, ry, wobble, phase, count = 52) => {
        const points = [];
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const w = 1 + wobble * (
            Math.sin(t * 3 + phase) * 0.58 +
            Math.sin(t * 5 - phase * 1.7) * 0.28 +
            Math.sin(t * 2 + phase * 0.6) * 0.14
          );
          points.push([cx + Math.cos(t) * rx * w, cy + Math.sin(t) * ry * w]);
        }
        return smoothClosed(points);
      };

      const contours = [];
      const hills = [
        { cx: 138, cy: 160, rx: 70, ry: 94, step: 46, bands: 6, wobble: 0.052, phase: 0.4 },
        { cx: 1454, cy: 792, rx: 72, ry: 92, step: 48, bands: 6, wobble: 0.056, phase: 1.7 },
      ];
      for (const hill of hills) {
        for (let b = 0; b < hill.bands; b++) {
          const rx = hill.rx + b * hill.step;
          const ry = hill.ry + b * hill.step * 1.12;
          const op = (0.14 + b * 0.03).toFixed(2);
          const dash = b % 3 === 2 ? ' stroke-dasharray="3 11 17 9"' : '';
          contours.push(
            `<path class="ocean-base__contour" d="${contour(hill.cx, hill.cy, rx, ry, hill.wobble, hill.phase + b * 0.55)}" stroke-opacity="${op}"${dash}></path>`
          );
        }
      }
      for (let b = 0; b < 6; b++) {
        const rx = 430 + b * 170;
        const ry = rx * 0.44;
        const op = (0.14 - b * 0.015).toFixed(3);
        const dash = b % 2 === 1 ? ' stroke-dasharray="2 12 20 10"' : '';
        contours.push(
          `<path class="ocean-base__contour" d="${contour(800, 1180, rx, ry, 0.028, b * 0.7, 72)}" stroke-opacity="${op}"${dash}></path>`
        );
      }

      const kelp = [];
      const KELP_COUNT = 36;
      for (let i = 0; i < KELP_COUNT; i++) {
        const kx = -20 + i * (1640 / KELP_COUNT) + (rnd() * 26 - 13);
        const edgeDist = Math.min(kx, 1600 - kx);
        const nearCenter = Math.abs(kx - 800) < 290;
        const kh = 48 + rnd() * 92 + (edgeDist < 340 ? 86 + rnd() * 80 : 0) - (nearCenter ? 22 : 0);
        const lean = (rnd() * 2 - 1) * (22 + kh * 0.16);
        const sway = (rnd() * 2 - 1) * (10 + kh * 0.08);
        const bw = 6 + rnd() * 7;
        const tipX = kx + lean + sway * 0.4;
        const d = `M ${f(kx)} 1004 C ${f(kx - 22)} ${f(1004 - kh * 0.34)} ${f(kx + lean - sway)} ${f(1004 - kh * 0.66)} ${f(tipX)} ${f(1004 - kh)} C ${f(tipX + 14)} ${f(1004 - kh * 0.64)} ${f(kx + 24)} ${f(1004 - kh * 0.3)} ${f(kx + bw)} 1004 Z`;
        kelp.push(`<path d="${d}" fill="url(#mechaOceanKelp)" opacity="${(0.42 + rnd() * 0.34).toFixed(2)}"></path>`);
        if (edgeDist < 520 && rnd() < 0.62) {
          kelp.push(`<circle class="ocean-base__kelp-tip" cx="${f(tipX)}" cy="${f(1004 - kh)}" r="${(1.5 + rnd() * 1.4).toFixed(1)}"></circle>`);
        }
      }

      const fans = [];
      const fanDefs = [
        { cx: 118, base: 1004, spread: 170, height: 245, dir: 1, ph: 0.4 },
        { cx: 1484, base: 1004, spread: 165, height: 230, dir: -1, ph: 2.1 },
      ];
      for (const fan of fanDefs) {
        let s = '';
        for (let i = 0; i < 7; i++) {
          const t = (i - 3) / 3;
          const ex = fan.cx + fan.dir * t * fan.spread + Math.sin(i * 1.9 + fan.ph) * 16;
          const ey = fan.base - fan.height * (0.44 + 0.56 * Math.cos(t * 1.22));
          const c1x = fan.cx + fan.dir * t * fan.spread * 0.3 + Math.sin(i * 2.3 + fan.ph) * 20;
          const c1y = fan.base - fan.height * 0.42;
          const c2x = fan.cx + fan.dir * t * fan.spread * 0.74 - Math.sin(i * 1.4 + fan.ph) * 14;
          const c2y = fan.base - fan.height * 0.78;
          s += `<path class="ocean-base__fan" d="M ${f(fan.cx + t * 16)} ${fan.base} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}"></path>`;
          s += `<circle class="ocean-base__fan-tip" cx="${f(ex)}" cy="${f(ey)}" r="${f(1.5 + rnd() * 1.2)}"></circle>`;
          for (let k = 0; k < 2; k++) {
            const q = 0.56 + k * 0.2;
            const ax = ex + (fan.cx - ex) * q;
            const ay = ey + (fan.base - ey) * q;
            const bx = ax + fan.dir * (k === 0 ? -1 : 1) * (18 + rnd() * 14);
            const by = ay - (20 + rnd() * 14);
            s += `<path class="ocean-base__fan" d="M ${f(ax)} ${f(ay)} q ${f((bx - ax) * 0.5)} ${f((by - ay) * 0.2)} ${f(bx - ax)} ${f(by - ay)}"></path>`;
            s += `<circle class="ocean-base__fan-tip" cx="${f(bx)}" cy="${f(by)}" r="1.2"></circle>`;
          }
        }
        fans.push(s);
      }

      const swells = [
        { id: 'mechaOceanSwellW1', d: 'M -40 812 C 180 742 315 882 530 816 C 744 750 856 684 1060 752 C 1270 822 1398 872 1660 796', w: 18, core: 4.6, echo: 7 },
        { id: 'mechaOceanSwellW2', d: 'M -40 690 C 160 640 300 728 482 690 C 700 644 820 590 1030 642 C 1240 694 1400 744 1660 672', w: 13, core: 3.2, echo: 6 },
        { id: 'mechaOceanSwellW3', d: 'M -40 302 C 190 244 330 352 540 300 C 762 246 900 196 1110 246 C 1310 294 1440 326 1660 260', w: 10, core: 2.4, echo: 5 },
        { id: 'mechaOceanSwellW4', d: 'M -40 924 C 240 868 430 960 690 908 C 960 854 1220 902 1660 872', w: 8, core: 1.8, echo: 4 },
      ];
      const swellDefs = swells.map((s) => `<path id="${s.id}" d="${s.d}"></path>`).join('');
      const swellBase = swells.map((s, i) =>
        `<g class="ocean-base__swell ocean-base__swell--s${i + 1}">` +
          `<use href="#${s.id}" fill="none" stroke="url(#mechaOceanTideWide)" stroke-width="${s.w}" stroke-linecap="round" opacity="${i === 3 ? 0.22 : 0.36}"></use>` +
          `<use href="#${s.id}" transform="translate(0 ${s.echo})" fill="none" stroke="url(#mechaOceanTideCore)" stroke-width="${f(s.core * 0.46)}" opacity="0.28"></use>` +
          `<use href="#${s.id}" transform="translate(0 -${s.echo})" fill="none" stroke="url(#mechaOceanTideCore)" stroke-width="${f(s.core * 0.36)}" opacity="0.2"></use>` +
          `<use href="#${s.id}" fill="none" stroke="url(#mechaOceanTideCore)" stroke-width="${s.core}" stroke-linecap="round" opacity="0.62"></use>` +
          `<use href="#${s.id}" fill="none" stroke="url(#mechaOceanTideFoam)" stroke-width="${f(s.core * 0.38)}" stroke-linecap="round" stroke-dasharray="24 36 6 40 44 110" opacity="0.78"></use>` +
        `</g>`
      ).join('');

      const rays = [
        { points: '1080,-20 1190,-20 955,1020 600,1020', op: 0.34 },
        { points: '1210,-20 1300,-20 1235,1020 850,1020', op: 0.27 },
        { points: '960,-20 1020,-20 700,820 470,820', op: 0.22 },
        { points: '1370,-20 1470,-20 1520,1020 1210,1020', op: 0.22 },
        { points: '760,-20 805,-20 480,690 310,690', op: 0.16 },
        { points: '1480,-20 1535,-20 1660,640 1480,780', op: 0.16 },
      ];
      const rayMarkup = rays.map((r) => `<polygon points="${r.points}" fill="url(#mechaOceanRay)" opacity="${r.op}"></polygon>`).join('');

      let sparkles = '';
      for (let i = 0; i < 26; i++) {
        const sx = 520 + rnd() * 1080;
        const sy = 22 + rnd() * 150;
        const sr = 0.8 + rnd() * 1.8;
        sparkles += `<circle class="ocean-base__spark" cx="${f(sx)}" cy="${f(sy)}" r="${f(sr)}" opacity="${(0.22 + rnd() * 0.5).toFixed(2)}"></circle>`;
      }

      const causticBase =
        '<path class="ocean-base__caustic" d="M 520 82 C 680 28 830 126 992 74 C 1140 28 1290 86 1540 38"></path>' +
        '<path class="ocean-base__caustic" d="M 420 142 C 610 96 770 184 930 132 C 1090 80 1260 156 1500 108"></path>' +
        '<path class="ocean-base__caustic" d="M 830 22 C 930 56 1020 22 1120 46 C 1220 72 1320 38 1420 44"></path>' +
        '<path class="ocean-base__caustic" d="M 250 96 C 360 62 470 118 600 88"></path>';

      let ticks = '';
      for (let i = 0; i < 27; i++) {
        const ty = 132 + i * 27;
        const len = i % 4 === 0 ? 15 : 8;
        ticks += `<path class="ocean-base__tick" d="M 1572 ${ty} h -${len}"></path>`;
        if (i % 4 === 0) {
          ticks += `<text class="ocean-base__tick-label" x="1548" y="${ty + 3}" text-anchor="end">-${i * 120} m</text>`;
        }
      }

      const labels =
        '<text class="ocean-base__label ocean-base__label--title" x="44" y="72">OCEANISM // ABYSSAL TIDE</text>' +
        '<text class="ocean-base__label" x="44" y="92">PHOSPHOR 480 nm // DEEP CURRENT</text>' +
        '<text class="ocean-base__label" x="1556" y="72" text-anchor="end">PELAGIC LAYER // 0–200 M</text>' +
        '<text class="ocean-base__label" x="1556" y="92" text-anchor="end">BIOLUMINESCENT ZONE // TIDE LOCK</text>' +
        '<text class="ocean-base__label ocean-base__label--stamp" x="44" y="892">OCEANISM // TIDE LOCK</text>' +
        '<text class="ocean-base__label" x="44" y="912">ABYSSAL TIDE // OCEAN 06</text>' +
        '<text class="ocean-base__label ocean-base__label--stamp" x="1556" y="892" text-anchor="end">OCEANISM // ABYSSAL TIDE 06</text>' +
        '<text class="ocean-base__label" x="1556" y="912" text-anchor="end">PHOSPHOR 480 NM // DEEP CURRENT</text>';

      const baseDefs =
        '<linearGradient id="mechaOceanBg" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0d3473"></stop>' +
          '<stop offset="0.26" stop-color="#0a1c47"></stop>' +
          '<stop offset="0.58" stop-color="#061433"></stop>' +
          '<stop offset="1" stop-color="#020818"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaOceanSun" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#d1e7ff" stop-opacity="0.6"></stop>' +
          '<stop offset="0.35" stop-color="#5a8aff" stop-opacity="0.28"></stop>' +
          '<stop offset="1" stop-color="#2253c4" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaOceanDeepGlow" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#2a5bd7" stop-opacity="0.24"></stop>' +
          '<stop offset="1" stop-color="#102b66" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaOceanVignette" cx="50%" cy="46%" r="74%">' +
          '<stop offset="0.55" stop-color="#010512" stop-opacity="0"></stop>' +
          '<stop offset="1" stop-color="#010512" stop-opacity="0.52"></stop>' +
        '</radialGradient>' +
        '<linearGradient id="mechaOceanRay" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#d3e8ff" stop-opacity="0.46"></stop>' +
          '<stop offset="0.55" stop-color="#5b8dff" stop-opacity="0.2"></stop>' +
          '<stop offset="1" stop-color="#3f6ed9" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanTideWide" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">' +
          '<stop offset="0" stop-color="#4c82ff" stop-opacity="0"></stop>' +
          '<stop offset="0.12" stop-color="#4c82ff" stop-opacity="0.22"></stop>' +
          '<stop offset="0.45" stop-color="#2f8fff" stop-opacity="0.5"></stop>' +
          '<stop offset="0.78" stop-color="#5b90ff" stop-opacity="0.42"></stop>' +
          '<stop offset="1" stop-color="#5b90ff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanTideCore" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">' +
          '<stop offset="0" stop-color="#9cc3ff" stop-opacity="0"></stop>' +
          '<stop offset="0.14" stop-color="#9cc3ff" stop-opacity="0.5"></stop>' +
          '<stop offset="0.46" stop-color="#a6c6ff" stop-opacity="0.9"></stop>' +
          '<stop offset="0.8" stop-color="#8eb7ff" stop-opacity="0.55"></stop>' +
          '<stop offset="1" stop-color="#8eb7ff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanTideFoam" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">' +
          '<stop offset="0" stop-color="#f2f9ff" stop-opacity="0"></stop>' +
          '<stop offset="0.2" stop-color="#f2f9ff" stop-opacity="0.85"></stop>' +
          '<stop offset="0.78" stop-color="#b1d1ff" stop-opacity="0.7"></stop>' +
          '<stop offset="1" stop-color="#b1d1ff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanFlow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">' +
          '<stop offset="0" stop-color="#c7e0ff" stop-opacity="0"></stop>' +
          '<stop offset="0.18" stop-color="#c7e0ff" stop-opacity="0.95"></stop>' +
          '<stop offset="0.5" stop-color="#c1dcff" stop-opacity="0.95"></stop>' +
          '<stop offset="0.82" stop-color="#9cc3ff" stop-opacity="0.82"></stop>' +
          '<stop offset="1" stop-color="#9cc3ff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanContour" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#7faeff" stop-opacity="0.55"></stop>' +
          '<stop offset="0.55" stop-color="#3f74e0" stop-opacity="0.3"></stop>' +
          '<stop offset="1" stop-color="#2955b5" stop-opacity="0.12"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanKelp" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#3b6fff" stop-opacity="0.55"></stop>' +
          '<stop offset="0.5" stop-color="#153f8e" stop-opacity="0.36"></stop>' +
          '<stop offset="1" stop-color="#05112c" stop-opacity="0.1"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanCaustic" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="1560" y2="0">' +
          '<stop offset="0" stop-color="#a6c9ff" stop-opacity="0"></stop>' +
          '<stop offset="0.35" stop-color="#b4d3ff" stop-opacity="0.6"></stop>' +
          '<stop offset="0.68" stop-color="#80adff" stop-opacity="0.5"></stop>' +
          '<stop offset="1" stop-color="#80adff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanCausticBright" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="1560" y2="0">' +
          '<stop offset="0" stop-color="#e0eeff" stop-opacity="0"></stop>' +
          '<stop offset="0.36" stop-color="#e0eeff" stop-opacity="0.82"></stop>' +
          '<stop offset="0.7" stop-color="#9ec4ff" stop-opacity="0.72"></stop>' +
          '<stop offset="1" stop-color="#9ec4ff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<pattern id="mechaOceanDots" width="46" height="46" patternUnits="userSpaceOnUse">' +
          '<circle cx="5" cy="5" r="1.1" fill="#94baff" opacity="0.22"></circle>' +
          '<circle cx="28" cy="28" r="0.8" fill="#94baff" opacity="0.12"></circle>' +
        '</pattern>' +
        swellDefs;

      const base =
        '<svg class="ocean-svg ocean-svg--base" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          `<defs>${baseDefs}</defs>` +
          '<rect width="1600" height="1000" fill="url(#mechaOceanBg)"></rect>' +
          '<ellipse cx="1120" cy="-36" rx="690" ry="360" fill="url(#mechaOceanSun)" opacity="0.82"></ellipse>' +
          '<ellipse cx="220" cy="720" rx="460" ry="330" fill="url(#mechaOceanDeepGlow)" opacity="0.55"></ellipse>' +
          '<rect width="1600" height="1000" fill="url(#mechaOceanDots)" opacity="0.55"></rect>' +
          rayMarkup +
          contours.join('') +
          causticBase + sparkles +
          fans.join('') + kelp.join('') +
          swellBase +
          '<rect width="1600" height="1000" fill="url(#mechaOceanVignette)"></rect>' +
          ticks + labels +
        '</svg>';

      const jelly = (variant, attrs) => {
        const lower = `<g class="ocean-fx__jelly-tentacles">` +
          '<path d="M -12 18 C -26 42 -10 62 -24 92 C -30 110 -18 124 -26 142 C -16 134 -10 118 -12 102 C 0 76 -14 50 -4 20 Z" fill="url(#mechaOceanJellyTent)" opacity="0.3"></path>' +
          '<path d="M 10 18 C 22 42 8 64 20 94 C 26 112 16 130 24 146 C 16 134 8 116 10 98 C 2 76 16 48 4 20 Z" fill="url(#mechaOceanJellyTent)" opacity="0.3"></path>' +
          '<path d="M -40 20 C -46 56 -24 78 -36 116 C -42 134 -30 146 -34 160" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M -28 21 C -34 52 -12 66 -22 98 C -28 118 -16 136 -22 156" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M -14 21 C -18 56 2 70 -6 104 C -10 122 2 140 -4 166" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M 0 21 C 6 48 -8 72 4 100 C 12 122 0 144 8 170" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M 16 21 C 22 54 6 68 16 102 C 22 124 10 142 18 162" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M 30 20 C 36 48 20 70 32 98 C 40 116 28 136 34 152" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
          '<path d="M 42 20 C 48 44 34 62 44 88 C 50 104 42 120 46 132" fill="none" stroke="url(#mechaOceanJellyTent)" stroke-width="1.8" stroke-linecap="round"></path>' +
        '</g>';
        const upper = `<g class="ocean-fx__jelly-bell">` +
          '<path d="M 0 -46 C 28 -46 50 -27 52 -4 C 53 6 50 15 44 22 C 39 17 35 14 29 21 C 23 14 18 12 13 21 C 7 14 3 12 -2 20 C -8 13 -12 12 -18 20 C -24 13 -30 14 -36 21 C -42 14 -47 16 -52 22 C -56 14 -58 4 -56 -6 C -52 -30 -28 -46 0 -46 Z" fill="url(#mechaOceanJellyBell)" stroke="#96beff" stroke-opacity="0.58" stroke-width="1.6"></path>' +
          '<path d="M 0 -42 C -10 -30 -14 -8 -12 12 M -22 -40 C -30 -24 -32 -4 -28 14 M 22 -40 C 30 -24 32 -4 28 14 M -38 -30 C -44 -16 -45 0 -40 14 M 38 -30 C 44 -16 45 0 40 14" fill="none" stroke="#c3ddff" stroke-opacity="0.26" stroke-width="1"></path>' +
          '<path d="M -48 16 C -38 4 -28 8 -18 14 C -10 6 2 8 12 14 C 22 6 32 4 44 16" fill="none" stroke="#d7ebff" stroke-opacity="0.5" stroke-width="1.4" stroke-linecap="round"></path>' +
          '<circle cx="-2" cy="-10" r="18" fill="url(#mechaOceanJellyCore)" opacity="0.62"></circle>' +
          '<ellipse cx="-22" cy="-24" rx="4" ry="6" fill="#e0eeff" opacity="0.3"></ellipse>' +
          '<ellipse cx="18" cy="-24" rx="4" ry="6" fill="#e0eeff" opacity="0.3"></ellipse>' +
          '<ellipse cx="-24" cy="-10" rx="3.4" ry="5" fill="#e0eeff" opacity="0.24"></ellipse>' +
          '<ellipse cx="20" cy="-10" rx="3.4" ry="5" fill="#e0eeff" opacity="0.24"></ellipse>' +
        '</g>';
        return `<g transform="${attrs}"><g class="ocean-fx__jelly ocean-fx__jelly--${variant}">${lower}${upper}</g></g>`;
      };

      const rayWing = '<path d="M 154 -2 C 124 -10 96 -24 62 -42 C 30 -60 2 -90 -22 -128 C -34 -146 -42 -158 -52 -166 C -62 -142 -72 -116 -86 -88 C -102 -56 -120 -30 -126 -10 L -78 -2 Z" fill="url(#mechaOceanRayFill)" stroke="url(#mechaOceanRayEdge)" stroke-width="1.4" stroke-linejoin="round"></path>';
      const rayRibs = '<path d="M 120 -8 C 64 -34 8 -72 -38 -132 M 84 -30 C 38 -48 -4 -72 -44 -108 M 42 -46 C 2 -68 -26 -92 -48 -128 M -38 -18 C -62 -38 -78 -64 -88 -92" fill="none" stroke="url(#mechaOceanRayEdge)" stroke-opacity="0.45" stroke-width="1"></path>';
      const rayFins = '<path d="M 128 -8 C 148 -19 168 -18 182 -9 C 166 -5 148 0 132 3 Z" fill="url(#mechaOceanRayFill)" stroke="url(#mechaOceanRayEdge)" stroke-width="1" opacity="0.8"></path>';
      const rayNodesTop = [[28, -70], [-4, -90], [-28, -112], [-44, -138], [26, -48]]
        .map(([x, y]) => `<circle class="ocean-ray__node" cx="${x}" cy="${y}" r="2.3" fill="#dcecff"></circle>`)
        .join('');
      const rayShape = (scaleAttr, cls) =>
        `<g class="ocean-fx__ray ocean-fx__ray--${cls}"><g transform="${scaleAttr}">` +
          '<g class="ocean-ray__glow">' +
            `<g>${rayWing}${rayRibs}</g>` +
            `<g transform="scale(1,-1)">${rayWing}${rayRibs}</g>` +
            `<g>${rayFins}</g>` +
            '<g transform="scale(1,-1)">' + rayFins + '</g>' +
            '<path d="M -116 0 C -160 -5 -205 6 -258 -4 C -214 10 -160 8 -118 8 Z" fill="url(#mechaOceanRayFill)" stroke="url(#mechaOceanRayEdge)" stroke-width="1" opacity="0.82"></path>' +
            '<path d="M 146 0 C 60 -9 -20 -7 -122 -1 C -70 6 10 12 146 0 Z" fill="url(#mechaOceanRayFill)" opacity="0.9"></path>' +
            '<circle cx="122" cy="-7" r="2.6" fill="#e0eeff" opacity="0.86"></circle>' +
            '<circle cx="122" cy="7" r="2.6" fill="#e0eeff" opacity="0.86"></circle>' +
          '</g>' +
          `<g>${rayNodesTop}</g>` +
          `<g transform="scale(1,-1)">${rayNodesTop}</g>` +
        '</g></g>';

      const driftConfigs = [
        { key: 'far', count: 34, rMin: 0.9, rMax: 1.9, halo: false, opMin: 0.28, opMax: 0.62, ringChance: 0, colors: ['#94bcff', '#94bcff', '#cbe4ff', '#7da8ff'] },
        { key: 'mid', count: 24, rMin: 1.6, rMax: 3.1, halo: false, opMin: 0.32, opMax: 0.68, ringChance: 0.15, colors: ['#a9cbff', '#a9cbff', '#c4ddff', '#85b0ff'] },
        { key: 'near', count: 12, rMin: 2.8, rMax: 5.0, halo: true, opMin: 0.34, opMax: 0.58, ringChance: 0.2, colors: ['#b6d5ff', '#b6d5ff', '#d2e8ff', '#8fb8ff'] },
      ];
      const driftMarkup = driftConfigs.map((cfg) => {
        let s = '';
        for (let i = 0; i < cfg.count; i++) {
          const x = f(rnd() * 1600);
          const y = f(rnd() * 1000);
          const r = f(cfg.rMin + rnd() * (cfg.rMax - cfg.rMin));
          const color = cfg.colors[Math.floor(rnd() * cfg.colors.length)];
          const op = f(cfg.opMin + rnd() * (cfg.opMax - cfg.opMin));
          const bubble = rnd() < cfg.ringChance;
          const parts = [];
          if (bubble) {
            parts.push(`<circle class="ocean-fx__bubble" cx="${x}" cy="${y}" r="${f(r * 1.3)}"></circle>`);
          } else {
            if (cfg.halo && r >= 2.2) parts.push(`<circle cx="${x}" cy="${y}" r="${f(r * 2.8)}" fill="${color}" opacity="${f(op * 0.16)}"></circle>`);
            parts.push(`<circle class="ocean-fx__mote" cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${op}" style="--ocean-twinkle-delay:-${f(rnd() * 4)}s"></circle>`);
          }
          const unit = parts.join('');
          const dup = unit
            .replace(/cy="([0-9.]+)"/g, (_m, v) => `cy="${f(Number(v) + 1000)}"`)
            .replace(/--ocean-twinkle-delay:-([0-9.]+)s/g, (_m, v) => `--ocean-twinkle-delay:-${f((Number(v) + 2.3) % 6.4)}s`);
          s += unit + dup;
        }
        return `<g class="ocean-fx__drift ocean-fx__drift--${cfg.key}">${s}</g>`;
      }).join('');

      const causticsFx = [
        { cls: 'a', d: 'M 520 78 C 690 26 842 126 1008 72 C 1158 24 1310 88 1548 40', dur: '9s', delay: '-2s' },
        { cls: 'b', d: 'M 420 142 C 620 96 780 186 946 132 C 1108 80 1276 156 1512 110', dur: '11s', delay: '-5s' },
        { cls: 'c', d: 'M 640 28 C 790 68 920 26 1040 52 C 1180 82 1310 44 1460 62', dur: '8s', delay: '-1s' },
      ];
      const causticsFxMarkup = causticsFx.map((c) =>
        `<g class="ocean-fx__caustic ocean-fx__caustic--${c.cls}"><path class="ocean-fx__shimmer" d="${c.d}" pathLength="100" style="--ocean-shimmer-duration:${c.dur};--ocean-delay:${c.delay};"></path></g>`
      ).join('');
      const swellFx = swells.map((s, i) =>
        `<g class="ocean-fx__swell ocean-fx__swell--w${i + 1} ocean-fx__waveflow--w${i + 1}">` +
          `<path class="ocean-fx__current-glow" pathLength="100" d="${s.d}"></path>` +
          `<path class="ocean-fx__current" pathLength="100" d="${s.d}"></path>` +
        `</g>`
      ).join('');

      const fxDefs =
        '<radialGradient id="mechaOceanJellyBell" cx="50%" cy="42%" r="68%">' +
          '<stop offset="0" stop-color="#cce4ff" stop-opacity="0.5"></stop>' +
          '<stop offset="0.45" stop-color="#5c8eff" stop-opacity="0.28"></stop>' +
          '<stop offset="0.8" stop-color="#2b5bb5" stop-opacity="0.12"></stop>' +
          '<stop offset="1" stop-color="#142b63" stop-opacity="0.02"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaOceanJellyCore" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#f3f9ff" stop-opacity="0.82"></stop>' +
          '<stop offset="0.45" stop-color="#86b2ff" stop-opacity="0.42"></stop>' +
          '<stop offset="1" stop-color="#2e8fff" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<linearGradient id="mechaOceanJellyTent" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="170">' +
          '<stop offset="0" stop-color="#b1d1ff" stop-opacity="0.62"></stop>' +
          '<stop offset="0.55" stop-color="#6b9aff" stop-opacity="0.42"></stop>' +
          '<stop offset="1" stop-color="#4b9dff" stop-opacity="0.16"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanRayFill" gradientUnits="userSpaceOnUse" x1="-250" y1="0" x2="170" y2="0">' +
          '<stop offset="0" stop-color="#102b66" stop-opacity="0.16"></stop>' +
          '<stop offset="0.5" stop-color="#3566c7" stop-opacity="0.36"></stop>' +
          '<stop offset="1" stop-color="#84afff" stop-opacity="0.5"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanRayEdge" gradientUnits="userSpaceOnUse" x1="-250" y1="0" x2="170" y2="0">' +
          '<stop offset="0" stop-color="#5585e6" stop-opacity="0.14"></stop>' +
          '<stop offset="0.6" stop-color="#78a6ff" stop-opacity="0.52"></stop>' +
          '<stop offset="1" stop-color="#a8cbff" stop-opacity="0.84"></stop>' +
        '</linearGradient>';
      const fx =
        '<svg class="ocean-svg ocean-svg--fx" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          `<defs>${fxDefs}</defs>` +
          causticsFxMarkup +
          swellFx +
          driftMarkup +
          rayShape('translate(0 310) rotate(-5)', 'major') +
          rayShape('translate(0 706) rotate(176)', 'minor') +
          jelly('a', 'translate(1232 252) scale(1.12)') +
          jelly('b', 'translate(436 642) scale(0.64)') +
        '</svg>';
      return base + fx;
    }

    function buildOceanBreathTideSvg() {
      const defs =
        '<defs>' +
          '<radialGradient id="mechaOceanTideAura" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0" stop-color="#deeeff" stop-opacity="0.86"></stop>' +
            '<stop offset="0.28" stop-color="#6b9eff" stop-opacity="0.44"></stop>' +
            '<stop offset="0.62" stop-color="#2e8fff" stop-opacity="0.17"></stop>' +
            '<stop offset="1" stop-color="#1a5cff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<radialGradient id="mechaOceanTideCore" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0" stop-color="#f1f8ff" stop-opacity="0.96"></stop>' +
            '<stop offset="0.34" stop-color="#9cc3ff" stop-opacity="0.72"></stop>' +
            '<stop offset="0.74" stop-color="#3ea9ff" stop-opacity="0.26"></stop>' +
            '<stop offset="1" stop-color="#2d6dff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<linearGradient id="mechaOceanTideRing" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#e0eeff" stop-opacity="0.95"></stop>' +
            '<stop offset="0.5" stop-color="#70a0ff" stop-opacity="0.62"></stop>' +
            '<stop offset="1" stop-color="#4a9bff" stop-opacity="0.18"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaOceanTideBell" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="-70" y2="0">' +
            '<stop offset="0" stop-color="#e6f2ff" stop-opacity="0.72"></stop>' +
            '<stop offset="0.5" stop-color="#6194ff" stop-opacity="0.44"></stop>' +
            '<stop offset="1" stop-color="#2e7dff" stop-opacity="0.24"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaOceanTideTentacle" gradientUnits="userSpaceOnUse" x1="-4" y1="0" x2="-124" y2="42">' +
            '<stop offset="0" stop-color="#ecf5ff" stop-opacity="0.96"></stop>' +
            '<stop offset="0.42" stop-color="#7aa7ff" stop-opacity="0.74"></stop>' +
            '<stop offset="1" stop-color="#3b7dff" stop-opacity="0.34"></stop>' +
          '</linearGradient>' +
        '</defs>';
      const bell =
        '<g class="ocean-tide__bell">' +
          '<path d="M 4 -2 C -6 -14 -22 -24 -40 -26 C -56 -27 -66 -18 -70 -6 C -72 -1 -70 2 -66 4 C -63 2 -60 -1 -56 0 C -52 2 -50 7 -46 7 C -41 7 -38 1 -33 1 C -28 1 -25 8 -20 9 C -14 10 -11 2 -6 2 C -1 2 2 8 7 7 C 8 4 7 1 4 -2 Z" fill="url(#mechaOceanTideBell)" stroke="#b0d0ff" stroke-opacity="0.64" stroke-width="1.5"></path>' +
          '<path d="M -2 -2 C -16 -10 -34 -14 -52 -12 M -4 1 C -20 4 -38 6 -54 4 M -2 3 C -14 8 -28 10 -42 8 M -66 -2 C -60 -8 -54 -7 -46 -2 C -40 2 -34 -4 -26 -2 C -20 1 -14 -4 -4 0" fill="none" stroke="#d3e8ff" stroke-opacity="0.42" stroke-width="1.2" stroke-linecap="round"></path>' +
          '<ellipse cx="-30" cy="-8" rx="4.2" ry="2.6" fill="#e0eeff" opacity="0.4"></ellipse>' +
          '<ellipse cx="-46" cy="-2" rx="3.4" ry="2.2" fill="#e0eeff" opacity="0.3"></ellipse>' +
          '<ellipse cx="-24" cy="3" rx="3.2" ry="2" fill="#e0eeff" opacity="0.28"></ellipse>' +
        '</g>';
      const tentaclePaths = [
        'M -60 -6 C -74 -18 -88 -8 -100 -16 C -112 -24 -124 -14 -134 -20',
        'M -54 2 C -68 -2 -74 16 -88 12 C -100 8 -108 22 -120 18',
        'M -44 5 C -58 16 -66 6 -78 24 C -88 38 -100 24 -112 34',
        'M -32 6 C -42 22 -56 26 -62 40 C -68 52 -82 40 -92 50',
        'M -18 8 C -26 20 -36 22 -40 36 C -44 48 -56 44 -64 54',
        'M -6 4 C -12 16 -18 26 -16 40 C -14 52 -26 48 -30 58',
      ];
      const tentacles = tentaclePaths.map((d, i) =>
        `<path class="ocean-tide__tentacle ocean-tide__tentacle--${i + 1}" pathLength="100" d="${d}"></path>`
      ).join('');
      const motes = [
        [-28, -34, 1, 1.7], [-46, -30, 2, 2.2], [-58, -14, 3, 1.8],
        [-62, 18, 4, 2.2], [-46, 36, 5, 1.8], [-24, 40, 6, 2.0],
      ].map(([x, y, k, r]) =>
        `<circle class="ocean-tide__mote ocean-tide__mote--${k}" cx="${x}" cy="${y}" r="${r}" fill="#d4e9ff"></circle>`
      ).join('');
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-76 -86 152 172" aria-hidden="true">' +
        defs +
        '<ellipse class="ocean-tide__aura" cx="0" cy="0" rx="56" ry="68" fill="url(#mechaOceanTideAura)"></ellipse>' +
        '<circle class="ocean-tide__ring ocean-tide__ring--a" cx="0" cy="0" r="34"></circle>' +
        '<circle class="ocean-tide__ring ocean-tide__ring--b" cx="0" cy="0" r="34"></circle>' +
        '<g class="ocean-tide__tentacles">' + tentacles + '</g>' +
        bell +
        '<circle class="ocean-tide__core" cx="0" cy="0" r="18" fill="url(#mechaOceanTideCore)"></circle>' +
        '<path class="ocean-tide__star" d="M 0 -15 L 2.6 -2.6 L 15 0 L 2.6 2.6 L 0 15 L -2.6 2.6 L -15 0 L -2.6 -2.6 Z"></path>' +
        motes +
      '</svg>';
    }

    function buildOceanEntranceVortexSvg() {
      const cx = 800;
      const cy = 480;
      const spiral = (phase, inner, outer, turns, steps = 84) => {
        const pts = [];
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const angle = phase + Math.PI * 2 * turns * t;
          const radius = inner + (outer - inner) * Math.pow(t, 0.86);
          pts.push(`${i === 0 ? 'M' : 'L'} ${(cx + Math.cos(angle) * radius).toFixed(1)} ${(cy + Math.sin(angle) * radius * 0.56).toFixed(1)}`);
        }
        return pts.join(' ');
      };
      const arms = [0, 1, 2, 3].map((i) => {
        const phase = i * Math.PI * 0.5;
        return `<path class="ocean-vortex__halo" d="${spiral(phase, 58, 890, 0.92, 100)}"></path>` +
          `<path class="ocean-vortex__core" d="${spiral(phase + 0.03, 62, 860, 0.9, 100)}"></path>`;
      }).join('');
      const fine = [0, 1, 2, 3].map((i) => {
        const phase = i * Math.PI * 0.5 + Math.PI * 0.25;
        return `<path class="ocean-vortex__fine" d="${spiral(phase, 96, 760, 0.74, 72)}"></path>`;
      }).join('');
      const nodes = [];
      for (let i = 0; i < 14; i += 1) {
        const arm = i % 4;
        const t = 0.17 + (Math.floor(i / 4) * 0.21) + (arm % 2) * 0.05;
        const angle = arm * Math.PI * 0.5 + Math.PI * 2 * 0.9 * t;
        const radius = 62 + 800 * Math.pow(t, 0.86);
        const x = (cx + Math.cos(angle) * radius).toFixed(1);
        const y = (cy + Math.sin(angle) * radius * 0.56).toFixed(1);
        nodes.push(`<circle class="ocean-vortex__node" cx="${x}" cy="${y}" r="${2.2 + (i % 3) * 0.6}" style="--nd:${180 + (i * 173) % 1700}ms"></circle>`);
      }
      const ripples = [0, 1, 2, 3].map((i) =>
        `<circle class="ocean-ripple" cx="${cx}" cy="${cy}" r="${72 + i * 58}" style="--rd:${i * 330}ms"></circle>`
      ).join('');
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaOceanEntranceCore" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#c6efff" stop-opacity="0.36"></stop>' +
            '<stop offset="42%" stop-color="#4c9cff" stop-opacity="0.18"></stop>' +
            '<stop offset="100%" stop-color="#0b2b78" stop-opacity="0"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        '<ellipse cx="800" cy="480" rx="520" ry="300" fill="url(#mechaOceanEntranceCore)"></ellipse>' +
        '<g class="ocean-vortex__spin">' +
          '<ellipse cx="800" cy="480" rx="360" ry="202" fill="none" stroke="rgb(108 195 255 / 0.16)" stroke-width="1.2"></ellipse>' +
          '<ellipse cx="800" cy="480" rx="590" ry="336" fill="none" stroke="rgb(108 195 255 / 0.11)" stroke-width="1.2" stroke-dasharray="3 18"></ellipse>' +
          arms + fine + nodes.join('') +
        '</g>' +
        '<g transform="rotate(-10 800 480)">' + ripples + '</g>' +
        '</svg>';
    }

    function buildOceanEntranceWavesSvg() {
      const waveAt = (baseY, amp, phase, curve) => {
        const pts = [];
        for (let x = -120; x <= 1720; x += 46) {
          const u = (x - 800) / 800;
          const y = baseY + Math.sin(x * 0.0061 + phase) * amp
            + Math.sin(x * 0.0142 + phase * 1.7) * amp * 0.32
            + u * u * curve;
          pts.push([x, y]);
        }
        return pts;
      };
      const lineOf = (pts) => pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`).join(' ');
      const fillOf = (pts) => `${lineOf(pts)} L 1720 1100 L -120 1100 Z`;
      const defs = '<defs>' +
        '<linearGradient id="mechaOceanEntranceWaveA" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#7fcaff" stop-opacity="0.30"></stop>' +
          '<stop offset="46%" stop-color="#2b74ec" stop-opacity="0.20"></stop>' +
          '<stop offset="100%" stop-color="#0c2a7c" stop-opacity="0.06"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanEntranceWaveB" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#4b91ff" stop-opacity="0.34"></stop>' +
          '<stop offset="52%" stop-color="#1c4dca" stop-opacity="0.26"></stop>' +
          '<stop offset="100%" stop-color="#081b5c" stop-opacity="0.12"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaOceanEntranceWaveC" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#1c449f" stop-opacity="0.62"></stop>' +
          '<stop offset="42%" stop-color="#0b2469" stop-opacity="0.82"></stop>' +
          '<stop offset="100%" stop-color="#030b24" stop-opacity="0.96"></stop>' +
        '</linearGradient>' +
      '</defs>';
      const layers = [
        { base: 690, amp: 24, phase: 0.4, curve: 20, grad: 'A', delay: 0, foam: 600 },
        { base: 765, amp: 32, phase: 2.1, curve: 26, grad: 'B', delay: 150, foam: 760 },
        { base: 842, amp: 42, phase: 3.9, curve: 32, grad: 'C', delay: 300, foam: 900 },
      ];
      const markup = layers.map((layer, i) =>
        `<g class="ocean-wave-layer" style="--wave-delay:${layer.delay}ms">` +
          `<path d="${fillOf(waveAt(layer.base, layer.amp, layer.phase, layer.curve))}" fill="url(#mechaOceanEntranceWave${layer.grad})"></path>` +
          `<path class="ocean-wave__foam-halo" pathLength="100" d="${lineOf(waveAt(layer.base, layer.amp, layer.phase, layer.curve))}" style="--foam-delay:${layer.foam}ms"></path>` +
          `<path class="ocean-wave__foam" pathLength="100" d="${lineOf(waveAt(layer.base - 1, layer.amp, layer.phase, layer.curve))}" style="--foam-delay:${layer.foam}ms"></path>` +
          `<path class="ocean-wave__foam" pathLength="100" opacity="0.42" d="${lineOf(waveAt(layer.base + (i + 1) * 47, layer.amp * 0.8, layer.phase + 1.4, layer.curve))}" style="--foam-delay:${layer.foam + 360}ms"></path>` +
        '</g>'
      ).join('');
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        defs + markup + '</svg>';
    }

    function buildOceanEntranceMantaSvg(uid) {
      const body = 'M 322 110 C 302 104 286 94 266 82 C 222 54 160 24 58 18 C 78 42 96 66 108 88 C 114 99 113 106 104 110 C 113 114 114 121 108 132 C 96 154 78 178 58 202 C 160 196 222 166 266 138 C 286 126 302 116 322 110 Z';
      const topEdge = 'M 322 110 C 302 104 286 94 266 82 C 222 54 160 24 58 18';
      const bottomEdge = 'M 322 110 C 302 116 286 126 266 138 C 222 166 160 196 58 202';
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" aria-hidden="true">' +
        '<defs>' +
          `<linearGradient id="mechaOceanEntranceManta-${uid}-body" x1="0%" y1="30%" x2="100%" y2="60%">` +
            '<stop offset="0%" stop-color="#0b2b7e" stop-opacity="0.80"></stop>' +
            '<stop offset="48%" stop-color="#2f77ef" stop-opacity="0.66"></stop>' +
            '<stop offset="100%" stop-color="#9ee0ff" stop-opacity="0.88"></stop>' +
          '</linearGradient>' +
          `<radialGradient id="mechaOceanEntranceManta-${uid}-glow" cx="50%" cy="50%" r="50%">` +
            '<stop offset="0%" stop-color="#7ad7ff" stop-opacity="0.42"></stop>' +
            '<stop offset="100%" stop-color="#3d8bff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        `<ellipse cx="186" cy="110" rx="178" ry="84" fill="url(#mechaOceanEntranceManta-${uid}-glow)"></ellipse>` +
        '<path class="ocean-manta__tail" d="M 114 101 C 84 105 46 108 4 110 C 46 112 84 115 114 119 Z"></path>' +
        '<g class="ocean-manta__wings">' +
          `<path class="ocean-manta__halo" d="${body}"></path>` +
          `<path class="ocean-manta__body" d="${body}" fill="url(#mechaOceanEntranceManta-${uid}-body)"></path>` +
          `<path class="ocean-manta__rim" d="${topEdge}"></path>` +
          `<path class="ocean-manta__rim" d="${bottomEdge}"></path>` +
          '<path class="ocean-manta__vein" d="M 304 110 C 248 110 180 110 116 110 M 276 110 C 226 86 156 54 86 30 M 272 112 C 222 92 150 66 72 44 M 276 108 C 226 134 156 166 86 190 M 272 106 C 222 126 150 152 72 174 M 240 110 C 206 96 164 76 122 56 M 240 110 C 206 124 164 144 122 164"></path>' +
          '<path class="ocean-manta__cephalic" d="M 304 103 C 320 104 336 97 352 84 C 340 99 330 108 320 110 Z"></path>' +
          '<path class="ocean-manta__cephalic" d="M 304 117 C 320 116 336 123 352 136 C 340 121 330 112 320 110 Z"></path>' +
          '<circle class="ocean-manta__eye" cx="288" cy="104" r="2.1"></circle>' +
          '<circle class="ocean-manta__eye" cx="288" cy="116" r="2.1"></circle>' +
        '</g>' +
        '<path class="ocean-manta__spark" d="M 268 14 L 276 24 M 288 8 L 293 20 M 78 14 L 83 26"></path>' +
        '</svg>';
    }

    function buildOceanEntranceJellySvg(uid) {
      const bell = 'M 42 136 C 42 88 74 58 110 58 C 146 58 178 88 178 136 C 163 146 147 142 133 136 C 123 131 118 144 110 144 C 102 144 97 131 87 136 C 73 142 57 146 42 136 Z';
      const tentacles = [
        'M 83 180 C 70 206 94 221 80 246 C 68 267 88 287 79 314',
        'M 92 184 C 82 209 104 225 91 251 C 81 274 100 296 90 326',
        'M 101 186 C 91 212 114 230 101 255 C 91 278 110 300 102 332',
        'M 110 187 C 102 214 122 231 110 258 C 101 281 119 304 111 334',
        'M 119 186 C 111 212 132 230 119 255 C 109 278 128 300 120 332',
        'M 128 184 C 118 209 140 225 127 251 C 117 274 136 296 126 326',
        'M 137 180 C 124 206 148 221 134 246 C 122 267 142 287 133 314',
      ].map((d, i) => `<path class="ocean-jelly__tentacle" pathLength="100" d="${d}" stroke="url(#mechaOceanEntranceJelly-${uid}-tentacle)" style="animation-delay:${i * 140}ms"></path>`).join('');
      const arms = [
        'M 96 166 C 84 196 108 212 94 236 C 86 252 103 264 97 284',
        'M 106 170 C 96 198 118 214 107 240 C 100 258 114 270 109 290',
        'M 114 170 C 124 198 102 214 113 240 C 120 258 106 270 111 290',
        'M 124 166 C 136 196 112 212 126 236 C 134 252 117 264 123 284',
      ].map((d, i) => `<path class="ocean-jelly__arm" pathLength="100" d="${d}" stroke="url(#mechaOceanEntranceJelly-${uid}-arm)" style="animation-delay:${i * 120}ms"></path>`).join('');
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 336" aria-hidden="true">' +
        '<defs>' +
          `<radialGradient id="mechaOceanEntranceJelly-${uid}-fill" cx="42%" cy="30%" r="74%">` +
            '<stop offset="0%" stop-color="#e2f7ff" stop-opacity="0.86"></stop>' +
            '<stop offset="44%" stop-color="#84d5ff" stop-opacity="0.62"></stop>' +
            '<stop offset="78%" stop-color="#3d8bff" stop-opacity="0.34"></stop>' +
            '<stop offset="100%" stop-color="#15368f" stop-opacity="0.16"></stop>' +
          '</radialGradient>' +
          `<radialGradient id="mechaOceanEntranceJelly-${uid}-core" cx="50%" cy="42%" r="58%">` +
            '<stop offset="0%" stop-color="#c3f0ff" stop-opacity="0.64"></stop>' +
            '<stop offset="58%" stop-color="#3d8bff" stop-opacity="0.18"></stop>' +
            '<stop offset="100%" stop-color="#0c236c" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          `<linearGradient id="mechaOceanEntranceJelly-${uid}-tentacle" x1="0" y1="0" x2="0" y2="1">` +
            '<stop offset="0%" stop-color="#b9eaff" stop-opacity="0.86"></stop>' +
            '<stop offset="64%" stop-color="#58aeff" stop-opacity="0.48"></stop>' +
            '<stop offset="100%" stop-color="#2d6cff" stop-opacity="0.05"></stop>' +
          '</linearGradient>' +
          `<linearGradient id="mechaOceanEntranceJelly-${uid}-arm" x1="0" y1="0" x2="0" y2="1">` +
            '<stop offset="0%" stop-color="#effbff" stop-opacity="0.9"></stop>' +
            '<stop offset="100%" stop-color="#5ab6ff" stop-opacity="0.12"></stop>' +
          '</linearGradient>' +
          `<radialGradient id="mechaOceanEntranceJelly-${uid}-glow" cx="50%" cy="50%" r="50%">` +
            '<stop offset="0%" stop-color="#7ad7ff" stop-opacity="0.42"></stop>' +
            '<stop offset="100%" stop-color="#2d6cff" stop-opacity="0"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        `<circle class="ocean-jelly__glow" cx="110" cy="134" r="94" fill="url(#mechaOceanEntranceJelly-${uid}-glow)"></circle>` +
        '<g class="ocean-jelly__tentacles">' + tentacles + '</g>' +
        '<g class="ocean-jelly__arms">' + arms + '</g>' +
        `<path class="ocean-jelly__halo" d="${bell}"></path>` +
        '<g class="ocean-jelly__bell">' +
          `<path class="ocean-jelly__body" d="${bell}" fill="url(#mechaOceanEntranceJelly-${uid}-fill)"></path>` +
          '<ellipse cx="110" cy="116" rx="38" ry="25" fill="url(#mechaOceanEntranceJelly-${uid}-core)"></ellipse>' +
          '<path class="ocean-jelly__rib" d="M 62 128 C 70 92 90 72 110 70 M 82 136 C 86 104 98 82 110 78 M 110 60 L 110 133 M 138 136 C 134 104 122 82 110 78 M 158 128 C 150 92 130 72 110 70 M 50 134 C 78 123 142 123 170 134"></path>' +
          '<path class="ocean-jelly__rim" d="M 43 136 C 58 146 74 142 87 137 C 97 132 103 143 110 143 C 117 143 123 131 133 136 C 147 142 163 146 177 136"></path>' +
          '<circle class="ocean-jelly__spark" cx="96" cy="99" r="2.2"></circle>' +
          '<circle class="ocean-jelly__spark" cx="125" cy="88" r="1.7"></circle>' +
          '<circle class="ocean-jelly__spark" cx="137" cy="112" r="2.1"></circle>' +
          '<circle class="ocean-jelly__spark" cx="80" cy="116" r="1.6"></circle>' +
        '</g>' +
        '</svg>';
    }

    function buildOceanEntranceBubblesMarkup() {
      let seed = 0x0cea4b71;
      const rnd = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const bubbles = [];
      for (let i = 0; i < 28; i += 1) {
        const x = (2.5 + rnd() * 95).toFixed(2);
        const size = (3.2 + rnd() * 8.4).toFixed(1);
        const dur = Math.round(2500 + rnd() * 2200);
        const delay = Math.round(110 + rnd() * 2600);
        const drift = Math.round((rnd() - 0.5) * 52);
        bubbles.push(`<span class="ocean-bubble" style="--x:${x}%;--s:${size}px;--dur:${dur}ms;--delay:${delay}ms;--drift:${drift}px"></span>`);
      }
      return bubbles.join('');
    }

    function buildCryoEntranceWindSvg() {
      const CX = 800;
      const CY = 470;
      let seed = 0x0c70f0a5;
      const rnd = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const f = (n) => (Math.round(n * 10) / 10).toString();
      const layers = [
        { count: 20, rMin: 96, rMax: 166, lenMin: 112, lenMax: 188, wMin: 0.7, wMax: 1.15, opMin: 0.36, opMax: 0.62, durMin: 1140, durMax: 1540, delayMax: 280, scaleMin: 2.35, scaleMax: 2.9, tones: ['ice', 'blue', 'cyan'] },
        { count: 22, rMin: 74, rMax: 140, lenMin: 128, lenMax: 226, wMin: 1.05, wMax: 1.7, opMin: 0.5, opMax: 0.82, durMin: 960, durMax: 1360, delayMax: 400, scaleMin: 2.55, scaleMax: 3.25, tones: ['white', 'ice', 'cyan'] },
        { count: 16, rMin: 50, rMax: 98, lenMin: 160, lenMax: 286, wMin: 1.55, wMax: 2.35, opMin: 0.62, opMax: 0.92, durMin: 840, durMax: 1180, delayMax: 500, scaleMin: 2.8, scaleMax: 3.55, tones: ['white', 'ice', 'cyan'] },
      ];
      const streaks = [];
      for (const layer of layers) {
        for (let i = 0; i < layer.count; i += 1) {
          const angle = (i / layer.count) * 360 + (rnd() - 0.5) * (360 / layer.count) * 0.85;
          const r0 = layer.rMin + rnd() * (layer.rMax - layer.rMin);
          const len = layer.lenMin + rnd() * (layer.lenMax - layer.lenMin);
          const bend = (rnd() - 0.5) * len * 0.5;
          const sx = CX + r0;
          const cx = CX + r0 + len * 0.52;
          const cy = CY + bend;
          const ex = CX + r0 + len;
          const tone = layer.tones[Math.floor(rnd() * layer.tones.length)];
          const spin = ((rnd() < 0.5 ? -1 : 1) * (2 + rnd() * 8)).toFixed(1);
          const scale = (layer.scaleMin + rnd() * (layer.scaleMax - layer.scaleMin)).toFixed(2);
          const opacity = (layer.opMin + rnd() * (layer.opMax - layer.opMin)).toFixed(2);
          const dur = stretchCryoTime(layer.durMin + rnd() * (layer.durMax - layer.durMin));
          const delay = stretchCryoTime(rnd() * layer.delayMax);
          const width = (layer.wMin + rnd() * (layer.wMax - layer.wMin)).toFixed(2);
          streaks.push(
            `<g class="cryo-wind__streak" style="--cryo-angle:${angle.toFixed(1)}deg;--cryo-spin:${spin}deg;--cryo-scale:${scale};--cryo-dur:${dur}ms;--cryo-delay:${delay}ms;--cryo-opacity:${opacity}">` +
              `<path class="cryo-wind__line cryo-wind__line--${tone}" stroke-width="${width}" d="M ${f(sx)} ${f(CY)} Q ${f(cx)} ${f(cy)} ${f(ex)} ${f(CY)}"></path>` +
            '</g>'
          );
        }
      }
      const flakes = [];
      for (let i = 0; i < 34; i += 1) {
        const angle = rnd() * Math.PI * 2;
        const dist = 420 + rnd() * 540;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const r = (0.9 + rnd() * 2.2).toFixed(2);
        const dur = stretchCryoTime(850 + rnd() * 700);
        const delay = stretchCryoTime(rnd() * 420);
        const op = (0.55 + rnd() * 0.42).toFixed(2);
        const rot = Math.round((rnd() - 0.5) * 160);
        flakes.push(
          `<g class="cryo-wind__flake" style="--cryo-dx:${dx.toFixed(1)}px;--cryo-dy:${dy.toFixed(1)}px;--cryo-dur:${dur}ms;--cryo-delay:${delay}ms;--cryo-opacity:${op};--cryo-rot:${rot}deg">` +
            `<circle cx="${CX}" cy="${CY}" r="${r}" fill="#e9fbff"></circle></g>`
        );
      }
      return '<svg class="cryo-wind__svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">' +
        '<defs><radialGradient id="cryoWindHaze" cx="50%" cy="47%" r="66%">' +
          '<stop offset="0%" stop-color="#b6efff" stop-opacity="0.18"></stop>' +
          '<stop offset="42%" stop-color="#3daeff" stop-opacity="0.09"></stop>' +
          '<stop offset="100%" stop-color="#030b18" stop-opacity="0"></stop>' +
        '</radialGradient></defs>' +
        '<rect x="0" y="0" width="1600" height="1000" fill="url(#cryoWindHaze)"></rect>' +
        '<g class="cryo-wind__streaks">' + streaks.join('') + '</g>' +
        '<g class="cryo-wind__flakes">' + flakes.join('') + '</g>' +
        '</svg>';
    }

    function buildCryoEntranceCornerSvg() {
      const fmt = (n) => (Math.round(n * 10) / 10).toString();
      const RAD = Math.PI / 180;
      const lineD = (x1, y1, x2, y2) => `M ${fmt(x1)} ${fmt(y1)} L ${fmt(x2)} ${fmt(y2)}`;
      const drawPath = (d, cls, delay, dur) =>
        `<path class="cryo-corner__draw ${cls}" pathLength="100" d="${d}" style="--cryo-draw-delay:${Math.round(delay)}ms;--cryo-draw-dur:${Math.round(dur)}ms"></path>`;
      const corners = [
        { key: 'tl', x: 106, y: 94, rot: 0, r: 252, delay: 190, sx: 1, sy: 1, fx: 0, fy: 0 },
        { key: 'tr', x: 1494, y: 94, rot: 14, r: 242, delay: 250, sx: -1, sy: 1, fx: 1600, fy: 0 },
        { key: 'bl', x: 106, y: 906, rot: 38, r: 242, delay: 300, sx: 1, sy: -1, fx: 0, fy: 1000 },
        { key: 'br', x: 1494, y: 906, rot: 22, r: 252, delay: 220, sx: -1, sy: -1, fx: 1600, fy: 1000 },
      ];
      let markup = '';
      for (const c of corners) {
        const R = c.r;
        const parts = [];
        // Frost fans start at the true screen corners and reach inward.
        const fanRays = [
          { a: 7, len: 310, d: 0 },
          { a: 26, len: 292, d: 35 },
          { a: 45, len: 250, d: 65 },
          { a: 64, len: 204, d: 95 },
          { a: 81, len: 156, d: 125 },
        ];
        const fanCore = [];
        const fanHalo = [];
        for (const ray of fanRays) {
          const ex = Math.cos(ray.a * RAD) * ray.len;
          const ey = Math.sin(ray.a * RAD) * ray.len;
          const d = lineD(0, 0, ex, ey);
          fanCore.push(drawPath(d, 'cryo-corner__fan', c.delay + 140 + ray.d, 1248));
          fanHalo.push(drawPath(d, 'cryo-corner__fan-halo', c.delay + 140 + ray.d, 1248));
          const side = ray.a < 45 ? 1 : -1;
          const ta = (ray.a + side * 34) * RAD;
          const tl = ray.len * 0.16;
          const bx = ex * 0.72;
          const by = ey * 0.72;
          fanCore.push(drawPath(
            lineD(bx, by, bx + Math.cos(ta) * tl, by + Math.sin(ta) * tl),
            'cryo-corner__arc', c.delay + 560 + ray.d, 820
          ));
        }
        const fan = `<g transform="translate(${fmt(c.fx - c.x)} ${fmt(c.fy - c.y)}) scale(${c.sx} ${c.sy})">` +
          fanHalo.join('') + fanCore.join('') + '</g>';
        for (let i = 0; i < 6; i += 1) {
          const armDelay = c.delay + i * 34;
          const armD = lineD(0, 0, R, 0);
          const arm = [
            drawPath(armD, 'cryo-corner__halo', armDelay, 1690),
            drawPath(armD, 'cryo-corner__core', armDelay, 1690),
          ];
          for (const [bi, t] of [0.32, 0.68].entries()) {
            const len = R * (bi === 0 ? 0.22 : 0.34);
            for (const s of [1, -1]) {
              const a = s * 60 * RAD;
              const sx0 = R * t;
              const ex = sx0 + Math.cos(a) * len;
              const ey = Math.sin(a) * len;
              arm.push(drawPath(
                lineD(sx0, 0, ex, ey), 'cryo-corner__branch',
                armDelay + 120 + bi * 170 + (s < 0 ? 70 : 0), 1080
              ));
            }
          }
          arm.push(
            `<path class="cryo-corner__gem" d="M 0 -8 L 3 0 L 0 8 L -3 0 Z" transform="translate(${fmt(R + 4)} 0)" style="--cryo-gem-delay:${Math.round(armDelay + 980)}ms"></path>`
          );
          parts.push(`<g transform="rotate(${i * 60})">${arm.join('')}</g>`);
        }
        for (let i = 0; i < 6; i += 1) {
          const a1 = (i * 60) * RAD;
          const a2 = ((i + 1) * 60) * RAD;
          const rr = R * 0.27;
          parts.push(drawPath(
            lineD(Math.cos(a1) * rr, Math.sin(a1) * rr, Math.cos(a2) * rr, Math.sin(a2) * rr),
            'cryo-corner__ring', c.delay + 660 + i * 55, 1100
          ));
          const ar = R * 0.58;
          const aS = (i * 60 + 12) * RAD;
          const aE = (i * 60 + 48) * RAD;
          const arcD = `M ${fmt(Math.cos(aS) * ar)} ${fmt(Math.sin(aS) * ar)} A ${fmt(ar)} ${fmt(ar)} 0 0 1 ${fmt(Math.cos(aE) * ar)} ${fmt(Math.sin(aE) * ar)}`;
          parts.push(drawPath(arcD, 'cryo-corner__arc', c.delay + 760 + i * 65, 1000));
        }
        parts.push(
          `<path class="cryo-corner__gem cryo-corner__gem--center" d="M 0 -17 L 4.2 -4.2 L 17 0 L 4.2 4.2 L 0 17 L -4.2 4.2 L -17 0 L -4.2 -4.2 Z" style="--cryo-gem-delay:${Math.round(c.delay + 760)}ms"></path>`
        );
        markup += `<g class="cryo-corner cryo-corner--${c.key}" transform="translate(${c.x} ${c.y})">` +
          fan + `<g transform="rotate(${c.rot})">${parts.join('')}</g></g>`;
      }
      return '<svg class="cryo-corner__svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">' +
        markup + '</svg>';
    }

    function buildCryoSurgeSvg() {
      const A = CRYO_ARMOR;
      const groups = [
        { cls: 'groove', list: A.grooves },
        { cls: 'fine', list: A.fine },
        { cls: 'dim', list: A.dimFine },
        { cls: 'circuit', list: A.circuits },
        { cls: 'neon', list: A.neonCyan },
        { cls: 'neon-blue', list: A.neonBlue },
        { cls: 'pulse', list: A.pulses.map((p) => p.d) },
      ];
      const parts = [];
      let order = 0;
      for (const group of groups) {
        for (const d of group.list) {
          const delay = stretchCryoTime(Math.min(150, Math.round(order * 1.7)));
          parts.push(
            `<g class="cryo-surge__pair cryo-surge__pair--${group.cls}" style="--surge-delay:${delay}ms">` +
              `<path class="cryo-surge__halo" pathLength="100" d="${d}"></path>` +
              `<path class="cryo-surge__core" pathLength="100" d="${d}"></path>` +
            '</g>'
          );
          order += 1;
        }
      }
      const nodes = A.nodes.map((n, i) =>
        `<circle class="cryo-surge__node" cx="${n.x}" cy="${n.y}" r="2.8" style="--surge-delay:${stretchCryoTime(80 + (i * 21) % 340)}ms"></circle>`
      ).join('');
      return '<svg class="mecha-cryo-surge-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">' +
        '<g class="cryo-surge__lines">' + parts.join('') + '</g>' +
        '<g class="cryo-surge__nodes">' + nodes + '</g>' +
        '</svg>';
    }

    function buildEmberEntranceLanesSvg() {
      const rows = [128, 234, 340, 446, 554, 660, 766, 872];
      const lanes = [];
      for (let row = 0; row < rows.length; row += 1) {
        const y = rows[row];
        const turn = Math.abs(y - 500) / Math.sqrt(3);
        const sides = [
          { key: 'l', start: -70, turnX: 786 - turn, endX: 786 },
          { key: 'r', start: 1670, turnX: 814 + turn, endX: 814 },
        ];
        for (const side of sides) {
          const d = `M ${side.start} ${y} H ${side.turnX.toFixed(1)} L ${side.endX} 500`;
          const bed = `M ${side.start} ${y - 5} H ${side.turnX.toFixed(1)} L ${side.endX} 495 ` +
            `M ${side.start} ${y + 5} H ${side.turnX.toFixed(1)} L ${side.endX} 505`;
          lanes.push(
            `<g class="ember-lane ember-lane--${side.key}" style="--row:${row}">` +
              `<path class="ember-lane__bed" d="${bed}"></path>` +
              `<path class="ember-lane__hot" d="${d}"></path>` +
              `<path class="ember-lane__flow ember-lane__flow--glow" d="${d}" pathLength="100"></path>` +
              `<path class="ember-lane__flow ember-lane__flow--core" d="${d}" pathLength="100"></path>` +
            '</g>'
          );
        }
      }
      const hex = (radius) => {
        const pts = [];
        for (let i = 0; i < 6; i += 1) {
          const angle = (Math.PI / 3) * i;
          pts.push(`${(800 + Math.cos(angle) * radius).toFixed(1)},${(500 + Math.sin(angle) * radius).toFixed(1)}`);
        }
        return pts.join(' ');
      };
      const vertices = [0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (Math.PI / 3) * i;
        return `<circle class="ember-core__vertex" cx="${(800 + Math.cos(angle) * 104).toFixed(1)}" cy="${(500 + Math.sin(angle) * 104).toFixed(1)}" r="3.6"></circle>`;
      }).join('');
      let seed = 0x51f15e;
      const next = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const sparks = [];
      for (let i = 0; i < 30; i += 1) {
        const x = (70 + next() * 1460).toFixed(1);
        const y = (90 + next() * 820).toFixed(1);
        const r = (1.1 + next() * 2.1).toFixed(2);
        const delay = Math.round(next() * 2500);
        const duration = Math.round(2300 + next() * 1700);
        sparks.push(`<circle class="ember-spark" cx="${x}" cy="${y}" r="${r}" style="--d:${delay}ms;--t:${duration}ms"></circle>`);
      }
      return '<svg class="mecha-ember-entrance__svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaEmberEntranceCoreAura" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#ffd27a" stop-opacity="0.85"></stop>' +
            '<stop offset="36%" stop-color="#ff8a2e" stop-opacity="0.42"></stop>' +
            '<stop offset="100%" stop-color="#ff6b1f" stop-opacity="0"></stop>' +
          '</radialGradient>' +
          '<linearGradient id="mechaEmberEntranceCore" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#fff3c4"></stop>' +
            '<stop offset="46%" stop-color="#ffc45c"></stop>' +
            '<stop offset="100%" stop-color="#ff7a22"></stop>' +
          '</linearGradient>' +
          '<radialGradient id="mechaEmberEntranceFlash" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#fffbe6" stop-opacity="0.98"></stop>' +
            '<stop offset="30%" stop-color="#ffd166" stop-opacity="0.72"></stop>' +
            '<stop offset="100%" stop-color="#ff7a22" stop-opacity="0"></stop>' +
          '</radialGradient>' +
        '</defs>' +
        `<g class="ember-lanes">${lanes.join('')}</g>` +
        '<g class="ember-core" style="--row:3.5">' +
          '<circle class="ember-core__aura" cx="800" cy="500" r="190" fill="url(#mechaEmberEntranceCoreAura)"></circle>' +
          '<g class="ember-core__sigil">' +
            `<polygon class="ember-core__hex" points="${hex(104)}"></polygon>` +
            `<polygon class="ember-core__hex ember-core__hex--inner" points="${hex(68)}"></polygon>` +
            '<path class="ember-core__spine" d="M800 388V612 M684 500H740 M860 500H916"></path>' +
            '<polygon class="ember-core__diamond" points="800,456 844,500 800,544 756,500"></polygon>' +
            vertices +
          '</g>' +
          '<circle class="ember-core__flash" cx="800" cy="500" r="28" fill="url(#mechaEmberEntranceFlash)"></circle>' +
        '</g>' +
        `<g class="ember-sparks">${sparks.join('')}</g>` +
      '</svg>';
    }

    function buildRheinEntranceDiscSvg() {
      const r2 = (n) => Number(n.toFixed(2));
      const marks = [];
      for (let i = 0; i < 72; i += 1) {
        const a = (Math.PI * 2 * i) / 72;
        const major = i % 6 === 0;
        const r1 = major ? 99 : 107;
        const r2Outer = 115;
        marks.push(
          `<line class="${major ? 'rhein-disc__tick rhein-disc__tick--major' : 'rhein-disc__tick'}" ` +
          `x1="${r2(180 + Math.cos(a) * r1)}" y1="${r2(180 + Math.sin(a) * r1)}" ` +
          `x2="${r2(180 + Math.cos(a) * r2Outer)}" y2="${r2(180 + Math.sin(a) * r2Outer)}"></line>`
        );
      }
      const bolts = [];
      for (let i = 0; i < 18; i += 1) {
        const a = (Math.PI * 2 * i) / 18 + Math.PI / 18;
        const x = r2(180 + Math.cos(a) * 134);
        const y = r2(180 + Math.sin(a) * 134);
        bolts.push(
          `<circle cx="${x}" cy="${y}" r="4.6" fill="#0b0906" fill-opacity="0.88"></circle>` +
          `<circle cx="${x}" cy="${y}" r="3.3" fill="#2a2115" stroke="#f3dfbd" stroke-opacity="0.55" stroke-width="0.9"></circle>` +
          `<circle cx="${x}" cy="${y}" r="1.25" fill="#fff8ea" fill-opacity="0.88"></circle>`
        );
      }
      const jaws = [0, 120, 240].map((deg) =>
        `<g transform="rotate(${deg} 180 180)">` +
          '<path d="M168 33H192L186 50H174Z" fill="url(#mechaRheinDiscGold)" stroke="#0a0806" stroke-width="1.2" stroke-linejoin="round"></path>' +
          '<path d="M176 39H184" stroke="#fffaf0" stroke-opacity="0.82" stroke-width="1" stroke-linecap="round"></path>' +
        '</g>'
      ).join('');
      const spokes = [0, 60, 120, 180, 240, 300].map((deg) =>
        `<g transform="rotate(${deg} 180 180)">` +
          '<path class="rhein-disc__spoke" d="M172 129H188L197 68H163Z"></path>' +
          '<path class="rhein-disc__spoke-edge" d="M174.5 126L168 72"></path>' +
          '<path class="rhein-disc__spoke-gold" d="M178 124V76H182V124Z"></path>' +
        '</g>'
      ).join('');
      return '<svg class="mecha-rhein-entrance__disc-svg" viewBox="0 0 360 360" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="mechaRheinDiscFace" cx="38%" cy="32%" r="78%">' +
            '<stop offset="0%" stop-color="#3a3022"></stop>' +
            '<stop offset="22%" stop-color="#2a2219"></stop>' +
            '<stop offset="55%" stop-color="#1e1811"></stop>' +
            '<stop offset="82%" stop-color="#15110c"></stop>' +
            '<stop offset="100%" stop-color="#0a0806"></stop>' +
          '</radialGradient>' +
          '<linearGradient id="mechaRheinDiscRim" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fff9ec"></stop>' +
            '<stop offset="18%" stop-color="#dcc399"></stop>' +
            '<stop offset="45%" stop-color="#8a6b3b"></stop>' +
            '<stop offset="70%" stop-color="#e6d2ae"></stop>' +
            '<stop offset="100%" stop-color="#fff4dd"></stop>' +
          '</linearGradient>' +
          '<radialGradient id="mechaRheinDiscHub" cx="40%" cy="34%" r="75%">' +
            '<stop offset="0%" stop-color="#5a472d"></stop>' +
            '<stop offset="45%" stop-color="#2e2417"></stop>' +
            '<stop offset="100%" stop-color="#0f0b07"></stop>' +
          '</radialGradient>' +
          '<linearGradient id="mechaRheinDiscSpoke" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#cfb78a"></stop>' +
            '<stop offset="48%" stop-color="#8f7449"></stop>' +
            '<stop offset="100%" stop-color="#43331d"></stop>' +
          '</linearGradient>' +
          '<linearGradient id="mechaRheinDiscGold" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#fffaf0"></stop>' +
            '<stop offset="38%" stop-color="#f0d9ae"></stop>' +
            '<stop offset="72%" stop-color="#b88f52"></stop>' +
            '<stop offset="100%" stop-color="#694a20"></stop>' +
          '</linearGradient>' +
          '<pattern id="mechaRheinDiscBrush" width="6" height="6" patternUnits="userSpaceOnUse">' +
            '<circle cx="1.5" cy="1.5" r="0.55" fill="#fff7e8" fill-opacity="0.13"></circle>' +
            '<path d="M0 0H6M0 3H6" stroke="#fff7e8" stroke-opacity="0.035" stroke-width="0.5"></path>' +
          '</pattern>' +
          '<clipPath id="mechaRheinDiscFaceClip"><circle cx="180" cy="180" r="142"></circle></clipPath>' +
        '</defs>' +
        '<circle cx="180" cy="180" r="158" fill="none" stroke="rgb(250 239 219 / 0.42)" stroke-width="1.4"></circle>' +
        '<circle cx="180" cy="180" r="154" fill="none" stroke="rgb(255 248 234 / 0.3)" stroke-width="1" stroke-dasharray="1 11"></circle>' +
        '<circle cx="180" cy="180" r="152" fill="#090705" fill-opacity="0.9"></circle>' +
        '<circle cx="180" cy="180" r="146" fill="url(#mechaRheinDiscFace)" stroke="url(#mechaRheinDiscRim)" stroke-width="5.5"></circle>' +
        '<g clip-path="url(#mechaRheinDiscFaceClip)">' +
          '<rect x="30" y="30" width="300" height="300" fill="url(#mechaRheinDiscBrush)"></rect>' +
          '<circle cx="180" cy="180" r="118" fill="none" stroke="rgb(255 248 234 / 0.22)" stroke-width="0.9" stroke-dasharray="1 7"></circle>' +
          '<circle cx="180" cy="180" r="136" fill="none" stroke="#0a0806" stroke-opacity="0.72" stroke-width="4"></circle>' +
          '<circle cx="180" cy="180" r="132" fill="none" stroke="#fff4df" stroke-opacity="0.4" stroke-width="1.1"></circle>' +
          '<circle cx="180" cy="180" r="105" fill="none" stroke="#0b0906" stroke-opacity="0.9" stroke-width="4.5"></circle>' +
          '<circle cx="180" cy="180" r="110" fill="none" stroke="#f0dfc3" stroke-opacity="0.44" stroke-width="1.1"></circle>' +
          '<circle cx="180" cy="180" r="61" fill="#0b0906" fill-opacity="0.9" stroke="rgb(244 228 199 / 0.22)" stroke-width="1"></circle>' +
        '</g>' +
        marks.join('') + bolts.join('') +
        '<circle class="rhein-disc__spin-ring" cx="180" cy="180" r="103" fill="none" stroke="#c9b083" stroke-opacity="0.62" stroke-width="2" stroke-dasharray="6 8"></circle>' +
        jaws + spokes +
        '<circle cx="180" cy="180" r="58" fill="none" stroke="rgb(255 247 232 / 0.35)" stroke-width="1" stroke-dasharray="2 5"></circle>' +
        '<circle cx="180" cy="180" r="52" fill="#0b0906" stroke="url(#mechaRheinDiscGold)" stroke-width="2.6"></circle>' +
        '<circle cx="180" cy="180" r="45" fill="url(#mechaRheinDiscHub)" stroke="#080604" stroke-width="1.5"></circle>' +
        '<g class="rhein-disc__monogram">' +
          '<path d="M163 158H183L194 168V177L186 185H178L196 207H176L162 189V179H174L179 175V169H163Z" fill="#080604" fill-opacity="0.86" transform="translate(2 2.5)"></path>' +
          '<path d="M163 158H183L194 168V177L186 185H178L196 207H176L162 189V179H174L179 175V169H163Z" fill="url(#mechaRheinDiscGold)" stroke="#fff2dc" stroke-opacity="0.32" stroke-width="0.7"></path>' +
        '</g>' +
      '</svg>';
    }

    function buildRheinEntranceSparksMarkup() {
      let seed = 0x52484549;
      const next = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const motes = [];
      for (let i = 0; i < 30; i += 1) {
        const x = (4 + next() * 92).toFixed(1);
        const y = (10 + next() * 80).toFixed(1);
        const size = (1.5 + next() * 3.2).toFixed(2);
        const delay = Math.round(180 + next() * 2400);
        const duration = Math.round(1600 + next() * 1900);
        motes.push(`<i style="--x:${x}%;--y:${y}%;--s:${size}px;--d:${delay}ms;--t:${duration}ms"></i>`);
      }
      return motes.join('');
    }

    // AI DREAM // ONEIRIC SYNTHESIS — generated geometry, kept local and
    // deterministic so the inline SVG stays crisp at every window size.
    function buildDreamWallpaperSvg() {
      const VW = 1600;
      const VH = 1000;
      const CX = 800;
      const CY = 500;
      let seed = 0x0a1d4ea3;
      const next = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const f = (n) => Number(n).toFixed(1);
      const petalD = (r0, r1, w) => {
        const c1 = f(r0 + (r1 - r0) * 0.22);
        const c2 = f(r1 - (r1 - r0) * 0.18);
        const w2 = f(w * 0.82);
        return `M0 -${r0} C-${w} -${c1} -${w2} -${c2} 0 -${r1} C${w2} -${c2} ${w} -${c1} 0 -${r0} Z`;
      };
      const waveD = (y, amp, phase = 0) => (
        `M-80 ${f(y + phase)} C 110 ${f(y - amp + phase)} 260 ${f(y + amp + phase)} 430 ${f(y - amp * 0.2 + phase)} ` +
        `S 650 ${f(y + amp * 0.8 + phase)} 820 ${f(y + phase)} S 1030 ${f(y - amp + phase)} 1210 ${f(y + amp * 0.35 + phase)} ` +
        `S 1480 ${f(y - amp * 0.75 + phase)} 1680 ${f(y + phase)}`
      );

      const baseDefs = '<defs>' +
        '<linearGradient id="mechaDreamBg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#070a15"></stop><stop offset="0.38" stop-color="#0d1227"></stop><stop offset="0.7" stop-color="#171634"></stop><stop offset="1" stop-color="#0a0e1f"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaDreamHalo" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#68f5d0" stop-opacity="0.16"></stop><stop offset="0.36" stop-color="#6f7cff" stop-opacity="0.11"></stop><stop offset="0.64" stop-color="#ff7ad4" stop-opacity="0.065"></stop><stop offset="1" stop-color="#080b17" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="mechaDreamHorizon" cx="50%" cy="50%" r="62%">' +
          '<stop offset="0" stop-color="#2b3370" stop-opacity="0.4"></stop><stop offset="0.52" stop-color="#131a3c" stop-opacity="0.16"></stop><stop offset="1" stop-color="#080b17" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<linearGradient id="mechaDreamPetals" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#80fbe2"></stop><stop offset="0.5" stop-color="#ffb892"></stop><stop offset="1" stop-color="#ff92df"></stop>' +
        '</linearGradient>' +
        '<linearGradient id="mechaDreamThin" x1="1" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#c9b8ff"></stop><stop offset="0.55" stop-color="#86f2e2"></stop><stop offset="1" stop-color="#ffb795"></stop>' +
        '</linearGradient>' +
        '<radialGradient id="mechaDreamCoreFx" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#ffffff"></stop><stop offset="0.24" stop-color="#a6fff0"></stop><stop offset="0.5" stop-color="#68f5d0" stop-opacity="0.86"></stop><stop offset="0.78" stop-color="#243568" stop-opacity="0.72"></stop><stop offset="1" stop-color="#0b1124" stop-opacity="0.2"></stop>' +
        '</radialGradient>' +
      '</defs>';

      let base = `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaDreamBg)"></rect>` +
        `<ellipse cx="800" cy="500" rx="760" ry="440" fill="url(#mechaDreamHalo)"></ellipse>` +
        `<ellipse cx="800" cy="635" rx="760" ry="265" fill="url(#mechaDreamHorizon)"></ellipse>`;

      for (const x of [92, 126, 164, 214, 254, 292]) {
        base += `<line class="dream-base__gridline" x1="${x}" y1="148" x2="${x}" y2="852"></line>` +
          `<line class="dream-base__gridline" x1="${VW - x}" y1="148" x2="${VW - x}" y2="852"></line>`;
      }
      base += '<path class="dream-base__gridline" d="M44 122H348M1252 122H1556M44 878H348M1252 878H1556"></path>' +
        '<path class="dream-base__gridline" d="M64 92V930M1536 92V930"></path>';

      const clusters = [
        { pts: [[118, 188], [182, 242], [158, 316], [246, 336], [292, 274], [256, 196]], warm: false },
        { pts: [[1482, 170], [1416, 226], [1438, 312], [1352, 342], [1306, 278], [1342, 190]], warm: true },
        { pts: [[128, 694], [188, 748], [152, 814]], warm: true },
        { pts: [[1474, 706], [1408, 752], [1444, 820]], warm: false },
      ];
      clusters.forEach((cluster, ci) => {
        const points = cluster.pts.map((pt) => pt.join(',')).join(' ');
        base += `<polyline class="dream-base__constellation${cluster.warm ? ' dream-base__constellation--warm' : ''}" points="${points}"></polyline>`;
        if (cluster.pts.length > 4) {
          base += `<path class="dream-base__constellation${cluster.warm ? ' dream-base__constellation--warm' : ''}" d="M${cluster.pts[1][0]} ${cluster.pts[1][1]} L${cluster.pts[4][0]} ${cluster.pts[4][1]} M${cluster.pts[2][0]} ${cluster.pts[2][1]} L${cluster.pts[5][0]} ${cluster.pts[5][1]}"></path>`;
        }
        cluster.pts.forEach((pt, pi) => {
          const dur = (5.5 + next() * 4.5).toFixed(1);
          const delay = (-next() * 7).toFixed(1);
          base += `<circle class="dream-base__node dream-base__twinkle${cluster.warm ? ' dream-base__node--warm' : ''}" cx="${pt[0]}" cy="${pt[1]}" r="${pi % 2 ? 2.6 : 3.4}" style="--dur:${dur}s;--delay:${delay}s"></circle>`;
        });
      });

      let petals = '';
      for (let k = 0; k < 12; k += 1) {
        const len = k % 2 === 0 ? 224 : 204;
        petals += `<g transform="rotate(${k * 30})">` +
          `<path class="dream-base__petal dream-base__petal--long" d="${petalD(96, len, 38)}"></path>` +
          `<path class="dream-base__vein" d="M0 -112 L0 -${len - 16}"></path>` +
          `<path class="dream-base__vein" d="M0 -${Math.round(len * 0.55)} L-11 -${Math.round(len * 0.78)} M0 -${Math.round(len * 0.55)} L11 -${Math.round(len * 0.78)}"></path>` +
        '</g>';
      }
      for (let k = 0; k < 12; k += 1) {
        petals += `<g transform="rotate(${k * 30 + 15})">` +
          `<path class="dream-base__petal dream-base__petal--short" d="${petalD(132, 190, 26)}"></path>` +
          `<path class="dream-base__vein dream-base__vein--warm" d="M0 -140 L0 -182"></path>` +
        '</g>';
      }

      base += `<g transform="translate(${CX} ${CY})">` +
        '<circle class="dream-base__ring" r="72"></circle>' +
        '<circle class="dream-base__ring dream-base__ring--warm" r="126"></circle>' +
        '<circle class="dream-base__ring dream-base__ring--dotted" r="256"></circle>' +
        '<circle class="dream-base__ring dream-base__ring--warm" r="288"></circle>' +
        '<circle class="dream-base__ring dream-base__ring--dotted" r="316"></circle>' +
        petals +
        '<ellipse class="dream-base__orbit dream-base__orbit--dotted" rx="344" ry="132" transform="rotate(-21)"></ellipse>' +
        '<ellipse class="dream-base__orbit dream-base__orbit--warm" rx="310" ry="182" transform="rotate(34)"></ellipse>' +
        '<ellipse class="dream-base__orbit dream-base__orbit--rose" rx="372" ry="106" transform="rotate(9)"></ellipse>' +
        '<circle class="dream-base__node" cx="0" cy="-364" r="4.2"></circle>' +
        '<circle class="dream-base__node dream-base__node--warm" cx="0" cy="364" r="4.2"></circle>' +
        '<path class="dream-base__constellation" d="M-364 0 L-336 22 L-308 0M308 0 L336 -22 L364 0"></path>' +
      '</g>';

      const shardShapes = [
        '0,-14 10,-4 7,12 -6,14 -11,1',
        '0,-10 9,-3 7,9 -8,8 -9,-3',
        '0,-12 11,2 -4,12 -10,3',
      ];
      for (let i = 0; i < 22; i += 1) {
        const ang = (i * 137.5 + 18) * Math.PI / 180;
        const rad = 270 + next() * 150;
        const x = CX + Math.cos(ang) * rad * 1.16;
        const y = CY + Math.sin(ang) * rad * 0.77;
        const size = (0.76 + next() * 0.84).toFixed(2);
        const rot = (next() * 120 - 60).toFixed(1);
        const cls = ['', ' dream-base__shard--warm', ' dream-base__shard--rose'][i % 3];
        base += `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${size})"><polygon class="dream-base__shard${cls}" points="${shardShapes[i % 3]}"></polygon></g>`;
      }

      base += '<text class="dream-base__label" x="64" y="48">AI DREAM // ONEIRIC SYNTHESIS</text>' +
        '<text class="dream-base__label dream-base__label--dim" x="64" y="74">COGNITIVE FIELD // V4.07</text>' +
        '<text class="dream-base__label dream-base__label--warm" x="1536" y="48" text-anchor="end">NEURAL IRIS // 07</text>' +
        '<text class="dream-base__label dream-base__label--dim" x="1536" y="74" text-anchor="end">SYNTHESIS ACTIVE // DREAM CORE</text>' +
        '<text class="dream-base__label dream-base__label--dim" x="64" y="950">REM // MEMORY CONSOLIDATION</text>' +
        '<text class="dream-base__label dream-base__label--dim" x="1536" y="950" text-anchor="end">DREAMSTATE // STABLE</text>' +
        '<text class="dream-base__code" x="800" y="962" text-anchor="middle">DEEP DREAM // THETA OSCILLATION // 7.2s</text>';

      const baseSvg = `<svg class="mecha-dream-svg mecha-dream-svg--base" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${baseDefs}${base}</svg>`;

      let fx = '';
      const ribbons = [
        { y: 196, amp: 42, ph: 8, cls: 'a', dur: '17s', delay: '-2s', dx: '32px', dy: '-18px', flows: [['mint', '6 94', '8.5s', '-1s', 2.8], ['white', '1.4 98.6', '5.6s', '-3s', 2.1]] },
        { y: 798, amp: -46, ph: -12, cls: 'b', dur: '20s', delay: '-6s', dx: '-28px', dy: '14px', flows: [['rose', '5 95', '9.5s', '-2.4s', 2.8], ['white', '1.2 98.8', '6.3s', '-4.1s', 2.0]] },
        { y: 312, amp: 30, ph: 18, cls: 'c', dur: '15s', delay: '-4s', dx: '24px', dy: '12px', flows: [['peach', '4 96', '7.6s', '-1.7s', 2.6], ['mint', '1.2 98.8', '5.1s', '-2.9s', 1.9]] },
        { y: 676, amp: 32, ph: -8, cls: 'a', dur: '19s', delay: '-8s', dx: '-22px', dy: '-14px', flows: [['white', '3 97', '9s', '-5s', 2.2], ['peach', '1.6 98.4', '6.8s', '-1.2s', 2.1]] },
      ];
      ribbons.forEach((rib) => {
        const d = waveD(rib.y, rib.amp, rib.ph);
        fx += `<g transform="translate(0 0)"><g class="dream-ribbon dream-ribbon--${rib.cls} dream-ribbon__drift" style="--drift:${rib.dur};--drift-delay:${rib.delay};--drift-x:${rib.dx};--drift-y:${rib.dy}">` +
          `<path class="dream-ribbon__halo" d="${d}"></path><path class="dream-ribbon__base" d="${d}"></path>`;
        rib.flows.forEach((flow) => {
          fx += `<path class="dream-fx__flow dream-fx__flow--${flow[0]}" d="${d}" pathLength="100" style="stroke-dasharray:${flow[1]};--dur:${flow[2]};--delay:${flow[3]};stroke-width:${flow[4]}"></path>`;
        });
        fx += '</g></g>';
      });

      fx += `<g transform="translate(${CX} ${CY})">` +
        '<g class="dream-rosette__spin dream-rosette__spin--orbit-a"><g transform="rotate(-22)">' +
          '<ellipse class="dream-rosette__orbit dream-rosette__orbit--dotted" rx="342" ry="128"></ellipse>' +
          '<circle class="dream-rosette__bead" cx="342" cy="0" r="4.2"></circle>' +
          '<circle class="dream-rosette__bead dream-rosette__bead--warm" cx="-342" cy="0" r="3.2"></circle>' +
          '<circle class="dream-rosette__bead dream-rosette__bead--rose" cx="0" cy="-128" r="3.4"></circle>' +
        '</g></g>' +
        '<g class="dream-rosette__spin dream-rosette__spin--orbit-b"><g transform="rotate(34)">' +
          '<ellipse class="dream-rosette__orbit dream-rosette__orbit--warm" rx="308" ry="176"></ellipse>' +
          '<circle class="dream-rosette__bead dream-rosette__bead--warm" cx="308" cy="0" r="3.8"></circle>' +
          '<circle class="dream-rosette__bead dream-rosette__bead--hollow" cx="-308" cy="0" r="4.8"></circle>' +
          '<circle class="dream-rosette__bead dream-rosette__bead--rose" cx="0" cy="176" r="3.2"></circle>' +
        '</g></g>';

      fx += '<g class="dream-rosette__spin dream-rosette__spin--outer">';
      for (let k = 0; k < 12; k += 1) {
        const len = k % 2 ? 214 : 232;
        const w = k % 2 ? 34 : 39;
        fx += `<g transform="rotate(${k * 30})">` +
          `<path class="dream-rosette__petal" d="${petalD(96, len, w)}"></path>` +
          `<path class="dream-rosette__filament" d="M0 -${len - 30} L0 -112"></path>` +
          `<path class="dream-rosette__filament" d="M0 -${Math.round(len * 0.58)} L-10 -${Math.round(len * 0.8)} M0 -${Math.round(len * 0.58)} L10 -${Math.round(len * 0.8)}"></path>` +
          `<circle class="dream-rosette__bead" cx="0" cy="-${len + 10}" r="${k % 2 ? 3.1 : 4.2}"></circle>` +
        '</g>';
      }
      fx += '</g>';
      fx += '<g class="dream-rosette__spin dream-rosette__spin--mid">';
      for (let k = 0; k < 8; k += 1) {
        fx += `<g transform="rotate(${k * 45 + 22.5})">` +
          `<path class="dream-rosette__petal dream-rosette__petal--mid" d="${petalD(78, 174, 30)}"></path>` +
          `<path class="dream-rosette__filament dream-rosette__filament--warm" d="M0 -${k % 2 ? 150 : 162} L0 -96"></path>` +
          `<circle class="dream-rosette__bead dream-rosette__bead--warm" cx="0" cy="-184" r="3.4"></circle>` +
        '</g>';
      }
      fx += '</g>';
      fx += '<g class="dream-rosette__spin dream-rosette__spin--inner">';
      for (let k = 0; k < 6; k += 1) {
        fx += `<g transform="rotate(${k * 60})">` +
          `<path class="dream-rosette__petal dream-rosette__petal--inner" d="${petalD(52, 128, 24)}"></path>` +
          `<path class="dream-rosette__filament dream-rosette__filament--rose" d="M0 -112 L0 -68"></path>` +
          `<circle class="dream-rosette__bead dream-rosette__bead--rose" cx="0" cy="-138" r="3.2"></circle>` +
        '</g>';
      }
      fx += '</g>' +
        '<circle class="dream-rosette__orbit dream-rosette__orbit--rose" r="264" fill="none"></circle>' +
        '<circle class="dream-rosette__orbit dream-rosette__orbit--dotted" r="246" fill="none"></circle>' +
        '<g><circle class="dream-rosette__core" r="62" fill="url(#mechaDreamCoreFx)"></circle>' +
          '<g transform="rotate(-18)"><ellipse class="dream-rosette__pupil" rx="35" ry="17"></ellipse>' +
          '<ellipse class="dream-rosette__aperture" rx="5.5" ry="24"></ellipse>' +
          '<circle cx="-14" cy="-6" r="2.6" fill="#eafffb" opacity="0.9"></circle></g></g>';

      for (let k = 0; k < 10; k += 1) {
        const ang = (k * 36 + 13) * Math.PI / 180;
        const rad = 150 + (k % 3) * 52;
        const x = f(Math.cos(ang) * rad);
        const y = f(Math.sin(ang) * rad);
        const fill = ['#c8fff3', '#ffd9bd', '#ffd0f0'][k % 3];
        fx += `<circle class="dream-rosette__spark" cx="${x}" cy="${y}" r="${(2.2 + (k % 3) * 0.7).toFixed(1)}" fill="${fill}" style="--delay:-${(k * 0.37).toFixed(2)}s"></circle>`;
      }

      for (let i = 0; i < 26; i += 1) {
        const ang = next() * Math.PI * 2;
        const rad = 170 + next() * 250;
        const x = CX + Math.cos(ang) * rad * 1.08;
        const y = CY + Math.sin(ang) * rad * 0.74;
        const deg = (next() * 360).toFixed(0);
        const shape = i % 2 === 0 ? '0,-10 8,-2 5,9 -6,7 -8,-2' : '0,-7 7,0 0,8 -7,0';
        const cls = ['dream-fx__shard--mint', 'dream-fx__shard--peach', 'dream-fx__shard--rose'][i % 3];
        const dur = (13 + next() * 11).toFixed(1);
        const delay = (-next() * 20).toFixed(1);
        const dx = Math.round(next() * 64 - 32);
        const dy = Math.round(next() * 64 - 32);
        const rot = Math.round(next() * 100 - 50);
        fx += `<g transform="translate(${f(x)} ${f(y)}) rotate(${deg})"><polygon class="dream-fx__shard ${cls}" points="${shape}" style="--dur:${dur}s;--delay:${delay}s;--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg"></polygon></g>`;
      }
      for (let i = 0; i < 54; i += 1) {
        const x = f(44 + next() * (VW - 88));
        const y = f(96 + next() * (VH - 180));
        const r = (0.8 + next() * 1.9).toFixed(2);
        const fill = ['#d5fff6', '#a2fff0', '#ffd2b3', '#ffc4ef'][i % 4];
        const dur = (11 + next() * 10).toFixed(1);
        const delay = (-next() * 16).toFixed(1);
        const dx = Math.round(next() * 52 - 26);
        fx += `<circle class="dream-fx__mote" cx="${x}" cy="${y}" r="${r}" fill="${fill}" style="--dur:${dur}s;--delay:${delay}s;--dx:${dx}px"></circle>`;
      }

      const eegPath = (baseY, phase) => {
        let d = `M60 ${f(baseY)}`;
        for (let i = 1; i <= 38; i += 1) {
          const x = 60 + i * 39;
          const spike = i % 9 === 4 ? -24 : (i % 9 === 5 ? 15 : 0);
          const y = baseY + Math.sin(i * 0.9 + phase) * 6 + Math.sin(i * 2.1 + phase) * 2.6 + spike;
          d += ` L${x} ${f(y)}`;
        }
        return d;
      };
      fx += `<path class="dream-fx__eeg dream-fx__eeg--mint" d="${eegPath(112, 0.3)}" pathLength="100" style="--dur:10s;--delay:-2s"></path>` +
        `<path class="dream-fx__eeg dream-fx__eeg--warm" d="${eegPath(888, 2.1)}" pathLength="100" style="--dur:12s;--delay:-4s"></path>`;
      for (let i = 0; i < 26; i += 1) {
        const x = i < 13 ? 72 + i * 34 : 1124 + (i - 13) * 34;
        const cls = ['dream-fx__rain--mint', 'dream-fx__rain--rose', 'dream-fx__rain--warm'][i % 3];
        const dur = (6.5 + next() * 7).toFixed(1);
        const delay = (-next() * 12).toFixed(1);
        fx += `<line class="dream-fx__rain ${cls}" x1="${x}" y1="24" x2="${x}" y2="976" pathLength="100" style="--dur:${dur}s;--delay:${delay}s"></line>`;
      }
      fx += '</g>';

      const fxSvg = `<svg class="mecha-dream-svg mecha-dream-svg--fx" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>` +
        '<radialGradient id="mechaDreamCoreFx" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#ffffff"></stop><stop offset="0.24" stop-color="#a6fff0"></stop><stop offset="0.5" stop-color="#68f5d0" stop-opacity="0.86"></stop><stop offset="0.78" stop-color="#243568" stop-opacity="0.72"></stop><stop offset="1" stop-color="#0b1124" stop-opacity="0.2"></stop>' +
        '</radialGradient>' +
      `</defs>${fx}</svg>`;
      return baseSvg + fxSvg;
    }

    function buildDreamBreathIrisSvg() {
      const petal = (r0, r1, w) => {
        const c1 = r0 + (r1 - r0) * 0.22;
        const c2 = r1 - (r1 - r0) * 0.18;
        return `M0 -${r0} C-${w} -${c1.toFixed(1)} -${(w * 0.82).toFixed(1)} -${c2.toFixed(1)} 0 -${r1} C${(w * 0.82).toFixed(1)} -${c2.toFixed(1)} ${w} -${c1.toFixed(1)} 0 -${r0} Z`;
      };
      let petalsBack = '';
      let petalsFront = '';
      for (let k = 0; k < 6; k += 1) {
        petalsBack += `<g transform="translate(90 92) rotate(${k * 60 + 30})"><path class="dream-iris__petal dream-iris__petal--back" d="${petal(8, 39, 8)}"></path></g>`;
        petalsFront += `<g transform="translate(90 92) rotate(${k * 60})"><path class="dream-iris__petal" d="${petal(13, 62, 17)}"></path>` +
          `<path d="M0 -22 L0 -52" fill="none" stroke="rgb(255 255 255 / 0.46)" stroke-width="0.8" stroke-linecap="round"></path></g>`;
      }
      const stars = [
        [90, 38, 2.2, ''], [132, 56, 1.7, ' dream-iris__star--warm'], [144, 92, 2.3, ' dream-iris__star--rose'],
        [133, 129, 1.8, ' dream-iris__star--warm'], [90, 148, 2.1, ''], [48, 128, 1.7, ' dream-iris__star--rose'],
        [36, 92, 2.2, ' dream-iris__star--warm'], [48, 56, 1.6, ''],
      ];
      const starMarkup = stars.map((star, i) => `<circle class="dream-iris__star${star[3]}" cx="${star[0]}" cy="${star[1]}" r="${star[2]}" style="animation-delay:-${(i * 0.37).toFixed(2)}s"></circle>`).join('');
      return '<svg viewBox="0 0 180 184" aria-hidden="true" focusable="false">' +
        '<defs>' +
          '<radialGradient id="mechaDreamIrisHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#68f5d0" stop-opacity="0.24"></stop><stop offset="0.55" stop-color="#ffae7a" stop-opacity="0.1"></stop><stop offset="1" stop-color="#ff7ad4" stop-opacity="0"></stop></radialGradient>' +
          '<radialGradient id="mechaDreamIrisAura" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e8fffa" stop-opacity="0.94"></stop><stop offset="0.28" stop-color="#68f5d0" stop-opacity="0.64"></stop><stop offset="0.58" stop-color="#ffae7a" stop-opacity="0.25"></stop><stop offset="0.82" stop-color="#ff7ad4" stop-opacity="0.1"></stop><stop offset="1" stop-color="#080b17" stop-opacity="0"></stop></radialGradient>' +
          '<linearGradient id="mechaDreamIrisPetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fffb"></stop><stop offset="0.48" stop-color="#68f5d0"></stop><stop offset="1" stop-color="#ffae7a"></stop></linearGradient>' +
          '<radialGradient id="mechaDreamIrisPupil" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#ffffff"></stop><stop offset="0.42" stop-color="#a0fdec"></stop><stop offset="0.8" stop-color="#1d3054"></stop><stop offset="1" stop-color="#0a1224"></stop></radialGradient>' +
        '</defs>' +
        '<circle class="dream-iris__halo" cx="90" cy="92" r="88"></circle>' +
        '<circle class="dream-iris__aura" cx="90" cy="92" r="73" fill="url(#mechaDreamIrisAura)"></circle>' +
        '<circle class="dream-iris__ring dream-iris__ring--warm" cx="90" cy="92" r="60"></circle>' +
        '<circle class="dream-iris__ring dream-iris__ring--dotted" cx="90" cy="92" r="45"></circle>' +
        petalsBack +
        '<g transform="translate(90 92)"><circle class="dream-iris__orbit dream-iris__orbit--a" r="66" fill="none"></circle><circle class="dream-iris__orbit dream-iris__orbit--b" r="52" fill="none"></circle></g>' +
        petalsFront +
        '<circle class="dream-iris__pupil" cx="90" cy="92" r="15"></circle>' +
        '<circle cx="90" cy="92" r="5.6" fill="#effffb" opacity="0.92"></circle>' +
        '<ellipse cx="90" cy="92" rx="1.3" ry="27" fill="rgb(8 15 34 / 0.58)"></ellipse>' +
        starMarkup +
      '</svg>';
    }

    function buildDreamEntranceAuroraSvg() {
      const VW = 1600;
      const VH = 1000;
      const f = (n) => Number(n).toFixed(1);
      const waveD = (y, amp, phase = 0) => (
        `M-80 ${f(y + phase)} C 110 ${f(y - amp + phase)} 260 ${f(y + amp + phase)} 430 ${f(y - amp * 0.2 + phase)} ` +
        `S 650 ${f(y + amp * 0.8 + phase)} 820 ${f(y + phase)} S 1030 ${f(y - amp + phase)} 1210 ${f(y + amp * 0.35 + phase)} ` +
        `S 1480 ${f(y - amp * 0.75 + phase)} 1680 ${f(y + phase)}`
      );
      const bands = [
        { y: 156, amp: 68, ph: 14, cls: 'a', dur: '12s', delay: '-2s', dx: '-26px', dy: '14px', flows: [['mint', '3 97', '7.5s', '-1s', 3.2], ['white', '1 99', '5.2s', '-2.7s', 2.2]] },
        { y: 846, amp: -72, ph: -8, cls: 'b', dur: '14s', delay: '-5s', dx: '24px', dy: '-14px', flows: [['rose', '3 97', '8.4s', '-2.2s', 3.1], ['white', '0.9 99.1', '6.1s', '-4.3s', 2.1]] },
        { y: 304, amp: 46, ph: 22, cls: 'c', dur: '10s', delay: '-3s', dx: '20px', dy: '12px', flows: [['peach', '2.6 97.4', '6.8s', '-1.6s', 2.8], ['white', '0.9 99.1', '4.8s', '-2.3s', 2.0]] },
        { y: 690, amp: 48, ph: -16, cls: 'd', dur: '13s', delay: '-7s', dx: '-22px', dy: '-12px', flows: [['rose', '2.2 97.8', '8.8s', '-4.5s', 2.6], ['mint', '1 99', '6.4s', '-1.1s', 2.1]] },
        { y: 232, amp: 30, ph: 4, cls: 'a', dur: '15s', delay: '-6s', dx: '18px', dy: '10px', flows: [['mint', '1.5 98.5', '9.3s', '-5.2s', 2.2]] },
        { y: 782, amp: 34, ph: 10, cls: 'c', dur: '16s', delay: '-4s', dx: '-18px', dy: '-10px', flows: [['peach', '1.5 98.5', '8.1s', '-3.4s', 2.2]] },
      ];
      let body = '';
      bands.forEach((band) => {
        const d = waveD(band.y, band.amp, band.ph);
        body += `<g transform="translate(0 0)"><g class="dream-ea__drift" style="--drift:${band.dur};--drift-delay:${band.delay};--drift-x:${band.dx};--drift-y:${band.dy}">` +
          `<path class="dream-ea__band dream-ea__band--${band.cls}" d="${d}"></path>`;
        band.flows.forEach((flow) => {
          body += `<path class="dream-ea__stream dream-ea__stream--${flow[0]}" d="${d}" pathLength="100" style="stroke-dasharray:${flow[1]};--dur:${flow[2]};--delay:${flow[3]};stroke-width:${flow[4]}"></path>`;
        });
        body += '</g></g>';
      });
      return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
    }

    function buildDreamEntranceRainSvg() {
      const VW = 1600;
      const VH = 1000;
      let body = '';
      let seed = 0x0d4ea3;
      const next = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 34; i += 1) {
        const x = 24 + i * 47 + (i % 3) * 6;
        const cls = ['dream-ea__stream--mint', 'dream-ea__stream--rose', 'dream-ea__stream--peach'][i % 3];
        const dur = (4.6 + next() * 5.4).toFixed(1);
        const delay = (-next() * 10).toFixed(1);
        body += `<line class="dream-fx__rain ${cls}" x1="${x}" y1="-24" x2="${x}" y2="${VH + 24}" pathLength="100" style="--dur:${dur}s;--delay:${delay}s;stroke-width:${(0.8 + next() * 0.9).toFixed(1)}"></line>`;
      }
      return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
    }

    function buildDreamEntranceRosetteSvg() {
      const C = 500;
      const petalD = (r0, r1, w) => {
        const c1 = (r0 + (r1 - r0) * 0.22).toFixed(1);
        const c2 = (r1 - (r1 - r0) * 0.18).toFixed(1);
        const w2 = (w * 0.82).toFixed(1);
        return `M0 -${r0} C-${w} -${c1} -${w2} -${c2} 0 -${r1} C${w2} -${c2} ${w} -${c1} 0 -${r0} Z`;
      };
      const defs = '<defs>' +
        '<radialGradient id="mechaDreamPortalIris" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6d8ae0" stop-opacity="0.96"></stop><stop offset="0.45" stop-color="#2a3b7b" stop-opacity="0.96"></stop><stop offset="0.8" stop-color="#151c48" stop-opacity="0.98"></stop><stop offset="1" stop-color="#090d22"></stop></radialGradient>' +
        '<radialGradient id="mechaDreamPortalCore" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff"></stop><stop offset="0.2" stop-color="#c2fff4"></stop><stop offset="0.48" stop-color="#68f5d0" stop-opacity="0.94"></stop><stop offset="0.76" stop-color="#ffae7a" stop-opacity="0.36"></stop><stop offset="1" stop-color="#ff7ad4" stop-opacity="0"></stop></radialGradient>' +
        '<linearGradient id="mechaDreamPortalPetals" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9bffeb"></stop><stop offset="0.5" stop-color="#ffbd98"></stop><stop offset="1" stop-color="#ff98e2"></stop></linearGradient>' +
      '</defs>';
      let body = `<circle cx="${C}" cy="${C}" r="492" fill="rgb(104 245 208 / 0.028)"></circle>` +
        `<circle class="dream-portal__ring dream-portal__ring--dotted" cx="${C}" cy="${C}" r="484"></circle>` +
        `<circle class="dream-portal__ring" cx="${C}" cy="${C}" r="462"></circle>` +
        `<circle class="dream-portal__ring dream-portal__ring--rose" cx="${C}" cy="${C}" r="426"></circle>` +
        `<ellipse class="dream-base__orbit dream-base__orbit--dotted" cx="${C}" cy="${C}" rx="474" ry="182" transform="rotate(-24 ${C} ${C})"></ellipse>` +
        `<ellipse class="dream-portal__ring dream-portal__ring--warm" cx="${C}" cy="${C}" rx="452" ry="218" transform="rotate(33 ${C} ${C})"></ellipse>`;
      body += `<g transform="translate(${C} ${C})">`;
      body += '<g class="dream-portal__spin dream-portal__spin--outer">';
      for (let k = 0; k < 24; k += 1) {
        const len = k % 2 === 0 ? 444 : 420;
        const w = k % 2 === 0 ? 46 : 36;
        body += `<g transform="rotate(${k * 15})"><path class="dream-portal__petal" d="${petalD(252, len, w)}"></path>` +
          `<path class="dream-portal__vein" d="M0 -${len - 30} L0 -276"></path>` +
          `<path class="dream-portal__vein" d="M0 -${Math.round(len * 0.58)} L-10 -${Math.round(len * 0.79)} M0 -${Math.round(len * 0.58)} L10 -${Math.round(len * 0.79)}"></path>` +
          `<circle cx="0" cy="-${len + 10}" r="${k % 2 ? 3.2 : 4.8}" fill="${k % 3 === 0 ? '#ffd7bb' : (k % 3 === 1 ? '#bafff0' : '#ffc9ef')}"></circle></g>`;
      }
      body += '</g>';
      body += '<g class="dream-portal__spin dream-portal__spin--mid">';
      for (let k = 0; k < 12; k += 1) {
        body += `<g transform="rotate(${k * 30 + 15})"><path class="dream-portal__petal dream-portal__petal--mid" d="${petalD(154, 326, 58)}"></path>` +
          `<path class="dream-portal__vein" d="M0 -302 L0 -182"></path>` +
          `<circle cx="0" cy="-338" r="4.4" fill="#ffe0c8"></circle></g>`;
      }
      body += '</g>';
      body += '<g class="dream-portal__spin dream-portal__spin--inner">';
      for (let k = 0; k < 8; k += 1) {
        body += `<g transform="rotate(${k * 45 + 22.5})"><path class="dream-portal__petal dream-portal__petal--inner" d="${petalD(102, 242, 44)}"></path>` +
          `<path class="dream-portal__vein" d="M0 -222 L0 -124"></path>` +
          `<circle cx="0" cy="-252" r="3.8" fill="#ffd1f1"></circle></g>`;
      }
      body += '</g>';
      body += '<circle class="dream-portal__ring dream-portal__ring--warm" r="356"></circle>' +
        '<circle class="dream-portal__ring dream-portal__ring--dotted" r="332"></circle>' +
        '<circle class="dream-portal__ring dream-portal__ring--rose" r="148"></circle>' +
        '<circle class="dream-portal__ring dream-portal__ring--dotted" r="126"></circle>';
      body += '<g>' +
        '<circle class="dream-portal__iris" r="108" stroke="#d9fff8" stroke-width="2" fill="url(#mechaDreamPortalIris)"></circle>' +
        '<circle class="dream-portal__ring dream-portal__ring--dotted" r="88"></circle>' +
        '<path class="dream-portal__lash" d="M418 500 Q500 430 582 500 Q500 570 418 500 Z" fill="rgb(6 11 26 / 0.72)"></path>' +
        '<circle class="dream-portal__core" r="58" fill="url(#mechaDreamPortalCore)"></circle>' +
        '<ellipse class="dream-portal__slit" rx="9" ry="52"></ellipse>' +
        '<circle cx="-14" cy="-12" r="4" fill="#ffffff" opacity="0.9"></circle>' +
        '<path class="dream-portal__lash" d="M438 470 L418 450 M562 470 L582 450 M438 530 L418 550 M562 530 L582 550 M396 500 H350 M604 500 H650 M500 390 V358 M500 610 V642"></path>' +
      '</g>';
      body += '</g>';
      return `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
    }

    // FUTURE // ORBITAL AEGIS BOOT: a bright white-cyan holo bay where an
    // orbital gantry unfolds around the compiling AEGIS core head.
    function buildFutureEntranceSceneSvg() {
      const VW = 1600, VH = 1000, CX = 800, CY = 500;
      const f = (v) => Number(v).toFixed(1);
      const rad = (a) => (a * Math.PI) / 180;
      const pt = (r, a) => [CX + Math.cos(rad(a)) * r, CY + Math.sin(rad(a)) * r];
      let grid = '';
      for (let i = 0; i < 11; i++) {
        const y = 170 + i * 66;
        grid += `<line class="future-es__gridline" x1="0" y1="${y}" x2="${VW}" y2="${y}"></line>`;
      }
      for (let i = 0; i < 17; i++) {
        const x = 160 + i * 80;
        grid += `<line class="future-es__gridline" x1="${x}" y1="0" x2="${x}" y2="${VH}"></line>`;
      }
      let hull = '';
      for (let i = 0; i < 16; i++) {
        const y = 208 + i * 39;
        const w = 8 + (i % 4) * 5;
        hull += `<line class="future-es__hudtick" x1="86" y1="${y}" x2="${86 + w}" y2="${y}"></line>` +
          `<line class="future-es__hudtick" x1="${1514 - w}" y1="${y}" x2="1514" y2="${y}"></line>`;
      }
      let ticks = '';
      let nodes = '';
      for (let i = 0; i < 72; i++) {
        const a = i * 5;
        const major = i % 6 === 0;
        const inner = 398 - (major ? 22 : i % 3 === 0 ? 11 : 5);
        const [x1, y1] = pt(398, a);
        const [x2, y2] = pt(inner, a);
        ticks += `<line class="future-es__tick${major ? ' future-es__tick--major' : ''}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"></line>`;
        if (major || i % 9 === 0) {
          const [nx, ny] = pt(358, a);
          const cls = i % 18 === 0 ? 'future-es__node future-es__node--hot' : i % 9 === 0 ? 'future-es__node future-es__node--cyan' : 'future-es__node';
          nodes += `<circle class="${cls}" cx="${f(nx)}" cy="${f(ny)}" r="${i % 18 === 0 ? 5.4 : i % 9 === 0 ? 4.2 : 3.2}"></circle>`;
        }
      }
      let motes = '';
      let seed = 20261228;
      const rng = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = 0; i < 30; i++) {
        const x = 124 + rng() * 1352;
        const y = 100 + rng() * 800;
        const r = 1.6 + rng() * 2.6;
        const kind = i % 5 === 0 ? ' future-es__mote--hot' : i % 3 === 0 ? ' future-es__mote--cyan' : '';
        motes += `<circle class="future-es__mote${kind}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" style="--dur:${(2.2 + rng() * 2.8).toFixed(1)}s;--delay:-${(rng() * 4).toFixed(1)}s"></circle>`;
      }
      const rails = `<g>` +
        `<line class="future-es__rail" x1="122" y1="144" x2="122" y2="858"></line>` +
        `<line class="future-es__rail" x1="136" y1="196" x2="136" y2="806"></line>` +
        `<line class="future-es__rail" x1="1478" y1="144" x2="1478" y2="858"></line>` +
        `<line class="future-es__rail" x1="1464" y1="196" x2="1464" y2="806"></line>` +
        `<line class="future-es__rail-hot" x1="150" y1="252" x2="150" y2="388"></line>` +
        `<line class="future-es__rail-hot" x1="1450" y1="612" x2="1450" y2="748"></line>` +
        `<path class="future-es__bracket" d="M60 128V60H128M1472 60H1540V128M60 872V940H128M1472 940H1540V872"></path>` +
        `<path class="future-es__bracket" d="M338 500H150 M1262 500H1450 M800 192V124 M800 808V876"></path>` +
      `</g>`;
      const orbit = `<g class="future-es__orbit">` +
        `<circle class="future-es__ring future-es__ring--outer" cx="800" cy="500" r="398"></circle>` +
        `<circle class="future-es__ring future-es__ring--fine" cx="800" cy="500" r="374"></circle>` +
        `<circle class="future-es__ring future-es__ring--mid" cx="800" cy="500" r="322"></circle>` +
        `<circle class="future-es__ring future-es__ring--hot" cx="800" cy="500" r="290"></circle>` +
        `<circle class="future-es__ring future-es__ring--inner" cx="800" cy="500" r="252"></circle>` +
        `<circle class="future-es__diamond" cx="800" cy="500" r="214"></circle>` +
        `<path class="future-es__bracket" d="M282 340 A556 556 0 0 1 446 208 M1318 340 A556 556 0 0 0 1154 208 M282 660 A556 556 0 0 0 446 792 M1318 660 A556 556 0 0 1 1154 792"></path>` +
        `<path class="future-es__sweep" d="M410 500H1190M800 150V850"></path>` +
        ticks + nodes +
      `</g>`;
      const head = `<g transform="translate(800 500)">` +
        `<g class="future-es__head">` +
          `<circle class="future-es__pulse" r="164"></circle>` +
          `<circle class="future-es__head-halo" r="228"></circle>` +
          `<polygon class="future-es__shield" points="0,-198 146,-122 192,-6 138,120 0,204 -138,120 -192,-6 -146,-122"></polygon>` +
          `<g class="future-es__skull">` +
            `<g class="future-es__antenna"><path d="M0 -112L0 -148"></path><path d="M-24 -110L-40 -142"></path><path d="M24 -110L40 -142"></path></g>` +
            `<path class="future-es__fins" d="M-90 -14L-132 -46L-112 28L-78 38Z M90 -14L132 -46L112 28L78 38Z M-52 54L-76 78L-46 108L-40 96Z M52 54L76 78L46 108L40 96Z"></path>` +
            `<path class="future-es__shell" d="M0 -116L42 -92L64 -50L90 -14L78 38L52 54L40 96L18 118L0 100L-18 118L-40 96L-52 54L-78 38L-90 -14L-64 -50L-42 -92Z" fill="url(#mechaFeShell)" stroke="#0062e6" stroke-width="6" stroke-linejoin="round"></path>` +
            `<path d="M0 -92L26 -76L36 -36L0 -18L-36 -36L-26 -76Z" fill="#f4fbff" stroke="#009fd8" stroke-width="4" stroke-linejoin="round"></path>` +
            `<path d="M0 -72L12 -54L0 -36L-12 -54Z" fill="#008fe0"></path>` +
            `<path d="M-66 -54L-38 -78 M66 -54L38 -78 M-68 42L-46 82 M68 42L46 82" fill="none" stroke="#4a9eea" stroke-width="3" stroke-linecap="round"></path>` +
            `<path class="future-es__visor" d="M-70 -10L-36 0L-12 8L0 24L12 8L36 0L70 -10L58 28L34 38L16 50L0 40L-16 50L-34 38L-58 28Z" fill="#072c60" stroke="#009fd8" stroke-width="3" stroke-linejoin="round"></path>` +
            `<g class="future-es__eyes"><path d="M-48 1L-18 8L-22 20L-44 13Z"></path><path d="M48 1L18 8L22 20L44 13Z"></path></g>` +
            `<path d="M-26 56L0 66L26 56L18 86L0 98L-18 86Z" fill="#e8f6ff" stroke="#0062e6" stroke-width="4" stroke-linejoin="round"></path>` +
            `<path d="M-12 68L0 74L12 68 M-10 80L0 85L10 80" fill="none" stroke="#00a3e0" stroke-width="2.4" stroke-linecap="round"></path>` +
            `<circle cx="-84" cy="-4" r="8" fill="#e6f5ff" stroke="#0062e6" stroke-width="3"></circle>` +
            `<circle cx="84" cy="-4" r="8" fill="#e6f5ff" stroke="#0062e6" stroke-width="3"></circle>` +
            `<circle cx="-70" cy="38" r="3" fill="#009fd8"></circle><circle cx="70" cy="38" r="3" fill="#009fd8"></circle>` +
          `</g>` +
          `<line class="future-es__scan" x1="-170" y1="-136" x2="170" y2="-136"></line>` +
        `</g>` +
      `</g>`;
      const labels = `<g>` +
        `<text class="future-es__label" x="108" y="92">AEGIS CORE // ORBITAL FRAME MK.V</text>` +
        `<text class="future-es__label" x="1492" y="92" text-anchor="end">HOLO BUS // SYNC 98.6%</text>` +
        `<text class="future-es__label" x="108" y="928">BOOT SEQ // 0x7A · RAIL ONLINE</text>` +
        `<text class="future-es__label future-es__label--accent" x="1492" y="928" text-anchor="end">UPLINK STABLE // AWAITING PILOT</text>` +
      `</g>`;
      return `<svg class="future-es__svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
        `<defs>` +
          `<linearGradient id="mechaFeBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fcff"></stop><stop offset="0.44" stop-color="#e6f5ff"></stop><stop offset="0.76" stop-color="#d2ebff"></stop><stop offset="1" stop-color="#c0e2ff"></stop></linearGradient>` +
          `<radialGradient id="mechaFeGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.96"></stop><stop offset="0.44" stop-color="#e5f7ff" stop-opacity="0.62"></stop><stop offset="1" stop-color="#77c6ff" stop-opacity="0"></stop></radialGradient>` +
          `<linearGradient id="mechaFeShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"></stop><stop offset="0.55" stop-color="#eef9ff"></stop><stop offset="1" stop-color="#bfe4ff"></stop></linearGradient>` +
          `<linearGradient id="mechaFeEye" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bff7ff"></stop><stop offset="0.5" stop-color="#20d4ff"></stop><stop offset="1" stop-color="#0075ea"></stop></linearGradient>` +
          `<pattern id="mechaFeGrid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#2b8de6" stroke-opacity="0.18" stroke-width="1"></path></pattern>` +
          `<pattern id="mechaFeMicro" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#2f8de6" fill-opacity="0.18"></circle></pattern>` +
        `</defs>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaFeBg)"></rect>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaFeMicro)"></rect>` +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaFeGrid)"></rect>` +
        `<ellipse class="future-es__flare" cx="800" cy="500" rx="670" ry="462" fill="url(#mechaFeGlow)"></ellipse>` +
        grid + hull + rails + orbit +
        `<g>` + motes + `</g>` +
        head + labels +
      `</svg>`;
    }

    // SYNTH // THUNDER PROTOCOL opening storm. Every bolt is a real SVG stroke
    // that draws itself through stroke-dashoffset, flashes twice and dissolves,
    // while the reactor rings spin and the cloud banks drift in opposite phases.
    function buildSynthEntranceStormSvg() {
      const VW = 1600;
      const VH = 1000;
      let ticks = '';
      for (let i = 0; i < 90; i += 1) {
        const angle = ((i * 4 - 90) * Math.PI) / 180;
        const major = i % 5 === 0;
        const r1 = major ? 313 : 326;
        const r2 = major ? 338 : 329;
        const x1 = (800 + Math.cos(angle) * r1).toFixed(1);
        const y1 = (500 + Math.sin(angle) * r1).toFixed(1);
        const x2 = (800 + Math.cos(angle) * r2).toFixed(1);
        const y2 = (500 + Math.sin(angle) * r2).toFixed(1);
        ticks += `<line class="synth-es__tick${major ? ' synth-es__tick--major' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
      }
      let nodes = '';
      [0, 36, 81, 127, 173, 218, 263, 307].forEach((deg, index) => {
        const angle = (deg * Math.PI) / 180;
        const x = (800 + Math.cos(angle) * 356).toFixed(1);
        const y = (500 + Math.sin(angle) * 356).toFixed(1);
        const tone = index % 3 === 0 ? ' synth-es__node--hot' : index % 3 === 1 ? ' synth-es__node--cyan' : '';
        nodes += `<rect class="synth-es__node${tone}" x="-4.5" y="-4.5" width="9" height="9" transform="translate(${x} ${y}) rotate(45)"></rect>`;
      });
      let horizon = '';
      [688, 718, 754, 798, 850, 912, 986].forEach((y) => {
        horizon += `<line class="synth-es__hz${y === 850 ? ' synth-es__hz--hot' : ''}" x1="0" y1="${y}" x2="${VW}" y2="${y}"></line>`;
      });
      [-180, 20, 200, 370, 540, 690, 800, 910, 1060, 1230, 1400, 1580, 1780].forEach((x) => {
        horizon += `<line class="synth-es__hz" x1="800" y1="630" x2="${x}" y2="1000"></line>`;
      });
      const boltDefs = [
        ['hot', 2200, 110, 'M282 -20 L326 92 L292 140 L372 268 L330 314 L414 446 L370 498 L452 634 L410 684 L486 818 L448 870 L500 1020'],
        ['white', 2200, 170, 'M282 -20 L326 92 L292 140 L372 268 L330 314 L414 446 L370 498 L452 634 L410 684 L486 818 L448 870 L500 1020'],
        ['violet', 1050, 300, 'M372 268 L444 332 L420 390 L506 470 L482 524 L566 606'],
        ['cyan', 800, 360, 'M444 332 L472 392 L452 420 L488 452'],
        ['hot', 2200, 210, 'M1272 -20 L1228 102 L1260 150 L1186 272 L1232 320 L1152 454 L1192 498 L1116 624 L1160 670 L1092 804 L1132 850 L1094 1020'],
        ['white', 2200, 270, 'M1272 -20 L1228 102 L1260 150 L1186 272 L1232 320 L1152 454 L1192 498 L1116 624 L1160 670 L1092 804 L1132 850 L1094 1020'],
        ['violet', 1050, 410, 'M1186 272 L1098 340 L1126 398 L1038 462 L1060 510 L986 586'],
        ['cyan', 760, 440, 'M1098 340 L1070 390 L1088 416 L1058 444'],
        ['violet', 1700, 90, 'M792 -20 L828 84 L786 130 L840 246 L798 288 L868 404 L828 448 L906 574 L866 622 L932 760'],
        ['white', 1000, 380, 'M840 246 L900 302 L870 348 L934 408'],
        ['hot', 2200, 3640, 'M1584 28 L1508 108 L1540 156 L1452 276 L1496 326 L1408 442 L1454 488 L1368 604 L1416 652 L1340 782 L1382 832 L1344 1000'],
        ['white', 2200, 3700, 'M1584 28 L1508 108 L1540 156 L1452 276 L1496 326 L1408 442 L1454 488 L1368 604 L1416 652 L1340 782 L1382 832 L1344 1000'],
        ['violet', 1000, 3840, 'M1452 276 L1364 334 L1392 386 L1300 454 L1326 506 L1254 578'],
        ['violet', 1500, 3760, 'M1038 -20 L1000 86 L1044 132 L982 256 L1024 304 L966 420 L1000 470 L946 586'],
        ['hot', 1500, 3900, 'M-20 220 L88 260 L140 228 L244 332 L296 306 L408 420 L462 396 L572 500 L628 474 L738 566'],
        ['white', 900, 3960, 'M244 332 L298 392 L274 422 L336 476'],
      ];
      const boltMarkup = boltDefs.map(([tone, len, delay, d]) =>
        `<path class="synth-es__bolt synth-es__bolt--${tone}" style="--blen:${len}px;--bd:${delay}ms" d="${d}"></path>`
      ).join('');
      return `<svg class="synth-es__svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
        '<defs>' +
          '<radialGradient id="mechaSesGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f3d4ff" stop-opacity="0.54"></stop><stop offset="0.42" stop-color="#9654ff" stop-opacity="0.3"></stop><stop offset="1" stop-color="#4320ff" stop-opacity="0"></stop></radialGradient>' +
          '<linearGradient id="mechaSesCloudBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12052b"></stop><stop offset="0.7" stop-color="#341368"></stop><stop offset="1" stop-color="#6a2bb2"></stop></linearGradient>' +
          '<linearGradient id="mechaSesCloudFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0a42"></stop><stop offset="0.7" stop-color="#0b0420"></stop><stop offset="1" stop-color="#060214"></stop></linearGradient>' +
          '<linearGradient id="mechaSesCloudLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1260" stop-opacity="0.2"></stop><stop offset="0.55" stop-color="#12062e" stop-opacity="0.92"></stop><stop offset="1" stop-color="#05020e"></stop></linearGradient>' +
          '<linearGradient id="mechaSesRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff65e2"></stop><stop offset="0.52" stop-color="#d59bff"></stop><stop offset="1" stop-color="#8d62ff"></stop></linearGradient>' +
          '<radialGradient id="mechaSesSigilBg" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="#5e27a8"></stop><stop offset="0.52" stop-color="#260d54"></stop><stop offset="1" stop-color="#0c041f"></stop></radialGradient>' +
          '<linearGradient id="mechaSesBolt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaff"></stop><stop offset="0.36" stop-color="#ffd2ff"></stop><stop offset="0.72" stop-color="#ff66df"></stop><stop offset="1" stop-color="#b55dff"></stop></linearGradient>' +
          '<pattern id="mechaSesGrid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M72 0H0V72" fill="none" stroke="#bf7dff" stroke-opacity="0.11" stroke-width="1"></path></pattern>' +
        '</defs>' +
        `<rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#mechaSesGrid)"></rect>` +
        '<ellipse class="synth-es__skyglow" cx="800" cy="450" rx="700" ry="430" fill="url(#mechaSesGlow)"></ellipse>' +
        '<g class="synth-es__horizon">' + horizon + '</g>' +
        '<g class="synth-es__orbit">' +
          '<circle class="synth-es__ring synth-es__ring--outer" cx="800" cy="500" r="356"></circle>' +
          '<circle class="synth-es__ring synth-es__ring--fine" cx="800" cy="500" r="330"></circle>' +
          '<circle class="synth-es__ring synth-es__ring--mid" cx="800" cy="500" r="262"></circle>' +
          '<circle class="synth-es__ring synth-es__ring--inner" cx="800" cy="500" r="205"></circle>' +
          '<circle class="synth-es__ring synth-es__ring--hot" cx="800" cy="500" r="356"></circle>' +
          ticks + nodes +
          '<path class="synth-es__glyph" d="M800 80V148M800 852V920M372 500H452M1148 500H1228M800 344V392M800 608V656M650 500H744M856 500H950"></path>' +
        '</g>' +
        boltMarkup +
        '<g class="synth-es__clouds">' +
          '<path class="synth-es__cloud synth-es__cloud--back" d="M-100 -40H1700V72C1590 132 1492 112 1384 80C1288 128 1178 152 1070 108C978 146 872 152 776 98C676 142 572 144 484 104C386 140 278 138 190 96C100 122 2 110 -100 118Z"></path>' +
          '<path class="synth-es__cloud synth-es__cloud--front" d="M-100 -40H1700V26C1584 78 1486 96 1388 58C1290 92 1190 112 1090 72C994 106 894 114 800 72C706 108 600 116 512 76C416 106 320 110 232 68C142 94 48 88 -100 70Z"></path>' +
          '<path class="synth-es__cloud synth-es__cloud--low" d="M-100 1000V930C30 892 158 928 280 904C402 940 528 918 650 946C780 918 902 938 1032 904C1156 938 1290 900 1412 926C1528 898 1606 920 1700 900V1000Z"></path>' +
        '</g>' +
        '<ellipse class="synth-es__flare" cx="800" cy="520" rx="300" ry="290" fill="url(#mechaSesGlow)"></ellipse>' +
        '<g transform="translate(800 500)">' +
          '<g class="synth-es__sigil">' +
            '<circle class="synth-es__sigil-bg" r="102"></circle>' +
            '<circle class="synth-es__sigil-ring" r="86"></circle>' +
            '<path class="synth-es__glyph" d="M-64 -38H-46V-56M64 -38H46V-56M-64 38H-46V56M64 38H46V56"></path>' +
            '<g class="synth-es__sigil-rune"><path d="M14 -66L-42 8L-8 8L-26 72L48 -16L14 -16Z" fill="url(#mechaSesBolt)"></path></g>' +
            '<circle cx="0" cy="0" r="112" fill="none" stroke="#ff66df" stroke-opacity="0.28" stroke-width="1.4" stroke-dasharray="3 15"></circle>' +
          '</g>' +
        '</g>' +
      '</svg>';
    }

    const ARMOR_SVG_MARKUP = buildArmorSvg();
    const CRYO_ENTRANCE_WIND_MARKUP = buildCryoEntranceWindSvg();
    const CRYO_ENTRANCE_CORNERS_MARKUP = buildCryoEntranceCornerSvg();
    const CRYO_SURGE_SVG_MARKUP = buildCryoSurgeSvg();
    const EMBER_HONEY_SVG_MARKUP = buildEmberHoneycombSvg();
    const SYNTH_WALLPAPER_MARKUP = buildSynthWallpaperSvg();
    const FUTURE_WALLPAPER_MARKUP = buildFutureWallpaperSvg();
    const RHEIN_WALLPAPER_MARKUP = buildRheinWallpaperSvg();
    const OCEAN_WALLPAPER_MARKUP = buildOceanWallpaperSvg();
    const CRYO_BREATH_FROST_MARKUP = buildCryoBreathFrostSvg();
    const CRYO_BREATH_MIST_MARKUP = buildCryoBreathMistSvg();
    const EMBER_BREATH_CIRCUIT_MARKUP = buildEmberBreathCircuitSvg();
    const FUTURE_BREATH_VECTOR_MARKUP = buildFutureBreathVectorSvg();
    const RHEIN_BREATH_RADAR_MARKUP = buildRheinBreathRadarSvg();
    const SYNTH_BREATH_LIGHTNING_MARKUP = buildSynthBreathLightningSvg();
    const OCEAN_BREATH_TIDE_MARKUP = buildOceanBreathTideSvg();
    const OCEAN_ENTRANCE_VORTEX_MARKUP = buildOceanEntranceVortexSvg();
    const OCEAN_ENTRANCE_WAVES_MARKUP = buildOceanEntranceWavesSvg();
    const OCEAN_ENTRANCE_MANTA_MAIN_MARKUP = buildOceanEntranceMantaSvg('main');
    const OCEAN_ENTRANCE_MANTA_SMALL_MARKUP = buildOceanEntranceMantaSvg('small');
    const OCEAN_ENTRANCE_JELLY_LEFT_MARKUP = buildOceanEntranceJellySvg('left');
    const OCEAN_ENTRANCE_JELLY_RIGHT_MARKUP = buildOceanEntranceJellySvg('right');
    const OCEAN_ENTRANCE_BUBBLES_MARKUP = buildOceanEntranceBubblesMarkup();
    const EMBER_ENTRANCE_LANES_MARKUP = buildEmberEntranceLanesSvg();
    const RHEIN_ENTRANCE_DISC_MARKUP = buildRheinEntranceDiscSvg();
    const RHEIN_ENTRANCE_SPARKS_MARKUP = buildRheinEntranceSparksMarkup();
    const DREAM_WALLPAPER_MARKUP = buildDreamWallpaperSvg();
    const DREAM_BREATH_IRIS_MARKUP = buildDreamBreathIrisSvg();
    const DREAM_ENTRANCE_AURORA_MARKUP = buildDreamEntranceAuroraSvg();
    const DREAM_ENTRANCE_RAIN_MARKUP = buildDreamEntranceRainSvg();
    const DREAM_ENTRANCE_ROSETTE_MARKUP = buildDreamEntranceRosetteSvg();
    const FUTURE_ENTRANCE_SCENE_MARKUP = buildFutureEntranceSceneSvg();
    const SYNTH_ENTRANCE_STORM_MARKUP = buildSynthEntranceStormSvg();

    function MechaFrame() {
      return h('div', { className: 'mecha-frame', 'aria-hidden': true },
        h('span', { className: 'mecha-frame__edge mecha-frame__edge--top' }),
        h('span', { className: 'mecha-frame__edge mecha-frame__edge--right' }),
        h('span', { className: 'mecha-frame__edge mecha-frame__edge--bottom' }),
        h('span', { className: 'mecha-frame__edge mecha-frame__edge--left' }),
        h('span', { className: 'mecha-frame__breathe' }),
        h('span', {
          className: 'mecha-cryo-breath-frost',
          dangerouslySetInnerHTML: { __html: CRYO_BREATH_FROST_MARKUP },
        }),
        h('span', {
          className: 'mecha-cryo-breath-mist',
          dangerouslySetInnerHTML: { __html: CRYO_BREATH_MIST_MARKUP },
        }),
        h('span', {
          className: 'mecha-ember-breath-circuit',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: EMBER_BREATH_CIRCUIT_MARKUP },
        }),
        h('span', {
          className: 'mecha-future-breath-vector',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: FUTURE_BREATH_VECTOR_MARKUP },
        }),
        h('span', {
          className: 'mecha-rhein-breath-radar',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: RHEIN_BREATH_RADAR_MARKUP },
        }),
        h('span', {
          className: 'mecha-synth-breath-lightning',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: SYNTH_BREATH_LIGHTNING_MARKUP },
        }),
        h('span', {
          className: 'mecha-ocean-breath-tide',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: OCEAN_BREATH_TIDE_MARKUP },
        }),
        h('span', {
          className: 'mecha-dream-breath-iris',
          'aria-hidden': true,
          dangerouslySetInnerHTML: { __html: DREAM_BREATH_IRIS_MARKUP },
        }));
    }

    function MechaDock(props) {
      React.useLayoutEffect(() => {
        if (typeof document === 'undefined') return undefined;
        const overlay = document.querySelector('[data-shell-overlay]');
        const frame = overlay && overlay.parentElement;
        if (!frame) return undefined;
        const previous = frame.querySelector(':scope > .mecha-wallpaper');
        if (previous) previous.remove();
        const layer = document.createElement('div');
        layer.className = 'mecha-wallpaper';
        layer.setAttribute('aria-hidden', 'true');
        layer.innerHTML = `<div class="mecha-wallpaper__armor">${ARMOR_SVG_MARKUP}${CRYO_SURGE_SVG_MARKUP}</div>` +
          `<div class="mecha-wallpaper__ember">${EMBER_HONEY_SVG_MARKUP}</div>` +
          `<div class="mecha-wallpaper__synth">${SYNTH_WALLPAPER_MARKUP}</div>` +
          `<div class="mecha-wallpaper__future">${FUTURE_WALLPAPER_MARKUP}</div>` +
          `<div class="mecha-wallpaper__rhein">${RHEIN_WALLPAPER_MARKUP}</div>` +
          `<div class="mecha-wallpaper__ocean">${OCEAN_WALLPAPER_MARKUP}</div>` +
          `<div class="mecha-wallpaper__dream">${DREAM_WALLPAPER_MARKUP}</div>`;
        frame.insertBefore(layer, frame.firstChild);
        frame.classList.add('mecha-host-frame');
        return () => {
          layer.remove();
          if (!frame.querySelector(':scope > .mecha-wallpaper')) frame.classList.remove('mecha-host-frame');
        };
      }, []);
      return h(React.Fragment, null, h(MechaFx), h(MechaFrame), h(MechaOverlay, props));
    }

    function MechaSettingsRow({ form, t, bridge }) {
      const snapshot = useForm(form);
      const presetValue = readPreset(snapshot);
      const ready = snapshot && snapshot.status === 'ready';
      const { busy, failed, choose, displayValue } = usePresetWriter(form, snapshot, presetValue, bridge);
      const activeDef = displayValue && displayValue !== 'off' ? PRESET_BY_KEY[displayValue] : null;
      const tone = statusTone(snapshot, busy, failed);
      const entrance = useEntranceState(bridge);
      const disabled = !ready || !snapshot.writable || entrance.locked;
      const uiDef = activeDef || NEUTRAL;
      const activeCode = activeDef ? activeDef.code : (ready && displayValue === 'off' ? 'STOCK' : '—');
      const style = { '--ui-accent': uiDef.accentRgb, '--ui-accent2': uiDef.accent2Rgb };

      const cards = PRESET_LIST.map((def) => {
        const selected = ready && displayValue === def.value;
        const cardStyle = {
          '--card-accent': def.accentRgb,
          '--card-accent2': def.accent2Rgb,
          '--card-bg0': def.bg0,
          '--card-bg1': def.bg1,
        };
        return h('button', {
          key: def.value, type: 'button', className: 'mecha-card', style: cardStyle,
          'data-selected': selected ? 'true' : 'false', 'aria-pressed': selected,
          disabled, title: `${t('settings.select')} · ${t('preset.' + def.value)}`,
          onClick: () => choose(def.value),
        },
        h('span', { className: 'mecha-card__preview', 'aria-hidden': true },
          h('span', { className: 'mecha-card__emblem' }, h(MechaMark, { size: 22 })),
          h('span', { className: 'mecha-card__bars' }, h('i'), h('i'), h('i')),
          h('span', { className: 'mecha-card__mini' }, def.value === 'off' ? 'STOCK' : def.code)),
        h('span', { className: 'mecha-card__body' },
          h('span', { className: 'mecha-card__code' },
            `${def.index} // ${def.code}`,
            h('span', { className: 'mecha-card__state' }, h('i', { 'aria-hidden': true }), 'ACTIVE')),
          h('span', { className: 'mecha-card__name' },
            t('preset.' + def.value),
            h('span', { className: 'mecha-card__en' }, def.en)),
          h('span', { className: 'mecha-card__tag' }, t('preset.' + def.value + '.tag'))));
      });

      return h('section', {
        className: 'mecha-settings', style, 'aria-label': t('settings.title'),
        'data-preset': displayValue || 'unknown',
      },
      h('div', { className: 'mecha-settings__head' },
        h('div', { className: 'mecha-settings__lead' },
          h('span', { className: 'mecha-settings__emblem', 'aria-hidden': true }, h(MechaMark, { size: 22 })),
          h('div', null,
            h('div', { className: 'mecha-settings__title' }, t('settings.title')),
            h('div', { className: 'mecha-settings__sub' }, 'MECHA SKIN // LOADOUT CONTROL'))),
        h('span', { className: 'mecha-settings__badge' }, t('settings.badge'))),
      h('p', { className: 'mecha-settings__desc' }, t('settings.description')),
      h('div', { className: 'mecha-settings__grid' }, cards),
      h('div', { className: 'mecha-settings__foot' },
        h('span', { className: 'mecha-settings__status', 'data-state': tone },
          h('i', { 'aria-hidden': true }),
          t('settings.status.' + tone)),
        h('span', { className: 'mecha-settings__code' }, `${t('settings.footer')} · ${activeCode}`)));
    }

    function rememberBuiltin(preference) {
      if (!BUILTIN_PREFS.includes(preference)) return;
      try { window.localStorage.setItem(STORAGE_KEY, preference); } catch (_) { /* storage may be unavailable */ }
    }

    function savedBuiltin() {
      try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        return BUILTIN_PREFS.includes(value) ? value : null;
      } catch (_) {
        return null;
      }
    }

    function apply(ctx) {
      const theme = ctx.theme;
      const root = document.documentElement;
      const disposers = [];
      for (const p of ACTIVE_PRESETS) {
        try { disposers.push(theme.register(themeDefinition(p))); }
        catch (error) { console.warn('[mecha-theme] unable to register preset', p.themeId, error); }
      }

      const existing = document.getElementById(STYLE_ID);
      if (existing) existing.remove();
      const styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = CSS;
      document.head.appendChild(styleEl);
      ctx.effect(() => () => styleEl.remove(), 'mecha-theme: injected styles');

      ctx.effect(() => ctx.locale.register(NAMESPACE, { zh, en }), 'mecha-theme: locale');

      const form = ctx.configForms.get(NAMESPACE);
      let configPreset = null;
      let visualPreset = null;
      let previewTarget = null;
      let ready = false;
      let applying = false;
      let disposed = false;
      let switchLayer = null;
      let switchFallbackTimer = 0;
      let reassertQueued = false;
      let cryoEntranceLayer = null;
      let cryoEntranceFinish = null;
      let oceanEntranceLayer = null;
      let oceanEntranceFinish = null;
      let emberEntranceLayer = null;
      let emberEntranceFinish = null;
      let rheinEntranceLayer = null;
      let rheinEntranceFinish = null;
      let dreamEntranceLayer = null;
      let dreamEntranceFinish = null;
      let futureEntranceLayer = null;
      let futureEntranceFinish = null;
      let synthEntranceLayer = null;
      let synthEntranceFinish = null;
      const entranceListeners = new Set();

      const readEntranceFlag = (key) => {
        try { return window.localStorage.getItem(key) === '1'; }
        catch (_) { return false; }
      };
      const writeEntranceFlag = (key, on) => {
        try {
          if (on) window.localStorage.setItem(key, '1');
          else window.localStorage.removeItem(key);
        } catch (_) { /* preferences stay in memory when storage is unavailable */ }
      };
      const readEntranceDate = (keys) => {
        try { return window.localStorage.getItem(keys.lastDate) || ''; }
        catch (_) { return ''; }
      };
      const writeEntranceDate = (keys, value) => {
        try {
          if (value) window.localStorage.setItem(keys.lastDate, value);
          else window.localStorage.removeItem(keys.lastDate);
        } catch (_) { /* quota / privacy mode: the current page session still behaves */ }
      };
      const todayKey = () => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      };
      let cryoLastDate = readEntranceDate(CRYO_ENTRANCE_KEYS);
      let oceanLastDate = readEntranceDate(OCEAN_ENTRANCE_KEYS);
      let emberLastDate = readEntranceDate(EMBER_ENTRANCE_KEYS);
      let rheinLastDate = readEntranceDate(RHEIN_ENTRANCE_KEYS);
      let dreamLastDate = readEntranceDate(DREAM_ENTRANCE_KEYS);
      let futureLastDate = readEntranceDate(FUTURE_ENTRANCE_KEYS);
      let synthLastDate = readEntranceDate(SYNTH_ENTRANCE_KEYS);
      let entranceState = {
        disabled: readEntranceFlag(CRYO_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(CRYO_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let oceanEntranceState = {
        disabled: readEntranceFlag(OCEAN_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(OCEAN_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let emberEntranceState = {
        disabled: readEntranceFlag(EMBER_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(EMBER_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let rheinEntranceState = {
        disabled: readEntranceFlag(RHEIN_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(RHEIN_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let dreamEntranceState = {
        disabled: readEntranceFlag(DREAM_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(DREAM_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let futureEntranceState = {
        disabled: readEntranceFlag(FUTURE_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(FUTURE_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let synthEntranceState = {
        disabled: readEntranceFlag(SYNTH_ENTRANCE_KEYS.disabled),
        loop: readEntranceFlag(SYNTH_ENTRANCE_KEYS.loop),
        locked: false,
      };
      let entranceSnapshot = entranceState;
      let oceanEntranceSnapshot = oceanEntranceState;
      let emberEntranceSnapshot = emberEntranceState;
      let rheinEntranceSnapshot = rheinEntranceState;
      let dreamEntranceSnapshot = dreamEntranceState;
      let futureEntranceSnapshot = futureEntranceState;
      let synthEntranceSnapshot = synthEntranceState;
      const syncEntrance = (patch) => {
        entranceState = { ...entranceState, ...patch };
        entranceSnapshot = entranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncOceanEntrance = (patch) => {
        oceanEntranceState = { ...oceanEntranceState, ...patch };
        oceanEntranceSnapshot = oceanEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncEmberEntrance = (patch) => {
        emberEntranceState = { ...emberEntranceState, ...patch };
        emberEntranceSnapshot = emberEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncRheinEntrance = (patch) => {
        rheinEntranceState = { ...rheinEntranceState, ...patch };
        rheinEntranceSnapshot = rheinEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncDreamEntrance = (patch) => {
        dreamEntranceState = { ...dreamEntranceState, ...patch };
        dreamEntranceSnapshot = dreamEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncFutureEntrance = (patch) => {
        futureEntranceState = { ...futureEntranceState, ...patch };
        futureEntranceSnapshot = futureEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      const syncSynthEntrance = (patch) => {
        synthEntranceState = { ...synthEntranceState, ...patch };
        synthEntranceSnapshot = synthEntranceState;
        for (const listener of entranceListeners) {
          try { listener(); } catch (_) { /* keep notifying the remaining HUD subscribers */ }
        }
      };
      // All ceremonies share one lock: while an opening is playing the HUD
      // controls, pointer events and keyboard input stay frozen for every theme.
      const setEntrancesLocked = (locked) => {
        syncEntrance({ locked });
        syncOceanEntrance({ locked });
        syncEmberEntrance({ locked });
        syncRheinEntrance({ locked });
        syncDreamEntrance({ locked });
        syncFutureEntrance({ locked });
        syncSynthEntrance({ locked });
      };
      const entrancePrefs = {
        subscribe: (listener) => {
          entranceListeners.add(listener);
          return () => entranceListeners.delete(listener);
        },
        getSnapshot: () => entranceSnapshot,
        isLocked: () => entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked,
        toggleDisabled: () => {
          if (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked) return;
          const next = !entranceState.disabled;
          writeEntranceFlag(ENTRANCE_MASTER_KEYS.disabled, next);
          if (!next) {
            // Re-enabling the master switch re-arms every theme's daily slot.
            cryoLastDate = '';
            oceanLastDate = '';
            emberLastDate = '';
            rheinLastDate = '';
            dreamLastDate = '';
            futureLastDate = '';
            synthLastDate = '';
            writeEntranceDate(CRYO_ENTRANCE_KEYS, '');
            writeEntranceDate(OCEAN_ENTRANCE_KEYS, '');
            writeEntranceDate(EMBER_ENTRANCE_KEYS, '');
            writeEntranceDate(RHEIN_ENTRANCE_KEYS, '');
            writeEntranceDate(DREAM_ENTRANCE_KEYS, '');
            writeEntranceDate(FUTURE_ENTRANCE_KEYS, '');
            writeEntranceDate(SYNTH_ENTRANCE_KEYS, '');
          }
          syncEntrance({ disabled: next });
          syncOceanEntrance({ disabled: next });
          syncEmberEntrance({ disabled: next });
          syncRheinEntrance({ disabled: next });
          syncDreamEntrance({ disabled: next });
          syncFutureEntrance({ disabled: next });
          syncSynthEntrance({ disabled: next });
        },
        toggleLoop: () => {
          if (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked) return;
          const next = !entranceState.loop;
          writeEntranceFlag(ENTRANCE_MASTER_KEYS.loop, next);
          syncEntrance({ loop: next });
          syncOceanEntrance({ loop: next });
          syncEmberEntrance({ loop: next });
          syncRheinEntrance({ loop: next });
          syncDreamEntrance({ loop: next });
          syncFutureEntrance({ loop: next });
          syncSynthEntrance({ loop: next });
        },
      };

      const clearSkin = () => { delete root.dataset.mechaTheme; };

      const clearSwitchVeil = () => {
        if (switchFallbackTimer) {
          window.clearTimeout(switchFallbackTimer);
          switchFallbackTimer = 0;
        }
        if (switchLayer) {
          switchLayer.remove();
          switchLayer = null;
        }
      };

      const playSwitchVeil = (preset) => {
        const def = PRESET_BY_KEY[preset] || NEUTRAL;
        clearSwitchVeil();
        const layer = document.createElement('div');
        layer.className = 'mecha-switch-veil';
        layer.setAttribute('aria-hidden', 'true');
        layer.style.setProperty('--switch-accent-rgb', def.accentRgb || NEUTRAL.accentRgb);
        layer.style.setProperty('--switch-accent2-rgb', def.accent2Rgb || NEUTRAL.accent2Rgb);
        layer.style.setProperty('--switch-bg-rgb', def.bgRgb || NEUTRAL.bgRgb);
        const finish = () => {
          if (switchLayer !== layer) return;
          window.clearTimeout(switchFallbackTimer);
          switchFallbackTimer = 0;
          switchLayer = null;
          if (layer.isConnected) layer.remove();
        };
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-switch-veil-out') finish();
        });
        document.body.appendChild(layer);
        switchLayer = layer;
        // Safety net for a hidden tab / cancelled animation: the overlay is
        // opacity:0 at the end of its fill-mode and never blocks input anyway.
        switchFallbackTimer = window.setTimeout(finish, 700);
      };

      const playCryoEntrance = () => {
        if (disposed || entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && cryoLastDate === today) return false;
        if (cryoEntranceFinish) cryoEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-cryo-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Cryo Protocol entrance animation playing. Theme switching and typing are temporarily locked.');
        layer.innerHTML =
          '<div class="mecha-cryo-entrance__flash" aria-hidden="true"></div>' +
          '<div class="mecha-cryo-entrance__vignette" aria-hidden="true"></div>' +
          '<div class="mecha-cryo-entrance__gale mecha-cryo-entrance__gale--a" aria-hidden="true"></div>' +
          '<div class="mecha-cryo-entrance__gale mecha-cryo-entrance__gale--b" aria-hidden="true"></div>' +
          `<div class="mecha-cryo-entrance__wind" aria-hidden="true">${CRYO_ENTRANCE_WIND_MARKUP}</div>` +
          `<div class="mecha-cryo-entrance__corners" aria-hidden="true">${CRYO_ENTRANCE_CORNERS_MARKUP}</div>` +
          '<div class="mecha-cryo-entrance__title" aria-hidden="true">' +
            '<span class="mecha-cryo-entrance__eyebrow">CRYO PROTOCOL // FIRST DESCENT</span>' +
            '<span class="mecha-cryo-entrance__main">极寒协议</span>' +
            '<span class="mecha-cryo-entrance__rule"></span>' +
            '<span class="mecha-cryo-entrance__sub">C R Y O   P R O T O C O L</span>' +
          '</div>' +
          '<span class="mecha-cryo-entrance__sr">极寒协议入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (cryoEntranceFinish !== finish) return;
          cryoEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (root.dataset.cryoEntrance) delete root.dataset.cryoEntrance;
          if (cryoEntranceLayer === layer) cryoEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        cryoEntranceFinish = finish;
        cryoEntranceLayer = layer;
        setEntrancesLocked(true);
        root.dataset.cryoEntrance = 'wind';
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-cryo-entrance-out') finish();
        });
        timers.push(window.setTimeout(() => {
          if (cryoEntranceFinish !== finish) return;
          root.dataset.cryoEntrance = 'surge';
        }, CRYO_ENTRANCE_SURGE_AT_MS));
        timers.push(window.setTimeout(() => {
          if (cryoEntranceFinish !== finish) return;
          if (root.dataset.cryoEntrance === 'surge') delete root.dataset.cryoEntrance;
        }, CRYO_ENTRANCE_SURGE_OFF_MS));
        timers.push(window.setTimeout(finish, CRYO_ENTRANCE_CLEANUP_MS));
        cryoLastDate = today;
        writeEntranceDate(CRYO_ENTRANCE_KEYS, today);
        return true;
      };

      const playOceanEntrance = () => {
        if (disposed || oceanEntranceState.locked || entranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && oceanLastDate === today) return false;
        if (oceanEntranceFinish) oceanEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-ocean-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Oceanism abyssal descent entrance animation playing. Theme switching and typing are temporarily locked.');
        const chars = ['海', '洋', '主', '义'].map((ch, i) =>
          `<span class="ocean-title__char" style="--i:${i}"><span class="ocean-title__ink">${ch}</span></span>`
        ).join('');
        layer.innerHTML =
          '<div class="mecha-ocean-entrance__depth" aria-hidden="true"></div>' +
          '<div class="mecha-ocean-entrance__surface" aria-hidden="true"></div>' +
          '<div class="mecha-ocean-entrance__flash" aria-hidden="true"></div>' +
          '<div class="mecha-ocean-entrance__shafts" aria-hidden="true"></div>' +
          `<div class="mecha-ocean-entrance__vortex" aria-hidden="true">${OCEAN_ENTRANCE_VORTEX_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__waves" aria-hidden="true">${OCEAN_ENTRANCE_WAVES_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__jelly mecha-ocean-entrance__jelly--left" aria-hidden="true">${OCEAN_ENTRANCE_JELLY_LEFT_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__jelly mecha-ocean-entrance__jelly--right" aria-hidden="true">${OCEAN_ENTRANCE_JELLY_RIGHT_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__manta" aria-hidden="true">${OCEAN_ENTRANCE_MANTA_MAIN_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__manta mecha-ocean-entrance__manta--small" aria-hidden="true">${OCEAN_ENTRANCE_MANTA_SMALL_MARKUP}</div>` +
          `<div class="mecha-ocean-entrance__bubbles" aria-hidden="true">${OCEAN_ENTRANCE_BUBBLES_MARKUP}</div>` +
          '<div class="mecha-ocean-entrance__vignette" aria-hidden="true"></div>' +
          '<div class="mecha-ocean-entrance__title" aria-hidden="true">' +
            '<span class="mecha-ocean-entrance__eyebrow">OCEANISM // ABYSSAL DESCENT</span>' +
            `<span class="mecha-ocean-entrance__main">${chars}</span>` +
            '<span class="mecha-ocean-entrance__rule"><i></i></span>' +
            '<span class="mecha-ocean-entrance__sub">A B Y S S A L   T I D E</span>' +
          '</div>' +
          '<span class="mecha-ocean-entrance__sr">海洋主义深渊入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (oceanEntranceFinish !== finish) return;
          oceanEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (root.dataset.oceanEntrance) delete root.dataset.oceanEntrance;
          if (oceanEntranceLayer === layer) oceanEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        oceanEntranceFinish = finish;
        oceanEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-ocean-entrance-out') finish();
        });
        timers.push(window.setTimeout(() => {
          if (oceanEntranceFinish !== finish) return;
          root.dataset.oceanEntrance = 'pulse';
        }, OCEAN_ENTRANCE_SURGE_AT_MS));
        timers.push(window.setTimeout(() => {
          if (oceanEntranceFinish !== finish) return;
          if (root.dataset.oceanEntrance === 'pulse') delete root.dataset.oceanEntrance;
        }, OCEAN_ENTRANCE_SURGE_OFF_MS));
        timers.push(window.setTimeout(finish, OCEAN_ENTRANCE_CLEANUP_MS));
        oceanLastDate = today;
        writeEntranceDate(OCEAN_ENTRANCE_KEYS, today);
        return true;
      };

      const playEmberEntrance = () => {
        if (disposed || emberEntranceState.locked || oceanEntranceState.locked || entranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && emberLastDate === today) return false;
        if (emberEntranceFinish) emberEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-ember-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Ember Protocol forge convergence entrance animation playing. Theme switching and typing are temporarily locked.');
        layer.innerHTML =
          '<div class="mecha-ember-entrance__depth" aria-hidden="true"></div>' +
          '<div class="mecha-ember-entrance__ambient" aria-hidden="true"></div>' +
          `<div class="mecha-ember-entrance__lanes" aria-hidden="true">${EMBER_ENTRANCE_LANES_MARKUP}</div>` +
          '<div class="mecha-ember-entrance__pool" aria-hidden="true"></div>' +
          '<div class="mecha-ember-entrance__title" aria-hidden="true">' +
            '<span class="mecha-ember-entrance__eyebrow">EMBER PROTOCOL // FORGE CONVERGENCE</span>' +
            '<span class="mecha-ember-entrance__main"><span class="ember-title__ink">熔金协议</span></span>' +
            '<span class="mecha-ember-entrance__rule"><i></i></span>' +
            '<span class="mecha-ember-entrance__sub"><span>E M B E R</span><span>P R O T O C O L</span></span>' +
          '</div>' +
          '<div class="mecha-ember-entrance__vignette" aria-hidden="true"></div>' +
          '<span class="mecha-ember-entrance__sr">熔金协议入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (emberEntranceFinish !== finish) return;
          emberEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (emberEntranceLayer === layer) emberEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        emberEntranceFinish = finish;
        emberEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-ember-entrance-out') finish();
        });
        timers.push(window.setTimeout(finish, EMBER_ENTRANCE_CLEANUP_MS));
        emberLastDate = today;
        writeEntranceDate(EMBER_ENTRANCE_KEYS, today);
        return true;
      };

      const playRheinEntrance = () => {
        if (disposed || rheinEntranceState.locked || entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || dreamEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && rheinLastDate === today) return false;
        if (rheinEntranceFinish) rheinEntranceFinish();

        const doorMarkup = (kind) => {
          const upper = kind === 'upper';
          return `<div class="mecha-rhein-door mecha-rhein-door--${kind}">` +
            '<div class="mecha-rhein-door__plate"></div>' +
            '<div class="mecha-rhein-door__ribs mecha-rhein-door__ribs--left"></div>' +
            '<div class="mecha-rhein-door__ribs mecha-rhein-door__ribs--right"></div>' +
            '<div class="mecha-rhein-door__frame"></div>' +
            '<div class="mecha-rhein-door__hazard"></div>' +
            '<div class="mecha-rhein-door__rivets mecha-rhein-door__rivets--a"></div>' +
            '<div class="mecha-rhein-door__rivets mecha-rhein-door__rivets--b"></div>' +
            '<div class="mecha-rhein-door__stamp mecha-rhein-door__stamp--left"><b>RHEINMETALL</b><span>' +
              (upper ? 'OBERE TORHÄLFTE // 01' : 'UNTERE TORHÄLFTE // 02') +
            '</span></div>' +
            '<div class="mecha-rhein-door__stamp mecha-rhein-door__stamp--right"><b>GATE LOCK</b><span>' +
              (upper ? 'UPPER CARRIER // A' : 'LOWER ANVIL // B') +
            '</span></div>' +
            '<div class="mecha-rhein-door__seam"></div>' +
            (upper
              ? '<div class="mecha-rhein-entrance__carrier" aria-hidden="true"><div class="mecha-rhein-entrance__disc">' + RHEIN_ENTRANCE_DISC_MARKUP + '</div></div>'
              : '') +
          '</div>';
        };

        const layer = document.createElement('div');
        layer.className = 'mecha-rhein-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Rheinmetall gate-lock entrance animation playing. Theme switching and typing are temporarily locked.');
        layer.innerHTML =
          '<div class="mecha-rhein-entrance__depth" aria-hidden="true"></div>' +
          '<div class="mecha-rhein-entrance__ambient" aria-hidden="true"></div>' +
          '<div class="mecha-rhein-entrance__doors" aria-hidden="true">' +
            doorMarkup('lower') + doorMarkup('upper') +
          '</div>' +
          '<div class="mecha-rhein-entrance__impact" aria-hidden="true"></div>' +
          '<div class="mecha-rhein-entrance__lock-glow" aria-hidden="true"></div>' +
          `<div class="mecha-rhein-entrance__sparks" aria-hidden="true">${RHEIN_ENTRANCE_SPARKS_MARKUP}</div>` +
          '<div class="mecha-rhein-entrance__title" aria-hidden="true">' +
            '<span class="mecha-rhein-entrance__eyebrow">RHEINMETALL // GATE LOCK PROTOCOL</span>' +
            '<span class="mecha-rhein-entrance__main"><span class="rhein-title__ink">莱茵金属</span></span>' +
            '<span class="mecha-rhein-entrance__rule"><i></i></span>' +
            '<span class="mecha-rhein-entrance__sub">R H E I N M E T A L L</span>' +
          '</div>' +
          '<div class="mecha-rhein-entrance__vignette" aria-hidden="true"></div>' +
          '<span class="mecha-rhein-entrance__sr">莱茵金属入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (rheinEntranceFinish !== finish) return;
          rheinEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (rheinEntranceLayer === layer) rheinEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        rheinEntranceFinish = finish;
        rheinEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-rhein-entrance-out') finish();
        });
        timers.push(window.setTimeout(finish, RHEIN_ENTRANCE_CLEANUP_MS));
        rheinLastDate = today;
        writeEntranceDate(RHEIN_ENTRANCE_KEYS, today);
        return true;
      };

      const playDreamEntrance = () => {
        if (disposed || dreamEntranceState.locked || synthEntranceState.locked || entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || futureEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && dreamLastDate === today) return false;
        if (dreamEntranceFinish) dreamEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-dream-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'AI Dream oneiric synthesis entrance animation playing. Theme switching and typing are temporarily locked.');
        const chars = Array.from('AI之梦').map((ch, i) =>
          `<i style="--ci:${i}">${ch}</i>`
        ).join('');
        layer.innerHTML =
          '<div class="mecha-dream-entrance__backdrop" aria-hidden="true"></div>' +
          `<div class="mecha-dream-entrance__aurora" aria-hidden="true">${DREAM_ENTRANCE_AURORA_MARKUP}</div>` +
          `<div class="mecha-dream-entrance__rain" aria-hidden="true">${DREAM_ENTRANCE_RAIN_MARKUP}</div>` +
          `<div class="dream-entrance__portal" aria-hidden="true">${DREAM_ENTRANCE_ROSETTE_MARKUP}</div>` +
          '<div class="dream-entrance__title" aria-hidden="true">' +
            '<span class="dream-et__eyebrow">AI DREAM // ONEIRIC SYNTHESIS</span>' +
            `<strong class="dream-et__main">${chars}</strong>` +
            '<span class="dream-et__rule"><i></i></span>' +
            '<span class="dream-et__sub">A I   D R E A M</span>' +
          '</div>' +
          '<div class="mecha-dream-entrance__veil" aria-hidden="true"></div>' +
          '<span class="mecha-dream-entrance__sr">AI 之梦梦境入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (dreamEntranceFinish !== finish) return;
          dreamEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (root.dataset.dreamEntrance) delete root.dataset.dreamEntrance;
          if (dreamEntranceLayer === layer) dreamEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        dreamEntranceFinish = finish;
        dreamEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-dream-entrance-exit') finish();
        });
        timers.push(window.setTimeout(() => {
          if (dreamEntranceFinish !== finish) return;
          root.dataset.dreamEntrance = 'bloom';
        }, DREAM_ENTRANCE_SURGE_AT_MS));
        timers.push(window.setTimeout(() => {
          if (dreamEntranceFinish !== finish) return;
          if (root.dataset.dreamEntrance === 'bloom') delete root.dataset.dreamEntrance;
        }, DREAM_ENTRANCE_SURGE_OFF_MS));
        timers.push(window.setTimeout(finish, DREAM_ENTRANCE_CLEANUP_MS));
        dreamLastDate = today;
        writeEntranceDate(DREAM_ENTRANCE_KEYS, today);
        return true;
      };

      // FUTURE // ORBITAL AEGIS BOOT: white-cyan holo gantry + AEGIS head.
      const playFutureEntrance = () => {
        if (disposed || futureEntranceState.locked || synthEntranceState.locked || entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && futureLastDate === today) return false;
        if (futureEntranceFinish) futureEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-future-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Future Mecha orbital AEGIS boot entrance animation playing. Theme switching and typing are temporarily locked.');
        const chars = Array.from('未来机甲').map((ch, i) =>
          `<i style="--ci:${i}">${ch}</i>`
        ).join('');
        layer.innerHTML =
          `<div class="mecha-future-entrance__scene" aria-hidden="true">${FUTURE_ENTRANCE_SCENE_MARKUP}</div>` +
          '<div class="mecha-future-entrance__flare" aria-hidden="true"></div>' +
          '<div class="mecha-future-entrance__scan" aria-hidden="true"></div>' +
          '<div class="mecha-future-entrance__frame" aria-hidden="true"></div>' +
          '<div class="mecha-future-entrance__hud" aria-hidden="true"><span>ORBITAL AEGIS // BOOT SEQUENCE</span><span>UPLINK 98.6% // SYNC</span></div>' +
          '<div class="mecha-future-entrance__title" aria-hidden="true">' +
            '<span class="future-et__eyebrow">AERO FRAME // MK.V · ORBITAL AEGIS</span>' +
            `<strong class="future-et__main">${chars}</strong>` +
            '<span class="future-et__sub">F U T U R E   M E C H A</span>' +
          '</div>' +
          '<div class="mecha-future-entrance__telemetry" aria-hidden="true"><span>AEGIS CORE // ONLINE</span><span>RAIL SYNC 100% // PILOT LINK READY</span></div>' +
          '<span class="mecha-dream-entrance__sr">未来机甲轨道神盾启动入场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (futureEntranceFinish !== finish) return;
          futureEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (root.dataset.futureEntrance) delete root.dataset.futureEntrance;
          if (futureEntranceLayer === layer) futureEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        futureEntranceFinish = finish;
        futureEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-future-entrance-exit') finish();
        });
        timers.push(window.setTimeout(finish, FUTURE_ENTRANCE_CLEANUP_MS));
        futureLastDate = today;
        writeEntranceDate(FUTURE_ENTRANCE_KEYS, today);
        return true;
      };

      // SYNTH // THUNDER PROTOCOL: violet stormfront, twin arc strikes and a
      // glitching title. The real SYNTH wallpaper is revealed underneath at
      // the end of the last thunder fade.
      const playSynthEntrance = () => {
        if (disposed || synthEntranceState.locked || entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || entranceState.disabled || typeof document === 'undefined') return false;
        const today = todayKey();
        if (!entranceState.loop && synthLastDate === today) return false;
        if (synthEntranceFinish) synthEntranceFinish();

        const layer = document.createElement('div');
        layer.className = 'mecha-synth-entrance';
        layer.setAttribute('role', 'status');
        layer.setAttribute('aria-live', 'polite');
        layer.setAttribute('aria-label', 'Synth Protocol thunder opening animation playing. Theme switching and typing are temporarily locked.');
        const chars = Array.from('幻紫协议').map((ch, i) =>
          `<i data-ch="${ch}" style="--ci:${i}">${ch}</i>`
        ).join('');
        layer.innerHTML =
          '<div class="mecha-synth-entrance__sky" aria-hidden="true"></div>' +
          `<div class="mecha-synth-entrance__storm" aria-hidden="true">${SYNTH_ENTRANCE_STORM_MARKUP}</div>` +
          '<div class="mecha-synth-entrance__rounds" aria-hidden="true"></div>' +
          '<div class="mecha-synth-entrance__rain" aria-hidden="true"></div>' +
          '<div class="mecha-synth-entrance__flash" aria-hidden="true"></div>' +
          '<div class="mecha-synth-entrance__glitch" aria-hidden="true"></div>' +
          '<div class="mecha-synth-entrance__frame" aria-hidden="true"></div>' +
          '<div class="mecha-synth-entrance__hud" aria-hidden="true"><span>SYNTH PROTOCOL // THUNDER PROTOCOL</span><span>VOLTAGE 7.2 MV // ARC STABLE</span></div>' +
          '<div class="mecha-synth-entrance__title" aria-hidden="true">' +
            '<span class="synth-et__eyebrow">SYNTH PROTOCOL // STORM BREACH</span>' +
            `<strong class="synth-et__main">${chars}</strong>` +
            '<span class="synth-et__rule"></span>' +
            '<span class="synth-et__sub">S Y N T H   P R O T O C O L</span>' +
          '</div>' +
          '<div class="mecha-synth-entrance__telemetry" aria-hidden="true"><span>NEON GRID // OVERCLOCKED</span><span>ARC LOCK 98.6% // PURGE READY</span></div>' +
          '<span class="mecha-dream-entrance__sr">幻紫协议雷霆开场动画播放中，已暂时锁定主题切换与文字输入</span>';

        const active = document.activeElement;
        if (active && typeof active.blur === 'function' && active !== document.body && active !== layer) {
          try { active.blur(); } catch (_) { /* focus already moved */ }
        }
        const blockEvents = [
          'keydown', 'keypress', 'beforeinput', 'input', 'paste', 'copy', 'cut', 'drop', 'dragstart',
          'compositionstart', 'compositionupdate', 'compositionend', 'focusin',
          'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
          'wheel', 'touchstart', 'touchmove',
        ];
        const blocker = (event) => {
          if (event.type === 'focusin' && event.target && event.target !== layer && !layer.contains(event.target)
            && typeof event.target.blur === 'function') {
            try { event.target.blur(); } catch (_) { /* external focus is ignored while locked */ }
          }
          event.preventDefault();
          event.stopImmediatePropagation();
          event.stopPropagation();
        };
        const captureOpts = { capture: true, passive: false };
        for (const type of blockEvents) window.addEventListener(type, blocker, captureOpts);

        const timers = [];
        const finish = () => {
          if (synthEntranceFinish !== finish) return;
          synthEntranceFinish = null;
          for (const id of timers) window.clearTimeout(id);
          timers.length = 0;
          for (const type of blockEvents) window.removeEventListener(type, blocker, captureOpts);
          if (layer.isConnected) layer.remove();
          if (synthEntranceLayer === layer) synthEntranceLayer = null;
          if (!disposed && (entranceState.locked || oceanEntranceState.locked || emberEntranceState.locked || rheinEntranceState.locked || dreamEntranceState.locked || futureEntranceState.locked || synthEntranceState.locked)) setEntrancesLocked(false);
        };
        synthEntranceFinish = finish;
        synthEntranceLayer = layer;
        setEntrancesLocked(true);
        document.body.appendChild(layer);
        layer.addEventListener('animationend', (event) => {
          if (event.target === layer && event.animationName === 'mecha-synth-entrance-out') finish();
        });
        timers.push(window.setTimeout(finish, SYNTH_ENTRANCE_CLEANUP_MS));
        synthLastDate = today;
        writeEntranceDate(SYNTH_ENTRANCE_KEYS, today);
        return true;
      };

      const entrancePlayers = {
        cryo: playCryoEntrance,
        ember: playEmberEntrance,
        ocean: playOceanEntrance,
        rheinmetall: playRheinEntrance,
        dream: playDreamEntrance,
        future: playFutureEntrance,
        synth: playSynthEntrance,
      };

      const commitPreset = (preset) => {
        if (!PRESET_BY_KEY[preset]) preset = 'cryo';
        visualPreset = preset;
        applying = true;
        try {
          if (preset === 'off') {
            clearSkin();
            if (theme.getTheme().preference.startsWith('mecha-')) {
              theme.setTheme(savedBuiltin() || 'system');
            }
          } else {
            const current = theme.getTheme().preference;
            if (!current.startsWith('mecha-')) rememberBuiltin(current);
            root.dataset.mechaTheme = preset;
            theme.setTheme('mecha-' + preset);
          }
        } finally {
          applying = false;
        }
      };

      const applyPreset = (preset, animate) => {
        if (!PRESET_BY_KEY[preset]) preset = 'cryo';
        // Commit in the same task as the click (no next-frame snapshot and no
        // full-page rasterisation); only play the light veil when replacing
        // an already visible finish, not on boot, HMR restore or first adopt.
        const changing = animate && visualPreset !== null && visualPreset !== preset;
        let entranceStarted = false;
        if (changing) {
          try {
            const playEntrance = entrancePlayers[preset];
            if (playEntrance) entranceStarted = playEntrance();
          } catch (error) { console.warn('[mecha-theme] entrance unavailable', error); }
        }
        if (changing && !entranceStarted) playSwitchVeil(preset);
        commitPreset(preset);
      };

      const bridge = {
        preview: (value) => {
          if (disposed || !PRESET_BY_KEY[value]) return;
          previewTarget = value;
          if (visualPreset !== value) applyPreset(value, true);
        },
        revert: (value) => {
          if (disposed || (value && previewTarget !== value)) return;
          previewTarget = null;
          const target = configPreset || 'off';
          if (visualPreset !== target) applyPreset(target, true);
        },
        entrance: entrancePrefs,
      };

      const scheduleReassert = () => {
        if (reassertQueued || disposed) return;
        reassertQueued = true;
        queueMicrotask(() => {
          reassertQueued = false;
          if (disposed || applying) return;
          const desired = previewTarget || configPreset;
          if (!desired || desired === 'off') return;
          const wanted = 'mecha-' + desired;
          const preference = theme.getTheme().preference;
          if (preference === wanted) {
            root.dataset.mechaTheme = desired;
            visualPreset = desired;
            return;
          }
          if (!preference.startsWith('mecha-')) rememberBuiltin(preference);
          applying = true;
          try {
            root.dataset.mechaTheme = desired;
            theme.setTheme(wanted);
            visualPreset = desired;
          } catch (error) {
            console.warn('[mecha-theme] unable to re-assert preset', wanted, error);
          } finally {
            applying = false;
          }
        });
      };

      const onThemeChange = () => {
        if (applying || disposed) return;
        const preference = theme.getTheme().preference;
        // The durable ui-theme preference only accepts built-in ids. Whenever
        // any settings namespace changes, DSH's shared settings mirror causes
        // ThemeRuntime to re-adopt that built-in preference. While our durable
        // preset is active, re-assert it without writing to the host again.
        const desired = previewTarget || configPreset;
        if (desired && desired !== 'off') {
          const wanted = 'mecha-' + desired;
          if (preference !== wanted) {
            if (!preference.startsWith('mecha-')) rememberBuiltin(preference);
            // Never call setTheme() synchronously inside theme/change:
            // ThemeRuntime hands the same stale snapshot to every listener,
            // so a nested publish here would be overwritten by later listeners
            // (ThemePresenter on cold start). Re-assert after dispatch instead.
            scheduleReassert();
          } else {
            root.dataset.mechaTheme = desired;
            visualPreset = desired;
          }
          return;
        }
        clearSkin();
        visualPreset = desired === 'off' ? 'off' : null;
        if (desired === 'off' && preference.startsWith('mecha-')) {
          applying = true;
          try { theme.setTheme(savedBuiltin() || 'system'); } finally { applying = false; }
          return;
        }
        if (!preference.startsWith('mecha-')) rememberBuiltin(preference);
      };

      const adoptSnapshot = () => {
        const snapshot = form.getSnapshot();
        if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) return;
        ready = true;
        const preset = PRESET_BY_KEY[snapshot.value.preset] ? snapshot.value.preset : 'cryo';
        if (preset === configPreset) {
          if (!previewTarget && visualPreset !== preset) applyPreset(preset, true);
          return;
        }
        configPreset = preset;
        if (previewTarget) {
          // A save is in flight: wait for the durable value the preview asked
          // for instead of snapping back to an older intermediate snapshot.
          if (preset === previewTarget) {
            previewTarget = null;
            if (visualPreset !== preset) commitPreset(preset);
          }
          return;
        }
        if (visualPreset !== preset) applyPreset(preset, visualPreset !== null);
      };

      const offTheme = ctx.on('theme/change', onThemeChange);
      const offForm = form.subscribe(adoptSnapshot);
      adoptSnapshot();

      ctx.effect(() => () => {
        disposed = true;
        previewTarget = null;
        clearSwitchVeil();
        if (cryoEntranceFinish) cryoEntranceFinish();
        if (oceanEntranceFinish) oceanEntranceFinish();
        if (emberEntranceFinish) emberEntranceFinish();
        if (rheinEntranceFinish) rheinEntranceFinish();
        if (dreamEntranceFinish) dreamEntranceFinish();
        if (futureEntranceFinish) futureEntranceFinish();
        if (synthEntranceFinish) synthEntranceFinish();
        entranceListeners.clear();
        if (typeof offForm === 'function') offForm();
        if (typeof offTheme === 'function') offTheme();
        clearSkin();
        visualPreset = null;
        if (theme.getTheme().preference.startsWith('mecha-')) {
          theme.setTheme(savedBuiltin() || 'system');
        }
        for (const dispose of disposers) {
          try { dispose(); } catch (_) { /* already removed */ }
        }
      }, 'mecha-theme: theme bridge');

      ctx.effect(() => ctx.configForms.whileServed([NAMESPACE], () => {
        const offDock = ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'mecha-theme.dock', order: 60, locale: NAMESPACE,
          inject: () => ({ form, bridge }),
        }, MechaDock));
        const offRow = ctx.slots.inject('settings.general.group.display.item', () => ctx.slots.register({
          name: 'settings.general.group.display.item', id: 'mecha-theme.settings', order: 12, locale: NAMESPACE,
          inject: () => ({ form, bridge }),
        }, MechaSettingsRow));
        return () => {
          if (typeof offDock === 'function') offDock();
          if (typeof offRow === 'function') offRow();
        };
      }), 'mecha-theme: slots');
    }

    return { inject: ['theme', 'slots', 'locale', 'configForms'], apply };
  },
});
