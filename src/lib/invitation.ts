import { z } from "zod";

export const NO_BEHAVIORS = ["runaway", "shrink", "multiply", "tease"] as const;
export type NoBehavior = (typeof NO_BEHAVIORS)[number];

export const INTRO_TYPES = ["none", "heart", "fog", "letter"] as const;
export type IntroType = (typeof INTRO_TYPES)[number];

export const INVITATION_THEMES = [
  "classic",
  "soft-pink",
  "sunset",
  "aurora",
  "lavender",
  "berry",
  "dark-vibe",
  "neon",
] as const;
export type InvitationTheme = (typeof INVITATION_THEMES)[number];

export const DEFAULT_CONFIRM_TEXT = "Серьёзно? Не передумаешь? 👀";
export const DEFAULT_CONFIRM_YES_LABEL = "Точно иду!";
export const DEFAULT_FINAL_TITLE = "Ура, договорились!";
export const DEFAULT_FINAL_DESCRIPTION = "Буду очень ждать нашу встречу. До скорого!";

export function isSafeStickerUrl(val: string): boolean {
  if (!/^\/stickers\/[A-Za-z0-9._~%-]+$/.test(val) || val.includes("..")) {
    return false;
  }
  try {
    const decoded = decodeURIComponent(val.slice("/stickers/".length));
    return (
      decoded.length > 0 &&
      !decoded.includes("..") &&
      !decoded.includes("/") &&
      !decoded.includes("\\") &&
      !decoded.includes("\0")
    );
  } catch {
    return false;
  }
}

const optionalStickerUrlSchema = z
  .string()
  .trim()
  .max(500, "Путь к стикеру слишком длинный")
  .refine((val) => val === "" || isSafeStickerUrl(val), {
    message: "Можно выбрать только стикер из локальной коллекции /stickers/",
  })
  .nullable()
  .optional();

const LINK_PATTERN = /(?:https?:\/\/|t\.me\/|www\.)/i;
const NO_LINKS_MESSAGE = "Ссылки в тексте запрещены";

export const slugParamSchema = z.string().regex(/^[A-Za-z0-9_-]{4,64}$/);

export const createInvitationSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Напиши вопрос хотя бы из 3 символов")
    .max(140, "Максимум 140 символов")
    .refine((val) => !LINK_PATTERN.test(val), NO_LINKS_MESSAGE),
  introType: z.enum(INTRO_TYPES).default("none"),
  yesLabel: z.string().trim().min(1, "Укажи текст кнопки «Да»").max(24).default("Да!"),
  noLabel: z.string().trim().min(1, "Укажи текст кнопки «Нет»").max(24).default("Нет"),
  confirmText: z
    .string()
    .trim()
    .max(140)
    .refine((val) => !LINK_PATTERN.test(val), NO_LINKS_MESSAGE)
    .nullable()
    .optional(),
  confirmYesLabel: z
    .string()
    .trim()
    .min(1, "Укажи текст кнопки подтверждения")
    .max(24)
    .default(DEFAULT_CONFIRM_YES_LABEL),
  confirmStickerUrl: optionalStickerUrlSchema,
  dateStickerUrl: optionalStickerUrlSchema,
  activityStickerUrl: optionalStickerUrlSchema,
  dateOptions: z
    .array(z.string().trim().min(1).max(48))
    .max(3, "Максимум 3 варианта времени"),
  activityOptions: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(40)
        .refine((val) => !LINK_PATTERN.test(val), NO_LINKS_MESSAGE),
    )
    .max(4, "Максимум 4 варианта активности"),
  noBehavior: z.enum(NO_BEHAVIORS),
  theme: z.enum(INVITATION_THEMES),
  stickerUrl: optionalStickerUrlSchema,
  finalTitle: z
    .string()
    .trim()
    .min(1, "Укажи заголовок финального экрана")
    .max(80)
    .default(DEFAULT_FINAL_TITLE),
  finalDescription: z
    .string()
    .trim()
    .min(1, "Укажи описание финального экрана")
    .max(200)
    .default(DEFAULT_FINAL_DESCRIPTION),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export const acceptInvitationSchema = z.object({
  chosenDate: z.string().trim().max(48).nullable().optional(),
  chosenActivity: z
    .string()
    .trim()
    .max(40)
    .refine((val) => !LINK_PATTERN.test(val), NO_LINKS_MESSAGE)
    .nullable()
    .optional(),
});

export interface VibeOption {
  value: string;
  emoji: string;
  label: string;
  finalLabel: string;
}

export const VIBE_OPTIONS: VibeOption[] = [
  { value: "☕ По капучино?", emoji: "☕", label: "По капучино?", finalLabel: "Идём пить кофе" },
  { value: "🎬 Залипнуть в кино", emoji: "🎬", label: "Залипнуть в кино", finalLabel: "Идём в кино" },
  { value: "🚶 Пошататься по городу", emoji: "🚶", label: "Пошататься по городу", finalLabel: "Гуляем вдвоём" },
  { value: "🍕 Заточить пиццу", emoji: "🍕", label: "Заточить пиццу", finalLabel: "Идём есть пиццу" },
  { value: "🎮 Зарубиться в катку", emoji: "🎮", label: "Зарубиться в катку", finalLabel: "Рубимся в катку" },
  { value: "🌯 Зацепить шавуху", emoji: "🌯", label: "Зацепить шавуху", finalLabel: "Идём за шаурмой" },
  { value: "🌅 Поймать закат", emoji: "🌅", label: "Поймать закат", finalLabel: "Встречаем закат" },
  { value: "🛋️ Почиллить дома", emoji: "🛋️", label: "Почиллить дома", finalLabel: "Чиллим дома" },
  { value: "🎤 Поорать в караоке", emoji: "🎤", label: "Поорать в караоке", finalLabel: "Идём в караоке" },
  { value: "🎳 Сбить страйки", emoji: "🎳", label: "Сбить страйки", finalLabel: "Идём в боулинг" },
  { value: "🍦 Взять морожку", emoji: "🍦", label: "Взять морожку", finalLabel: "Едим мороженое" },
  { value: "🎨 Заценить выставку", emoji: "🎨", label: "Заценить выставку", finalLabel: "Идём на выставку" },
];

export const DEFAULT_VIBE_OPTIONS = [
  VIBE_OPTIONS[0].value,
  VIBE_OPTIONS[1].value,
  VIBE_OPTIONS[2].value,
  VIBE_OPTIONS[3].value,
] as const;

export const VIBE_POOL: string[] = VIBE_OPTIONS.map((v) => v.value);

export const CUSTOM_VIBE_EMOJIS = [
  "✨",
  "🍷",
  "🎭",
  "🚲",
  "🍣",
  "🎡",
  "🔥",
  "🍓",
  "🍰",
  "🎧",
];

export function parseVibeOption(raw: string): { emoji: string; label: string; finalLabel: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { emoji: "✨", label: "", finalLabel: "" };

  let emoji = "✨";
  let label = trimmed;

  const spaceIdx = trimmed.indexOf(" ");
  if (spaceIdx > 0 && spaceIdx <= 8) {
    const first = trimmed.slice(0, spaceIdx);
    if (/\p{Extended_Pictographic}/u.test(first)) {
      emoji = first;
      label = trimmed.slice(spaceIdx + 1).trim();
    }
  }

  const matched = VIBE_OPTIONS.find(
    (v) => v.value === trimmed || v.label.toLowerCase() === label.toLowerCase(),
  );

  return {
    emoji,
    label,
    finalLabel: matched ? matched.finalLabel : label,
  };
}

const SHORT_MONTHS_RU = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export const FULL_MONTHS_NOMINATIVE_RU = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export const QUICK_TIME_PRESETS = [
  "12:00",
  "15:00",
  "18:00",
  "18:30",
  "19:00",
  "20:00",
  "21:00",
];

export function formatShortRuDate(date: Date): string {
  const day = date.getDate();
  const month = SHORT_MONTHS_RU[date.getMonth()] ?? "";
  return `${day} ${month}`;
}

export function formatDateTimeSlot(date: Date, time: string): string {
  const cleanTime = time.trim();
  const dateStr = formatShortRuDate(date);
  return cleanTime ? `${dateStr} • ${cleanTime}` : dateStr;
}

export function getRelativeDateTag(slot: string, now: Date = new Date()): string | null {
  const datePart = slot.split(/[•,]/)[0]?.trim();
  if (!datePart) return null;

  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offsets: Array<{ offset: number; label: string }> = [
    { offset: 0, label: "Сегодня" },
    { offset: 1, label: "Завтра" },
    { offset: 2, label: "Послезавтра" },
  ];

  for (const item of offsets) {
    const d = new Date(base);
    d.setDate(base.getDate() + item.offset);
    if (formatShortRuDate(d) === datePart) {
      return item.label;
    }
  }
  return null;
}

export function getDefaultDateOptions(now: Date = new Date()): string[] {
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const defaults = [
    { offset: 0, time: "19:00" },
    { offset: 1, time: "19:00" },
    { offset: 2, time: "18:00" },
  ];

  return defaults.map(({ offset, time }) => {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    return formatDateTimeSlot(d, time);
  });
}

export interface InvitationPreset {
  id: string;
  label: string;
  question: string;
  activityOptions: string[];
}

export const INVITATION_PRESETS: InvitationPreset[] = [
  {
    id: "walk",
    label: "Прогулка",
    question: "Пойдёшь гулять в эти выходные?",
    activityOptions: [
      "☕ По капучино?",
      "🚶 Пошататься по городу",
      "🌅 Поймать закат",
      "🍦 Взять морожку",
    ],
  },
  {
    id: "date",
    label: "Свидание",
    question: "Пойдёшь со мной на свидание?",
    activityOptions: [
      "☕ По капучино?",
      "🎬 Залипнуть в кино",
      "🚶 Пошататься по городу",
      "🍕 Заточить пиццу",
    ],
  },
  {
    id: "hangout",
    label: "Вечер дома",
    question: "Соберёмся вечером поиграть или посмотреть кино?",
    activityOptions: [
      "🎮 Зарубиться в катку",
      "🍕 Заточить пиццу",
      "🎬 Залипнуть в кино",
      "🛋️ Почиллить дома",
    ],
  },
];

export const INTRO_OPTIONS: {
  id: IntroType;
  label: string;
  hint: string;
}[] = [
  { id: "none", label: "Без вступления", hint: "Сразу вопрос" },
  { id: "fog", label: "Стекло в дымке", hint: "Протереть экран" },
  { id: "heart", label: "Сердце", hint: "Удерживать 1.5 сек" },
  { id: "letter", label: "Конверт", hint: "Достать записку" },
];

export const NO_BEHAVIOR_OPTIONS: {
  id: NoBehavior;
  label: string;
  hint: string;
}[] = [
  {
    id: "runaway",
    label: "🏃‍♂️ Убегает и дразнится",
    hint: "Отскакивает в сторону и меняет текст на смешные фразы",
  },
  {
    id: "shrink",
    label: "🔍 Тает",
    hint: "Уменьшается после каждого нажатия, пока не исчезнет",
  },
  {
    id: "multiply",
    label: "💘 Множит «Да»",
    hint: "Добавляет новые кнопки согласия",
  },
];

export const THEME_OPTIONS: {
  id: InvitationTheme;
  label: string;
  swatch: string;
}[] = [
  {
    id: "classic",
    label: "Коралл",
    swatch: "linear-gradient(145deg, #FF7B6B, #FF5E62, #FFA07A)",
  },
  {
    id: "soft-pink",
    label: "Лепестки",
    swatch: "linear-gradient(155deg, #FFF1F2, #FFE4E6, #FECDD3)",
  },
  {
    id: "sunset",
    label: "Закат",
    swatch: "linear-gradient(145deg, #FB7185, #F97316, #FDE047)",
  },
  {
    id: "aurora",
    label: "Сияние",
    swatch: "linear-gradient(150deg, #064E3B, #0F766E, #34D399)",
  },
  {
    id: "lavender",
    label: "Аура",
    swatch: "linear-gradient(145deg, #7C3AED, #A855F7, #F472B6)",
  },
  {
    id: "berry",
    label: "Ягода",
    swatch: "linear-gradient(145deg, #881337, #BE123C, #FB7185)",
  },
  {
    id: "dark-vibe",
    label: "Космос",
    swatch: "linear-gradient(160deg, #09090B, #27272A, #F25C4D)",
  },
  {
    id: "neon",
    label: "Неон",
    swatch: "linear-gradient(160deg, #0F172A, #1E1B4B, #22D3EE)",
  },
];

export const TEASE_PHRASES = [
  "Неа 😜",
  "Мимо! 💨",
  "Подумай ещё 🥺",
  "Поймай сначала!",
  "Ну пожалуйста 🙏",
  "Кнопка «Да» рядом 💘",
];

export interface ThemeStyle {
  background: string;
  text: string;
  mutedText: string;
  particle: string;
  metaBorder: string;
  badgeBg: string;
  chipIdle: string;
  chipActive: string;
  playfield: string;
  yesBtn: string;
  noBtn: string;
  stickerBg: string;
  summaryCard: string;
  confettiColors: string[];
}

export const THEME_STYLES: Record<InvitationTheme, ThemeStyle> = {
  classic: {
    background:
      "radial-gradient(circle at 20% 15%, rgba(255,215,195,0.45) 0%, transparent 45%), linear-gradient(155deg, #FF7B6B 0%, #FF5E62 52%, #FFA07A 100%)",
    text: "text-white",
    mutedText: "text-white/85",
    particle: "text-white/35",
    metaBorder: "border-white/20",
    badgeBg: "bg-white/20 text-white/95",
    chipIdle: "border-white/30 bg-white/15 text-white hover:bg-white/25",
    chipActive: "border-white bg-white text-[#E8543E] font-semibold shadow-sm",
    playfield: "border-white/25 bg-white/10",
    yesBtn: "bg-white text-[#E8543E] shadow-[0_8px_20px_-4px_rgba(160,35,20,0.35)]",
    noBtn: "border-white/40 bg-white/20 text-white hover:bg-white/30",
    stickerBg:
      "border-white/50 bg-white/90 shadow-[0_12px_24px_-6px_rgba(180,45,30,0.35),inset_0_2px_4px_rgba(255,255,255,0.9)]",
    summaryCard: "bg-white text-[#4A352E] border-white shadow-[0_10px_24px_-8px_rgba(160,35,20,0.28)]",
    confettiColors: ["#F25C4D", "#FFA07A", "#FFFFFF", "#FDE047"],
  },
  "soft-pink": {
    background:
      "radial-gradient(circle at 80% 18%, rgba(253,164,175,0.45) 0%, transparent 45%), linear-gradient(160deg, #FFF1F2 0%, #FFE4E6 55%, #FECDD3 100%)",
    text: "text-[#4C0519]",
    mutedText: "text-[#881337]/80",
    particle: "text-[#E11D48]/25",
    metaBorder: "border-[#FB7185]/25",
    badgeBg: "bg-[#FFE4E6] border border-[#FDA4AF] text-[#9F1239]",
    chipIdle: "border-[#FDA4AF] bg-white/70 text-[#881337] hover:bg-white",
    chipActive: "border-[#E11D48] bg-[#E11D48] text-white font-semibold shadow-sm",
    playfield: "border-[#FDA4AF]/70 bg-white/55",
    yesBtn: "bg-[#E11D48] text-white shadow-[0_8px_20px_-4px_rgba(225,29,72,0.35)]",
    noBtn: "border-[#FDA4AF] bg-white/85 text-[#881337] hover:bg-white",
    stickerBg: "border-[#FECDD3] bg-white shadow-[0_12px_24px_-6px_rgba(225,29,72,0.18)]",
    summaryCard: "bg-[#4C0519] text-white border-[#4C0519] shadow-[0_10px_24px_-8px_rgba(76,5,25,0.28)]",
    confettiColors: ["#E11D48", "#FB7185", "#FFF1F2", "#F43F5E"],
  },
  sunset: {
    background:
      "radial-gradient(circle at 18% 14%, rgba(253,224,71,0.5) 0%, transparent 44%), radial-gradient(circle at 84% 82%, rgba(236,72,153,0.45) 0%, transparent 48%), linear-gradient(155deg, #FB7185 0%, #F97316 54%, #EC4899 100%)",
    text: "text-white",
    mutedText: "text-white/90",
    particle: "text-white/40",
    metaBorder: "border-white/25",
    badgeBg: "bg-white/20 text-white",
    chipIdle: "border-white/30 bg-white/15 text-white hover:bg-white/25",
    chipActive: "border-white bg-white text-[#EA580C] font-semibold shadow-sm",
    playfield: "border-white/30 bg-white/12",
    yesBtn: "bg-white text-[#EA580C] shadow-[0_8px_20px_-4px_rgba(194,65,12,0.35)]",
    noBtn: "border-white/40 bg-white/20 text-white hover:bg-white/30",
    stickerBg: "border-white/50 bg-white/90 shadow-[0_12px_24px_-6px_rgba(194,65,12,0.3)]",
    summaryCard: "bg-white text-[#4A352E] border-white shadow-[0_10px_24px_-8px_rgba(194,65,12,0.28)]",
    confettiColors: ["#FDE047", "#FB7185", "#F97316", "#FFFFFF"],
  },
  aurora: {
    background:
      "radial-gradient(circle at 78% 18%, rgba(52,211,153,0.45) 0%, transparent 48%), radial-gradient(circle at 18% 80%, rgba(59,130,246,0.35) 0%, transparent 46%), linear-gradient(160deg, #022C22 0%, #064E3B 50%, #0F766E 100%)",
    text: "text-[#ECFDF5]",
    mutedText: "text-[#A7F3D0]/85",
    particle: "text-[#34D399]/35",
    metaBorder: "border-[#34D399]/25",
    badgeBg: "bg-[#34D399]/15 border border-[#34D399]/30 text-[#6EE7B7]",
    chipIdle: "border-[#34D399]/30 bg-white/10 text-[#ECFDF5] hover:bg-white/15",
    chipActive: "border-[#34D399] bg-[#34D399] text-[#022C22] font-semibold",
    playfield: "border-[#34D399]/25 bg-black/20",
    yesBtn: "bg-[#34D399] text-[#022C22] font-semibold shadow-[0_8px_20px_-4px_rgba(52,211,153,0.4)]",
    noBtn: "border-white/25 bg-white/10 text-[#ECFDF5] hover:bg-white/15",
    stickerBg: "border-[#34D399]/35 bg-[#064E3B] shadow-[0_12px_24px_-6px_rgba(16,185,129,0.28)]",
    summaryCard: "bg-[#ECFDF5] text-[#022C22] border-[#34D399]/40 shadow-[0_10px_24px_-8px_rgba(2,44,34,0.45)]",
    confettiColors: ["#34D399", "#6EE7B7", "#38BDF8", "#FFFFFF"],
  },
  lavender: {
    background:
      "radial-gradient(circle at 20% 20%, rgba(245,208,254,0.45) 0%, transparent 46%), radial-gradient(circle at 82% 78%, rgba(244,114,182,0.4) 0%, transparent 46%), linear-gradient(155deg, #6D28D9 0%, #9333EA 52%, #EC4899 100%)",
    text: "text-white",
    mutedText: "text-white/85",
    particle: "text-white/35",
    metaBorder: "border-white/25",
    badgeBg: "bg-white/20 text-white",
    chipIdle: "border-white/30 bg-white/15 text-white hover:bg-white/25",
    chipActive: "border-white bg-white text-[#7E22CE] font-semibold shadow-sm",
    playfield: "border-white/25 bg-white/12",
    yesBtn: "bg-white text-[#7E22CE] shadow-[0_8px_20px_-4px_rgba(107,33,168,0.38)]",
    noBtn: "border-white/35 bg-white/15 text-white hover:bg-white/25",
    stickerBg: "border-white/45 bg-white/90 shadow-[0_12px_24px_-6px_rgba(107,33,168,0.32)]",
    summaryCard: "bg-white text-[#4A352E] border-white shadow-[0_10px_24px_-8px_rgba(107,33,168,0.32)]",
    confettiColors: ["#F472B6", "#C084FC", "#FDE047", "#FFFFFF"],
  },
  berry: {
    background:
      "radial-gradient(circle at 80% 18%, rgba(253,164,175,0.32) 0%, transparent 44%), linear-gradient(155deg, #4C0519 0%, #881337 52%, #BE123C 100%)",
    text: "text-[#FFF1F2]",
    mutedText: "text-[#FECDD3]/85",
    particle: "text-[#FDA4AF]/30",
    metaBorder: "border-white/20",
    badgeBg: "bg-white/15 text-[#FFE4E6]",
    chipIdle: "border-white/25 bg-white/10 text-white hover:bg-white/20",
    chipActive: "border-[#FFE4E6] bg-[#FFE4E6] text-[#881337] font-semibold",
    playfield: "border-white/20 bg-black/20",
    yesBtn: "bg-[#FFE4E6] text-[#881337] font-semibold shadow-[0_8px_20px_-4px_rgba(0,0,0,0.35)]",
    noBtn: "border-white/30 bg-white/10 text-white hover:bg-white/20",
    stickerBg: "border-[#FDA4AF]/40 bg-white/95 shadow-[0_12px_24px_-6px_rgba(76,5,25,0.45)]",
    summaryCard: "bg-[#FFF1F2] text-[#4C0519] border-[#FDA4AF]/60 shadow-[0_10px_24px_-8px_rgba(76,5,25,0.4)]",
    confettiColors: ["#FB7185", "#FDA4AF", "#FFF1F2", "#FDE047"],
  },
  "dark-vibe": {
    background:
      "radial-gradient(circle at 22% 18%, rgba(242,92,77,0.22) 0%, transparent 45%), linear-gradient(160deg, #09090B 0%, #18181B 55%, #27272A 100%)",
    text: "text-[#FAFAFA]",
    mutedText: "text-[#A1A1AA]",
    particle: "text-white/15",
    metaBorder: "border-white/10",
    badgeBg: "bg-white/10 text-[#E4E4E7]",
    chipIdle: "border-white/15 bg-white/5 text-[#E4E4E7] hover:bg-white/10",
    chipActive: "border-[#F25C4D] bg-[#F25C4D] text-white font-semibold",
    playfield: "border-white/12 bg-black/25",
    yesBtn: "bg-[#F25C4D] text-white shadow-[0_8px_20px_-4px_rgba(242,92,77,0.4)]",
    noBtn: "border-white/20 bg-white/10 text-[#E4E4E7] hover:bg-white/15",
    stickerBg: "border-white/15 bg-[#27272A] shadow-[0_12px_24px_-6px_rgba(0,0,0,0.6)]",
    summaryCard: "bg-white text-[#18181B] border-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.5)]",
    confettiColors: ["#F25C4D", "#FAFAFA", "#FB7185", "#FBBF24"],
  },
  neon: {
    background:
      "radial-gradient(circle at 82% 16%, rgba(34,211,238,0.25) 0%, transparent 45%), linear-gradient(160deg, #0F172A 0%, #1E1B4B 60%, #172554 100%)",
    text: "text-[#F8FAFC]",
    mutedText: "text-[#94A3B8]",
    particle: "text-[#22D3EE]/30",
    metaBorder: "border-[#22D3EE]/20",
    badgeBg: "bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#67E8F9]",
    chipIdle: "border-[#38BDF8]/30 bg-[#0F172A]/60 text-[#E0F2FE] hover:border-[#22D3EE]/60",
    chipActive: "border-[#22D3EE] bg-[#22D3EE] text-[#0F172A] font-semibold",
    playfield: "border-[#22D3EE]/25 bg-[#0F172A]/50",
    yesBtn: "bg-[#22D3EE] text-[#0F172A] font-semibold shadow-[0_8px_20px_-4px_rgba(34,211,238,0.45)]",
    noBtn: "border-[#38BDF8]/35 bg-white/10 text-[#E0F2FE] hover:bg-white/15",
    stickerBg: "border-[#22D3EE]/40 bg-[#0F172A] shadow-[0_12px_24px_-6px_rgba(34,211,238,0.28)]",
    summaryCard: "bg-[#F8FAFC] text-[#0F172A] border-[#22D3EE]/50 shadow-[0_10px_24px_-8px_rgba(34,211,238,0.35)]",
    confettiColors: ["#22D3EE", "#34D399", "#A78BFA", "#F8FAFC"],
  },
};

export function splitDateAndTime(chosenDate: string | null | undefined): {
  datePart: string;
  timePart: string;
} {
  const raw = chosenDate?.trim() ?? "";
  if (!raw) {
    return { datePart: "", timePart: "" };
  }

  const bulletIdx = raw.indexOf("•");
  if (bulletIdx !== -1) {
    const datePart = raw.slice(0, bulletIdx).trim() || raw;
    const timePart = raw.slice(bulletIdx + 1).trim();
    return { datePart, timePart };
  }

  const commaIdx = raw.indexOf(",");
  if (commaIdx !== -1) {
    const datePart = raw.slice(0, commaIdx).trim() || raw;
    const timePart = raw.slice(commaIdx + 1).trim();
    return { datePart, timePart };
  }

  const timeMatch = raw.match(/\b(\d{1,2}:\d{2})\b/);
  if (timeMatch) {
    const timePart = timeMatch[1];
    const datePart = raw.replace(timeMatch[0], "").trim() || raw;
    return { datePart, timePart };
  }

  return { datePart: raw, timePart: "" };
}

export function formatFinalText(
  template: string,
  chosenDate: string | null | undefined,
  chosenActivity: string | null | undefined,
): string {
  const hasTimeVar = template.includes("{Время}");
  const { datePart, timePart } = splitDateAndTime(chosenDate);
  const resolvedDate = hasTimeVar ? datePart : chosenDate?.trim() ?? "";
  const resolvedActivity = chosenActivity?.trim()
    ? parseVibeOption(chosenActivity).finalLabel
    : "";

  let result = template;

  if (!timePart) {
    result = result.replace(/\s+в\s+\{Время\}/gi, "");
  }

  result = result
    .replaceAll("{Дата}", resolvedDate)
    .replaceAll("{Время}", timePart)
    .replaceAll("{Занятие}", resolvedActivity)
    .replace(/\{[^}]*\}/g, "")
    .replace(/\(\s*[,;—–-]*\s*\)/g, "")
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();

  return result;
}
