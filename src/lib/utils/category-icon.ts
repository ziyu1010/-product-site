type CategoryIconKey =
  | "pot"
  | "cup"
  | "flame"
  | "spray"
  | "apple"
  | "sofa"
  | "appliance"
  | "package";

const RULES: [RegExp, CategoryIconKey][] = [
  [/鍋|平底鍋|鍋具|炒鍋|pan/i, "pot"],
  [/杯|保溫|保温|水壺|水瓶|tumbler|cup|bottle/i, "cup"],
  [/壺|快煮|熱水|熱水瓶|kettle/i, "flame"],
  [/清潔|洗劑|洗碗|除菌|清潔用品|clean/i, "spray"],
  [/食品|零食|食物|堅果|餅乾|food|snack/i, "apple"],
  [/家電|電器|appliance/i, "appliance"],
  [/居家|家用|家居|寢具|收納|香氛|home/i, "sofa"],
];

/** Best-effort icon key for a category based on its name/slug. */
export function getCategoryIconKey(category: { name: string; slug: string }): CategoryIconKey {
  const text = `${category.name} ${category.slug}`;
  const match = RULES.find(([pattern]) => pattern.test(text));
  return match ? match[1] : "package";
}
