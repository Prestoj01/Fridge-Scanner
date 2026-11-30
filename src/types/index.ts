export type StepId = 'upload' | 'review' | 'recipes'

export interface Step {
  id: StepId
  label: string
}

export interface Ingredient {
  id: string
  name: string
  /** 'detected' marks items from the old photo scanner, still in some saved lists. */
  source: 'detected' | 'manual'
  /** Marked to use up first, for example because it expires soon. */
  useSoon?: boolean
}

export type Diet = 'any' | 'vegetarian' | 'vegan'

export const GOALS = ['balanced', 'high-protein', 'low-carb', 'light'] as const
/** A health goal that steers which recipes are suggested. */
export type Goal = (typeof GOALS)[number]

export const ALLERGENS = ['dairy', 'eggs', 'gluten', 'nuts', 'fish', 'soy'] as const
export type Allergen = (typeof ALLERGENS)[number]

export const CUISINES = [
  'any',
  'italian',
  'mexican',
  'asian',
  'mediterranean',
  'american',
  'indian',
] as const
export type Cuisine = (typeof CUISINES)[number]

/** How the user wants their recipes. */
export interface Preferences {
  diet: Diet
  /** Longest acceptable total time, or null for no limit. */
  maxMinutes: number | null
  /** Ingredients to leave out entirely. */
  avoid: Allergen[]
  cuisine: Cuisine
  servings: number
  goal: Goal
}

export const DEFAULT_PREFERENCES: Preferences = {
  diet: 'any',
  maxMinutes: null,
  avoid: [],
  cuisine: 'any',
  servings: 2,
  goal: 'balanced',
}

export const TIME_LIMITS = [15, 30, 45] as const
export const MAX_SERVINGS = 8

/** Estimated nutrition for one serving. Grams except calories. */
export interface Nutrition {
  calories: number
  protein: number
  carbs: number
  fat: number
}

/** Recipe content, as stored in the built-in library, saved lists, and share links. */
export interface RecipeContent {
  title: string
  summary: string
  timeMinutes: number
  servings: number
  /** Full ingredient lines with amounts, e.g. "2 eggs". */
  ingredients: string[]
  /** Which of the user's ingredients the recipe uses. */
  usedIngredients: string[]
  /** Ingredients the user would still need to get. */
  missingIngredients: string[]
  steps: string[]
  healthNote: string
  /** Per-serving estimate, when known. */
  nutrition?: Nutrition
}

export interface Recipe extends RecipeContent {
  id: string
  /** 'ai' marks recipes from the old AI service, still in some saved lists. */
  source: 'ai' | 'library'
}
