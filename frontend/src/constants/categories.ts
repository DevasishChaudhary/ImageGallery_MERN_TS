// must match CATEGORIES in the backend: backend/src/constants/categories.ts
// "as const" = these exact words, and the list can't be changed (not just "a list of strings")
export const CATEGORIES = ["nature", "food", "anime", "cartoons", "animals", "others"] as const;

// builds the type "nature" | "food" | "anime" | ... from the list above
export type Category = (typeof CATEGORIES)[number];
