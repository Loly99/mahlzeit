# mahlzeit: features and tips

## Good to know

- **Extra items:** at the top of the shopping list, type anything into **Add anything**. Items from the price list get a price and go into the right aisle. Tick **⭐ every week** for things you always buy; you can **Skip** them for one week or stop them with **✕ weekly**.
- **Removing recipes:** open a recipe and use one of these:
  - **🙈 Don't suggest** keeps it in your library but out of automatic plans.
  - **🗑 Remove** takes it out of the library and plans. You can bring it back under **More → 🗑 Removed**.
  - **🗑 Delete for good** is for recipes you added yourselves.
- **Sending the plan as a link:** **📤 Send plan** still works if you ever use the app without Supabase.

## App icon

The icon is the steaming "m." on yellow. Earlier designs are in `logo-options`. To switch, copy the 3 PNG files from one of those folders over the ones next to `index.html` and upload them. To use your own design, make a square 1024×1024 PNG and save it as `icon-512.png` (512×512), `icon-192.png` (192×192) and `apple-touch-icon.png` (180×180). Keep the important part in the middle 80%.
Phones only show a new icon after you install the app again: remove it from the home screen and add it again.

## Everyday features

- **↻ Repeat a week** (Plan page): copy a past week you liked into the week you're looking at.
- **Undo:** after a swap, a move, clearing a meal, a new plan or a removal, tap **Undo** in the message at the bottom (it stays about 6 seconds).
- **Ratings:** the Plan page asks how yesterday's dinner was. 👍 makes it come up more often. 👎 (plus "took too long", "too pricey" or "not filling") makes it come up less. You can also rate from a meal's menu.
- **Week balance:** shows vegetables per person per day, and how many times this week you have fish, red meat, legumes and veggie dinners. The automatic plan aims for at least one fish dinner and at most two or three with red meat.
- **👩‍🍳 Cook mode** (inside a recipe): one big step at a time, with a timer button when a step mentions minutes. The screen stays on while it's open.
- **Tonight card** (top of the Plan page): tonight's dinner, with buttons for the recipe and cook mode, plus reminders. For example: "move the cod from the freezer to the fridge tonight", "marinate in the morning", "cook 4 portions, tomorrow's lunch is leftovers".
- **🧊 Fridge rescue** (Tonight card and Recipes page): for when you have food at home you want to use up, or a day you don't follow the plan. Tick what you have (or tap **Add what we bought this week**). Recipes you can cook right away come first, then ones missing one or two things. Pantry staples count as at home. **Tonight** puts one on today's dinner.
- **🥗 Side dishes:** every day has an optional **Side dish** row between dinner and dessert. Sides are never planned for you. Tap the row to pick one (10 side recipes are included, from Austrian salads to Korean banchan), or open any recipe and tap **🥗 Mark as side dish** to make it available as a side. A new recipe can be tagged **🥗 Side dish** too. The ingredients join the shopping list in sage green (and count towards the total); in shop mode they're green as well.
- **Your usual shop is in the price list:** about 40 items from your Microsoft To Do list (salami, rocket, aubergines, olives, sugo, strudel and puff pastry dough, oils, vinegar, sugar, yeast, popcorn, ice cream, beer, espresso pods and more) with a section, emoji and an estimated price each. The names you use in German, Spanish or shorthand ("Melanzani", "Ruccola", "Rapsöl", "Mehl", "biscoten", "OJ", "bell pepper") are recognised, so anything you type or sync from To Do lands in the right aisle at a sensible price.
- **🚫 Not this week:** in **New plan**, tick anything you don't want to eat that week (meat, chicken, beef, pork, lamb, fish, pasta, rice, potatoes, bread, eggs, cheese, dairy, tofu, lentils/beans, mushrooms, nuts) or type any dish or ingredient. The new plan, the swap suggestions and the "More ideas" tray all skip every dish that contains it, and a banner on the plan page shows what's excluded (with a **Clear** button). A dish you put under "Dishes you want" still gets in. It's remembered for that week only, and **Reset all options** clears it. The automatic weekly plan doesn't use it.
- **↩️ Still at home from last week?** In **New plan**, under *Already at home*, last week's at-home list (including things you typed) and the items you ticked as bought show up as chips. Tap what you still have, or **Keep all**. They move to this week's *Already at home* list and the plan uses them first. Nothing is carried over unless you tap it.
- **🍹 Drinks:** the Recipes page has a **Food / Drinks** switch. Drinks (14 cocktails and mocktails are included, with a With alcohol / Alcohol-free filter) are never planned for you. Each day has an optional **Drink** row at the bottom; tap it to pick one, or tap **🍹 Plan** on a drink card. Their ingredients join the shopping list in gold and are shown as a separate "+ € x drinks" amount, so the food budget meter stays about food. Add your own drinks with **New recipe → 🍹 Drink**.
- **Recipes → ✨ New recipe → ✍️ Type it:** type a recipe in yourself (ingredients one per line, steps one per line). The first tab works without Claude, in the Claude version too. In the standalone app, the other tab copies a prompt for Claude and takes its answer back.
- **Season of a recipe:** it's guessed from the ingredients. Open a recipe and tap **🗓 Change season** to set the seasons yourself (or **↺ Back to automatic**). You can also pick the season while previewing a new recipe.
- **Next-up card (Plan page):** shows the next lunch or dinner to cook (lunch until about 13:30, dinner until about 20:30, then tomorrow's meals) with a **🔔 Don't forget** list: move frozen fish or a freezer meal to the fridge, start a marinade, make-ahead steps, long waits, and how many portions to cook for leftovers.
- **✕ on a shopping-list item** takes it off the list without buying it (it appears under **🚫 Not buying**, with **Put back**). Ticking a pantry staple as "need to buy" adds it to the list straight away.
- **🛒 Shop mode** (Shopping list): a big, one-hand checklist that keeps the screen on. Ticked items drop into the basket at the bottom. Optional dessert items are pink, so you can decide as you go; **🍰 Skip optional** hides them. Use **↕ Section order** to sort the sections the way you walk through the shop.
- **👆 Swipe to swap** (phones): swipe a planned meal to the left to try the next suggestion, to the right to go back. Undo works too.
- **❄️ Freezer list** (Tonight card or Shopping list): after cooking a batch, tap ❄️ to log the extra portions. **Plan it** puts a freezer meal on a day (nothing to buy for it), **Eat 1** or **All gone** checks it out, and anything older than about 2½ months is flagged. When you make a new plan, mahlzeit can slot up to two freezer meals in. The automatic weekly plan doesn't use the freezer yet.
- **📝 Recipe notes:** open a recipe and add notes like "less chili" or "double the sauce". They're shared between you and only appear inside the recipe.
- **🎲 New plan options:**
  - **🍽️ Eating out:** tap any lunch or dinner to skip it. Nothing is planned or bought for it. You can also mark a single meal as eating out from its menu on the Plan page.
  - **⭐ Dishes you want this week:** type a dish and the plan includes it.
  - **🎯 Focus for the week:** more fish, veggie week, light & fresh, comfort food, high protein, or quick & easy.
  - **↺ Reset all options** (top right of the sheet) clears everything you set for this plan, including eating-out slots, dishes, focus, at-home ticks, occasion and theme nights, so you can start from scratch.
  - **🏠 Already at home:** tick what you still have. The plan uses those first, and they go to the **Already at home** list instead of the shopping list. You can also type anything straight into the **Already at home** card on the Shopping page (German, Spanish or English); **Remove** takes it out again.
  - **🎉 Special occasion:** Spanish or Austrian Christmas (Christmas Eve dinner + Christmas Day lunch), New Year's Eve, Easter or any other celebration. Pick the dishes (festive suggestions or any of your own recipes), guests and an extra budget for that week. It's suggested automatically when the date falls in the week you're planning. The festive recipes never show up in everyday plans; find them under Recipes → 🎉 Festive.
- **Theme nights** (🎲 New plan): give a day a theme, like 🌮 Taco night, 🐟 Fish day, 🥦 Veggie day, 🍝 Pasta, 🥢 Asian & curry, 🍲 Soup, 🥘 Batch cooking, ❤️ Favourites or 🆕 Something new. The theme is remembered for future plans, including the automatic weekly plan.
- **👥 Guests:** tap a meal and use the guests counter. Portions and the shopping list grow for that day.
- **🧾 What did you pay?** (optional, Shopping list): type your receipt total. After two weeks, mahlzeit adjusts its estimates to your real shops (you can turn this off in ⚙️ Settings).
- **🎁 mahlzeit Wrapped:** in January, the first time you open the app it plays your past year as a story (tap to move on). It only pops up once per phone; after that a button on the Plan page replays it for the rest of January. The last slide is a picture you can save or share. To preview it any time, open the app address with `#wrapped` at the end.
- **🧺 Basket:** ticked items fly into the basket in the corner. Tap the basket to jump to the next unticked item.
- **Seasonal background:** a light pattern of the season's produce (can be turned off in ⚙️ Settings).
- **Home-screen shortcuts (Android):** press and hold the app icon for *Tonight's dinner*, *Shopping list* and *Recipes*. iPhones don't offer this for web apps.
- **Seasons for new ingredients:** when you add a recipe with an ingredient that isn't in the price list, pick its season (spring, summer, autumn, winter). Plans then favour it at the right time.
- **Hand-added items:** anything you add, in English, German or Spanish ("coffee", "Spülmittel", "papel higiénico", "leche"), is sorted into the right aisle with a matching emoji: drinks, snacks, household and personal care are aisles too. Common items also get an estimated price.
- **Spanish recipes:** six traditional dishes from Spain on a Fork (paella, pescado en amarillo, espinacas con patatas, arroz empedrado, tortilla, lentejas). Filter by 🇪🇸 Spanish on the Recipes page.
- **ⓘ buttons:** explanations are tucked behind small ⓘ icons; tap one to read it.
- **🎨 New look:** quieter paper-like design (thin lines, pill buttons, tinted emoji tiles, one flat menu with line icons, deep green as the action colour), in light and dark.
- **🌓 Light / dark mode** (⚙️ Settings → Appearance): choose Auto (follows your phone), Light or Dark. It's remembered per device, so you and your partner can each pick your own.
- **💾 Backup** (⚙️ Settings): download everything as one file once a month. **Restore from file** brings it back.
