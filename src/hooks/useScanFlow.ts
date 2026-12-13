import { useEffect, useState } from 'react'
import { addIngredients, normalizeIngredientName } from '../lib/ingredients'
import { loadPantry, savePantry } from '../lib/pantry'
import { suggestFromLibrary } from '../lib/recipeLibrary'
import { isCoveredByStaples, loadStaples, saveStaples, type Staple } from '../lib/staples'
import { previousStep } from '../lib/steps'
import type { Ingredient, Preferences, Recipe, RecipeContent, StepId } from '../types'

export interface ScanFlow {
  step: StepId
  ingredients: readonly Ingredient[]
  recipes: readonly Recipe[]
  preferences: Preferences
  goBack: () => void
  enterManually: () => void
  addIngredient: (name: string) => void
  removeIngredient: (id: string) => void
  /** Adds a leftover's ingredients, marked to use soon. */
  cookWithLeftover: (names: readonly string[]) => void
  /** Marks or unmarks an ingredient to use up first. */
  toggleUseSoon: (id: string) => void
  setPreferences: (preferences: Preferences) => void
  /** Staples that always count as available. */
  staples: readonly Staple[]
  setStaples: (staples: Staple[]) => void
  findRecipes: () => void
  /** A short note when no different recipe could be found. */
  refineNote: string | null
  swapRecipe: (id: string) => void
  moreRecipes: () => void
  clearIngredients: () => void
  reset: () => void
}

function toRecipes(contents: readonly RecipeContent[], staples: readonly Staple[]): Recipe[] {
  return contents.map((content) => ({
    ...content,
    // Ticked staples are always on hand, so they are never missing.
    missingIngredients: content.missingIngredients.filter(
      (name) => !isCoveredByStaples(name, staples),
    ),
    id: crypto.randomUUID(),
    source: 'library',
  }))
}

/** Owns all state for the Start -> Review -> Recipes flow. */
export function useScanFlow(): ScanFlow {
  const [step, setStep] = useState<StepId>('upload')
  // The ingredient list and preferences persist between visits.
  const [pantry] = useState(loadPantry)
  const [ingredients, setIngredients] = useState<readonly Ingredient[]>(pantry.ingredients)
  const [recipes, setRecipes] = useState<readonly Recipe[]>([])
  const [preferences, setPreferences] = useState<Preferences>(pantry.preferences)
  const [refineNote, setRefineNote] = useState<string | null>(null)
  const [staples, setStaples] = useState<Staple[]>(loadStaples)

  useEffect(() => {
    savePantry({ ingredients: [...ingredients], preferences })
  }, [ingredients, preferences])

  useEffect(() => {
    saveStaples(staples)
  }, [staples])

  /** Names marked to use up first. */
  const urgentNames = (): string[] =>
    ingredients.filter((item) => item.useSoon === true).map((item) => item.name)

  /** What there is to cook with: the list plus ticked staples not already on it. */
  const available = (): string[] => {
    const names = ingredients.map((item) => item.name)
    const extra = staples.filter(
      (staple) => !names.some((name) => isCoveredByStaples(name, [staple])),
    )
    return [...names, ...extra]
  }

  const goBack = () => {
    setRefineNote(null)
    setStep((current) => previousStep(current) ?? current)
  }

  const enterManually = () => {
    setStep('review')
  }

  const addIngredient = (name: string) => {
    setIngredients((current) => addIngredients(current, [name], 'manual'))
  }

  const toggleUseSoon = (id: string) => {
    setIngredients((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        if (item.useSoon === true) return { id: item.id, name: item.name, source: item.source }
        return { ...item, useSoon: true }
      }),
    )
  }

  /** Adds names to the list marked to use soon, for leftovers, then opens the list. */
  const cookWithLeftover = (names: readonly string[]) => {
    // Match the names as the list stores them, or extra spaces would skip the mark.
    const wanted = new Set(names.map(normalizeIngredientName))
    setIngredients((current) =>
      addIngredients(current, names, 'manual').map((item) =>
        wanted.has(item.name) ? { ...item, useSoon: true } : item,
      ),
    )
    if (step === 'upload') enterManually()
  }

  const removeIngredient = (id: string) => {
    setIngredients((current) => current.filter((item) => item.id !== id))
  }

  const findRecipes = () => {
    if (ingredients.length === 0) return
    setRecipes(
      toRecipes(
        suggestFromLibrary(available(), preferences, [], undefined, urgentNames()),
        staples,
      ),
    )
    setRefineNote(null)
    setStep('recipes')
  }

  /** Clears the remembered ingredient list without leaving the current step. */
  const clearIngredients = () => {
    setIngredients([])
  }

  /** Library recipes that differ from the ones on screen. */
  const differentRecipes = (): Recipe[] => {
    const shown = recipes.map((recipe) => recipe.title)
    const seen = new Set(shown.map((title) => title.toLowerCase()))
    // Alternatives may ask for a little more shopping than the first picks.
    const found = suggestFromLibrary(available(), preferences, shown, 0.25, urgentNames()).filter(
      (item) => !seen.has(item.title.toLowerCase()),
    )
    if (found.length === 0) {
      setRefineNote('That is every match in the built-in library. Add ingredients for new ideas.')
    } else {
      setRefineNote(null)
    }
    return toRecipes(found, staples)
  }

  const swapRecipe = (id: string) => {
    const [next] = differentRecipes()
    if (!next) return
    setRecipes((current) => current.map((recipe) => (recipe.id === id ? next : recipe)))
  }

  const moreRecipes = () => {
    const found = differentRecipes()
    if (found.length > 0) setRecipes((current) => [...current, ...found])
  }

  const reset = () => {
    setIngredients([])
    setRecipes([])
    setRefineNote(null)
    setStep('upload')
  }

  return {
    step,
    ingredients,
    recipes,
    preferences,
    goBack,
    enterManually,
    addIngredient,
    removeIngredient,
    toggleUseSoon,
    cookWithLeftover,
    setPreferences,
    staples,
    setStaples,
    findRecipes,
    refineNote,
    swapRecipe,
    moreRecipes,
    clearIngredients,
    reset,
  }
}
