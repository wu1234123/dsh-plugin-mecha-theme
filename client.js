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

    const ACTIVE_PRESETS = [CRYO, EMBER, SYNTH];
    const PRESET_LIST = [...ACTIVE_PRESETS, NEUTRAL];
    const PRESET_BY_KEY = Object.fromEntries(PRESET_LIST.map((p) => [p.value, p]));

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
      'preset.cryo': '极寒协议',
      'preset.cryo.tag': '枪灰金属 · 冰蓝神经回路',
      'preset.ember': '熔金协议',
      'preset.ember.tag': '碳黑装甲 · 琥珀热能',
      'preset.synth': '幻紫协议',
      'preset.synth.tag': '黑曜石基底 · 电紫霓虹',
      'preset.off': '原厂外观',
      'preset.off.tag': '解除涂装 · 恢复原厂主题',
      'settings.title': '机甲主题 · 预设涂装',
      'settings.description': '为界面加载未来机械涂装：冷冽金属底材、霓虹描边、战术网格与 HUD 叠层。选择即生效，并会自动记住你的预设。',
      'settings.badge': 'PRESET ENGINE · 3 UNITS',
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
      'preset.cryo': 'Cryo Protocol',
      'preset.cryo.tag': 'Gunmetal · Ice-blue circuitry',
      'preset.ember': 'Ember Protocol',
      'preset.ember.tag': 'Carbon armor · Amber heat',
      'preset.synth': 'Synth Protocol',
      'preset.synth.tag': 'Obsidian · Electric violet neon',
      'preset.off': 'Stock Appearance',
      'preset.off.tag': 'Remove skin · Restore stock theme',
      'settings.title': 'Mecha Theme · Paint Presets',
      'settings.description': 'Load a futuristic mecha finish: cold metal plating, neon edges, tactical grid and HUD overlays. Changes apply instantly and are remembered.',
      'settings.badge': 'PRESET ENGINE · 3 UNITS',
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
      return { id: p.themeId, colorScheme: 'dark', tokens: buildTokens(p) };
    }

    const CSS = `
html[data-mecha-theme] {
  --mecha-accent: 53 242 255;
  --mecha-accent-2: 120 167 255;
  --mecha-hot: 255 79 163;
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
html[data-mecha-theme] ::selection {
  background: rgb(var(--mecha-accent) / 0.34);
  color: #ffffff;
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
}
.mecha-fx__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgb(var(--mecha-accent) / 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--mecha-accent) / 0.055) 1px, transparent 1px),
    radial-gradient(ellipse at 78% 8%, rgb(var(--mecha-accent) / 0.14), transparent 46%),
    radial-gradient(ellipse at 15% 95%, rgb(var(--mecha-accent-2) / 0.1), transparent 44%);
  background-size: 52px 52px, 52px 52px, 100% 100%, 100% 100%;
  -webkit-mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.9), rgb(0 0 0 / 0.32));
  mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.9), rgb(0 0 0 / 0.32));
}
.mecha-fx__scan {
  position: absolute;
  inset: 0;
  opacity: 0.35;
  background: repeating-linear-gradient(to bottom, rgb(255 255 255 / 0.022) 0px, rgb(255 255 255 / 0.022) 1px, transparent 1px, transparent 4px);
  mix-blend-mode: screen;
}
.mecha-fx__sweep {
  position: absolute;
  left: 0;
  right: 0;
  top: -20%;
  height: 170px;
  background: linear-gradient(to bottom, transparent 0%, rgb(var(--mecha-accent) / 0.045) 42%, rgb(var(--mecha-accent) / 0.11) 50%, rgb(var(--mecha-accent) / 0.045) 58%, transparent 100%);
  mix-blend-mode: screen;
  animation: mecha-sweep 11s linear infinite;
}
.mecha-topline {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  opacity: 0.85;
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
@keyframes mecha-sweep {
  from { transform: translateY(0); }
  to { transform: translateY(140vh); }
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
  background: linear-gradient(135deg, rgb(var(--hud-bg) / 0.95), rgb(var(--hud-bg2) / 0.84));
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
  backdrop-filter: blur(16px) saturate(1.3);
  clip-path: polygon(9px 0, 100% 0, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0 100%, 0 9px);
  box-shadow: inset 0 0 18px rgb(var(--hud-accent) / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.06);
  transition: border-color 0.18s ease, background 0.18s ease, filter 0.18s ease;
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
  color: rgb(226 238 248);
  border: 1px solid rgb(var(--hud-accent) / 0.4);
  background: linear-gradient(155deg, rgb(var(--hud-bg2) / 0.97), rgb(var(--hud-bg) / 0.98));
  -webkit-backdrop-filter: blur(22px) saturate(1.35);
  backdrop-filter: blur(22px) saturate(1.35);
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
  color: #f1f7ff;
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
  color: rgb(228 238 250);
  cursor: pointer;
  outline: none;
  font-family: inherit;
  border: 1px solid rgb(255 255 255 / 0.1);
  background: rgb(8 14 22 / 0.62);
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
  background: rgb(var(--tile-accent) / 0.08);
}
.mecha-tile[data-selected="true"] {
  border-color: rgb(var(--tile-accent) / 0.9);
  background: linear-gradient(145deg, rgb(var(--tile-accent) / 0.18), rgb(8 14 22 / 0.65));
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
  color: #f1f7ff;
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
  color: #8298ad;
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
.mecha-panel__current { white-space: nowrap; color: #8298ad; }
.mecha-panel__current b { font-weight: 500; letter-spacing: 0.1em; color: #eaf5ff; }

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
  grid-template-columns: repeat(4, minmax(0, 1fr));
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

@media (prefers-reduced-motion: reduce) {
  .mecha-fx__sweep,
  .mecha-panel__dot,
  .mecha-panel__status i,
  .mecha-settings__status i {
    animation: none !important;
  }
  .mecha-panel { animation: none; }
  .mecha-trigger::before { display: none; }
  .mecha-trigger,
  .mecha-tile,
  .mecha-card { transition: none; }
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

    function readPreset(snapshot) {
      if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) return null;
      const value = snapshot.value.preset;
      return PRESET_BY_KEY[value] ? value : null;
    }

    function usePresetWriter(form, snapshot, presetValue) {
      const [busy, setBusy] = useState(false);
      const [failed, setFailed] = useState(false);
      useEffect(() => {
        if (snapshot && snapshot.status === 'ready') setFailed(false);
      }, [snapshot && snapshot.revision, snapshot && snapshot.status]);
      const choose = useCallback((value) => {
        if (busy || value === presetValue) return;
        if (!snapshot || snapshot.status !== 'ready' || !snapshot.writable) return;
        setFailed(false);
        setBusy(true);
        Promise.resolve(form.set('preset', value))
          .then((accepted) => { if (!accepted) setFailed(true); }, () => setFailed(true))
          .finally(() => setBusy(false));
      }, [busy, presetValue, snapshot, form]);
      return { busy, failed, choose };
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
      };
    }

    function MechaOverlay({ form, t }) {
      const snapshot = useForm(form);
      const presetValue = readPreset(snapshot);
      const activeDef = presetValue && presetValue !== 'off' ? PRESET_BY_KEY[presetValue] : null;
      const ready = snapshot && snapshot.status === 'ready';
      const { busy, failed, choose } = usePresetWriter(form, snapshot, presetValue);
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      const tone = statusTone(snapshot, busy, failed);
      const disabled = !ready || !snapshot.writable || busy;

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

      const activeCode = activeDef ? activeDef.code : (ready && presetValue === 'off' ? 'OFF' : '···');
      const triggerLabel = `${t('dock.toggle')}${activeDef ? ' · ' + activeDef.code : ''}`;

      const tiles = PRESET_LIST.map((def) => {
        const selected = ready && presetValue === def.value;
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
      });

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
          onClick: () => setOpen((value) => !value),
        },
        h('span', { className: 'mecha-trigger__mark', 'aria-hidden': true }, h(MechaMark, { size: 15 })),
        h('span', { className: 'mecha-trigger__title' }, 'MECHA'),
        h('span', { className: 'mecha-trigger__code' }, activeCode),
        h('span', { className: 'mecha-trigger__chev', 'aria-hidden': true },
          h('svg', { width: 8, height: 8, viewBox: '0 0 10 10', fill: 'none' },
            h('path', { d: 'M2 3.5 5 6.5 8 3.5', stroke: 'currentColor', strokeWidth: '1.4', strokeLinecap: 'round', strokeLinejoin: 'round' })))));
    }

    function MechaFx() {
      return h('div', { className: 'mecha-fx', 'aria-hidden': true },
        h('div', { className: 'mecha-fx__grid' }),
        h('div', { className: 'mecha-fx__scan' }),
        h('div', { className: 'mecha-fx__sweep' }),
        h('div', { className: 'mecha-topline' }),
        h('span', { className: 'mecha-corner mecha-corner--tl' }),
        h('span', { className: 'mecha-corner mecha-corner--tr' }),
        h('span', { className: 'mecha-corner mecha-corner--bl' }),
        h('span', { className: 'mecha-corner mecha-corner--br' }));
    }

    function MechaDock(props) {
      return h(React.Fragment, null, h(MechaFx), h(MechaOverlay, props));
    }

    function MechaSettingsRow({ form, t }) {
      const snapshot = useForm(form);
      const presetValue = readPreset(snapshot);
      const activeDef = presetValue && presetValue !== 'off' ? PRESET_BY_KEY[presetValue] : null;
      const ready = snapshot && snapshot.status === 'ready';
      const { busy, failed, choose } = usePresetWriter(form, snapshot, presetValue);
      const tone = statusTone(snapshot, busy, failed);
      const disabled = !ready || !snapshot.writable || busy;
      const uiDef = activeDef || NEUTRAL;
      const activeCode = activeDef ? activeDef.code : (ready && presetValue === 'off' ? 'STOCK' : '—');
      const style = { '--ui-accent': uiDef.accentRgb, '--ui-accent2': uiDef.accent2Rgb };

      const cards = PRESET_LIST.map((def) => {
        const selected = ready && presetValue === def.value;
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
        'data-preset': presetValue || 'unknown',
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
      let ready = false;
      let applying = false;
      let disposed = false;

      const clearSkin = () => { delete root.dataset.mechaTheme; };

      const applyPreset = (preset) => {
        if (!PRESET_BY_KEY[preset]) preset = 'cryo';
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

      const onThemeChange = () => {
        if (applying || disposed) return;
        const preference = theme.getTheme().preference;
        // The durable ui-theme preference only accepts built-in ids. Whenever
        // any settings namespace changes, DSH's shared settings mirror causes
        // ThemeRuntime to re-adopt that built-in preference. While our durable
        // preset is active, re-assert it without writing to the host again.
        if (configPreset && configPreset !== 'off') {
          const wanted = 'mecha-' + configPreset;
          if (preference !== wanted) {
            if (!preference.startsWith('mecha-')) rememberBuiltin(preference);
            applying = true;
            try {
              root.dataset.mechaTheme = configPreset;
              theme.setTheme(wanted);
            } catch (error) {
              console.warn('[mecha-theme] unable to re-assert preset', wanted, error);
            } finally {
              applying = false;
            }
          } else {
            root.dataset.mechaTheme = configPreset;
          }
          return;
        }
        clearSkin();
        if (!preference.startsWith('mecha-')) rememberBuiltin(preference);
      };

      const adoptSnapshot = () => {
        const snapshot = form.getSnapshot();
        if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) return;
        ready = true;
        const preset = PRESET_BY_KEY[snapshot.value.preset] ? snapshot.value.preset : 'cryo';
        if (preset === configPreset) return;
        configPreset = preset;
        if (preset === 'off') {
          clearSkin();
          if (theme.getTheme().preference.startsWith('mecha-')) applyPreset('off');
        } else if (theme.getTheme().preference !== 'mecha-' + preset) {
          applyPreset(preset);
        } else {
          root.dataset.mechaTheme = preset;
        }
      };

      const offTheme = ctx.on('theme/change', onThemeChange);
      const offForm = form.subscribe(adoptSnapshot);
      adoptSnapshot();

      ctx.effect(() => () => {
        disposed = true;
        if (typeof offForm === 'function') offForm();
        if (typeof offTheme === 'function') offTheme();
        clearSkin();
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
          inject: () => ({ form }),
        }, MechaDock));
        const offRow = ctx.slots.inject('settings.general.group.display.item', () => ctx.slots.register({
          name: 'settings.general.group.display.item', id: 'mecha-theme.settings', order: 12, locale: NAMESPACE,
          inject: () => ({ form }),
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
