# Fridge Scanner

List what's in your fridge or pantry and get healthy recipes, with steps, from the ingredients you already have. It is a static site on GitHub Pages: no server, no accounts, no API keys, and nothing that costs money to run.

**Live demo:** <https://prestoj01.github.io/Fridge-Scanner/>

<p>
  <img src="docs/screenshots/upload.png" alt="Upload screen: a magazine masthead and a tomato-red cover with floating 3D foods" width="260">
  <img src="docs/screenshots/review.png" alt="Review screen: your ingredients as an editorial list, each with a 3D food" width="260">
  <img src="docs/screenshots/recipes.png" alt="Recipes screen: a magazine spread with a big number, a sticker, and 3D foods" width="260">
</p>

## How it works

1. **Ingredients.** Type what you have, then set preferences: diet, a health goal (high protein, low carb, or light), how long you have, foods to leave out, cuisine, and servings.
2. **Recipes.** The built-in recipe library is matched against your list, all in the browser. Each recipe shows what you would still need to buy and gives step-by-step instructions.

## Features

- **Saved recipes.** Heart any recipe to keep it on the Saved page, then search it and filter by time or health goal, or sort by speed, calories, or your rating.
- **Ratings and notes.** Tap "I made it" when you finish cooking, rate recipes out of five, and keep notes on each one ("less salt next time"). Cards show your rating and how often you have cooked them.
- **Streaks and badges.** The Saved page has a kitchen journal with your cooking streak, meals cooked, recent meals, and eight badges to earn. The masthead's issue number counts your meals and shows your streak.
- **Use it up.** Mark ingredients that need using soon. Recipes that use them come first and say so.
- **Leftovers.** Save leftovers when you finish cooking. For the next four days they show up on the first screens with how long they keep, and "Remake it" adds them to your list, marked to use up, so new recipes build around them.
- **Kitchen staples.** Tick what you always have (oil, salt, garlic, and so on). Recipes count them as on hand and never list them as missing.
- **Remembers your fridge.** Your ingredient list and preferences come back on your next visit.
- **Something different.** Swap any recipe for another match, or ask for more ideas.
- **Ingredient swaps.** Missing something? Each recipe suggests what to use instead.
- **Meal planner.** Put any recipe on a day this week, drag meals between days (or use each meal's menu), see calories per day, and add everything the week still needs to the shopping list in one tap.
- **Shopping list.** Add a recipe's missing ingredients in one tap. The list is grouped by store aisle (produce, dairy, pantry, and so on), and you can check items off and copy or share it.
- **US or metric.** One switch converts every amount and oven temperature. It starts from your device's region.
- **Nutrition.** Estimated calories, protein, carbs, and fat per serving.
- **Cooking mode.** A full-screen, high-contrast view with one step at a time, an ingredient checklist, step timers with a chime, read-aloud steps for when your hands are messy, and the screen kept awake.
- **Installable.** Add it to your home screen. After the first visit the app opens and works without a connection.
- **Print.** Print any recipe on its own as a clean magazine page, with ingredients in two columns.
- **Sharing.** Share a recipe as a link (the whole recipe travels in the URL, no server needed) or as a magazine-style image.

Everything you save stays in your browser.

**Accessibility.** Every screen passes [axe](https://github.com/dequelabs/axe-core) checks in light and dark mode, including color contrast. Focus moves to the new heading on each step so screen readers announce it, cooking mode traps the page behind it, and all motion respects the reduced-motion setting. An axe test runs in CI.

## Design

The app is laid out like a food magazine: a masthead with an issue line, big black-weight Playfair Display headlines with italic emphasis, condensed Archivo kickers, hard rules, and bold spot colors (tomato, sunshine, cobalt, basil) on crisp paper or ink. A sun/moon toggle switches between light and dark with a circular reveal and otherwise follows the device.

The illustrations are glossy, 3D-style foods drawn in SVG (17 of them, from tomatoes to salmon), matched to each ingredient by name. They float on the cover with pointer parallax, sit beside every ingredient in the list, illustrate each recipe spread, and tumble into a mixing bowl while recipes cook.

Motion: an ingredient ticker scrolls under the masthead, a color panel wipes across between steps like a section opener, headlines reveal word by word, and recipe spreads open as you scroll. With reduced motion turned on, everything appears in place without movement.

## Architecture

The whole app is static files served by GitHub Pages. Recipe matching, saved recipes, the planner, and the shopping list all run in the browser, and everything you save stays in browser storage. A service worker caches the app so it works offline.

Shared recipe links carry the whole recipe in the URL, so no server is needed for them either.

## Tech stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (strict), plain CSS, React state only
- [Motion](https://motion.dev/) for springs, morphing, layout and scroll animations; [Lucide](https://lucide.dev/) icons; Playfair Display and Archivo fonts, self-hosted
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) for unit and component tests, [Playwright](https://playwright.dev/) for end-to-end tests on mobile and desktop, [axe](https://github.com/dequelabs/axe-core) for accessibility, ESLint, Prettier
- GitHub Actions for CI and deployment to GitHub Pages

## Local setup

Requires Node.js 22 or newer (CI uses Node 24).

```bash
npm ci
npm run dev
```

Open <http://localhost:5173/fridge-scanner/>.

`npm ci` installs the exact versions in `package-lock.json`, the same as CI. The end-to-end tests also need a browser: run `npx playwright install chromium` once, then `npm run build && npm run e2e`.

## Deployment

1. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow in [.github/workflows/deploy.yml](.github/workflows/deploy.yml) lints, tests, builds, and deploys.

### Visual tests

CI compares screenshots of the main screens (light and dark) against baselines in `e2e/__screenshots__`. They are made on Linux, because fonts render differently on each system, so they are skipped on other machines. CI creates any baseline that is missing and commits it. After an intended design change, run the **CI and deploy** workflow from the Actions tab with **Replace the visual baselines** ticked.

## Scripts

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Start the web app                                |
| `npm run build`   | Type-check and build the web app to `dist/`      |
| `npm run preview` | Serve the production build locally               |
| `npm test`        | Run all tests once                               |
| `npm run lint`    | Lint with ESLint                                 |
| `npm run format`  | Format with Prettier                             |
| `npm run check`   | Lint, format check, test, and build              |
| `npm run e2e`     | End-to-end tests in a real browser (build first) |

## Project structure

```
src/
  components/   Shared UI: masthead, recipe cards, cooking mode, food illustrations
  screens/      One component per step (Upload, Review, Recipes) and page (Saved, Plan, List, Shared)
  hooks/        useScanFlow, which owns the flow state, plus timers and routing
  lib/          Validation, recipe matching, storage, sharing
  data/         Built-in recipe library
  types/        Shared types
e2e/            Playwright end-to-end, accessibility, and visual tests
pwa/            Service worker template; the build adds the file list
public/         Icons, manifest
```

## Privacy

Nothing leaves your browser. There is no server: ingredients, preferences, saved recipes, and lists are kept in your browser's storage.

## Limitations

- Ingredients are typed by hand; there is no photo scanning.
- Recipes come from a fixed built-in library, so a very unusual pantry may get few matches.
- The ingredient list holds up to 60 ingredients and the shopping list up to 100 items; the app says when one is full.
- Check recipes for allergens and use your own judgment on food safety.

## License

[MIT](LICENSE)
