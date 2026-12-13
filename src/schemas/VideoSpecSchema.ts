import { z } from 'zod';

const MAX_WORDS_OVERLAY = 5;
const MAX_WORDS_PILL = 3;
const MAX_STATIC_HOLD_SEC = 3.0;
const MIN_SFX_GAP_SEC = 0.35;

export function countWords(text: string): number {
  const cleaned = String(text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export const BANNED_TROPES = [
  'calloutTitle+calloutSub',
  'stacked-dark-boxes',
  'text-wall-sidebar',
  'css-linear-transition',
  'sine-scale-wobble-on-text',
  'unzoomed-static-png',
] as const;

export const SceneSpecSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  startSec: z.number().nonnegative(),
  durationSec: z.number().positive().max(MAX_STATIC_HOLD_SEC * 4),
  maxStaticHoldSec: z.number().positive().max(MAX_STATIC_HOLD_SEC).optional().default(2.6),
  headline: z
    .string()
    .min(1)
    .refine((val) => countWords(val) <= MAX_WORDS_OVERLAY, {
      message: `Scene headline must be <= ${MAX_WORDS_OVERLAY} words (show, don't tell)`,
    }),
  kicker: z
    .string()
    .refine((val) => countWords(val) <= MAX_WORDS_PILL, {
      message: `Scene kicker must be <= ${MAX_WORDS_PILL} words`,
    })
    .optional(),
  visualMetaphor: z.string().min(4),
  cameraAction: z.string().min(3),
  sfxSec: z.number().nonnegative().optional(),
  sfxRole: z.string().optional(),
});

export const VideoSpecSchema = z
  .object({
    schemaVersion: z.literal('1.0.0').default('1.0.0'),
    title: z.string().min(2),
    aspectRatio: z.enum(['16:9', '9:16', '1:1', '4:5']),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    fps: z.union([z.literal(30), z.literal(60)]),
    durationSec: z.number().positive(),
    hookBudgetWords: z.number().int().min(1).max(MAX_WORDS_OVERLAY),
    maxSimultaneousOverlayWords: z.number().int().min(1).max(10),
    maxStaticHoldSec: z.number().positive().max(MAX_STATIC_HOLD_SEC),
    minSfxGapSec: z.number().min(MIN_SFX_GAP_SEC),
    targetLufs: z.number().min(-16.5).max(-13.5),
    maxTruePeakDbtp: z.number().max(-1.0),
    bannedTropesPresent: z.array(z.string()).max(0, 'Banned visual tropes must remain empty'),
    scenes: z.array(SceneSpecSchema).min(2),
  })
  .superRefine((spec, ctx) => {
    const sfxTimes = spec.scenes
      .map((s) => s.sfxSec)
      .filter((v): v is number => typeof v === 'number')
      .sort((a, b) => a - b);

    for (let i = 1; i < sfxTimes.length; i++) {
      const gap = sfxTimes[i] - sfxTimes[i - 1];
      if (gap < spec.minSfxGapSec - 1e-4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `SFX cue spacing ${gap.toFixed(3)}s is below minSfxGapSec=${spec.minSfxGapSec}s`,
        });
      }
    }

    const totalCovered = spec.scenes.reduce((acc, s) => Math.max(acc, s.startSec + s.durationSec), 0);
    if (totalCovered > spec.durationSec + 0.5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Scenes extend to ${totalCovered.toFixed(2)}s exceeding declared durationSec=${spec.durationSec}s`,
      });
    }
  });

export type SceneSpec = z.infer<typeof SceneSpecSchema>;
export type VideoSpec = z.infer<typeof VideoSpecSchema>;

export function validateVideoSpec(raw: unknown): {
  valid: boolean;
  data?: VideoSpec;
  errors: string[];
} {
  const parsed = VideoSpecSchema.safeParse(raw);
  if (parsed.success) {
    return { valid: true, data: parsed.data, errors: [] };
  }
  return {
    valid: false,
    errors: parsed.error.issues.map((iss) => `${iss.path.join('.') || 'spec'}: ${iss.message}`),
  };
}
