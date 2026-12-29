import z from '@deepseek-ai/schemastery';

/** Values accepted by the `preset` preference. */
export const MECHA_PRESETS = ['cryo', 'ember', 'synth', 'rheinmetall', 'future', 'ocean', 'dream', 'off'];

/** Persisted user preference, surfaced to the browser through configForms. */
export const Config = z.object({
  preset: z.union([...MECHA_PRESETS]).default('cryo').volatile(),
});

/** Register the settings namespace; the browser half owns rendering. */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
  });
}
