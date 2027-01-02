# Bundled data

- `exercises.json`, `exercise-how.json`: free-exercise-db by yuhonas
  (https://github.com/yuhonas/free-exercise-db), public domain (Unlicense).
  Images are loaded from that repository.
- `recipes.json`: about 260 common dishes and foods, written for this app. Each is a list of ingredients in grams
  (frontend/scripts/food/dishes.py), typical portions and not measured ones. Ingredient values: USDA National Nutrient
  Database SR28 / FoodData Central (https://fdc.nal.usda.gov), public domain (CC0). Paneer, poha, soya chunks, khoya, ragi,
  jaggery, papad, sev and fried shells are our own rounded values (`OWN` in ingredients.py). Fine for commercial use.
- `brands.json`: labels of packaged food sold in India, from Open Food Facts contributors (https://world.openfoodfacts.org),
  Open Database License 1.0. Commercial use is allowed if the app credits Open Food Facts and this file stays open under
  the same license. Keep it a separate file: don't merge other foods into it or it into them. Shoppers type these in, so some are
  wrong; build.py drops labels that don't add up. Refresh it with build.py now and then.
- `foods.json`: ~25 basics with standard average values, plus per-serving values from the Indian Nutrient Databank (INDB).
  Rows whose numbers contradict each other, or that count all the frying oil, are removed.
  INDB: Vijayakumar A, Dubasi HB, Awasthi A, Jaacks LM.
  "Development of an Indian Food Composition Database." Curr Dev Nutr 2024;8(7):103790.
  Data: https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-
  The article is CC BY, but the data has no stated license and builds on ICMR-NIN tables. BEFORE THE APP IS SOLD: get the authors'
  permission or delete the rows marked "i" (the other files don't depend on them).
