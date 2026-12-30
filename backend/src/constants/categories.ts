// the allowed image categories (written ONCE, used by the model and by the types)
// "as const" makes TypeScript treat each item as an exact word, not just "a string"
export const CATEGORIES = ["nature", "food", "anime", "cartoons", "animals", "others"] as const;

// builds the type "nature" | "food" | "anime" | ... from the array above
export type Category = (typeof CATEGORIES)[number];