// Recipes, prices and the planning engine (shared by the app and the weekly auto-plan).
// ===== Ingredient catalog =====
// I(id, name, emoji, category, store, packSize, unit, packPrice €, keepsDays, seasonMonths|null, flags)
// flags: r = we use it regularly · p = pantry staple (assumed at home) · f = frozen
// Prices: estimated Austrian shelf prices (Hofer/Lidl/Spar/Asia shop), Oct 2026.
const ITEMS = {};
function I(id, name, emoji, cat, store, pack, unit, price, keep, months, flags) {
  ITEMS[id] = { id, name, emoji, cat, store, pack, unit, price, keep, months: months || null, flags: flags || '' };
}
const M = (a, b) => { const r = []; let m = a; for (;;) { r.push(m); if (m === b) break; m = m % 12 + 1; } return r; };
// Produce
I('onion','Onions','🧅','produce','Hofer',1000,'g',1.49,30,null,'r');
I('redonion','Red onions','🧅','produce','Hofer',500,'g',1.29,30,null);
I('garlic','Garlic','🧄','produce','Hofer',250,'g',1.49,60,null,'r');
I('ginger','Fresh ginger','🫚','produce','Spar',150,'g',1.19,21,null);
I('potato','Potatoes (waxy)','🥔','produce','Hofer',2000,'g',2.49,30,null,'r');
I('sweetpotato','Sweet potatoes','🍠','produce','Lidl',1000,'g',2.49,21,null);
I('carrot','Carrots','🥕','produce','Hofer',1000,'g',1.29,21,null,'r');
I('pumpkin','Hokkaido pumpkin','🎃','produce','Hofer',1200,'g',1.99,45,M(9,2));
I('pepper','Red peppers','🫑','produce','Lidl',500,'g',2.29,7,M(7,10));
I('zucchini','Zucchini','🥒','produce','Hofer',500,'g',1.49,7,M(6,9));
I('tomato','Tomatoes','🍅','produce','Hofer',500,'g',1.99,6,M(7,9));
I('cherrytom','Cherry tomatoes','🍅','produce','Lidl',250,'g',1.49,6,M(6,9));
I('cucumber','Cucumber','🥒','produce','Hofer',1,'pc',0.79,7,M(5,9));
I('spinach','Fresh spinach','🥬','produce','Spar',250,'g',1.99,3,[3,4,5,9,10,11]);
I('broccoli','Broccoli','🥦','produce','Hofer',500,'g',1.79,5,M(6,10));
I('cabbage','White cabbage','🥬','produce','Hofer',1000,'g',1.19,30,M(8,3));
I('redcabbage','Red cabbage','🥬','produce','Hofer',1000,'g',1.29,30,M(9,3));
I('chinacab','Chinese cabbage','🥬','produce','Lidl',800,'g',1.49,12,M(9,2));
I('leek','Leeks','🌿','produce','Hofer',500,'g',1.49,14,M(9,4));
I('mushroom','Mushrooms','🍄','produce','Hofer',250,'g',1.69,5,null,'r');
I('lettuce','Lettuce','🥬','produce','Hofer',1,'pc',0.99,5,M(5,10));
I('lambs',"Lamb's lettuce (Vogerlsalat)",'🥗','produce','Hofer',125,'g',1.79,4,M(10,3));
I('beet','Cooked beetroot','🟣','produce','Hofer',500,'g',1.29,14,M(8,3));
I('scallion','Spring onions','🌱','produce','Spar',1,'bunch',0.89,7,M(4,10));
I('lemon','Lemons','🍋','produce','Hofer',4,'pc',1.49,21,null,'r');
I('apple','Apples','🍎','produce','Hofer',1000,'g',1.99,30,M(8,4),'r');
I('pear','Pears','🍐','produce','Lidl',1000,'g',2.49,10,M(8,12));
I('banana','Bananas','🍌','produce','Hofer',1000,'g',1.69,6,null);
I('avocado','Avocados','🥑','produce','Lidl',2,'pc',1.79,5,null);
I('chili','Fresh chilies','🌶️','produce','Spar',3,'pc',0.99,10,null);
I('parsley','Parsley','🌿','produce','Hofer',1,'bunch',0.99,5,M(4,10));
I('dill','Dill','🌿','produce','Spar',1,'bunch',0.99,5,M(5,9));
I('cilantro','Coriander','🌿','produce','Asia',1,'bunch',0.99,5,null);
I('thyme','Fresh thyme','🌿','produce','Spar',1,'bunch',1.49,10,null);
I('mint','Mint','🌿','produce','Spar',1,'bunch',1.29,5,M(5,9));
I('chives','Chives','🌿','produce','Hofer',1,'bunch',0.99,5,M(3,10));
I('basil','Basil (pot)','🌿','produce','Hofer',1,'pc',1.99,7,M(6,9));
I('sprouts','Soybean sprouts','🌱','produce','Asia',250,'g',1.29,3,null);
// Dairy & chilled
I('milk','Milk','🥛','dairy','Hofer',1000,'ml',1.32,7,null,'r');
I('butter','Butter','🧈','dairy','Hofer',250,'g',2.59,30,null,'r');
I('cream','Whipping cream (Schlagobers)','🥛','dairy','Hofer',250,'ml',1.49,10,null,'r');
I('sourcream','Sour cream (Sauerrahm)','🥛','dairy','Hofer',250,'g',0.99,10,null);
I('yogurt','Natural yogurt','🥣','dairy','Hofer',500,'g',0.94,10,null,'r');
I('greekyog','Greek yogurt','🥣','dairy','Lidl',500,'g',2.29,10,null);
I('eggs','Eggs (free-range)','🥚','dairy','Hofer',10,'pc',3.29,21,null,'r');
I('feta','Feta','🧀','dairy','Lidl',200,'g',2.29,10,null);
I('gouda','Gouda','🧀','dairy','Hofer',400,'g',4.25,30,null);
I('emmental','Grated Emmentaler','🧀','dairy','Hofer',250,'g',2.79,21,null,'r');
I('parmesan','Parmesan','🧀','dairy','Spar',100,'g',2.49,45,null);
I('mozzarella','Mozzarella','🧀','dairy','Hofer',125,'g',0.99,7,null);
I('creamcheese','Cream cheese','🧀','dairy','Hofer',200,'g',1.59,14,null);
I('mascarpone','Mascarpone','🍮','dairy','Hofer',250,'g',1.79,14,null);
I('topfen','Topfen (quark)','🥣','dairy','Hofer',250,'g',0.99,10,null);
I('spaetzle','Fresh Spätzle','🍝','dairy','Hofer',500,'g',1.69,14,null);
I('gnocchi','Gnocchi','🥟','dairy','Hofer',500,'g',1.49,30,null);
// Meat
I('chicken','Chicken breast','🍗','meat','Hofer',500,'g',6.99,3,null,'r');
I('chickthigh','Chicken thigh fillets','🍗','meat','Hofer',400,'g',4.79,3,null);
I('mince','Mixed mince (Faschiertes)','🥩','meat','Hofer',500,'g',4.99,2,null,'r');
I('beefmince','Beef mince','🥩','meat','Hofer',500,'g',6.49,2,null);
I('beef','Thin-sliced beef','🥩','meat','Hofer',300,'g',5.99,2,null);
I('pork','Pork fillet','🥩','meat','Hofer',500,'g',4.50,3,null);
I('bacon','Diced bacon (Speckwürfel)','🥓','meat','Hofer',150,'g',1.49,21,null);
I('ham','Ham','🍖','meat','Hofer',125,'g',1.99,7,null);
I('sausage','Frankfurters','🌭','meat','Hofer',300,'g',2.49,10,null);
// Frozen
I('salmon','Salmon fillets (frozen)','🐟','frozen','Hofer',250,'g',4.99,90,null,'f');
I('cod','Cod fillets (frozen)','🐟','frozen','Hofer',400,'g',4.99,90,null,'f');
I('spinachfz','Leaf spinach (frozen)','🥬','frozen','Hofer',450,'g',1.49,180,null,'f');
I('peas','Peas (frozen)','🫛','frozen','Hofer',450,'g',1.29,180,null,'f');
I('berries','Mixed berries (frozen)','🫐','frozen','Hofer',750,'g',3.49,180,null,'f');
// Dry & cans
I('orzo','Orzo (Kritharaki)','🍚','dry','Lidl',500,'g',1.49,365,null);
I('lasagne','Lasagne sheets','🍝','dry','Hofer',500,'g',1.29,365,null);
I('couscous','Couscous','🍚','dry','Hofer',500,'g',1.29,365,null);
I('lentils','Red lentils','🫘','dry','Hofer',500,'g',1.99,365,null);
I('chickpeas','Chickpeas (can)','🥫','dry','Hofer',1,'can',0.89,365,null);
I('kidney','Kidney beans (can)','🥫','dry','Hofer',1,'can',0.89,365,null);
I('tomcan','Diced tomatoes (can)','🥫','dry','Hofer',1,'can',0.69,365,null,'r');
I('passata','Passata','🍅','dry','Hofer',500,'g',0.69,365,null);
I('tompaste','Tomato paste','🍅','dry','Hofer',200,'g',0.99,60,null);
I('coconut','Coconut milk (can)','🥥','dry','Lidl',1,'can',1.29,365,null);
I('tuna','Tuna (can)','🐟','dry','Hofer',1,'can',1.49,365,null);
I('lingon','Lingonberry jam','🫙','dry','Hofer',400,'g',2.49,180,null);
I('pickles','Gherkins (jar)','🥒','dry','Hofer',1,'jar',1.49,180,null);
I('walnuts','Walnuts','🌰','dry','Hofer',200,'g',2.99,180,null);
I('ladyfingers','Ladyfingers','🍪','dry','Hofer',200,'g',1.49,180,null);
I('choc','Dark chocolate','🍫','dry','Hofer',100,'g',1.19,365,null);
I('cocoa','Cocoa powder','🍫','dry','Hofer',250,'g',1.99,365,null);
// Bakery
I('bread','Wholegrain bread','🍞','bakery','Hofer',500,'g',1.99,5,null,'r');
I('tortilla','Wheat tortillas','🌯','bakery','Hofer',8,'pc',1.79,30,null);
I('pita','Pita breads','🫓','bakery','Lidl',4,'pc',1.29,7,null);
// Asian shop
I('miso','Miso paste','🥢','asian','Asia',500,'g',3.99,180,null);
I('wakame','Dried wakame','🌊','asian','Asia',50,'g',2.49,365,null);
I('kombu','Kombu','🌊','asian','Asia',50,'g',3.49,365,null);
I('bonito','Bonito flakes (katsuobushi)','🐟','asian','Asia',40,'g',3.99,180,null);
I('dashi','Instant dashi','🥢','asian','Asia',100,'g',3.49,365,null);
I('gochujang','Gochujang','🌶️','asian','Asia',500,'g',4.99,365,null);
I('fishsauce','Fish sauce','🥢','asian','Asia',200,'ml',1.99,365,null);
I('mirin','Mirin','🥢','asian','Asia',300,'ml',3.49,365,null);
I('oyster','Oyster sauce','🥢','asian','Asia',250,'ml',1.99,365,null);
I('sesame','Sesame seeds','🌾','asian','Asia',100,'g',1.29,365,null);
I('tofu','Firm tofu','🧊','asian','Asia',400,'g',1.99,7,null);
I('silken','Silken tofu','🧊','asian','Asia',300,'g',1.49,7,null);
I('ramen','Ramen noodles','🍜','asian','Asia',4,'pc',2.49,365,null);
I('jcurry','Japanese curry roux','🍛','asian','Asia',1,'box',3.49,365,null);
I('nori','Nori sheets','🌊','asian','Asia',10,'pc',1.99,365,null);
I('kimchi','Kimchi','🥬','asian','Asia',400,'g',3.49,60,null);
// Added for the Downshiftology recipes
I('kale','Kale (Grünkohl)','🥬','produce','Spar',200,'g',2.49,5,M(10,2));
I('celery','Celery sticks','🥬','produce','Hofer',500,'g',1.49,10,M(7,11));
I('lime','Limes','🍋','produce','Hofer',4,'pc',1.49,14,null);
I('whitebeans','White beans (can)','🥫','dry','Spar',1,'can',0.99,365,null);
I('greenlentils','Green lentils','🫘','dry','Hofer',500,'g',2.49,365,null);
I('sundried','Sun-dried tomatoes (jar)','🍅','dry','Spar',1,'jar',2.99,60,null);
// Added for the Spain on a Fork recipes
I('chorizo','Chorizo (cured, Spanish)','🌭','meat','Spar',200,'g',3.49,30,null);
I('baguette','Baguette','🥖','bakery','Hofer',250,'g',0.99,2,null);
I('almonds','Almonds (blanched)','🌰','dry','Hofer',200,'g',2.79,180,null);
I('shortrice','Paella / risotto rice (short-grain)','🍚','dry','Hofer',1000,'g',2.49,365,null);
I('greenbeans','Green beans (frozen)','🫛','frozen','Hofer',450,'g',1.69,180,null,'f');
I('saffron','Saffron threads','🌼','dry','Spar',0.2,'g',2.99,365,null);
// Added for the festive recipes (special occasions)
I('prawns','Prawns, raw (frozen)','🦐','frozen','Hofer',400,'g',6.99,90,null,'f');
I('lamb','Leg of lamb (Lammkeule)','🍖','meat','Spar',1200,'g',19.99,3,null);
I('carp','Carp fillets (Karpfen)','🐟','meat','Spar',800,'g',11.99,2,null);
I('duck','Duck legs (frozen)','🦆','frozen','Hofer',2,'pc',8.99,180,null,'f');
I('raclette','Raclette cheese (sliced)','🧀','dairy','Hofer',200,'g',3.29,21,null);
I('turkey','Turkey breast (Putenbrust)','🦃','meat','Hofer',1000,'g',11.99,3,null);
I('smokedham','Smoked ham (Beinschinken)','🍖','meat','Spar',1000,'g',13.99,10,null);
I('kren','Horseradish (Kren, jar)','🫙','dry','Hofer',1,'jar',1.79,60,null);
I('osterpinze','Osterpinze (Easter bread)','🍞','bakery','Hofer',1,'pc',3.49,5,null);
I('knoedelbrot','Knödelbrot (bread cubes)','🍞','bakery','Hofer',250,'g',1.49,30,null);
I('shallot','Shallots','🧅','produce','Hofer',250,'g',1.59,21,null);
I('gruyere','Gruyère (grated)','🧀','dairy','Spar',200,'g',4.49,21,null);
I('cranjuice','Cranberry juice','🍒','drinks','Spar',1000,'ml',2.49,21,null);
I('achiote','Achiote paste','🌶️','dry','Spar',100,'g',3.99,365,null);
I('sriracha','Sriracha','🌶️','asian','Asia',200,'ml',2.49,365,null);
I('sweetchili','Sweet chilli sauce','🌶️','asian','Asia',300,'ml',1.99,365,null);
I('cornstarch','Cornflour (Maisstärke)','🌽','pantry','Hofer',400,'g',1.29,365,null,'p');
I('tahini','Tahini','🫙','dry','Spar',250,'g',3.99,180,null);
I('raisins','Raisins','🍇','dry','Hofer',250,'g',1.89,365,null);
// Everyday extras (never used in recipes, but priced for the shopping list)
I('coffee','Coffee beans','☕','drinks','Hofer',500,'g',5.99,180,null,'x');
I('tea','Tea','🍵','drinks','Hofer',1,'box',1.49,365,null,'x');
I('juice','Orange juice','🧃','drinks','Hofer',1000,'ml',1.49,30,null,'x');
I('water','Mineral water (6 × 1.5 l)','💧','drinks','Hofer',1,'pack',2.34,365,null,'x');
I('soda','Sparkling water (1 l)','🫧','drinks','Hofer',1000,'ml',0.59,365,null,'');
I('tonic','Tonic water (1 l)','🥤','drinks','Hofer',1000,'ml',1.29,180,null,'');
I('gingerbeer','Ginger beer (4 × 200 ml)','🫚','drinks','Spar',800,'ml',3.49,180,null,'');
I('elder','Elderflower syrup (Holundersirup)','🌼','drinks','Hofer',500,'ml',3.99,365,null,'');
I('prosecco','Prosecco','🥂','drinks','Hofer',750,'ml',4.99,365,null,'');
I('whitewine','White wine','🍷','drinks','Hofer',750,'ml',3.99,365,null,'');
I('redwine','Red wine','🍷','drinks','Hofer',750,'ml',3.99,365,null,'');
I('aperol','Aperol','🍊','drinks','Spar',700,'ml',13.49,730,null,'');
I('rum','White rum','🥃','drinks','Spar',700,'ml',11.99,730,null,'');
I('gin','Gin','🍸','drinks','Spar',700,'ml',13.99,730,null,'');
I('vodka','Vodka','🍸','drinks','Spar',700,'ml',9.99,730,null,'');
I('tequila','Tequila','🥃','drinks','Spar',700,'ml',14.99,730,null,'');
I('orangeliq','Orange liqueur (Triple Sec)','🍊','drinks','Spar',700,'ml',8.99,730,null,'');
I('oatdrink','Oat drink','🥛','dairy','Hofer',1000,'ml',1.29,60,null,'x');
I('muesli','Muesli','🥣','dry','Hofer',750,'g',2.49,180,null,'x');
I('jam','Jam','🍓','dry','Hofer',450,'g',1.79,180,null,'x');
I('crisps','Crisps','🍿','snacks','Hofer',175,'g',1.49,120,null,'x');
I('toiletpaper','Toilet paper (8 rolls)','🧻','household','Hofer',1,'pack',3.49,999,null,'x');
I('kitchenroll','Kitchen roll (4 rolls)','🧻','household','Hofer',1,'pack',2.49,999,null,'x');
I('dishsoap','Dish soap','🧽','household','Hofer',500,'ml',0.99,999,null,'x');
I('detergent','Laundry detergent','🧺','household','Hofer',1,'pack',5.99,999,null,'x');
I('sponges','Sponges','🧽','household',"Hofer",1,'pack',0.99,999,null,'x');
I('binbags','Bin bags','🗑️','household','Hofer',1,'pack',1.49,999,null,'x');
I('toothpaste','Toothpaste','🪥','care','Hofer',1,'pc',0.99,999,null,'x');
I('shampoo','Shampoo','🧴','care','Hofer',1,'pc',1.49,999,null,'x');
I('showergel','Shower gel','🧴','care','Hofer',1,'pc',0.99,999,null,'x');
// Pantry staples (assumed at home – tick "need to buy" when you run out)
I('flour','Flour','🌾','pantry','Hofer',1000,'g',0.79,365,null,'p');
I('rice','Rice (jasmine/basmati)','🍚','pantry','Hofer',1000,'g',2.29,365,null,'p');
I('pasta','Pasta','🍝','pantry','Hofer',500,'g',0.99,365,null,'p');
I('stock','Stock cubes','🧂','pantry','Hofer',1,'pack',1.29,365,null,'p');
I('soy','Soy sauce','🥢','pantry','Asia',500,'ml',2.49,365,null,'p');
I('sesoil','Sesame oil','🥢','pantry','Asia',150,'ml',2.99,365,null,'p');
I('honey','Honey','🍯','pantry','Hofer',500,'g',3.99,365,null,'p');
I('brownsugar','Brown sugar','🍬','pantry','Hofer',500,'g',1.49,365,null,'p');
I('breadcrumbs','Breadcrumbs','🍞','pantry','Hofer',400,'g',1.19,365,null,'p');
I('oats','Oats','🌾','pantry','Hofer',500,'g',0.79,365,null,'p');
I('semolina','Fine semolina (Grieß)','🌾','pantry','Hofer',500,'g',0.89,365,null,'p');
I('driedherbs','Dried herbs','🌿','pantry','Hofer',1,'jar',1.29,365,null,'p');
I('chiliflakes','Chili flakes','🌶️','pantry','Hofer',1,'jar',1.29,365,null,'p');

// ---- Your usual shop (from the Microsoft To Do list, Nov 2026). Prices are estimates; 'x' = not used by recipes (snacks, treats, generic placeholders) ----
// Fresh
I('rocket','Rocket (Ruccola)','🥬','produce','Hofer',100,'g',1.29,4,null,'r');
I('eggplant','Aubergines (Melanzani)','🍆','produce','Hofer',1,'pc',1.29,7,null);
I('rosemary','Rosemary (pot)','🌿','produce','Spar',1,'pc',1.99,14,null);
I('strawberries','Strawberries','🍓','produce','Hofer',500,'g',2.99,4,M(4,9));
I('mango','Mango','🥭','produce','Lidl',1,'pc',1.49,5,null);
I('watermelon','Watermelon','🍉','produce','Hofer',1,'pc',3.99,7,M(6,9));
I('fruit','Fruit (seasonal, mixed)','🍇','produce','Hofer',1000,'g',2.99,6,null,'x');
I('veggies','Vegetables (seasonal, mixed)','🥦','produce','Hofer',1000,'g',2.49,6,null,'x');
// Chilled, meat & fish
I('salami','Salami','🍖','meat','Hofer',100,'g',1.99,21,null,'r');
I('goulashbeef','Beef for goulash (Rindsgulasch)','🥩','meat','Hofer',500,'g',6.49,3,null);
I('marinated','Marinated meat (Grillfleisch)','🥩','meat','Hofer',500,'g',5.49,3,null);
I('strudeldough','Strudel dough (Strudelteig)','🥧','dairy','Hofer',1,'pack',1.99,14,null);
I('puffpastry','Puff pastry / leaf dough (Blätterteig)','🥐','dairy','Hofer',1,'pack',1.79,21,null);
I('pizzadough','Pizza dough','🍕','dairy','Hofer',1,'pc',1.49,14,null);
// Frozen
I('icecream','Ice cream','🍦','frozen','Hofer',500,'ml',2.99,180,null,'fx');
I('pizza','Frozen pizza','🍕','frozen','Hofer',1,'pc',1.99,180,null,'fx');
// Dry, cans & jars
I('olives','Olives (jar)','🫒','dry','Hofer',1,'jar',1.79,90,null,'r');
I('sugo','Pasta sauce (Sugo)','🍅','dry','Hofer',400,'g',1.29,365,null);
I('corn','Sweetcorn (can)','🌽','dry','Hofer',1,'can',0.79,365,null);
I('brownlentils','Brown lentils','🫘','dry','Hofer',500,'g',1.99,365,null);
I('dates','Dates','🌴','dry','Hofer',250,'g',2.49,180,null);
I('mustard','Mustard','🫙','dry','Hofer',200,'g',0.89,180,null);
I('mayo','Mayonnaise','🫙','dry','Hofer',250,'ml',1.49,120,null);
I('fond','Stock / fond (jar)','🫙','dry','Hofer',400,'ml',1.99,90,null);
I('spread','Sweet spread (Nutella-type)','🍫','dry','Hofer',400,'g',2.49,180,null,'x');
// Baking & oils
I('oliveoil','Olive oil','🫒','pantry','Hofer',500,'ml',4.99,365,null);
I('rapeseed','Rapeseed oil (Rapsöl)','🌻','pantry','Hofer',1000,'ml',2.49,365,null);
I('vinegar','Vinegar (Essig)','🫙','pantry','Hofer',500,'ml',0.99,365,null);
I('sugar','Sugar','🍬','pantry','Hofer',1000,'g',1.29,365,null);
I('icingsugar','Icing sugar (Staubzucker)','🍬','pantry','Hofer',500,'g',1.19,365,null);
I('yeast','Yeast (Germ / Hefe)','🧁','pantry','Hofer',1,'pack',0.79,90,null);
I('gelatine','Gelatine sheets','🧊','dry','Hofer',12,'pc',1.49,365,null);
I('polenta','Polenta (cornmeal)','🌽','dry','Hofer',500,'g',1.49,365,null);
I('kohlrabi','Kohlrabi','🥬','produce','Hofer',1,'pc',0.99,10,M(5,11));
I('brusselssprouts','Brussels sprouts','🥬','produce','Hofer',500,'g',2.49,7,M(10,2));
I('asparagus','Asparagus (white or green)','🌱','produce','Hofer',500,'g',5.49,4,M(4,6));
// Bread & snacks
I('bakebaguette','Bake-at-home baguettes','🥖','bakery','Hofer',4,'pc',1.29,5,null);
I('rusks','Rusks (Biscotten)','🍞','bakery','Hofer',1,'pack',1.19,120,null,'x');
I('popcorn','Popcorn','🍿','snacks','Hofer',1,'pack',1.29,180,null,'x');
I('tortchips','Tortilla chips','🌮','snacks','Hofer',200,'g',1.79,120,null,'x');
// Drinks
I('beer','Beer (6-pack)','🍺','drinks','Hofer',1,'pack',4.99,365,null,'x');
I('espresso','Espresso pods','☕','drinks','Hofer',1,'box',3.99,365,null,'x');
I('decaf','Decaf coffee','☕','drinks','Hofer',250,'g',3.49,180,null,'x');

// ===== Recipes =====
// ing entries: [itemId, qty (in the item's unit), note?, [altItemId, altQty]?]  ·  plain strings = pantry/spice lines
// meal: which slots it fits · batch = cook the full batch, extras go to the freezer
const YT = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const RECIPES = [
// ---------- Your favourites ----------
{id:'smothered',n:'Smothered Chicken',e:'🍗',cu:'American',main:'Chicken',meal:['dinner'],prep:15,cook:40,serves:4,tags:['comfort'],fav:1,
 src:'https://nutrient-matters.com/recipe/smothered-chicken/',by:'Nutrient Matters',
 ing:[['chicken',500,'cut into bite-size pieces'],'Marinade: 1 tsp each smoked paprika, garlic powder, onion powder & chicken seasoning · ½ tsp each black pepper, dried thyme, herb-garlic seasoning · ¼ tsp celery salt · 1 tsp salt','2 tbsp white vinegar + 1 tbsp oil for the marinade',['mushroom',250,'sliced'],['onion',150,'chopped'],['chili',1,'chopped, deseeded for less heat',['chiliflakes',0.05]],['pepper',150,'red pepper, chopped',['carrot',150]],['garlic',15,'minced'],['butter',55],['flour',25],['stock',0.1,'1 cube + 720 ml water'],['cream',125],['thyme',1,'10–12 stems',['driedherbs',0.05]],['lemon',0.5,'to finish'],['rice',250,'to serve (our addition)']],
 steps:['Toss the chicken with all the marinade spices, vinegar and oil. While it sits, chop the onion, pepper and chili, slice the mushrooms and mince the garlic.','Sear the chicken in a large, deep pan over medium-high heat for about 5 minutes until browned (it doesn\'t need to be cooked through). Set aside.','Add a little oil and fry the mushrooms with a pinch of salt and pepper for about 5 minutes until golden. Add them to the chicken.','Sauté the onion, pepper and chili for about 5 minutes until soft. Lower the heat, add the garlic and cook 1 more minute.','Add the butter and flour and stir for 2–3 minutes to make a roux.','Whisk in the stock cube, water and cream until smooth. Return the chicken and mushrooms with the remaining spices and thyme. Simmer uncovered for 15–20 minutes until slightly thick. Finish with lemon juice and serve over rice.']},
{id:'orzosalmon',n:'Creamy Lemon Garlic Orzo with Salmon',e:'🐟',cu:'Mediterranean',main:'Fish',meal:['dinner'],prep:10,cook:20,serves:3,tags:['one-pan'],fav:1,
 src:'https://nutrient-matters.com/recipe/creamy-lemon-garlic-orzo-with-salmon/',by:'Nutrient Matters',
 ing:[['salmon',375,'3 fillets'],'Marinade: 2 tbsp olive oil, 1 tsp Dijon, ½ tsp smoked paprika, ½ tsp garlic powder, salt & pepper',['lemon',1,'half for the marinade, half to finish'],['garlic',30,'6 cloves, minced'],'1 tsp rosemary (fresh or dried) · 1 tsp chili flakes · 2 tbsp olive oil',['stock',0.1,'1 cube + 600 ml water'],['orzo',200],['cream',125],['butter',55],['parsley',0.5,'chopped',['driedherbs',0.05]],['gouda',50,'grated',['emmental',50]],['parmesan',25]],
 steps:['Mix olive oil, Dijon, half the lemon juice, paprika and garlic powder. Coat the salmon, season and let it sit at least 10 minutes.','Sear the salmon in a hot, lightly oiled pan for 3–4 minutes per side until about 80% cooked. Set aside.','In the same pan, warm 2 tbsp olive oil and cook the garlic and rosemary for 1 minute.','Stir in the orzo, add the stock cube and water, stir until dissolved and simmer covered for 8–10 minutes until al dente.','Stir in cream, butter, chili flakes, parsley and both cheeses. Add a splash of water if it gets too thick. Taste and season.','Nestle the salmon on top, squeeze over the rest of the lemon, cover and cook 1–2 minutes. Serve straight away.']},
{id:'miso',n:'Homemade Miso Soup with Tofu',e:'🍲',cu:'Japanese',main:'Tofu',meal:['dinner','lunch'],prep:5,cook:15,serves:4,tags:['light'],fav:1,
 src:'https://www.justonecookbook.com/homemade-miso-soup/',by:'Just One Cookbook',video:'https://www.youtube.com/watch?v=wshf6yZbhwk',
 ing:[['kombu',10,'a 10×10 cm piece'],['bonito',10,'1 packed cup',['dashi',8]],'960 ml water',['miso',72,'4 tbsp'],['silken',200,'cut into 1.3 cm cubes'],['wakame',5,'1 tbsp dried'],['scallion',0.25,'thinly sliced'],['rice',200,'to serve (our addition)'],['eggs',4,'soft-boiled, to make it a meal (our addition)']],
 steps:['Put the water and kombu in a pot (soak 30 minutes if you have time). Heat slowly over medium-low for about 10 minutes and remove the kombu just before it boils.','Add the bonito flakes, bring back to a boil, simmer 30 seconds, then turn off the heat and let them sink for 10 minutes. Strain: this is your dashi. Shortcut: dissolve instant dashi in the water instead.','Slice the spring onion and cube the tofu.','Reheat the dashi until just below boiling and turn off the heat. Dissolve the miso in a ladle with some dashi and stir it into the pot.','Add tofu, wakame and spring onion. Serve with rice and a soft-boiled egg. Reheat gently — don\'t boil once the miso is in.']},
{id:'spanakopita',n:'Spanakopita (Spinach & Feta Pie)',e:'🥧',cu:'Greek',main:'Veggie',meal:['dinner','lunch'],prep:40,cook:60,serves:10,batch:1,freezer:1,tags:['batch','oven','weekend'],fav:1,
 src:'https://akispetretzikis.com/en/recipe/2572/spanakopita-me-feta',by:'Akis Petretzikis',
 ing:[['flour',500,'for the homemade phyllo'],'Dough: 100 ml olive oil, 20 ml white-wine vinegar, 10 g sugar, 1½ tsp salt, 210 ml water',['spinachfz',1000,'Akis uses 1 kg fresh; frozen is cheaper – squeeze well'],['feta',500,'crumbled'],['scallion',1,'3 spring onions'],['mint',0.5,'',['driedherbs',0.05]],['dill',0.33,'',['parsley',0.33]],'4 sprigs oregano (or 1 tsp dried) · hartwort if you find it (optional)',['lemon',1,'zest only'],['creamcheese',200],'About 200 ml olive oil for layering + salt & lots of pepper',['semolina',50,'for rolling']],
 steps:['Dough: knead flour, olive oil, vinegar, sugar, salt and water in the mixer with the hook for 5 minutes until soft and elastic. Cover and rest 30 minutes.','Filling: sauté the spring onions in a little oil until soft. Add the spinach and cook until all the liquid has evaporated. Tip into a bowl.','Add the herbs, lemon zest, crumbled feta, cream cheese, salt and plenty of pepper. Mix.','Heat the oven to 190 °C fan. Divide the dough into 6 and roll each piece paper-thin on semolina.','Cut 5 sheets into quarters; keep the 6th whole for the top. Oil a 30 cm round tin and lay in 3 sheets\' worth of pieces, drizzling (not brushing) oil between layers.','Spread the filling, drizzle with oil and cover with 2 more sheets\' worth of pieces. Lay the whole sheet on top, tuck in the edges, score the top and drizzle with the remaining oil.','Bake 45–60 minutes until golden and crisp. Cut into portions — they freeze very well.']},
{id:'bulgogi',n:'Korean Bulgogi with Two Banchan',e:'🥩',cu:'Korean',main:'Beef',meal:['dinner'],prep:20,cook:15,serves:3,tags:['marinate ahead'],fav:1,
 src:'https://diegodoal.com/recetas/bulgogi',by:'Diego Doal',
 ing:[['beef',300,'sliced as thin as possible'],['pear',200,'1 Asian pear (or a regular pear)',['apple',200]],['onion',75],['garlic',35,'7 cloves in total'],['ginger',25],['soy',35],['brownsugar',25],['sesoil',20],'Salt & lots of black pepper',['carrot',150,'thinly sliced'],['scallion',1,'about 4 in total'],['sesame',10],['spinach',300,'for the gochujang spinach',['spinachfz',300]],['gochujang',15],'Pinch of sugar · splash of black vinegar (optional)',['sprouts',200,'soybean sprouts'],['fishsauce',10],['rice',225,'to serve']],
 steps:['Slice the beef very thin (20 minutes in the freezer makes it easier).','Blend the peeled pear with the onion to a paste. Mix with garlic, ginger, soy sauce, brown sugar, sesame oil, pepper, salt and the carrot. Add the beef and marinate at least 1 hour, ideally 3 — easy to do in the morning.','Spinach: blanch 20 seconds in salted boiling water, cool in ice water and squeeze very dry. Mix with spring onion, garlic, gochujang, 10 ml soy, sugar, 5 ml sesame oil and sesame seeds. Chill 15 minutes.','Sprouts: blanch 3 minutes, cool and drain. Mix with spring onion, garlic, ginger, 5 ml sesame oil, fish sauce, sesame, salt and pepper. Chill.','Cook the beef in two batches in a very hot oiled pan, about 1–1½ minutes each; add the white parts of the spring onions with the second batch and toss everything together.','Finish with the spring onion greens and sesame seeds. Serve with rice and both sides.']},
{id:'meatballs',n:'Swedish Meatballs with Mash',e:'🧆',cu:'Swedish',main:'Mince',meal:['dinner'],prep:20,cook:30,serves:4,tags:['comfort'],fav:1,
 src:'https://myriadrecipes.com/swedish-meatballs/',by:'Myriad Recipes',
 ing:[['milk',240,'80 ml for the meatballs + 160 ml for the mash'],['breadcrumbs',40],'¼ tsp allspice, salt & pepper',['mince',500,'half pork, half beef'],['onion',100,'grated'],['eggs',1],['potato',800],['butter',45,'15 g for the mash + 30 g for the gravy'],['flour',15],['cream',50],['stock',0.1,'300 ml beef stock'],'¼ tsp each garlic & onion powder · ¼ tsp brown sugar · 1 bay leaf · ½ tsp dark soy sauce',['lingon',60,'to serve'],['pickles',0.25,'sliced, to serve'],['dill',0.25,'to serve',['parsley',0.25]]],
 steps:['Mix breadcrumbs and milk with salt, pepper and allspice; leave until it forms a paste.','Add the mince, grated onion and egg and mix until just combined. Roll into about 20 meatballs with wet hands.','Boil the potatoes in salted water for 10–15 minutes until tender, then drain.','Meanwhile fry the meatballs in oil over medium heat about 3 minutes per side until golden, then lower the heat and cook through.','Gravy: melt the butter, whisk in the flour, then gradually whisk in cream, stock, garlic & onion powder. Add sugar, bay leaf and soy sauce and simmer until thick. Season and remove the bay leaf.','Mash the potatoes with milk and butter. Serve with meatballs, gravy, lingonberry jam, pickles and dill.']},
{id:'cod',n:'Lemon Butter Cod with Coconut Rice',e:'🍋',cu:'Modern',main:'Fish',meal:['dinner'],prep:10,cook:20,serves:4,tags:['30 min'],fav:1,
 src:'https://abrightmoment.com/citrusy-lemon-butter-pan-fried-cod/',by:'A Bright Moment',video:'https://www.youtube.com/watch?v=iLof4Asmw14',
 ing:[['rice',200,'basmati or jasmine'],'1 tbsp olive oil · 120 ml water · 1 tsp salt',['coconut',1,'400 ml full-fat'],['butter',70,'15 g for the rice + 55 g for the sauce'],['lemon',1.5,'zest of 1 + 3 tbsp juice'],['cod',450,'thawed and patted dry'],['flour',15],'2 tbsp olive oil · salt & pepper',['cilantro',0.5,'to garnish',['parsley',0.5]],['redonion',50,'quick-pickled, optional']],
 steps:['Toast the rice in the olive oil for 2–3 minutes until fragrant.','Add the water (it bubbles off quickly), then the coconut milk and salt. Bring to a boil, cover and simmer on low 15–20 minutes.','Fluff the rice, stir in 15 g butter, cover and let it steam 5–10 minutes.','Pat the cod dry, season both sides and dust with flour.','Heat the oil in a pan until shimmering. Lay the fish in away from you and cook 3–4 minutes per side without moving it, until opaque and flaky.','Sauce: warm lemon zest and juice in the pan, stir in the remaining butter until creamy and take off the heat. Serve the cod on the rice, spoon over the sauce and garnish.']},
// ---------- Batch cooking ----------
{id:'lasagne',n:'Classic Lasagne',e:'🍝',cu:'Italian',main:'Mince',meal:['dinner','lunch'],prep:30,cook:60,serves:6,batch:1,freezer:1,tags:['batch','oven','weekend'],
 ing:[['mince',500],['onion',150,'finely chopped'],['garlic',10],['carrot',100,'finely diced'],['tompaste',40],['passata',500],'Oregano, salt, pepper, a pinch of sugar',['lasagne',250],['butter',50],['flour',50],['milk',600],'Nutmeg',['emmental',125],['parmesan',30]],
 steps:['Ragù: brown the mince in a little oil. Add onion, carrot and garlic and cook 5 minutes.','Stir in the tomato paste, then passata, 200 ml water and seasoning. Simmer 20 minutes.','Béchamel: melt the butter, stir in the flour for 1 minute, then whisk in the milk bit by bit. Simmer until thick; season with salt, pepper and nutmeg.','Heat the oven to 180 °C. Layer béchamel, sheets, ragù, béchamel — 3 to 4 layers — finishing with béchamel and cheese.','Bake 40 minutes (covered for the first 20). Rest 10 minutes before cutting. Freeze extra portions.']},
{id:'chili',n:'Chili con Carne',e:'🌶️',cu:'Tex-Mex',main:'Beef',meal:['dinner','lunch'],prep:15,cook:35,serves:6,batch:1,freezer:1,tags:['batch','one-pot'],
 ing:[['beefmince',500],['onion',150],['garlic',10],['pepper',150,'',['carrot',150]],['kidney',2,'drained'],['tomcan',2],['tompaste',30],'2 tsp cumin · 2 tsp paprika · 1 tsp chili powder · ½ tsp cinnamon · salt',['rice',300,'to serve'],['sourcream',125,'to serve']],
 steps:['Brown the mince in a large pot. Add onion, garlic and pepper and cook 5 minutes.','Stir in tomato paste and spices for 1 minute.','Add tomatoes, beans and 150 ml water. Simmer 25 minutes, stirring now and then.','Serve with rice and a spoon of sour cream. Freezes perfectly.']},
{id:'dal',n:'Red Lentil & Coconut Dal',e:'🍛',cu:'Indian',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:25,serves:4,batch:1,freezer:1,tags:['batch','one-pot','cheap'],
 ing:[['lentils',250,'rinsed'],['onion',150],['garlic',15],['ginger',15],['tomcan',1],['coconut',1],['spinachfz',225],'2 tsp curry powder · 1 tsp cumin · 1 tsp turmeric · chili flakes · salt',['rice',250,'to serve'],['lemon',0.5],['cilantro',0.5,'optional',['parsley',0.5]]],
 steps:['Soften onion in oil 5 minutes; add garlic, ginger and spices for 1 minute.','Add lentils, tomatoes, coconut milk and 400 ml water. Simmer 20 minutes until creamy.','Stir in the spinach until wilted; season with salt and lemon.','Serve over rice with herbs.']},
{id:'pumpkinsoup',n:'Pumpkin Soup with Kernöl',e:'🎃',cu:'Austrian',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:25,serves:4,batch:1,freezer:1,tags:['batch','soup'],
 ing:[['pumpkin',1000,'Hokkaido — no need to peel'],['potato',200],['onion',100],['garlic',5],['ginger',15],['stock',0.15,'1 litre'],['cream',125],'Pumpkin seed oil (Kernöl) & seeds to finish · nutmeg, salt, pepper',['bread',250,'to serve']],
 steps:['Chop pumpkin and potato into chunks; soften onion, garlic and ginger in oil.','Add vegetables and stock; simmer 20 minutes until soft.','Blend with the mixer until smooth, stir in the cream and season.','Serve with a swirl of pumpkin seed oil, toasted seeds and bread. Tip: roast the seeds 6 minutes in the air fryer.']},
{id:'erdgulasch',n:'Erdäpfelgulasch',e:'🥔',cu:'Austrian',main:'Pork',meal:['dinner','lunch'],prep:15,cook:30,serves:4,batch:1,tags:['batch','one-pot','cheap'],
 ing:[['potato',800,'cubed'],['onion',300],['sausage',300,'sliced — optional'],['tompaste',30],['stock',0.15,'750 ml'],'2 tbsp sweet paprika · 1 tsp caraway · marjoram · 1 bay leaf · splash of vinegar',['pepper',150,'optional',['carrot',150]],['bread',200,'to serve']],
 steps:['Cook the onions slowly in oil for 8 minutes until golden.','Off the heat, stir in paprika and tomato paste, then add a splash of vinegar.','Add potatoes, pepper/carrot, spices and stock. Simmer 20 minutes until the potatoes start to break down.','Add the sausage for the last 5 minutes. Tastes even better the next day.']},
{id:'jcurry',n:'Japanese Chicken Curry',e:'🍛',cu:'Japanese',main:'Chicken',meal:['dinner','lunch'],prep:15,cook:30,serves:4,batch:1,freezer:1,tags:['batch','one-pot'],
 ing:[['chickthigh',400,'bite-size'],['onion',300],['carrot',200],['potato',300],['jcurry',0.5,'½ box'],['apple',100,'grated — optional, for sweetness'],'800 ml water · 1 tbsp oil',['rice',300,'to serve']],
 steps:['Brown the chicken in oil, add onions and cook until soft.','Add carrot, potato and water; simmer 15 minutes.','Turn off the heat, dissolve the curry roux, then simmer 5 more minutes until glossy. Stir in the grated apple.','Serve over rice. Freeze without the potatoes if possible.']},
{id:'minestrone',n:'Autumn Minestrone',e:'🥣',cu:'Italian',main:'Veggie',meal:['dinner','lunch'],prep:15,cook:30,serves:4,batch:1,freezer:1,tags:['batch','soup','cheap'],
 ing:[['onion',100],['carrot',150],['leek',200,'',['onion',100]],['cabbage',200,'shredded',['zucchini',200]],['potato',200],['kidney',1,'or white beans'],['tomcan',1],['stock',0.15,'1.2 litres'],['pasta',80,'small shapes'],['parmesan',20],'Dried herbs · bay leaf · salt · pepper']},
// ---------- Weeknight (15–40 min) ----------
{id:'airchicken',n:'Air-Fryer Chicken & Potatoes',e:'🍗',cu:'Modern',main:'Chicken',meal:['dinner'],prep:10,cook:30,serves:2,tags:['air fryer'],
 ing:[['chickthigh',400],['potato',500,'in wedges'],['carrot',200,'in sticks'],['broccoli',250,'',['cabbage',300]],'2 tbsp oil · 1 tsp paprika · 1 tsp garlic powder · dried herbs · salt',['yogurt',150,'for a garlic-yogurt dip'],['garlic',5]],
 steps:['Toss potatoes and carrots with half the oil and spices; air-fry at 200 °C for 12 minutes.','Rub the chicken with the rest of the oil and spices, add it to the basket and cook 15 more minutes, shaking once. Add the broccoli for the last 8 minutes.','Mix yogurt with grated garlic and salt. Serve together.']},
{id:'teriyaki',n:'Chicken Teriyaki Rice Bowl',e:'🍱',cu:'Japanese',main:'Chicken',meal:['dinner'],prep:10,cook:15,serves:2,tags:['quick'],
 ing:[['chickthigh',400,'',['chicken',400]],['soy',45],['mirin',30],['honey',15],['garlic',5],['ginger',10],['broccoli',300,'',['chinacab',300]],['rice',160],['sesame',5],['scallion',0.25]],
 steps:['Start the rice.','Sear the chicken skin-side down 6 minutes, flip, 4 more minutes.','Add soy, mirin, honey, garlic and ginger; bubble until glossy and sticky.','Steam or stir-fry the broccoli. Slice the chicken and serve over rice with sesame and spring onion.']},
{id:'mushroompasta',n:'Creamy Mushroom & Spinach Pasta',e:'🍄',cu:'Italian',main:'Veggie',meal:['dinner'],prep:5,cook:15,serves:2,tags:['quick','20 min'],
 ing:[['pasta',200],['mushroom',250,'sliced'],['spinach',125,'',['spinachfz',150]],['garlic',10],['cream',125],['parmesan',30],'Salt, pepper, nutmeg, pinch of chili']},
{id:'shakshuka',n:'Shakshuka with Feta',e:'🍳',cu:'Middle Eastern',main:'Eggs',meal:['dinner'],prep:10,cook:20,serves:2,tags:['one-pan','cheap'],
 ing:[['eggs',4],['tomcan',2],['pepper',150,'',['spinachfz',150]],['onion',100],['garlic',10],['feta',100],'1 tsp cumin · 1 tsp paprika · pinch of chili · salt',['parsley',0.25,'',['driedherbs',0.02]],['bread',200,'to serve']],
 steps:['Soften onion and pepper in oil 6 minutes; add garlic and spices.','Pour in the tomatoes and simmer 8 minutes until thick.','Make 4 wells, crack in the eggs, cover and cook 5–7 minutes until the whites are set.','Crumble feta on top, add herbs and serve with bread for dipping.']},
{id:'krautfleckerl',n:'Krautfleckerl',e:'🥬',cu:'Austrian',main:'Pork',meal:['dinner','lunch'],prep:10,cook:25,serves:3,tags:['cheap','classic'],
 ing:[['cabbage',500,'in small squares'],['pasta',250,'Fleckerl or any short pasta'],['onion',150],['bacon',150,'optional — leave out for veggie'],'1 tbsp sugar · 1 tsp caraway · salt, pepper · splash of vinegar',['sourcream',125,'to serve, optional']],
 steps:['Fry the bacon, then caramelise the sugar in the fat.','Add onion and cabbage; cook 15 minutes until soft and golden, stirring.','Meanwhile cook the pasta. Mix in, season with caraway, salt, pepper and vinegar.','Serve with a spoon of sour cream.']},
{id:'friedrice',n:'Egg Fried Rice',e:'🍚',cu:'Chinese',main:'Eggs',meal:['dinner','lunch'],prep:5,cook:15,serves:2,tags:['quick','use-it-up'],
 ing:[['rice',160,'cooked the day before is best'],['eggs',3],['peas',150],['carrot',100,'diced'],['scallion',0.5],['ham',125,'or leftover chicken',['bacon',100]],['soy',30],['sesoil',10],['garlic',5]],
 steps:['Scramble the eggs in a hot oiled wok and set aside.','Stir-fry carrot, garlic and ham 3 minutes, add peas.','Add the cold rice and fry on high heat until hot and a bit crispy.','Add soy, sesame oil, eggs and spring onions. Toss and serve.']},
{id:'souvlaki',n:'Chicken Souvlaki Pitas',e:'🥙',cu:'Greek',main:'Chicken',meal:['dinner'],prep:15,cook:20,serves:2,tags:['air fryer'],
 ing:[['chicken',400,'in chunks'],['lemon',1],'2 tbsp olive oil · 1 tsp oregano · 1 tsp paprika · salt',['garlic',10],['greekyog',250,'for tzatziki',['yogurt',250]],['cucumber',0.5,'',['carrot',100]],['tomato',150,'',['redcabbage',150]],['redonion',50],['pita',4]],
 steps:['Marinate chicken with oil, half the lemon, oregano, paprika, garlic and salt (10 minutes is fine).','Air-fry at 200 °C for 12–14 minutes, shaking halfway.','Tzatziki: grate the cucumber (or carrot), squeeze, mix with yogurt, garlic, lemon and salt.','Warm the pitas and fill with chicken, tzatziki, tomato/cabbage and onion.']},
{id:'honeysalmon',n:'Honey-Soy Salmon & Broccoli',e:'🐟',cu:'Japanese',main:'Fish',meal:['dinner'],prep:10,cook:15,serves:2,tags:['air fryer','quick'],
 ing:[['salmon',250],['soy',30],['honey',15],['garlic',5],['ginger',5],['broccoli',250,'',['chinacab',250]],['rice',160],['sesame',5]],
 steps:['Start the rice. Mix soy, honey, garlic and ginger.','Brush the salmon with half the glaze and air-fry at 200 °C for 10 minutes, broccoli alongside.','Brush with the rest of the glaze for the last 2 minutes. Serve over rice with sesame.']},
{id:'ramen',n:'Quick Miso Chicken Ramen',e:'🍜',cu:'Japanese',main:'Chicken',meal:['dinner'],prep:10,cook:20,serves:2,tags:['soup'],
 ing:[['ramen',2],['chicken',250,'',['chickthigh',250]],['eggs',2,'jammy — 6½ minutes'],['chinacab',200,'',['spinachfz',100]],['mushroom',100],['scallion',0.5],['miso',30],['soy',20],['garlic',5],['ginger',5],['stock',0.1,'800 ml'],['sesoil',5]],
 steps:['Boil the eggs 6½ minutes, cool and peel.','Simmer stock with garlic and ginger; poach the chicken 10 minutes, then slice.','Add mushrooms and cabbage for 3 minutes. Turn off the heat and stir in miso and soy.','Cook the noodles separately, divide into bowls, ladle over the broth and top with chicken, egg, spring onion and sesame oil.']},
{id:'porkcabbage',n:'Pork & Chinese Cabbage Stir-Fry',e:'🥢',cu:'Chinese',main:'Pork',meal:['dinner'],prep:10,cook:15,serves:2,tags:['quick'],
 ing:[['pork',300,'thin strips'],['chinacab',500,'',['cabbage',400]],['garlic',10],['ginger',10],['soy',30],['oyster',20],'1 tsp cornflour · chili flakes',['rice',160],['scallion',0.25]],
 steps:['Start the rice. Toss pork with 1 tbsp soy and cornflour.','Stir-fry the pork in a very hot wok 3 minutes, set aside.','Stir-fry garlic, ginger and cabbage 4 minutes; return the pork, add soy and oyster sauce.','Toss and serve with rice and spring onion.']},
{id:'kaesespaetzle',n:'Käsespätzle with Crispy Onions',e:'🧀',cu:'Austrian',main:'Veggie',meal:['dinner'],prep:10,cook:20,serves:2,tags:['comfort','classic'],
 ing:[['spaetzle',500],['emmental',150],['onion',250,'for crispy onions'],['butter',30],['chives',0.5,'',['scallion',0.25]],['lambs',125,'side salad',['lettuce',0.5]],'Salt, pepper, nutmeg · 2 tbsp flour for the onions']},
{id:'gnocchi',n:'Air-Fryer Gnocchi Caprese',e:'🥟',cu:'Italian',main:'Veggie',meal:['dinner'],prep:5,cook:15,serves:2,tags:['air fryer','quick'],
 ing:[['gnocchi',500],['cherrytom',250,'',['pumpkin',300]],['mozzarella',125],['garlic',5],['basil',0.5,'',['driedherbs',0.03]],['parmesan',15],'2 tbsp olive oil · salt · pepper']},
{id:'schnitzel',n:'Schnitzel with Potato Salad',e:'🥩',cu:'Austrian',main:'Chicken',meal:['dinner'],prep:25,cook:20,serves:2,tags:['classic','weekend'],
 ing:[['chicken',300,'butterflied and pounded thin',['pork',300]],['flour',40],['eggs',2],['breadcrumbs',80],'Oil for frying · salt',['potato',500,'waxy, for the salad'],['redonion',50,'',['onion',50]],['stock',0.05,'150 ml hot'],'3 tbsp vinegar · 3 tbsp oil · 1 tsp mustard · pinch of sugar',['lemon',0.5],['lambs',125,'',['lettuce',0.5]],['chives',0.25,'',['scallion',0.25]]],
 steps:['Boil the potatoes in their skins ~20 minutes; peel and slice while warm.','Pour hot stock, vinegar, oil, mustard, sugar, onion and salt over them. Let it soak 15 minutes.','Season the meat, then coat in flour, beaten egg and breadcrumbs (don\'t press).','Fry in plenty of hot oil 2–3 minutes per side until puffy and golden, spooning oil over the top.','Serve with lemon, potato salad, lamb\'s lettuce and chives.']},
{id:'tunapasta',n:'Tomato & Tuna Pasta',e:'🍝',cu:'Italian',main:'Fish',meal:['dinner','lunch'],prep:5,cook:15,serves:2,tags:['cheap','quick'],
 ing:[['pasta',200],['tuna',1],['tomcan',1],['onion',50],['garlic',5],['parsley',0.25,'',['driedherbs',0.02]],['parmesan',15],'Chili flakes · olive oil · salt']},
{id:'kimchirice',n:'Kimchi Fried Rice',e:'🍳',cu:'Korean',main:'Eggs',meal:['dinner','lunch'],prep:5,cook:10,serves:2,tags:['quick','use-it-up'],
 ing:[['rice',160,'cooked, ideally day-old'],['kimchi',150,'chopped'],['eggs',2],['scallion',0.25],['gochujang',10],['sesoil',5],['bacon',75,'optional']]},
// ---------- Lunch boxes ----------
{id:'orzosalad',n:'Greek Orzo Salad',e:'🥗',cu:'Greek',main:'Veggie',meal:['lunch'],prep:10,cook:10,serves:4,tags:['lunchbox','make ahead'],
 ing:[['orzo',200],['chickpeas',1],['cucumber',1,'',['redcabbage',150]],['cherrytom',250,'',['carrot',150]],['feta',150],['redonion',50],['lemon',1],'3 tbsp olive oil · 1 tsp oregano · salt · pepper',['parsley',0.5,'',['driedherbs',0.02]]]},
{id:'chickbeet',n:'Chickpea, Beetroot & Feta Salad',e:'🥗',cu:'Modern',main:'Veggie',meal:['lunch'],prep:10,cook:0,serves:2,tags:['lunchbox','no-cook'],
 ing:[['chickpeas',1],['beet',250],['feta',100],['lambs',125,'',['lettuce',0.5]],['walnuts',30],'Dressing: 2 tbsp oil · 1 tbsp vinegar · 1 tsp honey · 1 tsp mustard']},
{id:'onigiri',n:'Tuna-Mayo Onigiri',e:'🍙',cu:'Japanese',main:'Fish',meal:['lunch'],prep:10,cook:20,serves:2,tags:['lunchbox'],
 ing:[['rice',300,'short-grain if you have it'],['tuna',1],'2 tbsp mayo · splash of soy',['nori',4],['sesame',5],['cucumber',0.5,'on the side',['carrot',100]]]},
{id:'couscous',n:'Roast Pumpkin & Feta Couscous',e:'🎃',cu:'Middle Eastern',main:'Veggie',meal:['lunch'],prep:10,cook:25,serves:4,tags:['lunchbox','make ahead'],
 ing:[['couscous',200],['pumpkin',500,'cubed'],['chickpeas',1],['feta',100],['spinach',100,'raw baby spinach',['lambs',100]],['lemon',0.5],'1 tsp cumin · olive oil · salt · pepper']},
// ---------- Downshiftology ----------
{id:'sweetpotatostew',n:'Sweet Potato Stew (Ginger, Coconut & Lime)',e:'🍠',cu:'Modern',main:'Veggie',meal:['dinner','lunch'],prep:15,cook:35,serves:5,batch:1,freezer:1,tags:['batch','one-pot','autumn'],
 src:'https://downshiftology.com/recipes/sweet-potato-stew/',by:'Downshiftology',
 ing:['2 tbsp olive oil',['onion',150,'diced'],['garlic',20,'4 cloves, minced'],['ginger',30,'2 tbsp, finely grated'],'Spices: 2 tsp cumin · 1 tsp salt · 1 tsp ground coriander · ½ tsp pepper · ½ tsp turmeric · ¼ tsp cinnamon · ¼ tsp chili flakes',['greenlentils',200,'1 cup, rinsed',['lentils',200]],['sweetpotato',900,'peeled, 2–3 cm cubes'],['stock',0.15,'1 litre vegetable stock'],['coconut',1,'400 ml full-fat'],['kale',150,'about 1 bunch, stems removed',['spinach',150]],['lime',1,'juiced, plus more to serve'],['cilantro',0.5,'chopped, plus more to garnish',['parsley',0.5]]],
 steps:['Heat the oil in a large pot over medium-high heat and soften the onion for 4–5 minutes. Add garlic, ginger and all the spices and stir for 30 seconds.','Add lentils, sweet potatoes, stock and coconut milk. Bring to a boil, then cover and simmer on low for 25–30 minutes, stirring now and then, until the lentils are tender and the sweet potatoes soft but still holding their shape.','Stir in the kale and simmer 3–4 minutes until wilted.','Off the heat, stir in lime juice and coriander. Serve with extra lime and black pepper. Freezes well.']},
{id:'whitebeansoup',n:'Tuscan White Bean Soup',e:'🥣',cu:'Italian',main:'Veggie',meal:['dinner','lunch'],prep:15,cook:28,serves:5,batch:1,freezer:1,tags:['batch','soup','cheap'],
 src:'https://downshiftology.com/recipes/tuscan-white-bean-soup/',by:'Downshiftology',
 ing:['2 tbsp olive oil',['onion',150,'roughly chopped'],['carrot',200,'2 large, sliced'],['celery',100,'2 ribs, diced',['leek',100]],['garlic',20,'4 cloves, minced'],['tompaste',15,'1 tbsp'],'2 tsp Italian herbs · 1 tsp salt · ½ tsp pepper · ¼ tsp chili flakes · 2 bay leaves',['whitebeans',3,'drained and rinsed',['chickpeas',3]],['stock',0.15,'1 litre vegetable stock'],['kale',100,'roughly chopped',['spinach',100]],['lemon',0.5,'1 tbsp juice'],['parsley',0.25,'to garnish',['driedherbs',0.02]],['bread',250,'to serve (our addition)']],
 steps:['Heat the oil in a large pot and soften onion, carrot and celery for 4–5 minutes.','Add garlic, tomato paste, herbs, salt, pepper and chili flakes; stir for 30 seconds.','Add beans, stock and bay leaves. Bring to a boil, cover and simmer on low for 15 minutes.','Remove the bay leaves and blend part of the soup (or 1–2 cups in the mixer) until creamy, then stir it back in.','Stir in the lemon juice and kale until it just wilts. Serve with parsley and bread.']},
{id:'chickpeacurry',n:'Chickpea Curry',e:'🍛',cu:'Indian',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:20,serves:5,tags:['30 min','one-pan','cheap'],
 src:'https://downshiftology.com/recipes/chickpea-curry/',by:'Downshiftology',video:'https://www.youtube.com/watch?v=f9vnAakC2fo',
 ing:['1 tbsp coconut or sunflower oil',['onion',200,'1 large, diced'],['garlic',20,'4 cloves, minced'],['ginger',15,'1 tbsp, grated'],['chickpeas',2,'drained and rinsed'],['coconut',1,'400 ml full-fat'],['stock',0.05,'240 ml vegetable stock'],'2 tbsp curry powder · 1½ tsp garam masala · 1 tsp cumin · 1 tsp salt',['cilantro',1,'roughly chopped',['parsley',0.5]],['lime',1,'juiced, plus slices to serve',['lemon',0.5]],['rice',300,'to serve']],
 steps:['Heat the oil in a large pan and soften the onion for 4–5 minutes, then add garlic and ginger for 1 minute.','Add chickpeas, coconut milk, stock and the spices. Bring to a boil, then simmer on medium-low for 10 minutes.','Turn off the heat and stir in coriander and lime juice. Serve over rice with lime slices.']},
{id:'coconutchicken',n:'Coconut Curry Chicken',e:'🥥',cu:'Indian',main:'Chicken',meal:['dinner'],prep:15,cook:15,serves:4,tags:['30 min','one-pan'],
 src:'https://downshiftology.com/recipes/coconut-curry-chicken/',by:'Downshiftology',
 ing:['2 tbsp olive oil',['onion',150,'diced'],['pepper',150,'1 red pepper, diced',['carrot',150]],['garlic',15,'3 cloves, minced'],['ginger',15,'1 tbsp, grated'],['chicken',600,'in 2–3 cm cubes'],'2 tbsp curry powder · 1½ tsp garam masala · 1 tsp ground coriander · salt & pepper',['coconut',1,'400 ml full-fat'],['lime',1,'juiced',['lemon',0.5]],['rice',300,'to serve'],['cilantro',0.25,'chopped',['parsley',0.25]]],
 steps:['Heat the oil in a large pan over medium heat. Cook onion and pepper for 2–3 minutes, then add garlic and ginger for 1 minute.','Add the chicken and spices and sauté 5–7 minutes, stirring often, until cooked through.','Stir in coconut milk and lime juice and simmer about 5 minutes.','Serve over rice with fresh coriander.']},
{id:'tuscanchicken',n:'Creamy Tuscan Chicken',e:'🍗',cu:'Italian',main:'Chicken',meal:['dinner'],prep:15,cook:20,serves:4,tags:['one-pan','comfort'],
 src:'https://downshiftology.com/recipes/creamy-tuscan-chicken/',by:'Downshiftology',video:'https://www.youtube.com/watch?v=UYVuRppTmCY',
 ing:[['chicken',680,'4 breasts (about 170 g each)'],'1 tsp Italian herbs · 1 tsp salt · ½ tsp pepper · 3 tbsp olive oil',['garlic',20,'4 cloves, minced'],['onion',40,'finely chopped'],['sundried',0.5,'about 60 g, thinly sliced'],['spinach',60,'2 cups baby spinach',['spinachfz',100]],['cream',375,'1½ cups (or coconut cream)'],['parmesan',25,'freshly grated'],['pasta',250,'or rice, to serve (our addition)']],
 steps:['Season the chicken on both sides with herbs, salt and pepper.','Sear in 2 tbsp oil over medium heat, 3–4 minutes per side until golden. Set aside.','Add the remaining oil and the onion; cook 2–3 minutes. Add sun-dried tomatoes and garlic for 1 minute.','Add the spinach and let it just wilt, then stir in cream and parmesan and bring to a simmer.','Return the chicken and simmer about 5 minutes until heated through. Serve with pasta or rice.']},
// ---------- Spain on a Fork (traditional Spanish) ----------
{id:'paella',n:'Chicken Paella (Paella de Pollo)',e:'🥘',cu:'Spanish',main:'Chicken',meal:['dinner'],prep:10,cook:35,serves:4,tags:['one-pan','classic'],
 src:'https://spainonafork.com/authentic-spanish-chicken-paella-recipe/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=paeqRaRs75g',
 ing:['60 ml olive oil',['chickthigh',450,'boneless, in 4 cm pieces',['chicken',450]],['greenbeans',120,'flat beans, in 2–3 cm pieces'],['garlic',30,'6 cloves, roughly chopped'],'1 tsp sweet smoked paprika (pimentón) · salt',['tomato',200,'2, finely grated',['tomcan',1]],['saffron',0.17,'¼ tsp threads'],['shortrice',190,'1 cup short-grain rice'],['whitebeans',1,'butter beans, drained and rinsed'],'2 sprigs fresh rosemary (or 1 tsp dried) · 720 ml water'],
 steps:['Pat the chicken dry, salt it and cut into 4 cm pieces.','Heat the oil in a wide pan (paella pan or large skillet) over medium heat. Brown the chicken in one layer, about 3 minutes per side.','Push the chicken aside, add the green beans and fry 3 minutes. Make a gap, add the garlic and stir 1 minute.','Stir in the paprika, then the grated tomato with a pinch of salt; simmer a few minutes until a little thicker.','Add 720 ml water, the saffron, rosemary and a pinch of salt and bring to a boil.','Scatter in the rice and beans, stir once to spread them evenly, then don\'t stir again.','Simmer 10 minutes on medium-high, then about 8 minutes on low-medium until the liquid is absorbed and the rice is tender.','Turn the heat up for 1–2 minutes until it crackles (that\'s the crispy socarrat). Cover with a tea towel and rest 3–4 minutes before serving.']},
{id:'pescadoamarillo',n:'Andalusian Fish Stew (Pescado en Amarillo)',e:'🐟',cu:'Spanish',main:'Fish',meal:['dinner','lunch'],prep:10,cook:35,serves:4,tags:['one-pot','soup'],
 src:'https://spainonafork.com/andalusian-fish-stew-pescado-en-amarillo-recipe/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=BToO58UmVd8',
 ing:['60 ml olive oil',['baguette',60,'2 thick slices',['bread',60]],['garlic',30,'6 cloves, peeled'],['almonds',15,'10 blanched almonds',['walnuts',15]],['parsley',0.5,'chopped, plus extra to serve'],['onion',150,'1 medium, finely chopped'],'120 ml dry white wine (or more stock) · ½ tsp dried thyme · salt & pepper',['saffron',0.17,'¼ tsp threads'],['potato',450,'peeled, bite-sized pieces'],['stock',0.11,'720 ml fish or vegetable stock'],['cod',450,'2 fillets, thawed, bite-sized',['salmon',450]],['peas',75,'frozen'],['lemon',0.5,'1 tbsp juice']],
 steps:['Heat the oil in a pot over medium heat. Fry the bread slices, garlic and almonds until golden, then lift them out.','In the same oil, soften the onion for about 4 minutes.','Add the wine, saffron and thyme and let it bubble briefly.','Add the seasoned potatoes and the stock and bring to a boil.','Meanwhile, pound (or blitz in the mixer) the fried bread, garlic, almonds, parsley and a pinch of salt to a paste.','Stir the paste into the boiling stock, cover and simmer on low-medium about 15 minutes until the potatoes are tender.','Season the fish, add it with the peas, cover and cook 3–4 minutes until the fish is opaque.','Off the heat, stir in the lemon juice. Serve in bowls with parsley.']},
{id:'espinacas',n:'Spanish Potatoes & Spinach (Espinacas con Patatas)',e:'🥔',cu:'Spanish',main:'Veggie',meal:['dinner','lunch'],prep:5,cook:25,serves:4,tags:['30 min','cheap','lunchbox'],
 src:'https://spainonafork.com/spanish-potatoes-and-spinach-recipe/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=kaSM5XCvp-k',
 ing:[['potato',700,'3 medium, peeled, 2 cm cubes'],'2 bay leaves · 75 ml olive oil · 1 tsp sweet smoked paprika · ½ tsp ground cumin · salt & pepper',['spinach',300,'fresh, roughly chopped',['spinachfz',450]],['garlic',40,'8 cloves, thinly sliced'],['eggs',4,'fried or boiled, to serve (our addition, optional)']],
 steps:['Put the potato cubes in a pot, cover with water, add plenty of salt and the bay leaves and bring to a boil.','Meanwhile, wilt the spinach in batches in 2 tbsp oil in a large pan. Season and drain in a sieve.','After about 15 minutes, when a toothpick slides in with a little resistance, drain the potatoes.','Heat 3 tbsp oil in the same pan and fry the garlic about 1 minute until lightly golden.','Add the potatoes and fry 5–7 minutes until lightly golden.','Add the spinach back with the paprika and cumin, season and stir well. Good warm, at room temperature or cold; keeps 3–4 days.']},
{id:'arrozempedrado',n:'Granada-Style Chicken & Rice (Arroz Empedrado)',e:'🍚',cu:'Spanish',main:'Chicken',meal:['dinner','lunch'],prep:10,cook:35,serves:4,tags:['one-pan'],
 src:'https://spainonafork.com/the-best-spanish-rice-youve-never-had-arroz-empedrado-granadino/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=Y3avMFyQY0U',
 ing:[['stock',0.15,'1 litre chicken stock'],['saffron',0.17,'¼ tsp threads'],'1 bay leaf · 60 ml olive oil · 1 tsp sweet smoked paprika · salt & pepper',['chickthigh',450,'boneless, bite-sized',['chicken',450]],['onion',150,'1 medium, finely chopped'],['pepper',150,'1 green or red pepper, small pieces'],['garlic',30,'6 cloves, roughly chopped'],['tomato',200,'2, finely grated',['tomcan',1]],['parsley',0.5,'chopped'],['shortrice',190,'1 cup short-grain rice'],['whitebeans',1,'drained and rinsed']],
 steps:['Warm the stock with the saffron and bay leaf in a saucepan.','Heat the oil in a large, deep pan. Season the chicken and brown it about 4 minutes (it doesn\'t need to cook through); set aside.','In the same pan, fry onion, pepper and garlic about 4 minutes.','Stir in the paprika, then the grated tomato and parsley; season and simmer a few minutes until a little thicker.','Add the rice and stir 2 minutes. Return the chicken with the beans and the hot stock.','Cook about 18 minutes, stirring every 2–3 minutes, until the rice is tender. Serve straight away.']},
{id:'tortillaespanola',n:'Rustic Spanish Tortilla with Peppers',e:'🍳',cu:'Spanish',main:'Eggs',meal:['dinner','lunch'],prep:10,cook:35,serves:4,tags:['cheap','lunchbox','classic'],
 src:'https://spainonafork.com/rustic-spanish-tortilla-omelette-recipe/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=7HxbPyjdva4',
 ing:['90 ml olive oil · salt & pepper',['redonion',300,'2, thinly sliced',['onion',300]],['pepper',150,'1 red pepper, thinly sliced'],['potato',450,'2, peeled, small thin pieces'],['eggs',6,'large'],['lettuce',1,'green salad to serve (our addition)',['lambs',125]]],
 steps:['Heat the oil in a 25 cm non-stick pan over medium heat. Soften the onions and pepper about 5 minutes.','Add the potatoes and cook about 20 minutes, stirring every few minutes, until tender. Season.','Beat the eggs with salt and pepper in a big bowl.','Take the pan off the heat, lift the vegetables into the eggs (leave the extra oil behind), mix and rest 3–4 minutes.','Reheat the pan on low-medium, pour in the mixture, spread it out and cook 2–3 minutes without stirring.','Put a plate over the pan, flip, slide the tortilla back in, tuck the edges and cook 2–3 minutes more. Good warm or cold, so perfect for lunch boxes.']},
// ---------- Added Dec 2026 (metric, from the household's favourites list) ----------
{id:'mushroombourguignon',n:'Mushroom Bourguignon',e:'🍄',cu:'French',main:'Veggie',meal:['dinner','lunch'],prep:5,cook:50,serves:4,tags:['comfort','one-pot','vegetarian'],ahead:'Keeps 2 days in the fridge; reheat gently.',
 src:'https://myriadrecipes.com/mushroom-bourguignon/',by:'Myriad Recipes',
 ing:['1 tbsp olive oil · 1 tsp dried oregano · 1 tsp paprika · 1 tsp flour · 3 thyme sprigs · 2 rosemary sprigs · 1 bay leaf · salt & pepper · pinch of sugar (optional)',['butter',40,'20 g for the stew, 20 g for the mash'],['mushroom',350,'button and oyster mushrooms, halved or torn'],['shallot',80,'2, finely sliced',['onion',100]],['garlic',25,'5 cloves: 3 minced, 2 left whole'],['carrot',150,'sliced into discs'],['tompaste',30,'2 tbsp'],['redwine',150,'150 ml'],['stock',0.06,'400 ml vegetable stock'],['thyme',0.2,'3 sprigs'],['rosemary',0.2,'2 sprigs'],['potato',800,'4 large, peeled and chopped, for the mash'],['milk',100,'100 ml, for the mash'],['chives',0.5,'10 g, thinly sliced']],
 steps:['Melt the butter with the oil in a large pot over medium heat. Add the mushrooms, season with salt and pepper and fry about 10 minutes until browned.','Add the shallots, carrots, minced garlic, oregano and paprika and cook another 10 minutes until the shallots are soft.','Stir in the tomato paste and cook 2 minutes. Sprinkle over the flour, pour in the 150 ml red wine and let it reduce for 5 minutes, then add the stock.','Add the thyme, rosemary, bay leaf and the 2 whole garlic cloves and simmer 20–30 minutes.','Meanwhile boil the potatoes in salted water until soft, drain and mash with the milk and the remaining 20 g butter. Season.','Taste the stew and adjust with salt, pepper and, if you like, a pinch of sugar. Remove the herb sprigs, bay leaf and whole garlic.','Serve over the mash and scatter with chives.']},
{id:'quichespinach',n:'Crustless Spinach & Gruyère Quiche',e:'🥧',cu:'French',main:'Eggs',meal:['dinner','lunch'],prep:10,cook:35,serves:6,batch:1,freezer:1,tags:['oven','make ahead','lunchbox'],ahead:'Keeps 4–5 days covered in the fridge, or freeze for up to 3 months.',
 src:'https://downshiftology.com/recipes/crustless-quiche-spinach-gruyere/',by:'Downshiftology',video:'https://www.youtube.com/watch?v=Rd6vvBT7zkk',
 ing:['1 tbsp olive oil · ½ tsp salt · ¼ tsp pepper',['shallot',120,'thinly sliced (about 240 ml)',['onion',120]],['garlic',10,'2 cloves, minced'],['spinach',140,'baby spinach, roughly chopped',['spinachfz',110]],['eggs',6,'large'],['cream',240,'240 ml'],['gruyere',110,'grated (about 240 ml)',['emmental',110]],['lettuce',1,'to serve as a side salad (our addition)']],
 steps:['Heat the oven to 175 °C and grease a 23 cm pie dish.','Heat the oil in a medium pan over medium heat. Soften the shallots 2–3 minutes. Add the garlic and spinach and cook 30–60 seconds until the spinach just starts to wilt. Tip into the dish and let it cool a little.','Whisk the eggs, cream, salt and pepper until light and fluffy, then stir in the Gruyère.','Pour the egg mixture over the vegetables in the dish and stir gently to combine.','Bake 30–35 minutes until the eggs are set. Let it cool a few minutes before slicing.']},
{id:'drcranspritz',n:'Cranberry Spritz',e:'🥂',cu:'Modern',main:'Drink',meal:['drink'],prep:5,cook:0,serves:2,tags:['spritz','cocktail','5 min','winter'],
 src:'https://downshiftology.com/recipes/cranberry-spritz/',by:'Downshiftology',video:'https://www.youtube.com/watch?v=VinWKTmwV50',
 ing:[['cranjuice',90,'45 ml per glass'],['juice',30,'15 ml per glass'],['prosecco',180,'90 ml per glass, well chilled'],['soda',60,'30 ml per glass'],['rosemary',0.1,'2 sprigs, for garnish'],'fresh cranberries for garnish (optional) · ice'],
 steps:['Fill two large wine glasses with ice. Add 45 ml cranberry juice and 15 ml orange juice to each and stir.','Pour in 90 ml Prosecco first, then 30 ml sparkling water, and give it one or two gentle stirs so the bubbles survive.','Garnish with fresh cranberries and a rosemary sprig. Assemble just before serving; don\'t make it ahead.']},
{id:'polloasado',n:'Pollo Asado (Citrus & Achiote Chicken)',e:'🍗',cu:'Mexican',main:'Chicken',meal:['dinner','lunch'],prep:10,cook:15,serves:4,tags:['marinate ahead','grill','weekend'],ahead:'Marinate 2 hours (ideally 6–8) before cooking. Leftovers keep 4 days, or freeze up to 3 months. Scaled from 12 to 4 servings.',
 src:'https://downshiftology.com/recipes/pollo-asado/',by:'Downshiftology',
 ing:['25 ml olive oil · 1 tsp ground cumin · 1 tsp dried oregano · ¾ tsp salt · ⅓ tsp pepper',['chickthigh',600,'bone-in, skin-on thighs are the original (1.8 kg for 12 people); boneless works too',['chicken',600]],['juice',55,'freshly squeezed orange juice'],['lime',1,'about 27 ml juice'],['garlic',10,'2 cloves, minced'],['achiote',25,'1 tbsp, roughly chopped (no achiote: 1 tsp smoked paprika + ½ tsp turmeric + 1 tsp vinegar)'],['rice',320,'to serve (our addition)']],
 steps:['Blend the oil, orange juice, lime juice, garlic, achiote, cumin, oregano, salt and pepper until smooth (an immersion blender in a jar is easiest; a whisk works but is slower).','Toss the chicken with the marinade, cover and chill at least 2 hours, ideally 6–8.','Grill over medium-high heat (about 205–230 °C), 5–7 minutes per side, until charred and 74 °C inside. Indoors: pan-fry in a little oil over medium-high heat, 5–6 minutes per side.','Rest the chicken 5 minutes, then serve whole, sliced or chopped, with rice.']},
{id:'tuscanchicken2',n:'Creamy Tuscan Chicken with Basil & Pecorino',e:'🍗',cu:'Italian',main:'Chicken',meal:['dinner'],prep:5,cook:20,serves:4,tags:['one-pan','comfort','30 min'],ahead:'The sauce can be made ahead and kept separately. Leftovers keep 3–4 days; reheat gently without boiling.',
 src:'https://nutrient-matters.com/recipe/creamy-tuscan-chicken/',by:'Nutrient Matters',
 ing:['2 tbsp olive oil · 1 tsp red pepper flakes · 1 tbsp flour · 1 tsp Italian herbs · ¼ tsp black pepper · 1 rosemary sprig and 1–2 thyme sprigs (optional) · salt',['chicken',600,'3–4 breasts, pounded thin or butterflied'],['shallot',60,'2 small, minced',['onion',60]],['garlic',30,'6 cloves, minced'],['sundried',0.5,'about 70 g (120 ml), chopped; use 2 tbsp of the jar oil for the shallots'],['butter',30,'2 tbsp'],['stock',0.1,'320 ml chicken stock, hot'],['cream',320,'320 ml'],['mushroom',150,'cremini, sautéed (optional)'],['lemon',0.25,'juice of ¼–½'],['basil',0.4,'2–3 tbsp, fresh',['driedherbs',0.03]],['parmesan',20,'Pecorino Romano, grated (parmesan also works)'],['pasta',250,'or rice, to serve (our addition)']],
 steps:['Optional: sauté the mushrooms in olive oil with a pinch of salt and set aside. Pat the chicken dry; pound thinner or butterfly large breasts. Mince the shallots and garlic and chop the sun-dried tomatoes.','Heat the oil in a Dutch oven or large deep pan over medium to medium-high heat. Season the chicken, add it with the rosemary and thyme and sear 3–5 minutes per side until golden. It doesn\'t need to be cooked through. Move it to the lid or a plate.','In the same pan, cook the shallots in the sun-dried tomato oil for 30–60 seconds. Add the garlic, sun-dried tomatoes, pepper flakes and butter and cook 1 minute. Sprinkle in the flour and cook 1 more minute.','Whisk in the hot stock, bring to a boil, then lower to a simmer. Stir in the cream, Italian herbs, black pepper and the mushrooms.','Nestle the chicken into the sauce, partly cover and simmer gently about 10 minutes until the chicken reaches 74 °C.','Remove the herb sprigs, stir in the lemon juice, basil and Pecorino. Serve over pasta or rice.']},
{id:'sheetpanlemonchicken',n:'Sheet-Pan Lemon Thyme Chicken',e:'🍋',cu:'Modern',main:'Chicken',meal:['dinner','lunch'],prep:10,cook:45,serves:4,tags:['sheet-pan','oven','one-pan'],ahead:'Chop the vegetables and mix the seasoning the day before. Leftovers keep 3–4 days (store the mayo separately).',
 src:'https://nutrient-matters.com/recipe/sheet-pan-lemon-thyme-chicken/',by:'Nutrient Matters',
 ing:['3 tbsp olive oil (for the vegetables and the seasoning) · 1 tsp salt (more to taste) · 1 tsp black pepper',['chicken',600,'3–4 breasts'],['zucchini',250,'1, in 5 cm pieces'],['eggplant',1,'1, in 5 cm pieces'],['potato',600,'baby potatoes, sliced about 2.5 cm thick'],['mushroom',250,'left whole'],['mustard',15,'1 tbsp Dijon'],['lemon',1,'½ lemon juice for the seasoning + 1 tbsp juice for the mayo'],['garlic',10,'2–3 cloves, crushed to a paste'],['thyme',0.4,'1 tbsp for the seasoning, extra for the potatoes, 1 tsp chopped for the mayo'],['mayo',120,'120 ml, for the lemon-thyme mayo']],
 steps:['Heat the oven to 220 °C.','Spread the sliced baby potatoes on a large sheet pan, toss with oil, salt, pepper and thyme and roast about 20 minutes until mostly tender.','Meanwhile whisk the seasoning (oil, Dijon, lemon juice, garlic, salt, pepper, thyme) in a small bowl.','Push the potatoes to one side. Add the zucchini, eggplant and whole mushrooms to the other side, season with oil and salt, then toss and spread out.','Lay the chicken on top and spread the seasoning over each piece.','Roast 20–30 minutes until the vegetables are tender and the chicken reaches 74 °C. Optionally grill/broil 2–4 minutes for colour, watching closely.','Stir the mayo with the chopped thyme and 1 tbsp lemon juice and serve alongside the chicken and vegetables.']},
{id:'dynamiteshrimp',n:'Dynamite Shrimp (P.F. Chang\'s Copycat)',e:'🍤',cu:'Chinese',main:'Fish',meal:['dinner'],prep:20,cook:10,serves:4,tags:['weekend','deep-fry'],ahead:'Keep fried shrimp and sauce separately in the fridge up to 3 days; reheat the shrimp in the oven or air fryer, not the microwave.',
 src:'https://nutrient-matters.com/recipe/dynamite-shrimp-pf-changs-copycat-recipe/',by:'Nutrient Matters',
 ing:['1 tsp soy sauce · 1 tsp rice vinegar · 1 tsp white pepper · about 1 litre vegetable oil for deep-frying',['prawns',450,'raw shrimp, thawed, peeled and patted dry'],['flour',160,'160 g'],['cornstarch',160,'160 g'],['soda',415,'415 ml ice-cold sparkling water (club soda)'],['mayo',120,'60 ml mayonnaise + 60 ml Kewpie (Japanese) mayo'],['sriracha',45,'3 tbsp'],['sweetchili',15,'1 tbsp'],'½ tsp smoked paprika · ½ tsp soy sauce · ½ tsp rice vinegar · ½ tsp sesame oil (for the sauce)',['scallion',0.5,'chopped'],['lettuce',1,'shredded, to serve'],['rice',320,'to serve (our addition)']],
 steps:['Pat the shrimp dry and toss with 1 tsp soy sauce and 1 tsp rice vinegar.','Whisk the flour, cornflour and white pepper in a large bowl. Add about 120 ml of this dry mix to the shrimp, cover and shake until coated.','Whisk the dynamite sauce (both mayos, sriracha, sweet chilli, paprika, soy, rice vinegar, sesame oil) until smooth and set aside.','Heat the oil in a deep pot to about 190 °C.','Gradually whisk about 355 ml of the ice-cold sparkling water into the remaining dry mix, adding more if needed, until the batter is slightly thinner than pancake batter. Mix the coated shrimp into the batter.','Fry in batches until golden and cooked through (the original says 6–7 minutes; check that the shrimp are opaque), then drain on kitchen paper. For extra crispness, rest the shrimp 10 minutes after about 5 minutes of frying, then fry again at about 190 °C for 1–2 minutes.','Toss the shrimp with as much sauce as you like and the spring onions and serve right away over shredded lettuce or rice.']},
{id:'cajunshrimpalfredo',n:'Creamy Cajun Shrimp Alfredo',e:'🍤',cu:'American',main:'Fish',meal:['dinner'],prep:15,cook:20,serves:4,tags:['pasta','comfort'],ahead:'Cream sauces are best fresh. Leftovers keep 3 days; loosen with a splash of milk, cream or stock when reheating.',
 src:'https://nutrient-matters.com/recipe/creamy-cajun-shrimp-alfredo/',by:'Nutrient Matters',
 ing:['1 tsp smoked paprika · 1 tsp Old Bay seasoning · 1 tsp salt · ¼ tsp white pepper · 1 tbsp oil (for the shrimp)',['prawns',450,'raw shrimp, thawed and patted dry'],['butter',30,'2 tbsp'],['pepper',150,'1 small red pepper, chopped'],['chili',1,'1 small jalapeño, deseeded and chopped'],['shallot',40,'1, chopped',['onion',50]],['garlic',15,'3 large cloves, minced'],'½ tsp smoked paprika · ½ tsp chili flakes · ½ tsp onion powder · ½ tsp garlic powder · ½ tsp Italian herbs · ¼ tsp black pepper',['cream',710,'710 ml'],['stock',0.24,'240 ml chicken stock'],['pasta',450,'short pasta, e.g. lumache'],['parsley',0.3,'2–3 tbsp, chopped'],['parmesan',70,'about 175 ml, grated'],['lemon',0.25,'juice of ¼']],
 steps:['Pat the shrimp dry and toss with the smoked paprika, Old Bay, salt, white pepper and oil. Chop the pepper, jalapeño, shallot, garlic and parsley.','Cook the pasta in salted water until al dente, drain and set aside.','Sear the shrimp in a large pan over medium-high heat about 2 minutes per side, then remove.','In the same pan melt the butter over medium heat and soften the pepper, jalapeño, shallot and garlic for 2–3 minutes.','Stir in the paprika, chili flakes, onion powder, garlic powder, Italian herbs and black pepper and cook 20–30 seconds.','Pour in the cream and stock and simmer gently about 5 minutes. Return the shrimp and pasta and simmer 3–5 minutes until the sauce thickens and coats the pasta.','Off the heat stir in the parmesan and parsley until melted, and finish with a squeeze of lemon.']},
{id:'lentejas',n:'Classic Spanish Lentil Stew (Lentejas)',e:'🥘',cu:'Spanish',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:45,serves:4,batch:1,freezer:1,tags:['batch','one-pot','cheap'],ahead:'Tastes even better the next day; add a splash of stock when reheating.',
 src:'https://spainonafork.com/classic-spanish-lentil-stew-recipe/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=bUUuJJRgUmM',
 ing:['30 ml olive oil · 1 tsp sweet smoked Spanish paprika · 1 bay leaf · salt & pepper',['onion',75,'½, finely diced'],['pepper',150,'½ green and ½ red pepper, finely chopped'],['garlic',20,'4 cloves, roughly minced'],['passata',115,'115 g tomato sauce'],['brownlentils',210,'rinsed',['greenlentils',210]],['potato',200,'2 small waxy potatoes, in 1.25 cm pieces'],['carrot',80,'1, thinly sliced'],['stock',0.17,'1.15 litres vegetable stock'],['parsley',0.25,'finely chopped, to serve (optional)'],['bread',250,'to serve (our addition)']],
 steps:['Heat the oil in a large deep pan over medium heat. After 2 minutes add the onion, both peppers and the garlic.','Sauté about 5 minutes, add the paprika and then the tomato sauce, raise the heat to medium-high and simmer 3 minutes until thickened.','Meanwhile rinse the lentils in a sieve under cold water and pick out any debris.','Add the lentils, potatoes, carrot and black pepper, then the stock and bay leaf. Bring to a boil, cover, lower the heat and simmer 30–35 minutes until the lentils are fully cooked.','Uncover, season with salt and simmer 1–2 more minutes. Add more stock if it gets too thick. Serve in shallow bowls with parsley.']},
{id:'zucchiniorzo',n:'Roasted Zucchini Orzo with Chickpeas & Feta',e:'🥒',cu:'Mediterranean',main:'Veggie',meal:['dinner','lunch'],prep:15,cook:30,serves:4,tags:['sheet-pan','oven','vegetarian'],ahead:'Keeps up to 4 days in the fridge; eat cold, at room temperature or reheated.',
 src:'https://theplantbasedschool.com/roasted-zucchini-orzo/',by:'The Plant Based School',video:'https://www.youtube.com/watch?v=Dyt0zp8GXAk',
 ing:['1 tbsp olive oil · 2 tsp smoked paprika · salt & pepper','2 tbsp olive oil · 1 tbsp honey · 1 tsp dried oregano · ½ tsp salt (for the dressing)',['zucchini',900,'about 4 medium, in bite-size pieces'],['chickpeas',1,'1 can (400 g), drained, rinsed and patted dry'],['orzo',190,'about 190 g'],['lemon',0.5,'juice and zest'],['mustard',15,'1 tbsp Dijon'],['garlic',5,'1 clove, grated'],['olives',0.3,'about 50 g, pitted'],['feta',70,'crumbled, plus extra to serve'],['parsley',0.25,'about 15 g, chopped (or basil)']],
 steps:['Heat the oven to 220 °C. Toss the zucchini and the drained, patted-dry chickpeas on a large sheet pan with 1 tbsp oil, the paprika, salt and pepper. Spread in one layer and roast 25–30 minutes until browned and the chickpeas are lightly crisp.','Meanwhile whisk the dressing (2 tbsp oil, lemon juice and zest, Dijon, honey, oregano, salt, pepper and garlic) in a small bowl.','About 10 minutes before the zucchini is done, cook the orzo in salted boiling water until just al dente and drain without rinsing.','Add the hot orzo straight onto the sheet pan with the olives, feta, parsley and dressing and fold gently until coated and the feta softens.','Serve warm with extra lemon, herbs and feta. It also works at room temperature.']},
{id:'greekchickpeasoup',n:'Greek Chickpea Soup (Revithia)',e:'🍲',cu:'Greek',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:20,serves:4,batch:1,freezer:1,tags:['soup','batch','cheap'],ahead:'Freezes up to 3 months; tastes even better the next day.',
 src:'https://theplantbasedschool.com/greek-chickpea-soup/',by:'The Plant Based School',video:'https://www.youtube.com/watch?v=77OHrrfGcqc',
 ing:['2 tbsp olive oil · ¼ tsp red pepper flakes · ½ tsp salt · black pepper',['chickpeas',3,'3 cans (400 g each), drained and rinsed'],['onion',150,'1 large, chopped'],['carrot',150,'2, cut into discs'],['garlic',15,'3 cloves, grated'],['lemon',0.5,'2 tbsp juice, plus zest for garnish'],['tahini',45,'3 tbsp (or 3 tbsp olive oil)'],['stock',0.14,'950 ml vegetable or chicken stock'],['dill',0.3,'a small handful, chopped',['parsley',0.3]],['bread',250,'to serve (our addition)']],
 steps:['Heat the oil in a large pot over medium heat. Cook the onion and carrots about 4 minutes until softened, then add the garlic and pepper flakes and cook 1 more minute.','Add the chickpeas, stock, salt and pepper, bring to a gentle simmer and cook 15 minutes.','Scoop about 475 ml of the soup (half chickpeas, half broth) into a blender, add the lemon juice and tahini and blend until creamy.','Turn off the heat and stir the blended mixture back into the pot. Add the lemon zest and adjust salt and lemon.','Serve with a drizzle of olive oil, black pepper and fresh dill or parsley.']},
{id:'honeymustardchicken',n:'Honey Mustard Chicken',e:'🍯',cu:'Modern',main:'Chicken',meal:['dinner'],prep:7,cook:10,serves:4,tags:['quick','one-pan','20 min'],
 src:'https://www.recipetineats.com/honey-mustard-chicken/',by:'RecipeTin Eats',
 ing:['2 tbsp olive oil (1½ tbsp + ½ tbsp) · salt & pepper · 1 tsp garlic powder (optional) · 1 tsp cornflour (or 2 tsp flour) · 1–2 tbsp wholegrain mustard (optional) · milk and butter for the mash',['chicken',700,'tenderloin or breast, cut into thick strips'],['flour',20,'2 tbsp, to coat the chicken (optional)'],['mayo',15,'1 tbsp, for the thickener'],['garlic',10,'2 cloves, minced'],['stock',0.06,'250 ml chicken stock'],['mustard',70,'Dijon mustard'],['honey',85,'about 60 ml'],['thyme',0.2,'2 tsp leaves (optional)'],['parsley',0.2,'finely chopped, to garnish'],['potato',800,'to mash and serve on (our addition)']],
 steps:['Season the chicken with salt and pepper, then toss with the flour and garlic powder if using.','Mix the mayonnaise with the cornflour (or flour) in a small bowl to make the thickener.','Heat 1½ tbsp oil in a pan over medium-high heat and cook the chicken about 2 minutes per side until golden. Move it to a plate.','Lower the heat to medium. Add the remaining oil to the middle of the pan, then the garlic, and fry about 20 seconds until golden.','Add the stock, bring to a simmer and scrape up the browned bits. Whisk in the Dijon and honey, then the thickener, scraping all of it in. Add the thyme and wholegrain mustard if using.','Cook 1–2 minutes until it starts to thicken. Return the chicken and any juices and reheat about 1½ minutes until the sauce is as thick as you like.','Serve on mashed potato, garnished with parsley, with a simple side salad.']},
{id:'sidemiso',n:'Easy Miso Soup (10-Minute)',e:'🍲',cu:'Japanese',main:'Tofu',meal:['side'],prep:5,cook:5,serves:2,tags:['side','10 min','light'],ahead:'Keeps 2 days in the fridge; reheat to a bare simmer and never boil. Don\'t freeze it with the tofu.',
 src:'https://www.justonecookbook.com/10-minute-meal-easy-miso-soup/',by:'Just One Cookbook',
 ing:['480 ml water',['dashi',8,'1 instant dashi packet (or dashi powder)'],['silken',75,'¼ block, in 1 cm cubes'],['wakame',2,'½ tbsp dried'],['miso',36,'2 tbsp'],['scallion',0.15,'1, thinly sliced']],
 steps:['Thinly slice the spring onion and cut the tofu into roughly 1 cm cubes.','Put the water and the dashi packet in a pot, cover and bring to a boil over medium heat. Shake the packet to release flavour, then remove it (with dashi powder, stir it into the boiling water).','Add the tofu and dried wakame and heat just until the tofu is warm.','Turn off the heat. Dissolve the miso in a ladle of stock (a small strainer helps) and stir it back into the pot.','Bring to a bare simmer, then turn off the heat. Don\'t let it boil. Serve immediately, topped with the spring onion.']},
{id:'mushroomrisotto',n:'Easy Mushroom Risotto',e:'🍄',cu:'Italian',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:30,serves:4,tags:['comfort','vegetarian','one-pan'],
 src:'https://akispetretzikis.com/en/recipe/easy-mushroom-risotto-2',by:'Akis Petretzikis',
 ing:['3 tbsp olive oil (2 for the mushrooms, 1 for the rice) · salt · pepper and extra olive oil to serve · 1 tsp truffle oil (optional)',['shortrice',250,'arborio rice'],['mushroom',350,'champignons, sliced'],['onion',150,'1, coarsely chopped'],['garlic',10,'2 cloves, finely chopped'],['thyme',0.2,'1 tbsp, finely chopped',['driedherbs',0.03]],['whitewine',150,'150 ml'],['stock',0.1,'2 level tbsp vegetable stock powder, in 1.2 litres boiling water'],['butter',100,'cut into small cubes'],['parmesan',150,'grated'],['chives',0.5,'finely chopped, to serve']],
 steps:['Slice the mushrooms, coarsely chop the onion and finely chop the garlic. Dissolve the stock powder in 1.2 litres of boiling water and keep it hot.','Heat a deep frying pan over high heat until very hot. Add 2 tbsp olive oil and the mushrooms and let them cook without stirring for a few seconds so they brown.','Stir and sauté 2–3 minutes until nicely browned on both sides. Add salt, the onion and garlic and let them cook a little without stirring, then add the thyme and shake the pan.','Add the remaining olive oil and the rice, mix well and sauté 1 more minute.','Deglaze with the wine and let the alcohol evaporate completely.','Add the hot stock in batches, stirring and waiting until each batch is absorbed before adding the next. Cook 15–20 minutes until the risotto is creamy and slightly al dente.','Take the pan off the heat, add the butter cubes and stir until melted. Stir in the truffle oil (if using) and the parmesan.','Serve with chives, a drizzle of olive oil and freshly ground pepper.']},
{id:'greekporkleek',n:'Greek Pork Stew with Leeks & Celery (Hirino me Prasa)',e:'🍲',cu:'Greek',main:'Pork',meal:['dinner','lunch'],prep:20,cook:60,serves:5,batch:1,freezer:1,tags:['batch','comfort','one-pot'],ahead:'Keeps 3 days in the fridge; reheat gently so the egg-lemon sauce doesn\'t curdle.',
 src:'https://akispetretzikis.com/en/recipe/greek-pork-stew-with-leeks-and-celery',by:'Akis Petretzikis',
 ing:['4 tbsp olive oil (half to coat the pork) · salt · pepper',['pork',1000,'pork neck, cut into 5 steaks and then into small pieces'],['leek',800,'about 500 g once cleaned, cut into 3 cm slices'],['carrot',200,'2, in 1 cm rounds'],['onion',150,'1, thinly sliced'],['garlic',5,'1 clove, thinly sliced'],['scallion',0.5,'4 spring onions, in rounds'],['celery',60,'leaves of ½ bunch, coarsely chopped',['parsley',0.5]],['stock',0.1,'2 tbsp vegetable stock, in 850 ml water'],['lemon',3,'zest and juice of 2 for the sauce, 1 more in slices to serve'],['eggs',2,'2 yolks (medium eggs)'],['cornstarch',10,'1 tbsp'],['dill',0.3,'1 tbsp, finely chopped'],['rice',400,'to serve (our addition)',['potato',800]]],
 steps:['Wash and peel the vegetables. Cut the leeks into 3 cm slices, the carrots into 1 cm rounds and the onion and garlic into thin slices. Cut the pork into small pieces.','Toss the pork with half of the olive oil, salt and pepper until coated.','Heat a large pot over high heat. Add the meat and sauté ½–1 minute without stirring until browned underneath, then turn the pieces with tongs.','Add the carrot, onion and garlic and sauté 1 minute, then add the leeks, stir and sauté 1 more minute.','Add the water and stock, stir, cover and simmer on medium heat for 45 minutes until the meat and vegetables are completely tender.','Add the spring onions and chopped celery leaves, stir, cover again and cook 5 more minutes. Meanwhile make the sauce.','Egg-lemon sauce: whisk the lemon zest and juice, cornflour, egg yolks and dill in a bowl. Gradually whisk in 2–3 ladles of the very hot broth, one at a time, whisking constantly.','Pour the sauce into the pot on the lowest heat and shake the pot gently for 30 seconds, then take it off the heat.','Serve with lemon slices, with rice or potatoes.']},
{id:'pastitsio',n:'Greek Pastitsio (Baked Pasta with Meat Sauce & Béchamel)',e:'🍝',cu:'Greek',main:'Mince',meal:['dinner','lunch'],prep:50,cook:55,serves:8,batch:1,freezer:1,tags:['batch','oven','weekend','classic'],ahead:'Assemble a day ahead and bake when needed; leftovers freeze well.',
 src:'https://akispetretzikis.com/en/recipe/greek-pastitsio-akis-baked-pasta',by:'Akis Petretzikis',
 ing:['4 tbsp olive oil (plus more to brush the pan and 30 ml for the pasta) · 1 tbsp sugar · 1 tsp cinnamon · 2 bay leaves · 2 beef stock cubes · salt · pepper · ½ tsp ground nutmeg',['beefmince',750,'ground beef'],['onion',300,'2, finely chopped'],['garlic',5,'1 clove'],['thyme',0.5,'1 tsp fresh for the sauce, more for the pasta'],['tompaste',30,'2 tbsp'],['redwine',100,'100 ml'],['tomcan',1,'400 g can'],['parsley',1,'½ bunch for the sauce, ½ bunch for the pasta, finely chopped'],['butter',100,'for the béchamel'],['flour',100,'all-purpose'],['milk',1000,'whole milk, 1 litre'],['gruyere',150,'100 g for the béchamel, 50 g for the top',['emmental',150]],['eggs',5,'3 yolks for the béchamel + 2 whole eggs for the pasta'],['pasta',300,'bucatini (or any thick tube pasta)'],['feta',200,'crumbled']],
 steps:['Meat sauce: heat 2 tbsp oil in a pan over high heat, add the onions, sugar and thyme and sauté 3–4 minutes until the onions caramelise. Add the garlic, then the tomato paste and sauté at least 2 minutes.','Add the beef, break it up and brown 4–5 minutes (add another 2 tbsp oil if needed). Add the wine and let the alcohol evaporate.','Add the canned tomatoes, cinnamon, stock cubes and bay leaves, turn the heat to low and simmer 10–20 minutes until reduced. Discard the bay leaves and set aside.','Béchamel: melt the butter in a pot over medium heat without letting it brown, add the flour and whisk for a few minutes, scraping the sides so it doesn\'t burn.','Add the milk in small batches, whisking constantly so no lumps form. It is thick at first; keep whisking until creamy, and watch the bottom so it doesn\'t burn.','Off the heat add salt, pepper, nutmeg and 100 g of the gruyère, then whisk in the 3 egg yolks and set aside.','Pasta: boil it in salted water 1–2 minutes less than the packet says (it finishes cooking in the oven). Brush a baking pan with olive oil, drain the pasta and spread it in the pan. Mix in the 2 lightly beaten eggs, 30 ml olive oil, plenty of thyme and parsley and the crumbled feta, and season.','Heat the oven to 180 °C (fan). Stir a ladle of béchamel into the meat sauce so it holds together when served.','Spread the meat sauce over the pasta, pour the rest of the béchamel on top and sprinkle with the remaining 50 g gruyère (a few butter cubes on top are optional).','Bake 40 minutes, until the béchamel is golden brown.']},
{id:'carrotmuffins',n:'Carrot Cake Muffins with Cream Cheese Glaze',e:'🧁',cu:'Modern',main:'Dessert',meal:['dessert'],prep:15,cook:25,serves:12,tags:['make ahead','baking','lunchbox'],ahead:'Makes 12 muffins. Keep glazed muffins in the fridge for 3–4 days.',
 src:'https://akispetretzikis.com/en/recipe/carrot-cake-muffins',by:'Akis Petretzikis',
 ing:['1 heaped tsp baking powder · 1 tsp baking soda · 1 tsp cinnamon (plus extra to serve) · 1 tsp vanilla powder · 1 pinch salt',['eggs',2,''],['oliveoil',150,'140 g (about 150 ml)'],['honey',270,'200 g for the batter, 70 g for the glaze'],['flour',140,'all-purpose'],['carrot',180,'grated'],['raisins',140,'80 g black + 60 g golden raisins'],['walnuts',120,'100 g crushed for the batter, some more to serve'],['creamcheese',250,'for the glaze']],
 steps:['Heat the oven to 160 °C (fan). Line a 12-cup muffin pan with paper cases or 10 cm circles of baking paper.','Whisk the eggs, olive oil and 200 g honey in a bowl.','In a second bowl mix the flour, grated carrots, raisins, walnuts, baking powder, baking soda, cinnamon, vanilla and salt.','Add the dry mixture to the wet one and stir with a spoon until combined.','Divide the batter among the 12 cups and bake 20–25 minutes on the top rack. Unmould and let cool.','Glaze: mix the cream cheese with 70 g honey until it thickens. Spread about 1 tbsp on each muffin and serve with cinnamon and crushed walnuts.']},
// ---------- Festive (special occasions only: occ = 1 keeps them out of everyday plans) ----------
{id:'gambas',occ:1,n:'Garlic Prawns (Gambas al Ajillo)',e:'🦐',cu:'Spanish',main:'Fish',meal:['dinner','lunch'],prep:10,cook:10,serves:2,tags:['festive','30 min'],
 src:'https://spainonafork.com/the-famous-spanish-garlic-shrimp-gambas-al-ajillo-from-madrid/',by:'Spain on a Fork',video:'https://www.youtube.com/watch?v=oUdJsGO_CiM',
 ing:[['prawns',400,'about 15 jumbo prawns, thawed, peeled and deveined'],['garlic',40,'8 cloves, thinly sliced'],'4 small dried chillies (or ½ tsp chili flakes) · 90 ml olive oil · 85 ml white wine · salt & pepper',['parsley',0.5,'chopped'],['baguette',250,'to dip in the garlic oil']],
 steps:['Slice the garlic thinly. Pat the prawns completely dry and season with salt and pepper.','Warm the olive oil in a large pan over medium heat for about 2 minutes, salt it, then add the garlic and chillies.','When the garlic turns light golden (about 2 minutes), add the prawns in one layer.','After 1½–2 minutes turn them, pour in the wine and turn the heat up. About 4 minutes in total.','Off the heat, scatter over the parsley and serve straight away with bread for the oil.']},
{id:'cordero',occ:1,n:'Spanish Roast Leg of Lamb (Pierna de Cordero)',e:'🍖',cu:'Spanish',main:'Lamb',meal:['dinner','lunch'],prep:10,cook:130,serves:4,tags:['festive','oven'],
 src:'https://www.directoalpaladar.com/recetas-de-carnes-y-aves/receta-pierna-cordero-al-horno-facil/amp',by:'Directo al Paladar',
 ing:[['lamb',1200,'1 leg of young lamb (or shoulder / paletilla)'],'10 g lard (or 1 tbsp olive oil) · 2 tsp herbes de Provence · a little olive oil · salt · 200 ml water · 20 ml vinegar, plus a few drops for the sauce',['potato',800,'roast potatoes on the side (our addition)'],['baguette',250,'to serve']],
 steps:['Trim excess fat from the lamb, rub it with the lard and massage in the herbs.','Put it in a roasting tin, brush with a little oil and salt it all over.','Heat the oven to 210 °C. Add the water and vinegar to the tin and roast 15–20 minutes, turning a couple of times so it browns. Add the potato wedges now.','Turn the oven down to 160 °C and roast about 1½ hours more, turning now and then.','Cover the lamb and let it rest 15 minutes.','Meanwhile, reduce the juices in the tin with a few drops of vinegar to make a quick sauce. Carve and serve.']},
{id:'raclette',occ:1,n:'Oven Raclette Potatoes',e:'🧀',cu:'Swiss',main:'Pork',meal:['dinner','lunch'],prep:15,cook:30,serves:4,tags:['festive','no grill needed'],
 src:'https://goodcheapeats.com/raclette/',by:'Good Cheap Eats',
 ing:[['potato',900,'small floury potatoes'],['raclette',250,'sliced (or Gruyère / Emmentaler)'],['ham',225,'sliced'],['pickles',1,'cornichons'],['lettuce',1,'green salad on the side (our addition)']],
 steps:['Boil (or bake) the potatoes until tender.','Lay them in one layer in a baking dish and cover with the cheese.','Grill under the oven grill 3–5 minutes until bubbling (or air-fry at 200 °C for 3–5 minutes).','Serve straight away with the ham, cornichons and a green salad.']},
{id:'vanillekipferl',occ:1,n:'Vanillekipferl (Vanilla Crescents)',e:'🌙',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:15,cook:75,serves:10,tags:['festive','cookies'],ahead:'Bake up to 4 weeks ahead; they keep in a tin.',
 src:'https://www.gutekueche.at/vanillekipferl-rezept-3720',by:'gutekueche.at',
 ing:[['flour',500,'plain (W480 glatt)'],'160 g icing sugar · 2 packets vanilla sugar · 1 pinch salt',['butter',400,'cold, in pieces'],['almonds',200,'ground very finely in the mixer'],'To coat: 1 packet vanilla sugar + 5 tbsp icing sugar'],
 steps:['Rub the cold butter into the dry ingredients and work everything into a firm dough by hand.','Shape a 4–5 cm thick log, wrap and chill about 1 hour.','Roll finger-thick strands, cut into 2–3 cm pieces and shape each into a small crescent on a lined tray.','Bake at 175 °C fan 12–15 minutes until just pale golden.','Let them cool a little, then roll them in the vanilla icing sugar.']},
// ---------- Desserts (optional) ----------
{id:'kaiserschmarrn',n:'Kaiserschmarrn & Apple Compote',e:'🥞',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:10,cook:15,serves:2,tags:['classic'],
 ing:[['eggs',3,'separated'],['milk',250],['flour',125],'1 tbsp sugar · pinch of salt · vanilla sugar · icing sugar to dust',['butter',20],['apple',300,'for a quick compote']],
 steps:['Whisk yolks, milk, flour, sugar and vanilla to a smooth batter. Beat the whites with salt until stiff and fold in.','Melt butter in a large pan, pour in the batter and cook on medium 4–5 minutes until set underneath.','Flip in quarters, then tear into pieces with two forks and fry 2–3 minutes more.','Compote: simmer chopped apple with a splash of water and sugar for 8 minutes. Dust the Schmarrn with icing sugar and serve.']},
{id:'crumble',n:'Air-Fryer Apple Crumble',e:'🍎',cu:'British',main:'Dessert',meal:['dessert'],prep:10,cook:20,serves:4,tags:['air fryer'],
 ing:[['apple',600,'sliced'],['oats',80],['flour',50],['butter',60,'cold'],['brownsugar',50],'1 tsp cinnamon',['yogurt',150,'to serve']],
 steps:['Toss apples with cinnamon and 1 tbsp sugar in a small baking dish that fits the air fryer.','Rub butter into flour, oats and sugar until crumbly; scatter over the apples.','Air-fry at 170 °C for 18–20 minutes until golden and bubbling. Serve with yogurt.']},
{id:'mugbrownie',n:'5-Minute Mug Brownies',e:'🍫',cu:'American',main:'Dessert',meal:['dessert'],prep:3,cook:2,serves:2,tags:['microwave','quick'],
 ing:[['flour',40],['cocoa',20],'3 tbsp sugar · pinch of salt · 3 tbsp oil',['milk',60],['choc',20,'chopped']],
 steps:['Mix flour, cocoa, sugar and salt in two big mugs.','Stir in oil and milk until smooth, press in the chocolate.','Microwave each mug 60–75 seconds at 800 W — the centre should stay fudgy. Let cool 1 minute.']},
{id:'tiramisu',n:'Easy Tiramisu',e:'☕',cu:'Italian',main:'Dessert',meal:['dessert'],prep:20,cook:0,serves:6,tags:['make ahead','no-bake'],
 ing:[['mascarpone',250],['eggs',2,'very fresh — separated'],'60 g sugar · 200 ml strong coffee, cooled',['ladyfingers',200],['cocoa',10,'to dust']],
 steps:['Beat yolks with sugar until pale; fold in the mascarpone. Whisk the whites stiff and fold in.','Dip ladyfingers quickly in coffee and lay in a dish.','Spread half the cream, repeat the layers.','Chill at least 4 hours (overnight is best). Dust with cocoa before serving.']},
{id:'topfenberry',n:'Topfen Cream with Berries',e:'🫐',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:5,cook:0,serves:2,tags:['quick','no-cook'],
 ing:[['topfen',250],['yogurt',150],['berries',200,'thawed'],['honey',20],['walnuts',20,'chopped']],
 steps:['Whisk Topfen and yogurt with honey until creamy.','Layer with the berries and their juice in glasses; top with walnuts.']},
{id:'bakedpears',n:'Baked Pears with Walnuts & Honey',e:'🍐',cu:'Modern',main:'Dessert',meal:['dessert'],prep:5,cook:20,serves:2,tags:['air fryer','oven'],
 ing:[['pear',300,'2 pears, halved and cored'],['walnuts',30],['honey',20],'½ tsp cinnamon',['greekyog',150,'to serve',['yogurt',150]]],
 steps:['Halve and core the pears; fill with chopped walnuts, drizzle with honey and cinnamon.','Air-fry at 180 °C for 15–18 minutes (or oven 25 minutes) until soft.','Serve warm with a spoon of yogurt.']},
{id:'bananacookies',n:'Banana Oat Cookies',e:'🍪',cu:'Modern',main:'Dessert',meal:['dessert'],prep:5,cook:12,serves:4,tags:['air fryer','healthy'],
 ing:[['banana',200,'2 very ripe'],['oats',120],['choc',40,'chopped']],
 steps:['Mash bananas, stir in oats and chocolate.','Form 10 small cookies on baking paper.','Air-fry at 170 °C for 10–12 minutes (or oven 180 °C, 15 minutes).']},
{id:'sidegreen',n:'Green Salad with Simple Vinaigrette',e:'🥗',cu:'Austrian',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','5 min','fresh'],
 ing:[['lettuce',1,'1 head, washed and torn'],['cucumber',1,'sliced thin'],['cherrytom',125,'halved',['tomato',150]],'3 tbsp oil · 1 tbsp white wine vinegar · ½ tsp mustard · ½ tsp sugar · salt & pepper'],
 steps:['Wash the lettuce and tear it into bite-size pieces; slice the cucumber and halve the tomatoes.','Whisk oil, vinegar, mustard, sugar, salt and pepper with 2 tbsp water in a small bowl or jar.','Toss everything with the dressing just before serving so the leaves stay crisp.']},
{id:'sidegurken',n:'Austrian Cucumber Salad with Dill (Gurkensalat)',e:'🥒',cu:'Austrian',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','5 min','fresh'],
 ing:[['cucumber',2,'sliced very thin'],['dill',0.5,'chopped'],['sourcream',60,'or natural yogurt',['yogurt',60]],'1 tbsp white wine vinegar · 1 tsp sugar · 1 small garlic clove, grated · salt & pepper'],
 steps:['Slice the cucumbers as thinly as you can and salt them lightly; leave 10 minutes, then squeeze out the water.','Stir the sour cream with vinegar, sugar, garlic, salt and pepper.','Fold in the cucumber and dill. Good with schnitzel, fish or grilled meat.']},
{id:'sideoi',n:'Korean Cucumber Salad (Oi Muchim)',e:'🥒',cu:'Korean',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','banchan','5 min'],
 ing:[['cucumber',2,'sliced into thin rounds'],['scallion',0.5,'sliced'],['garlic',5,'1 clove, grated'],['sesame',5,'toasted, 2 tsp'],'1 tbsp soy sauce · 1 tsp sesame oil · 1 tsp rice or white wine vinegar · 1 tsp sugar · ½ tsp chili flakes · salt'],
 steps:['Slice the cucumber and toss with ½ tsp salt; leave 10 minutes and squeeze out the water.','Mix soy sauce, sesame oil, vinegar, sugar, chili flakes and garlic.','Toss the cucumber and spring onion with the dressing and sprinkle with sesame seeds. Eat the same day.']},
{id:'sidespinachnamul',n:'Korean Spinach Banchan (Sigeumchi Namul)',e:'🥬',cu:'Korean',main:'Veggie',meal:['side'],prep:5,cook:3,serves:2,tags:['side','banchan','keeps 3 days'],
 ing:[['spinach',250,'fresh',['spinachfz',300]],['garlic',5,'1 clove, grated'],['sesame',5,'toasted, 1 tsp'],'1 tbsp soy sauce · 1 tsp sesame oil · pinch of salt'],
 steps:['Blanch the spinach in boiling water for 30–40 seconds, then plunge into cold water.','Squeeze out as much water as you can and loosen the clumps.','Mix with soy sauce, sesame oil, garlic and sesame seeds. Serve cold or at room temperature; keeps 3 days in the fridge.']},
{id:'sidetomato',n:'Tomato & Red Onion Salad',e:'🍅',cu:'Mediterranean',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','summer','5 min'],
 ing:[['tomato',400,'cut into wedges',['cherrytom',400]],['redonion',60,'½ small, thin slices'],['parsley',0.25,'chopped'],'2 tbsp olive oil · 1 tbsp vinegar · ½ tsp sugar · salt & pepper'],
 steps:['Cut the tomatoes and slice the onion very thin.','Dress with oil, vinegar, sugar, salt and pepper and let it sit 10 minutes so the juices mingle.','Sprinkle with parsley and serve at room temperature.']},
{id:'sidepotato',n:'Austrian Potato Salad (Erdäpfelsalat)',e:'🥔',cu:'Austrian',main:'Veggie',meal:['side'],prep:15,cook:25,serves:4,tags:['side','classic','make ahead'],
 ing:[['potato',700,'waxy, boiled in their skins'],['onion',60,'1 small, finely chopped'],['chives',0.5,'chopped'],'150 ml hot vegetable stock · 3 tbsp white wine vinegar · 3 tbsp oil · 1 tsp mustard · salt & pepper'],
 steps:['Boil the potatoes in their skins for about 25 minutes until just tender, then peel while still warm and slice thinly.','Pour the hot stock mixed with vinegar, mustard, salt and pepper over the warm potatoes and add the onion.','Fold gently, let it rest 15 minutes, then stir in the oil and chives. Tastes even better the next day.']},
{id:'sidevogerl',n:"Lamb's Lettuce with Potato Dressing (Vogerlsalat)",e:'🥗',cu:'Austrian',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','winter','5 min'],
 ing:[['lambs',125,'washed and dried',['lettuce',1]],['eggs',1,'hard-boiled, quartered (optional)'],'2 tbsp pumpkin seed oil or olive oil · 1 tbsp apple cider vinegar · pinch of sugar · salt & pepper'],
 steps:['Wash the lamb\'s lettuce well and spin it dry.','Whisk oil, vinegar, sugar, salt and pepper.','Toss the leaves with the dressing right before serving and top with the egg.']},
{id:'sidecarrots',n:'Air-Fryer Honey Carrots',e:'🥕',cu:'Modern',main:'Veggie',meal:['side'],prep:5,cook:15,serves:2,tags:['side','air fryer','15 min'],
 ing:[['carrot',400,'peeled, cut into sticks'],['thyme',0.25,'leaves picked'],'1 tbsp oil · 1 tsp honey · ½ tsp ground cumin · salt & pepper'],
 steps:['Toss the carrot sticks with oil, cumin, salt and pepper.','Air-fry at 190 °C for 12–15 minutes, shaking halfway, until tender with browned edges.','Drizzle with honey, scatter the thyme and toss once more.']},
{id:'sideensalada',n:'Spanish Mixed Salad (Ensalada Mixta)',e:'🥗',cu:'Spanish',main:'Veggie',meal:['side'],prep:10,cook:0,serves:2,tags:['side','5 min','fresh'],
 ing:[['lettuce',1,'torn'],['tomato',300,'cut into wedges'],['redonion',60,'½ small, thin slices'],['tuna',1,'1 can, drained (optional)'],['eggs',2,'hard-boiled, quartered (optional)'],'3 tbsp olive oil · 1 tbsp sherry or white wine vinegar · salt'],
 steps:['Arrange lettuce, tomato and onion on a platter and add the tuna and eggs if you like.','Dress with olive oil, vinegar and salt just before serving.']},

{id:'drmojito',n:'Mojito',e:'🍹',cu:'Cuban',main:'Drink',meal:['drink'],prep:5,cook:0,serves:2,tags:['cocktail','5 min'],
 ing:[['rum',100,'white rum'],['lime',2,'cut into wedges'],['mint',0.25,'leaves only'],['soda',200,'to top up'],'2 tsp sugar · crushed ice'],
 steps:['Gently muddle the lime wedges, sugar and mint in two sturdy glasses (press, do not shred the mint).','Add the rum and fill the glasses with crushed ice.','Top up with sparkling water and stir once from the bottom. Garnish with a mint sprig.']},
{id:'drvirginmojito',n:'Virgin Mojito',e:'🍃',cu:'Cuban',main:'Drink',meal:['drink'],prep:5,cook:0,serves:2,tags:['mocktail','5 min','alcohol-free'],
 ing:[['lime',2,'cut into wedges'],['mint',0.25,'leaves only'],['soda',300,'to top up'],'2 tsp sugar or 1 tbsp honey · crushed ice'],
 steps:['Muddle the lime wedges, sugar and mint in two glasses.','Fill with crushed ice and top up with sparkling water.','Stir and garnish with mint.']},
{id:'draperol',n:'Aperol Spritz',e:'🍊',cu:'Italian',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['cocktail','spritz','3 min'],
 ing:[['prosecco',180,'well chilled'],['aperol',120],['soda',60,'a splash'],'ice cubes · 2 orange slices'],
 steps:['Fill two large wine glasses with ice.','Pour in the prosecco first (3 parts), then the Aperol (2 parts).','Add a splash of sparkling water, stir once and garnish with an orange slice.']},
{id:'drhugo',n:'Hugo Spritz',e:'🌼',cu:'Austrian',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['cocktail','spritz','3 min'],
 ing:[['prosecco',200,'well chilled'],['elder',40,'elderflower syrup'],['soda',60,'a splash'],['mint',0.15,'a few leaves'],['lime',1,'2 slices'],'ice cubes'],
 steps:['Put ice, mint leaves and lime slices in two wine glasses.','Add 20 ml elderflower syrup to each and pour in the prosecco.','Top with a splash of sparkling water and stir gently.']},
{id:'drmule',n:'Moscow Mule',e:'🫚',cu:'American',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['cocktail','3 min'],
 ing:[['vodka',100],['gingerbeer',240,'chilled'],['lime',1,'juice of 1, plus wedges'],'ice cubes'],
 steps:['Fill two glasses (copper mugs if you have them) with ice.','Add the vodka and the lime juice.','Top with ginger beer, stir briefly and garnish with a lime wedge.']},
{id:'drmargarita',n:'Margarita',e:'🍸',cu:'Mexican',main:'Drink',meal:['drink'],prep:5,cook:0,serves:2,tags:['cocktail','5 min'],
 ing:[['tequila',100],['orangeliq',50],['lime',2,'juice of 2 (about 50 ml), plus a wedge'],'ice cubes · coarse salt for the rim'],
 steps:['Rub the rim of two glasses with a lime wedge and dip in salt.','Shake tequila, orange liqueur, lime juice and ice hard in a jar for 15 seconds.','Strain over fresh ice and garnish with lime.']},
{id:'drgintonic',n:'Cucumber Gin & Tonic',e:'🥒',cu:'British',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['cocktail','3 min'],
 ing:[['gin',100],['tonic',300,'chilled'],['cucumber',0.5,'thin ribbons or slices'],'ice cubes · black pepper (optional)'],
 steps:['Fill two big glasses with ice and add cucumber slices.','Pour over the gin, then the tonic slowly down a spoon to keep the fizz.','Add a crack of pepper if you like and stir once.']},
{id:'drsangria',n:'Red Wine Sangria',e:'🍷',cu:'Spanish',main:'Drink',meal:['drink'],prep:10,cook:0,serves:4,tags:['cocktail','make ahead','party'],
 ing:[['redwine',750,'1 bottle, fruity and dry'],['juice',200,'orange juice'],['orangeliq',50],['lemon',1,'sliced'],['apple',150,'diced'],'1–2 tbsp sugar · ice'],
 steps:['Stir the wine, orange juice, orange liqueur and sugar in a jug until the sugar dissolves.','Add the sliced lemon and the apple.','Chill at least 2 hours (overnight is better). Serve over ice.']},
{id:'drtinto',n:'Tinto de Verano',e:'🍷',cu:'Spanish',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['cocktail','spritz','3 min'],
 ing:[['redwine',200,'chilled'],['soda',200],['lemon',0.5,'sliced'],'ice cubes · 1 tsp sugar (optional)'],
 steps:['Fill two tall glasses with ice and a few lemon slices.','Pour in the red wine, then top up with sparkling water (about 1:1).','Stir and sweeten with a little sugar if you like.']},
{id:'drgspritzter',n:'Austrian White Wine Spritzer (G\'spritzter)',e:'🥂',cu:'Austrian',main:'Drink',meal:['drink'],prep:2,cook:0,serves:2,tags:['spritz','2 min'],
 ing:[['whitewine',300,'chilled, dry'],['soda',300],'ice cubes · lemon slice (optional)'],
 steps:['Pour the wine into two tall glasses over ice.','Top up with sparkling water (1:1 is the classic “Gespritzter”).','Add a lemon slice and serve straight away.']},
{id:'drgingerlime',n:'Ginger-Lime Fizz',e:'🫚',cu:'Modern',main:'Drink',meal:['drink'],prep:8,cook:0,serves:2,tags:['mocktail','5 min','alcohol-free'],
 ing:[['ginger',25,'peeled and grated'],['lime',2,'juice of 2'],['soda',300,'to top up'],['mint',0.1,'to serve'],'1 tbsp honey · ice cubes'],
 steps:['Stir the grated ginger with honey and lime juice and let it sit 5 minutes.','Strain into two glasses over ice.','Top with sparkling water and garnish with mint.']},
{id:'drcucumbercooler',n:'Cucumber-Mint Cooler',e:'🥒',cu:'Modern',main:'Drink',meal:['drink'],prep:5,cook:0,serves:2,tags:['mocktail','5 min','alcohol-free'],
 ing:[['cucumber',1,'sliced'],['mint',0.25,'leaves'],['lime',1,'juice of 1'],['soda',300,'to top up'],'1 tbsp honey or sugar · ice cubes'],
 steps:['Muddle half of the cucumber with the mint, lime juice and honey.','Add ice and the remaining cucumber slices.','Top up with sparkling water and stir.']},
{id:'drelderspritz',n:'Elderflower Spritzer (alcohol-free)',e:'🌼',cu:'Austrian',main:'Drink',meal:['drink'],prep:3,cook:0,serves:2,tags:['mocktail','3 min','alcohol-free'],
 ing:[['elder',60,'elderflower syrup'],['soda',400],['lemon',0.5,'sliced'],['mint',0.1,'a few leaves'],'ice cubes'],
 steps:['Put ice, lemon slices and mint into two glasses.','Add 30 ml elderflower syrup to each.','Top up with sparkling water and stir gently.']},
// ---------- From the family cookbook (home-cook picks) ----------
{id:'pannacotta',n:'Vanilla Panna Cotta with Berries',e:'🍮',cu:'Italian',main:'Dessert',meal:['dessert'],prep:15,cook:10,serves:4,tags:['make ahead','no-bake'],ahead:'Set 4+ hours or overnight; keeps 3 days covered in the fridge.',by:'Family cookbook',
 ing:[['cream',500,'about 2 packs'],['gelatine',4,'sheets'],'80 g sugar · 1 vanilla pod (or 2 tsp vanilla sugar) · 1 tbsp Amaretto (optional)',['berries',150,'thawed, to serve']],
 steps:['Soak the gelatine sheets 10 minutes in ice-cold water.','Bring the cream, sugar and vanilla (pod + scraped seeds) to the boil, take off the heat and let it infuse 15 minutes.','Squeeze out the gelatine, stir it into the warm cream until dissolved, add the Amaretto and strain.','Pour into cold-rinsed cups or moulds and chill at least 4 hours. Serve with the berries.']},
{id:'chocmousse',n:'Chocolate Mousse',e:'🍫',cu:'French',main:'Dessert',meal:['dessert'],prep:25,cook:5,serves:6,tags:['make ahead'],ahead:'Make a day ahead — it sets better overnight.',by:'Family cookbook',
 ing:[['choc',200,'dark, chopped'],['cream',400,'whipped to soft peaks'],['eggs',4,'2 whole + 2 yolks (use the whites for something else)'],'30 g sugar · 20 ml rum or orange liqueur (optional)'],
 steps:['Melt the chocolate over a bain-marie (bowl over barely simmering water) and let it cool a little.','Whisk the 2 eggs, 2 yolks and the sugar over the water bath until thick and warm, then off the heat until cool and pale.','Stir the egg foam into the chocolate with the liqueur, then fold in the whipped cream in two goes.','Spoon into glasses and chill at least 3 hours.']},
{id:'sourcreamtarte',n:'Sour Cream & Topfen Tart',e:'🥧',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:25,cook:40,serves:8,tags:['baking','make ahead'],ahead:'Keeps 3 days in the fridge.',by:'Family cookbook',
 ing:[['flour',300,'for the base'],['butter',200,'cold'],['icingsugar',100],['eggs',6,'2 yolks for the dough + 4 eggs for the filling'],['sourcream',250],['topfen',250],'100 g sugar · pinch of salt · vanilla sugar · 1 vanilla pod (or 2 tsp vanilla sugar)',['lime',1,'juice and zest']],
 steps:['Knead flour, butter, icing sugar, 2 yolks, salt, vanilla sugar and a little lemon or lime zest into a short-crust dough; wrap and chill 1 hour.','Roll the dough between two sheets of cling film and press into a greased tart tin; prick the base and edge with a fork.','Blend sour cream, Topfen, sugar, 4 eggs, vanilla and lime juice and zest to a smooth filling; pour onto the dough.','Bake at 160 °C fan about 40 minutes until just set. Cool completely before slicing.']},
{id:'brownie',n:'Chocolate Brownies',e:'🍫',cu:'American',main:'Dessert',meal:['dessert'],prep:10,cook:15,serves:12,tags:['baking','make ahead'],ahead:'Keeps 4 days in a tin.',by:'Family cookbook',
 ing:[['choc',200,'dark'],['butter',200],['eggs',4],['flour',100],'70 g sugar (use up to 150 g for a sweeter brownie)'],
 steps:['Melt the chocolate with the butter and sugar over low heat, then let it cool slightly.','Stir in the eggs one by one, then fold in the flour.','Spread in a lined tin (about 20 × 30 cm) and bake at 150 °C fan for about 15 minutes — the middle should stay fudgy.','Cool in the tin, then cut into squares.']},
{id:'griessschmarren',n:'Semolina Schmarren with Rum Raisins',e:'🥞',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:15,cook:20,serves:4,tags:['classic','oven'],by:'Family cookbook',
 ing:[['milk',300],['semolina',120],['eggs',4,'separated'],['raisins',40,'soaked in a little rum or warm water'],['lemon',0.5,'zest'],['butter',20,'for the pan'],'50 g sugar · 1 tsp vanilla sugar · pinch of salt · icing sugar to finish'],
 steps:['Bring the milk to the boil, stir in the semolina and cook to a thick porridge; let it cool a little.','Mix in the yolks, lemon zest, sugar, vanilla sugar and raisins. Whisk the whites with the salt until stiff and fold in.','Pour into a hot buttered ovenproof pan and bake at 180 °C for about 15 minutes until golden.','Cut or tear into pieces, dust with icing sugar and caramelise briefly in the pan.']},
{id:'topfenknoedel',n:'Strawberry Topfen Dumplings (Erdbeerknödel)',e:'🍓',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:25,cook:20,serves:4,tags:['classic','weekend'],by:'Family cookbook',
 ing:[['topfen',250],['flour',70],['butter',110,'70 g melted for the dough + 40 g for the crumbs'],['semolina',70],['eggs',1],['strawberries',200,'or frozen berries — one per dumpling'],['breadcrumbs',60],'pinch of salt · icing sugar and 1 tbsp sugar'],
 steps:['Stir Topfen, flour, 70 g melted butter, semolina, egg and salt into a dough; cover and rest 1 hour in the fridge.','With wet hands flatten a portion of dough, wrap it around a strawberry (add a sugar cube if you like) and roll into a ball.','Simmer the dumplings in salted water 12–15 minutes.','Toast the breadcrumbs in the remaining butter with 1 tbsp sugar, roll the dumplings in them and dust with icing sugar.']},
{id:'safranpears',n:'Saffron Poached Pears',e:'🍐',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:10,cook:25,serves:6,tags:['make ahead','festive'],ahead:'Keeps 4 days in their syrup.',by:'Family cookbook',
 ing:[['pear',900,'6 pears, peeled, halved and cored'],['whitewine',250],['saffron',0.2,'a pinch'],'250 ml water · 100 g sugar · 1 star anise · 3–4 cloves · 1 cinnamon stick'],
 steps:['Crush the saffron and stir it into the white wine and water.','Melt the sugar in a wide pot, add the saffron wine and spices and bring to the boil.','Poach the pears in the syrup until just tender, about 15–20 minutes.','Serve warm or cold with a little of the syrup.']},
{id:'toufsouffle',n:'Vanilla Topfen Soufflé',e:'🍮',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:20,cook:20,serves:4,tags:['oven'],by:'Family cookbook',
 ing:[['topfen',280,'pressed through a sieve'],['eggs',4,'separated'],['cornstarch',40],['lemon',0.5,'zest'],'80 g sugar · 1 vanilla pod (or 2 tsp vanilla sugar) · butter and sugar for the moulds'],
 steps:['Butter four ramekins or glasses and dust them with sugar.','Stir Topfen, yolks, vanilla, cornstarch and lemon zest until smooth.','Whisk the whites with the sugar to stiff peaks; fold in a third, then the rest.','Fill the moulds to 1 cm below the rim and bake in a water bath at 180 °C for 15–20 minutes. Serve straight away.']},
{id:'yogurtmousse',n:'Yogurt Mousse with Berries',e:'🍨',cu:'Modern',main:'Dessert',meal:['dessert'],prep:20,cook:5,serves:6,tags:['make ahead','no-bake'],ahead:'Set 4+ hours; keeps 2 days.',by:'Family cookbook',
 ing:[['yogurt',500,'plain'],['cream',250,'whipped'],['gelatine',6,'sheets'],['berries',150,'puréed with the lemon juice'],['lemon',0.5,'juice'],'100 g sugar · 1 tsp vanilla sugar'],
 steps:['Soak the gelatine in cold water 10 minutes.','Stir yogurt, sugar, vanilla sugar, lemon juice and the berry purée until smooth.','Squeeze out the gelatine, dissolve it in 2 tbsp warm water or syrup and stir it into the yogurt cream.','Fold in the whipped cream, fill glasses and chill several hours.']},
{id:'applesauce',n:'Vanilla Cinnamon Apple Sauce (Apfelmus)',e:'🍎',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:10,cook:20,serves:8,tags:['make ahead','batch'],ahead:'Keeps 5 days in the fridge; freezes well.',by:'Family cookbook',
 ing:[['apple',1000,'peeled, quartered, cored'],['lemon',0.5,'juice'],'80 ml water · 2 tbsp sugar · 1 cinnamon stick · 1 vanilla pod (or 1 tsp vanilla sugar)'],
 steps:['Bring water, sugar, cinnamon and vanilla to the boil.','Add the apple pieces with the lemon juice and simmer gently 15–20 minutes.','Remove cinnamon and vanilla and purée with a hand blender. Serve warm or cold.']},
{id:'honigkuchen',n:'Honey Spice Loaf (Honigkuchen)',e:'🍯',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:15,cook:40,serves:12,tags:['baking','make ahead','festive'],ahead:'Keeps 1 week wrapped; better after a day.',by:'Family cookbook',
 ing:[['eggs',3],['butter',100,'melted'],['milk',200],['honey',30,'2 tbsp'],['flour',260],['almonds',150,'ground almonds / hazelnuts'],'225 g sugar · 2 tsp gingerbread spice · ½ tsp ground cloves · 2 tsp vanilla sugar · 2 tsp baking powder · 1 tsp cocoa'],
 steps:['Whisk eggs and sugar until foamy; add the melted butter, milk and honey.','Fold in flour, nuts, spices, baking powder and cocoa.','Pour into a lined loaf tin and bake at 180 °C with a small tray of water in the oven for 40 minutes (check with a skewer).','Cool, then slice.']},
{id:'topfengnocchi',n:'Sweet Topfen Gnocchi with Butter Crumbs',e:'🥣',cu:'Austrian',main:'Dessert',meal:['dessert'],prep:20,cook:10,serves:4,tags:['classic'],by:'Family cookbook',
 ing:[['topfen',250],['butter',160,'60 g for the dough + 100 g for the crumbs'],['eggs',2,'1 egg + 1 yolk'],['semolina',60],['flour',100],['breadcrumbs',100],['lemon',0.5,'zest'],'30 g icing sugar · vanilla sugar · pinch of salt'],
 steps:['Mix Topfen, 60 g soft butter, icing sugar, egg, yolk, semolina, flour, vanilla sugar, salt and lemon zest; rest 2 hours.','Shape small gnocchi and let them draw in gently simmering salted water for about 10 minutes.','Toast the breadcrumbs in the rest of the butter. Toss the gnocchi in the crumbs and dust with icing sugar.']},

{id:'sidemash',n:'Classic Mashed Potatoes (Kartoffelpüree)',e:'🥔',cu:'Austrian',main:'Veggie',meal:['side'],prep:10,cook:25,serves:4,tags:['side','classic','comfort'],by:'Family cookbook',
 ing:[['potato',800,'floury'],['butter',60],['milk',200,'hot'],'salt · nutmeg'],
 steps:['Boil the potatoes until soft, drain and let them steam dry.','Press or mash them while hot, then stir in the butter and hot milk.','Season with salt and nutmeg.']},
{id:'sideroesti',n:'Crispy Rösti',e:'🥔',cu:'Swiss',main:'Veggie',meal:['side'],prep:15,cook:20,serves:4,tags:['side','classic'],by:'Family cookbook',
 ing:[['potato',800,'boiled the day before, coarsely grated'],['onion',60,'1 small, finely diced and sweated'],['butter',30,'clarified butter or oil for frying'],'salt & pepper'],
 steps:['Mix the grated potatoes with the soft onion, salt and pepper.','Heat butter in a non-stick pan, press the potato mix flat and fry 8–10 minutes until golden.','Turn with the help of a plate and fry the other side until crisp.']},
{id:'sidedumpling',n:'Bread Dumpling Roll (Serviettenknödel)',e:'🍞',cu:'Austrian',main:'Veggie',meal:['side'],prep:15,cook:30,serves:6,tags:['side','classic','make ahead'],ahead:'Keeps 2 days; slice and pan-fry leftovers.',by:'Family cookbook',
 ing:[['knoedelbrot',250,'dumpling bread cubes'],['milk',200,'warm'],['eggs',2,'separated'],['butter',50],['parsley',0.5,'chopped'],'salt · nutmeg'],
 steps:['Warm the milk with the butter and seasoning, pour it over the bread cubes and leave 20 minutes.','Mix in the yolks and parsley, then fold in the whites beaten to stiff peaks.','Shape a firm roll, wrap it in cling film then foil (or a cloth) and twist the ends closed.','Simmer gently 30 minutes, unwrap, slice and brush with butter.']},
{id:'sidered',n:'Braised Red Cabbage (Rotkraut)',e:'🥬',cu:'Austrian',main:'Veggie',meal:['side'],prep:15,cook:45,serves:6,tags:['side','winter','make ahead','festive'],ahead:'Tastes better on day 2; freezes well.',by:'Family cookbook',
 ing:[['redcabbage',1000,'finely shredded'],['apple',125,'sliced'],['onion',50,'diced'],['redwine',100],['vinegar',20,'1–2 tbsp'],'3 tbsp oil · 25 g sugar · 1 cinnamon stick · caraway · lemon juice · salt & pepper · 150 ml water'],
 steps:['Marinate the cabbage with caraway, lemon juice, cinnamon and apple.','Caramelise the sugar in the oil, fry the onion, deglaze with red wine.','Add the cabbage with its marinade, water and vinegar; season and simmer, covered, 35–45 minutes until soft.','Thicken with a little cornstarch if you like and adjust sugar, salt and vinegar.']},
{id:'sidesweetmash',n:'Sweet Potato Mash with Lime',e:'🍠',cu:'Modern',main:'Veggie',meal:['side'],prep:10,cook:25,serves:4,tags:['side','vegetarian'],by:'Family cookbook',
 ing:[['sweetpotato',700,'peeled, cubed'],['potato',300,'floury, peeled, cubed'],['butter',30],['lime',0.5,'juice'],'salt · nutmeg · a splash of cream (optional)'],
 steps:['Boil the potatoes and sweet potatoes in salted water until soft; drain and steam dry.','Mash or purée with butter, lime juice, salt and nutmeg; loosen with a splash of cream if needed.']},
{id:'sidepolenta',n:'Creamy Polenta (also pan-fried)',e:'🌽',cu:'Italian',main:'Veggie',meal:['side'],prep:5,cook:20,serves:4,tags:['side','comfort','vegetarian'],by:'Family cookbook',
 ing:[['polenta',150],['milk',375],['butter',50],['cream',60],'salt · nutmeg'],
 steps:['Bring milk, butter, cream, salt and nutmeg to the boil.','Stir in the polenta and cook 15–20 minutes, stirring constantly, until thick.','Serve creamy — or pour into a tray, chill, cut slices and fry them in butter until golden on both sides.']},
{id:'sidekohlrabi',n:'Creamed Kohlrabi',e:'🥬',cu:'Austrian',main:'Veggie',meal:['side'],prep:10,cook:15,serves:4,tags:['side','vegetarian'],by:'Family cookbook',
 ing:[['kohlrabi',2,'peeled and sliced'],['butter',20],['flour',20],['cream',125],['whitewine',60,'or stock'],'fresh herbs (parsley, chives) · salt, white pepper, nutmeg'],
 steps:['Blanch the kohlrabi slices in salted water about 5 minutes, keep a little of the water.','Melt the butter, stir in the flour, deglaze with the wine, then add cream and a splash of kohlrabi water.','Season, bring to the boil, fold in the kohlrabi and herbs.']},
{id:'sidesprouts',n:'Brussels Sprouts with Pear',e:'🥬',cu:'Modern',main:'Veggie',meal:['side'],prep:10,cook:20,serves:4,tags:['side','winter'],by:'Family cookbook',
 ing:[['brusselssprouts',400,'trimmed, base cross-cut'],['pear',200,'1 pear, finely diced'],['butter',20],'pinch of sugar · salt'],
 steps:['Blanch the sprouts 10–15 minutes in salted water, then chill in ice water.','Sweat the diced pear in butter with a pinch of sugar.','Toss the hot sprouts in the pear butter and season with salt and sugar.']},
{id:'sideschupf',n:'Pan-fried Schupfnudeln (Potato Fingers)',e:'🥔',cu:'Austrian',main:'Veggie',meal:['side'],prep:25,cook:20,serves:4,tags:['side','comfort'],by:'Family cookbook',
 ing:[['potato',500,'floury, boiled in their skins'],['cornstarch',100,'potato starch if you have it'],['semolina',70],['butter',30,'+ more for frying'],['eggs',1,'1–2 yolks'],'salt'],
 steps:['Boil the potatoes in their skins, peel them hot and press them through a ricer.','Quickly knead with starch, semolina, soft butter, egg yolk and salt into a dough.','Roll into finger-thick pieces with tapered ends.','Simmer in salted water until they float, then pan-fry in butter until golden (or deep-fry).']},
{id:'sidegnocchi',n:'Homemade Potato Gnocchi',e:'🥔',cu:'Italian',main:'Veggie',meal:['side'],prep:30,cook:10,serves:4,tags:['weekend','vegetarian'],by:'Family cookbook',
 ing:[['potato',600,'floury, boiled and pressed'],['eggs',2,'yolks only'],['flour',140],'salt · pepper · nutmeg'],
 steps:['Peel and boil the potatoes, press them through a ricer and let the steam escape.','Mix with the yolks, flour and seasoning to a soft dough.','Roll 1 cm ropes, cut into 2 cm pieces and press with a fork or gnocchi board.','Simmer in salted water 5–10 minutes until they float; serve with butter, sage or sauce.']},
{id:'sidepeas',n:'Pea Purée with Lime',e:'🟢',cu:'Modern',main:'Veggie',meal:['side'],prep:5,cook:5,serves:4,tags:['side','10 min','vegetarian'],by:'Family cookbook',
 ing:[['peas',450,'frozen'],['butter',15,'1 tbsp'],['lime',0.5,'juice'],'cream, a splash · salt & pepper'],
 steps:['Cook the peas 3 minutes in hot water, drain and blend smooth.','Melt the butter, stir in the purée and heat through.','Season with salt, pepper and lime juice; loosen with a little cream.']},
{id:'siderosemarypot',n:'Rosemary Potatoes',e:'🥔',cu:'Mediterranean',main:'Veggie',meal:['side'],prep:5,cook:25,serves:4,tags:['side','vegetarian'],by:'Family cookbook',
 ing:[['potato',700,'new or waxy, boiled until almost done'],['rosemary',0.5],['garlic',5,'1–2 cloves'],'3 tbsp olive oil · coarse salt · cracked pepper'],
 steps:['Boil the potatoes until nearly tender, halve or quarter them.','Fry in olive oil with rosemary and garlic over medium-high heat until crisp, 12–15 minutes.','Finish with coarse salt and cracked pepper.']},
{id:'sidelentil',n:'Marinated Lentil Salad',e:'🥗',cu:'Modern',main:'Veggie',meal:['side'],prep:15,cook:25,serves:3,tags:['side','make ahead','vegetarian'],ahead:'Make a day ahead — the lentils soak up the dressing.',by:'Family cookbook',
 ing:[['lentils',150,'mix of green/brown/red if you like'],['carrot',100,'diced'],['scallion',0.5,'finely sliced'],['garlic',5,'1 clove'],'3 tbsp vinegar · 1 tsp Dijon mustard · 3 tbsp olive or walnut oil · thyme · chives · salt & pepper'],
 steps:['Cook each type of lentil separately until just tender (red ones need only 8 minutes).','Blanch the carrot briefly. Blend or whisk vinegar, mustard, oil, salt and pepper; add garlic, spring onion and herbs.','Marinate everything while still warm and chill. Serve with a piece of warm fish or a soft egg.']},
{id:'sidemango',n:'Mango Salad with Sesame & Ginger',e:'🥭',cu:'Modern',main:'Veggie',meal:['side'],prep:15,cook:0,serves:2,tags:['side','fresh','5 min'],by:'Family cookbook',
 ing:[['mango',1,'diced small'],['pepper',100,'½ red pepper, diced'],['redonion',60,'½, diced'],['scallion',0.5,'sliced'],['ginger',10,'grated'],['cilantro',0.25,'chopped'],'1 tbsp rice or white wine vinegar · 1 tsp sesame oil · chili sauce · splash of juice'],
 steps:['Dice mango, pepper and onion finely.','Mix vinegar, sesame oil, ginger, chili sauce and a splash of juice, toss with the salad and herbs.','Serve fresh, e.g. with grilled fish or chicken.']},
{id:'sidetzatziki',n:'Tzatziki',e:'🥒',cu:'Greek',main:'Veggie',meal:['side'],prep:10,cook:0,serves:4,tags:['side','5 min','fresh','vegetarian'],by:'Family cookbook',
 ing:[['cucumber',1,'peeled, grated, salted and squeezed'],['greekyog',300],['dill',0.25,'chopped'],['mint',0.15,'a few leaves'],['garlic',5,'1 clove, grated'],'1 tbsp olive oil · 1 tsp white wine vinegar · lemon juice · salt'],
 steps:['Grate the cucumber, salt it and let it drain for an hour, then squeeze out the liquid.','Stir the yogurt with dill, mint, garlic, oil, vinegar, lemon juice and salt.','Fold in the cucumber and chill before serving.']},

{id:'beetsoup',n:'Creamy Beetroot Soup with Horseradish',e:'🥣',cu:'Austrian',main:'Veggie',meal:['dinner','lunch'],prep:10,cook:30,serves:4,tags:['soup','vegetarian','winter','batch'],ahead:'Keeps 3 days; freezes well.',by:'Family cookbook',
 ing:[['beet',500,'cooked or raw, diced'],['shallot',100,'diced'],['butter',15],['cream',150,'or crème fraîche'],['kren',1,'a spoonful, to finish'],'600 ml vegetable stock (1 stock cube) · salt & pepper'],
 steps:['Sweat the shallots in butter, add the beetroot and stock.','Simmer about 25 minutes until tender (or 5 minutes if pre-cooked).','Add the cream, purée smooth and season with salt, pepper and horseradish.','Serve with a swirl of cream and bread.']},
{id:'asparagusrisotto',n:'Asparagus Risotto',e:'🌱',cu:'Italian',main:'Veggie',meal:['dinner','lunch'],prep:15,cook:30,serves:3,tags:['vegetarian','comfort'],by:'Family cookbook',
 ing:[['asparagus',500,'peel white asparagus fully, green only the lower third'],['shortrice',250,'risotto rice'],['shallot',60,'2 shallots'],['butter',20],['whitewine',125,'a glass'],['parmesan',50,'grated'],'1 tbsp olive oil · stock cube · salt & pepper'],
 steps:['Cook the asparagus (tied in a bundle) in salted water with a pinch of sugar and a splash of wine until just tender; keep the water as stock and set the tips aside.','Sweat the shallots in butter and oil, add the rice until glossy, then deglaze with the wine.','Add the hot asparagus stock a ladle at a time, stirring, until the rice is al dente (about 18 minutes). Add the sliced asparagus pieces 5 minutes before the end.','Stir in the parmesan, season and garnish with the tips.']},
{id:'lentilpatties',n:'Lentil Patties with Tzatziki',e:'🧆',cu:'Greek',main:'Veggie',meal:['dinner','lunch'],prep:20,cook:20,serves:3,tags:['vegetarian','cheap','batch'],by:'Family cookbook (quantities estimated)',
 ing:[['lentils',200,'cooked until soft, drained'],['potato',200,'boiled'],['eggs',1],['onion',60],['mint',0.25,'chopped'],['flour',40],['breadcrumbs',60,'to coat'],['cucumber',1,'for the tzatziki'],['greekyog',300,'for the tzatziki'],['dill',0.25],'oil for frying · salt, pepper, cumin · garlic, lemon, olive oil'],
 steps:['Blend the cooked lentils with the boiled potato, egg, onion, mint and flour; season with salt, pepper and cumin.','Shape patties and coat in breadcrumbs.','Fry in oil on medium heat until crisp, about 4 minutes per side.','Tzatziki: grate and squeeze the cucumber, stir with yogurt, dill, garlic, olive oil and lemon juice. Serve together.']},
{id:'tortillachicken',n:'Chicken Fingers in Tortilla-Chip Crust',e:'🍗',cu:'Tex-Mex',main:'Chicken',meal:['dinner'],prep:15,cook:15,serves:3,tags:['air fryer','quick','30 min'],by:'Family cookbook (quantities estimated)',
 ing:[['chicken',500,'cut into fingers'],['tortchips',100,'crushed fine'],['eggs',2,'beaten'],['flour',40],'salt & pepper · lime wedges and sour cream or salsa to serve'],
 steps:['Season the chicken fingers with salt and pepper.','Dip in flour, then egg, then crushed tortilla chips, pressing the crumbs on.','Air-fry at 190 °C for 10–12 minutes (or deep-fry until golden), turning once.','Serve with lime, sour cream or salsa.']},
];
// Steps for recipes defined above without explicit steps
const EXTRA_STEPS = {
 minestrone:['Soften onion, carrot and leek in olive oil for 8 minutes.','Add potato, cabbage, tomatoes, beans, herbs and stock. Simmer 20 minutes.','Add the pasta for the last 8 minutes. Season and serve with parmesan. Freezes well (freeze without pasta if you can).'],
 mushroompasta:['Cook the pasta. Fry the mushrooms in a hot pan until golden, 6–8 minutes; add garlic.','Pour in the cream and simmer 2 minutes; stir in spinach until wilted.','Toss with pasta, parmesan and a splash of pasta water. Season with salt, pepper, nutmeg and chili.'],
 kaesespaetzle:['Slice the onions, toss in flour and fry in butter (or air-fry at 180 °C, 12 minutes) until crispy.','Warm the Spätzle in a pan with butter.','Layer or stir in the cheese until melted; season with pepper and nutmeg.','Top with crispy onions and chives. Serve with lamb\'s lettuce.'],
 gnocchi:['Toss gnocchi, tomatoes (or pumpkin cubes) and garlic with olive oil and salt.','Air-fry at 200 °C for 12–14 minutes, shaking twice, until crisp.','Tear the mozzarella over the top and air-fry 2 more minutes. Finish with basil, parmesan and pepper.'],
 tunapasta:['Cook the pasta.','Soften onion and garlic in olive oil, add the tomatoes and simmer 8 minutes.','Stir in the tuna and chili, toss with pasta and parsley; finish with parmesan.'],
 kimchirice:['Fry the kimchi (and bacon) in a hot pan 3 minutes.','Add the rice and gochujang and fry until hot and slightly crispy.','Drizzle with sesame oil and top with fried eggs and spring onion.'],
 orzosalad:['Cook the orzo, rinse cold and drain.','Chop the vegetables; mix with orzo, chickpeas and crumbled feta.','Dress with lemon, olive oil, oregano, salt and pepper. Keeps 3 days in the fridge.'],
 chickbeet:['Drain and rinse the chickpeas; cube the beetroot.','Whisk the dressing.','Pack the leaves separately; combine everything just before eating.'],
 onigiri:['Cook the rice and let it cool until you can handle it.','Mix the tuna with mayo and a little soy.','With wet, salted hands shape rice around a spoon of filling into triangles.','Wrap with a strip of nori and sprinkle with sesame.'],
 couscous:['Roast the pumpkin with cumin and oil in the air fryer at 200 °C for 15 minutes.','Pour 200 ml boiling salted water over the couscous, cover 5 minutes, then fluff.','Mix with pumpkin, chickpeas, spinach, feta and lemon. Keeps 3 days.'],
};
RECIPES.forEach(r => { if (!r.steps) r.steps = EXTRA_STEPS[r.id] || []; });

// ===== Engine: weeks, seasons, shopping list, generator, swap suggestions =====
const DAYS = ['mon','tue','wed','thu','fri','sat','sun'];
const DAY_LONG = {mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday',sun:'Sunday'};
const DAY_SHORT = {mon:'Mon',tue:'Tue',wed:'Wed',thu:'Thu',fri:'Fri',sat:'Sat',sun:'Sun'};
const MEALS = ['L','D','T','T2','T3','S','K'];
const MEAL_LONG = {L:'Lunch',D:'Dinner',T:'Side dish',T2:'Side dish',T3:'Side dish',S:'Dessert',K:'Drink'};
const SIDE_SLOTS = ['T','T2','T3'];
const isSideSlot = m => m === 'T' || m === 'T2' || m === 'T3';
const WEEKEND = {sat:1, sun:1};
const SEASONS = {Spring:[3,4,5],Summer:[6,7,8],Autumn:[9,10,11],Winter:[12,1,2]};
const SEASON_EMOJI = {Spring:'🌷',Summer:'☀️',Autumn:'🍂',Winter:'❄️'};
const STORES = ['Hofer','Lidl','Spar','Asia'];
const STORE_LABEL = {Hofer:'Hofer',Lidl:'Lidl',Spar:'Spar',Asia:'Asia shop'};
const CATS = {produce:['🥬','Fruit & veg'],dairy:['🧀','Dairy & chilled'],meat:['🥩','Meat & fish'],frozen:['❄️','Frozen'],dry:['🥫','Dry & cans'],bakery:['🍞','Bread & bakery'],asian:['🥢','Asian'],snacks:['🍿','Snacks & sweets'],drinks:['☕','Drinks'],pantry:['🧂','Pantry'],household:['🧽','Household'],care:['🧴','Personal care']};
const CAT_ORDER = ['produce','bakery','dairy','meat','dry','asian','snacks','frozen','drinks','pantry','household','care'];

const HERBS = {parsley:1,dill:1,cilantro:1,thyme:1,mint:1,chives:1,basil:1,scallion:1,rosemary:1};
let RMAP = {};
let CUSTOM = {};
let STORE_OVERRIDE = {};
let SIDE_OV = {}; // recipe id -> true/false: marked as a side dish (or not) by hand
const isSide = r => !!r && (SIDE_OV[r.id] === true || (SIDE_OV[r.id] == null && (r.meal || []).includes('side')));
const isDrink = r => !!r && (r.meal || []).includes('drink');
const isMainDish = r => !!r && ((r.meal || []).some(m => m === 'dinner' || m === 'lunch'));
// "Not this week": things the household doesn't want to eat. Groups cover a main type plus the ingredients behind it.
const AVOID_GROUPS = {
  meat:    {e: '🥩', n: 'Meat (not fish)', mains: ['Chicken','Poultry','Beef','Mince','Pork','Lamb'], items: ['chicken','chickthigh','turkey','duck','mince','beefmince','beef','goulashbeef','marinated','pork','bacon','ham','smokedham','sausage','chorizo','salami','lamb']},
  poultry: {e: '🍗', n: 'Chicken & turkey', mains: ['Chicken','Poultry'], items: ['chicken','chickthigh','turkey','duck']},
  beef:    {e: '🥩', n: 'Beef & mince', mains: ['Beef','Mince'], items: ['mince','beefmince','beef','goulashbeef']},
  pork:    {e: '🥓', n: 'Pork, bacon & ham', mains: ['Pork'], items: ['pork','bacon','ham','smokedham','sausage','chorizo','salami']},
  lamb:    {e: '🍖', n: 'Lamb', mains: ['Lamb'], items: ['lamb']},
  fish:    {e: '🐟', n: 'Fish & seafood', mains: ['Fish'], items: ['salmon','cod','tuna','prawns','carp']},
  pasta:   {e: '🍝', n: 'Pasta & noodles', items: ['pasta','orzo','lasagne','gnocchi','spaetzle','ramen']},
  rice:    {e: '🍚', n: 'Rice', items: ['rice','shortrice']},
  potato:  {e: '🥔', n: 'Potatoes', items: ['potato']},
  bread:   {e: '🍞', n: 'Bread & wraps', items: ['bread','baguette','bakebaguette','tortilla','pita','knoedelbrot']},
  eggs:    {e: '🥚', n: 'Eggs', mains: ['Eggs'], items: ['eggs']},
  cheese:  {e: '🧀', n: 'Cheese', items: ['feta','gouda','emmental','parmesan','mozzarella','raclette','creamcheese']},
  dairy:   {e: '🥛', n: 'Dairy', items: ['milk','butter','cream','sourcream','yogurt','greekyog','topfen','mascarpone','creamcheese','feta','gouda','emmental','parmesan','mozzarella','raclette']},
  tofu:    {e: '🧊', n: 'Tofu', mains: ['Tofu'], items: ['tofu','silken']},
  legumes: {e: '🫘', n: 'Lentils, beans & chickpeas', items: ['lentils','greenlentils','brownlentils','chickpeas','kidney','whitebeans']},
  mushroom:{e: '🍄', n: 'Mushrooms', items: ['mushroom']},
  nuts:    {e: '🥜', n: 'Nuts', items: ['walnuts','almonds']}
};
// av = {groups: {key: true}, items: {itemId: true}, recipes: {recipeId: true}} → (recipe) => true when it should be left out
function avoidTest(av) {
  if (!av) return () => false;
  const on = m => Object.keys(m || {}).filter(k => m[k]);
  const mains = new Set(), items = new Set(on(av.items)), recs = new Set(on(av.recipes));
  on(av.groups).forEach(k => { const g = AVOID_GROUPS[k]; if (!g) return; (g.mains || []).forEach(m => mains.add(m)); (g.items || []).forEach(i => items.add(i)); });
  if (!mains.size && !items.size && !recs.size) return () => false;
  return r => recs.has(r.id) || mains.has(r.main) || r.ing.some(i => Array.isArray(i) && items.has(i[0]) && !(i[3] && !items.has(i[3][0])));
}
const avoidActive = av => !!av && ['groups', 'items', 'recipes'].some(t => Object.keys(av[t] || {}).some(k => av[t][k]));
let SEASON_OV = {}; // recipe id -> season names set by hand (overrides the guess from the ingredients)
const ovSeasons = r => { const o = SEASON_OV[r.id]; return Array.isArray(o) && o.length ? o.filter(s => SEASONS[s]) : null; };
function rebuildRecipes() {
  RMAP = {};
  RECIPES.forEach(r => RMAP[r.id] = r);
  Object.values(CUSTOM).forEach(r => {
    (r.newItems || []).forEach(it => { if (!ITEMS[it.id]) ITEMS[it.id] = Object.assign({keep:7, months:null, flags:''}, it); });
    RMAP[r.id] = r;
  });
}
rebuildRecipes();
const allRecipes = (hidden) => Object.values(RMAP).filter(r => !(hidden && hidden[r.id]));
const storeOf = id => STORE_OVERRIDE[id] || (ITEMS[id] && ITEMS[id].store) || 'Hofer';

// ---- dates ----
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return t.getUTCFullYear() + '-W' + String(w).padStart(2, '0');
}
function mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
function weekInfo(offset) {
  const mon = mondayOf(new Date()); mon.setDate(mon.getDate() + 7 * offset);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const mid = new Date(mon); mid.setDate(mon.getDate() + 3);
  return { id: isoWeek(mon), mon, sun, month: mid.getMonth() + 1, num: +isoWeek(mon).split('W')[1] };
}

// ---- recipe facts ----
const totalTime = r => (r.prep || 0) + (r.cook || 0);
const ingItems = r => r.ing.filter(i => Array.isArray(i));
function seasonScore(r, month) {
  const ov = ovSeasons(r); if (ov) return ov.length >= 4 || ov.some(s => SEASONS[s].includes(month)) ? 1 : 0;
  let n = 0, s = 0;
  ingItems(r).forEach(([id]) => { const it = ITEMS[id]; if (it && it.months && it.cat === 'produce' && !HERBS[id]) { n++; if (it.months.includes(month)) s++; } });
  return n ? s / n : 1;
}
function seasonsOf(r) {
  const ov = ovSeasons(r); if (ov) return ov.length >= 4 ? ['All year'] : Object.keys(SEASONS).filter(s => ov.includes(s));
  const ok = m => seasonScore(r, m) >= 0.75;
  const out = Object.keys(SEASONS).filter(s => SEASONS[s].filter(ok).length >= 2);
  return out.length === 4 ? ['All year'] : out;
}
function costPerPortion(r) {
  let c = 0;
  ingItems(r).forEach(([id, q]) => { const it = ITEMS[id]; if (it && !it.flags.includes('p')) c += q / it.pack * it.price; });
  return c / (r.serves || 2);
}
const isPerishable = it => it && it.keep <= 14 && !it.flags.includes('f') && !it.flags.includes('p');

// ---- plan helpers ----
function emptyPlan() { const p = {}; DAYS.forEach(d => p[d] = {L:{r:'',lo:false}, D:{r:'',lo:false}, T:{r:'',lo:false}, T2:{r:'',lo:false}, T3:{r:'',lo:false}, S:{r:'',lo:false}, K:{r:'',lo:false}}); return p; }
function clonePlan(p) { return JSON.parse(JSON.stringify(p)); }
function slotsOf(plan) { const out = []; DAYS.forEach(d => MEALS.forEach(m => { const s = plan[d] && plan[d][m]; if (s && s.r && RMAP[s.r]) out.push({d, m, r: s.r, lo: !!s.lo, fz: s.fz || ''}); })); return out; }
function cookedIds(plan) { return [...new Set(slotsOf(plan).filter(s => s.m === 'L' || s.m === 'D').map(s => s.r))]; }

// ---- shopping list ----
// opts: {people, month, have:{id:1}, needPantry:{id:1}}
function buildList(plan, opts) {
  const people = opts.people || 2, month = opts.month, have = opts.have || {}, needP = opts.needPantry || {}, drop = opts.drop || {};
  const portions = {}, isDessert = {}, isSideRec = {}, isDrinkRec = {};
  const guests = opts.guests || {};
  slotsOf(plan).forEach(s => { if (s.fz) return; portions[s.r] = (portions[s.r] || 0) + people + (s.lo ? 0 : (+guests[s.d] || 0)); if (s.m === 'S') isDessert[s.r] = true; if (isSideSlot(s.m)) isSideRec[s.r] = true; if (s.m === 'K') isDrinkRec[s.r] = true; });
  const factors = {}, freezer = [];
  Object.keys(portions).forEach(id => {
    const r = RMAP[id]; let f = portions[id] / (r.serves || 2);
    // a dessert is made as written (not cut down to two portions): one full recipe per dessert slot
    if (isDessert[id] && !slotsOf(plan).some(x => x.r === id && x.m !== 'S')) { const cnt = slotsOf(plan).filter(x => x.r === id && x.m === 'S' && !x.fz).length || 1; f = cnt; portions[id] = cnt * (r.serves || 2); }
    else if (r.batch && f < 1) { f = 1; const extra = Math.round(r.serves - portions[id]); if (extra > 0) freezer.push({r: id, portions: extra}); }
    factors[id] = f;
  });
  // demands
  let demands = [];
  Object.keys(factors).forEach(id => {
    const r = RMAP[id], f = factors[id], opt = !!isDessert[id] && !slotsOf(plan).some(s => s.r === id && s.m !== 'S'), side = !!isSideRec[id] && !slotsOf(plan).some(s => s.r === id && !isSideSlot(s.m)), drink = !!isDrinkRec[id] && !slotsOf(plan).some(s => s.r === id && s.m !== 'K');
    r.ing.forEach((ing, idx) => { if (!Array.isArray(ing) || !ITEMS[ing[0]]) return; demands.push({id: ing[0], q: ing[1] * f, r: id, idx, alt: ing[3], opt, side, drink}); });
  });
  const totalsOf = () => { const t = {}; demands.forEach(d => { if (!d.opt) t[d.id] = (t[d.id] || 0) + d.q; }); return t; };
  // smart swaps: avoid buying a perishable pack for a small amount (or out of season) when a substitute is already on hand / bought
  let totals = totalsOf(); const swaps = {};
  demands.forEach(d => {
    if (!d.alt || !ITEMS[d.alt[0]]) return;
    const orig = ITEMS[d.id], altIt = ITEMS[d.alt[0]];
    const tot = totals[d.id] || d.q;
    const packs = Math.ceil(tot / orig.pack - 1e-9), leftFrac = (packs * orig.pack - tot) / (packs * orig.pack);
    const outSeason = orig.months && month && !orig.months.includes(month);
    const wasteful = isPerishable(orig) && leftFrac >= 0.4 && Math.abs(tot - d.q) < 1e-6;
    const altAvail = totals[d.alt[0]] > 0 || altIt.flags.includes('p') || have[d.alt[0]] || (altIt.flags.includes('r') && !isPerishable(altIt));
    const altBought = totals[d.alt[0]] > 0 || altIt.flags.includes('p') || have[d.alt[0]];
    if (have[d.id]) return;
    if ((outSeason && altAvail) || (wasteful && altBought)) {
      const f = d.q / (RMAP[d.r].ing[d.idx][1] || 1);
      swaps[d.r + ':' + d.idx] = {from: d.id, to: d.alt[0], reason: outSeason ? 'season' : 'waste'};
      d.id = d.alt[0]; d.q = d.alt[1] * f; totals = totalsOf();
    }
  });
  // aggregate
  const agg = {};
  demands.forEach(d => {
    const a = agg[d.id] || (agg[d.id] = {id: d.id, qMain: 0, qOpt: 0, qSide: 0, qDrink: 0, recipes: new Set(), optRecipes: new Set(), sideRecipes: new Set(), drinkRecipes: new Set()});
    if (d.drink) { a.qDrink += d.q; a.drinkRecipes.add(d.r); }
    if (d.side) { a.qSide += d.q; a.sideRecipes.add(d.r); }
    if (d.opt) { a.qOpt += d.q; a.optRecipes.add(d.r); } else { a.qMain += d.q; a.recipes.add(d.r); }
  });
  let till = 0, optTill = 0, drinkTill = 0, used = 0, waste = 0, fridge = 0, frozenPacks = 0;
  const items = Object.values(agg).map(a => {
    const it = ITEMS[a.id];
    const pantry = it.flags.includes('p');
    const packsMain = a.qMain > 0 ? Math.max(1, Math.ceil(a.qMain / it.pack - 1e-6)) : 0;
    const packsAll = Math.max(1, Math.ceil((a.qMain + a.qOpt) / it.pack - 1e-6));
    const optPacks = packsAll - packsMain;
    const atHome = pantry ? !needP[a.id] : !!have[a.id], dropped = !!drop[a.id] && !atHome;
    const row = {id: a.id, it, qMain: a.qMain, qOpt: a.qOpt, packsMain, packsAll, optPacks, optional: a.qMain === 0,
      cost: packsMain * it.price, optCost: optPacks * it.price, recipes: [...a.recipes], optRecipes: [...a.optRecipes], sideRecipes: [...a.sideRecipes], sideOnly: a.qMain > 0 && a.qSide >= a.qMain - 1e-6, drinkRecipes: [...a.drinkRecipes], drinkOnly: a.qMain > 0 && a.qDrink >= a.qMain - 1e-6,
      leftover: packsAll * it.pack - a.qMain - a.qOpt, pantry, atHome, dropped, store: storeOf(a.id)};
    if (!atHome && !dropped) {
      if (row.drinkOnly) drinkTill += row.cost; else till += row.cost;
      optTill += row.optCost;
      if (isPerishable(it) && packsMain) { waste += Math.max(0, packsMain * it.pack - a.qMain) / it.pack * it.price; fridge++; }
      if (it.flags.includes('f')) frozenPacks += packsMain;
    }
    used += a.qMain / it.pack * it.price;
    return row;
  });
  const pf = opts.priceFactor || 1; const rawTill = till; till *= pf; optTill *= pf;
  return {items, till, drinkTill, rawTill, priceFactor: pf, optTill, used, waste, fridge, frozenPacks, freezer, swaps, portions, factors};
}

// ---- rolling a week over ----
// What a new week starts with from last week's saved document: what is still at home, and what was never bought.
// These only ever build the starting point of a week that does not exist yet; they never touch a saved week.
function carryHome(prev) {
  const out = {have: {}, homeX: {}};
  if (!prev) return out;
  const named = {};
  Object.keys(prev.have || {}).forEach(id => { if (prev.have[id] && ITEMS[id] && !ITEMS[id].flags.includes('p')) out.have[id] = true; });
  Object.entries(prev.homeX || {}).forEach(([k, x]) => {
    if (!x || x.deleted || !x.name) return;
    const e = {name: x.name, carried: true}; if (x.itemId) e.itemId = x.itemId; if (x.cat) e.cat = x.cat; if (x.emoji) e.emoji = x.emoji;
    out.homeX[k] = e;
    if (x.itemId && ITEMS[x.itemId] && (prev.have || {})[x.itemId] !== false) { out.have[x.itemId] = true; named[x.itemId] = 1; }
  });
  Object.keys(out.have).forEach(id => { if (!named[id]) out.homeX['c_' + id] = {name: ITEMS[id].name, itemId: id, carried: true}; });
  return out;
}
// Things on last week's list that nobody ticked off. prevOpts = the options last week was planned with.
function carryUnbought(prev, newPlan, newOpts, prevOpts) {
  const out = {};
  if (!prev || !prev.plan) return out;
  const checked = prev.checked || {};
  const pl = buildList(prev.plan, Object.assign({}, prevOpts || {}, {have: prev.have || {}, needPantry: prev.needPantry || {}, drop: prev.dropped || {}, guests: prev.guests || {}}));
  const nl = buildList(newPlan, newOpts);
  const buying = new Set(nl.items.filter(i => !i.atHome && !i.dropped && i.qMain > 0).map(i => i.id));
  pl.items.forEach(i => {
    if (i.atHome || i.dropped || i.pantry || checked[i.id] || !(i.qMain > 0) || buying.has(i.id)) return;
    out['c_' + i.id] = {name: i.it.name, itemId: i.id, n: Math.max(1, i.packsMain), carried: true};
  });
  Object.entries(prev.extras || {}).forEach(([k, x]) => {
    if (!x || x.deleted || !x.name || checked['x:' + k]) return;
    out[k.startsWith('c_') ? k : 'c_' + k] = Object.assign({}, x, {carried: true});
  });
  return out;
}
// item ids the planner should try to use up: what is at home
function carryUseUp(have) { return Object.keys(have || {}).filter(id => have[id] && ITEMS[id]); }
// still waiting to be bought: a gentle nudge towards recipes that use them (they are on the list anyway)
function carrySoftUp(extras) { return [...new Set(Object.values(extras || {}).filter(x => x && !x.deleted && x.itemId && ITEMS[x.itemId]).map(x => x.itemId))]; }

// ---- theme nights ----
const PASTA_IDS = {pasta: 1, orzo: 1, lasagne: 1, spaetzle: 1, gnocchi: 1, ramen: 1};
const THEMES = {
  taco:   {e: '🌮', n: 'Taco night', test: r => ['Mexican', 'Tex-Mex'].includes(r.cu)},
  fish:   {e: '🐟', n: 'Fish day', test: r => r.main === 'Fish'},
  veggie: {e: '🥦', n: 'Veggie day', test: r => ['Veggie', 'Tofu', 'Eggs'].includes(r.main)},
  pasta:  {e: '🍝', n: 'Pasta night', test: r => ingItems(r).some(([id]) => PASTA_IDS[id])},
  asian:  {e: '🥢', n: 'Asian & curry night', test: r => ['Japanese', 'Korean', 'Chinese', 'Indian'].includes(r.cu)},
  soup:   {e: '🍲', n: 'Soup & stew day', test: r => (r.tags || []).includes('soup') || /soup|stew|minestrone|dal|curry/i.test(r.n)},
  batch:  {e: '🥘', n: 'Batch cooking', test: r => !!r.batch},
  fav:    {e: '❤️', n: 'Favourites night', test: (r, o) => !!((o.favs || {})[r.id] || r.fav)},
  fresh:  {e: '🆕', n: 'Something new', test: (r, o) => !(o.ratings || {})[r.id] && !((o.favs || {})[r.id] || r.fav)}
};

// ---- generator ----
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function weightedPick(list, wfn, rand, taken, ok) {
  const c = list.filter(r => !taken.has(r.id) && (!ok || ok(r)));
  if (!c.length) return null;
  const ws = c.map(r => Math.max(0.05, wfn(r))); const sum = ws.reduce((a, b) => a + b, 0);
  let x = rand() * sum; for (let i = 0; i < c.length; i++) { x -= ws[i]; if (x <= 0) return c[i]; }
  return c[c.length - 1];
}
// ---- focus for the week ----
const COMFORT_RX = /stew|pasta|curry|gulasch|goulash|schnitzel|bake|lasagne|spätzle|spaetzle|knödel|risotto|chili|krautfleckerl|mac|pie/i;
const FOCUS = {
  fish:    {e: '🐟', n: 'More fish', test: r => r.main === 'Fish'},
  veggie:  {e: '🥦', n: 'Veggie week', test: r => ['Veggie', 'Tofu', 'Eggs'].includes(r.main)},
  light:   {e: '🥗', n: 'Light & fresh', test: r => !(r.tags || []).includes('comfort') && !COMFORT_RX.test(r.n) && (['Fish', 'Veggie', 'Tofu', 'Chicken'].includes(r.main) || /salad|soup|bowl/i.test(r.n))},
  comfort: {e: '🍲', n: 'Comfort food', test: r => (r.tags || []).includes('comfort') || COMFORT_RX.test(r.n) || r.cu === 'Austrian'},
  protein: {e: '💪', n: 'High protein', test: r => ['Chicken', 'Poultry', 'Fish', 'Beef', 'Mince', 'Pork', 'Lamb', 'Eggs', 'Tofu'].includes(r.main) || ingItems(r).some(([id]) => ['lentils', 'greenlentils', 'chickpeas', 'kidney', 'whitebeans'].includes(id))},
  quick:   {e: '⚡', n: 'Quick & easy', test: r => totalTime(r) <= 25}
};

// ---- special occasions ----
const ymd = (y, m, d) => new Date(y, m - 1, d);
function easterSunday(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return ymd(y, mo, da); }
function thanksgiving(y) { const d = ymd(y, 11, 1); const first = (4 - d.getDay() + 7) % 7 + 1; return ymd(y, 11, first + 21); }
// day2 = a second festive meal the next day (e.g. Christmas Day lunch after Christmas Eve dinner)
const OCCASIONS = {
  xmas_es:     {e: '🇪🇸', n: 'Spanish Christmas (Nochebuena + Navidad)', m: 'D', when: y => ymd(y, 12, 24), mains: ['gambas'], desserts: ['vanillekipferl'], day2: {n: 'Navidad lunch', m: 'L', mains: ['cordero'], desserts: ['vanillekipferl']}},
  xmas_at:     {e: '🇦🇹', n: 'Austrian Christmas (Heiligabend + Christtag)', m: 'D', when: y => ymd(y, 12, 24), mains: ['gambas'], desserts: ['vanillekipferl'], day2: {n: 'Christtag lunch', m: 'L', mains: ['cordero'], desserts: ['vanillekipferl']}},
  silvester:   {e: '🥂', n: 'New Year\'s Eve (Silvester / Nochevieja)', m: 'D', when: y => ymd(y, 12, 31), mains: ['raclette', 'gambas'], desserts: []},
  easter:      {e: '🐣', n: 'Easter Sunday', m: 'L', when: easterSunday, mains: ['cordero'], desserts: []},
  party:       {e: '🎉', n: 'Other celebration (birthday, dinner party…)', m: 'D', when: null, mains: ['cordero', 'gambas', 'raclette'], desserts: ['vanillekipferl']}
};
// occasions whose date falls in the week starting on monday `mon`
function occasionsInWeek(mon) {
  const out = [], end = new Date(mon); end.setDate(end.getDate() + 7);
  Object.entries(OCCASIONS).forEach(([k, oc]) => { if (!oc.when) return; [mon.getFullYear(), end.getFullYear()].forEach(y => { const dt = oc.when(y); if (dt >= mon && dt < end && !out.some(x => x.key === k)) out.push({key: k, d: DAYS[(dt.getDay() + 6) % 7], date: dt}); }); });
  return out;
}

function generatePlan(o) {
  const month = o.month, hidden = o.hidden || {}, favs = o.favs || {}, useUp = o.useUp || [];
  const skip = o.skip || {}, must = (o.must || []).filter(id => RMAP[id] && (isMainDish(RMAP[id]) || RMAP[id].meal.includes('dessert'))), occ = o.occasion && RMAP[o.occasion.main] ? o.occasion : null, occIds = occ ? [occ.main, occ.dessert, occ.main2, occ.dessert2].filter(Boolean) : [];
  const focus = FOCUS[o.focus] || null;
  const avoids = avoidTest(o.avoid);
  const pool = allRecipes(hidden).filter(r => (!r.occ || must.includes(r.id) || occIds.includes(r.id)) && (!avoids(r) || must.includes(r.id) || occIds.includes(r.id)));
  const has = (r, m) => r.meal.includes(m);
  const dinners = pool.filter(r => has(r, 'dinner'));
  const lunches = pool.filter(r => has(r, 'lunch') && totalTime(r) <= 45);
  const desserts = pool.filter(r => has(r, 'dessert'));
  const useHits = r => ingItems(r).filter(([id]) => useUp.includes(id)).length;
  const softUp = o.softUp || [], softHits = r => ingItems(r).filter(([id]) => softUp.includes(id)).length;
  const baseW = r => Math.exp(0.9 * seasonScore(r, month) + (favs[r.id] || r.fav ? 0.7 : 0) + 0.8 * useHits(r) + 0.3 * softHits(r) - 0.35 * costPerPortion(r) + rateBonus(r, o.ratings) + (focus && focus.test(r) ? 2 : 0));
  const cap = r => focus && focus.test(r) ? 5 : (r.main === 'Veggie' ? 3 : 2);
  const isSkip = (d, m) => !!skip[d + m];
  const OUT = () => ({r: '', lo: false, out: true});
  const rand = rng(o.seed || Date.now());
  let best = null;
  for (let attempt = 0; attempt < (o.attempts || 220); attempt++) {
    const plan = emptyPlan(), taken = new Set(), mainCount = {}, cuCount = {}, fixed = {};
    let prevMain = '';
    const okVar = r => (mainCount[r.main] || 0) < cap(r) && (cuCount[r.cu] || 0) < (focus ? 3 : 2) && r.main !== prevMain;
    const take = r => { taken.add(r.id); mainCount[r.main] = (mainCount[r.main] || 0) + 1; cuCount[r.cu] = (cuCount[r.cu] || 0) + 1; prevMain = r.main; };
    // fixed slots: the occasion first, then must-have dishes on random suitable days
    if (occ) {
      fixed[occ.d + occ.m] = occ.main; if (occ.dessert && RMAP[occ.dessert]) fixed[occ.d + 'S'] = occ.dessert;
      const d2 = DAYS[DAYS.indexOf(occ.d) + 1], o2 = (OCCASIONS[occ.key] || {}).day2;
      if (d2 && o2 && RMAP[occ.main2]) { fixed[d2 + o2.m] = occ.main2; if (occ.dessert2 && RMAP[occ.dessert2] && !fixed[d2 + 'S']) fixed[d2 + 'S'] = occ.dessert2; }
    }
    must.forEach(id => {
      const r = RMAP[id]; if (Object.values(fixed).includes(id)) return;
      const ms = has(r, 'dessert') ? ['S'] : has(r, 'dinner') ? ['D', 'L'] : ['L', 'D'];
      for (const m of ms) {
        const slow = m !== 'S' && totalTime(r) > 45;
        let days = DAYS.filter(d => !fixed[d + m] && !isSkip(d, m) && (!slow || WEEKEND[d]));
        if (!days.length) days = DAYS.filter(d => !fixed[d + m] && !isSkip(d, m));
        if (days.length) { fixed[days[Math.floor(rand() * days.length)] + m] = id; return; }
      }
    });
    let failed = false;
    for (const d of DAYS) {
      if (isSkip(d, 'D')) { plan[d].D = OUT(); prevMain = ''; continue; }
      if (fixed[d + 'D']) { take(RMAP[fixed[d + 'D']]); plan[d].D = {r: fixed[d + 'D'], lo: false}; continue; }
      const weekend = WEEKEND[d];
      const limit = d === 'fri' ? 30 : 45;
      const w = weekend ? r => baseW(r) * (r.batch || totalTime(r) >= 45 || (r.tags || []).includes('weekend') ? 2.2 : 1) : baseW;
      const th = THEMES[(o.themes || {})[d]], thOk = x => !th || th.test(x, o);
      const timeOk = x => weekend || (totalTime(x) <= limit && (!!th || !(x.tags || []).includes('weekend')));
      let r = weightedPick(dinners, w, rand, taken, x => okVar(x) && timeOk(x) && thOk(x));
      if (!r && th) r = weightedPick(dinners, w, rand, taken, x => thOk(x) && (weekend || totalTime(x) <= limit + 15));
      if (!r) r = weightedPick(dinners, w, rand, taken, x => okVar(x) && timeOk(x));
      if (!r) r = weightedPick(dinners, w, rand, taken, x => weekend || totalTime(x) <= limit);
      if (!r) { failed = true; break; }
      take(r); plan[d].D = {r: r.id, lo: false};
    }
    if (failed) continue;
    // lunches: leftovers of the previous dinner where possible, otherwise something quick
    const lunchPick = () => { const r = weightedPick(lunches, baseW, rand, taken, x => !x.meal.includes('dinner') || x.batch); if (r) taken.add(r.id); return r; };
    DAYS.forEach((d, i) => {
      if (isSkip(d, 'L')) { plan[d].L = OUT(); return; }
      if (fixed[d + 'L']) { taken.add(fixed[d + 'L']); plan[d].L = {r: fixed[d + 'L'], lo: false}; return; }
      const prevD = i > 0 ? plan[DAYS[i - 1]].D : null, prevL = i > 0 ? plan[DAYS[i - 1]].L : null;
      if (o.lunchLeftovers !== false) {
        if (['tue', 'wed', 'thu', 'fri', 'sun'].includes(d) && prevD && prevD.r && !prevD.lo) { plan[d].L = {r: prevD.r, lo: true}; return; }
      } else if (i % 2 === 1 && prevL && prevL.r && !prevL.lo && !RMAP[prevL.r].occ) { plan[d].L = {r: prevL.r, lo: true}; return; }
      const l = lunchPick(); if (l) plan[d].L = {r: l.id, lo: false};
    });
    // desserts: the occasion's (if any), plus up to two optional ones
    DAYS.forEach(d => { if (fixed[d + 'S']) { taken.add(fixed[d + 'S']); plan[d].S = {r: fixed[d + 'S'], lo: false}; } });
    if (o.desserts !== false && desserts.length) {
      let n = DAYS.filter(d => plan[d].S.r).length;
      ['wed', 'sun', 'sat'].forEach(d => { if (n >= 2 || plan[d].S.r || (isSkip(d, 'L') && isSkip(d, 'D'))) return; const x = weightedPick(desserts, baseW, rand, taken); if (x) { taken.add(x.id); plan[d].S = {r: x.id, lo: false}; n++; } });
    }
    const sc = scorePlan(plan, o);
    if (!best || sc.score > best.score) best = {plan, score: sc.score, list: sc.list};
  }
  return best;
}
// ---- ratings & nutrition balance ----
function rateBonus(r, ratings) {
  const x = (ratings || {})[r.id]; if (!x) return 0;
  return 0.35 * Math.min(x.up || 0, 4) - 0.9 * Math.min(x.down || 0, 3) - 0.3 * Math.min(x.long || 0, 2) - 0.3 * Math.min(x.pricey || 0, 2) - 0.2 * Math.min(x.small || 0, 2);
}
const NOT_VEG = {potato: 1, garlic: 1, lemon: 1, chili: 1, ginger: 1};
const PC_GRAMS = {cucumber: 300, lettuce: 250, avocado: 150};
const LEGUMES = {lentils: 1, greenlentils: 1, brownlentils: 1, chickpeas: 1, kidney: 1, whitebeans: 1, tofu: 1, silken: 1, sprouts: 1, peas: 1};
function balanceOf(plan, list, people) {
  const cooked = DAYS.map(d => plan[d].D).filter(s => s.r && RMAP[s.r] && !s.lo).map(s => RMAP[s.r]);
  const meals = slotsOf(plan).filter(s => (s.m === 'L' || s.m === 'D') && !s.lo).map(s => RMAP[s.r]);
  let veg = 0;
  list.items.forEach(i => {
    const it = i.it; if (!i.qMain || NOT_VEG[i.id] || HERBS[i.id]) return;
    if ((it.cat === 'produce' || i.id === 'spinachfz' || i.id === 'peas' || i.id === 'tomcan' || i.id === 'passata') && it.unit === 'g') veg += i.qMain;
    else if (it.cat === 'produce' && PC_GRAMS[i.id]) veg += i.qMain * PC_GRAMS[i.id];
    else if (i.id === 'tomcan') veg += i.qMain * 400;
  });
  return {fish: cooked.filter(r => r.main === 'Fish').length, red: cooked.filter(r => ['Beef', 'Mince', 'Pork', 'Lamb'].includes(r.main)).length,
    veggie: cooked.filter(r => ['Veggie', 'Tofu', 'Eggs'].includes(r.main)).length,
    legumes: meals.filter(r => ingItems(r).some(([id]) => LEGUMES[id])).length,
    vegPerDay: Math.round(veg / ((people || 2) * 7))};
}
function scorePlan(plan, o) {
  const list = buildList(plan, o);
  const ids = cookedIds(plan); const favs = o.favs || {}, useUp = o.useUp || [];
  let s = -list.till - 1.6 * list.waste;
  ids.forEach(id => { const r = RMAP[id]; s += 1.6 * seasonScore(r, o.month) + ((favs[id] || r.fav) ? 1.1 : 0); });
  s += 0.7 * new Set(ids.map(id => RMAP[id].cu)).size;
  s -= Math.max(0, list.till - (o.target || 60)) * 2.5 + Math.max(0, list.till - (o.max || 85)) * 8;
  s -= Math.max(0, list.fridge - 14) * 0.9;
  s += 2.5 * useUp.filter(id => list.items.some(i => i.id === id && i.qMain > 0)).length;
  s += 1 * (o.softUp || []).filter(id => list.items.some(i => i.id === id && i.qMain > 0)).length;
  if (FOCUS[o.focus]) s += 3 * ids.filter(id => FOCUS[o.focus].test(RMAP[id])).length;
  ids.forEach(id => { const x = (o.ratings || {})[id]; if (x) s += 0.6 * Math.min(x.up || 0, 3) - 1.2 * Math.min(x.down || 0, 3); });
  const b = balanceOf(plan, list, o.people);
  if (b.fish < 1) s -= 2.5;
  s -= Math.max(0, b.red - 2) * 1.5;
  s += Math.min(b.vegPerDay, 400) / 100;
  return {score: s, list, balance: b};
}

// ---- swap suggestions for one slot ----
// fz = id of a freezer-stock entry: the meal comes out of the freezer (nothing to cook or buy)
function setSlotInPlan(plan, d, m, rid, lo, fz) {
  const p = clonePlan(plan); const old = p[d][m];
  p[d][m] = {r: rid || '', lo: !!lo || !!fz, fz: fz || '', out: false};
  // leftovers follow their dinner when the cooked meal changes
  if (old && old.r && !old.lo && rid && !lo && old.r !== rid) {
    const stillCooked = slotsOf(p).some(s => s.r === old.r && !s.lo);
    if (!stillCooked) DAYS.forEach(dd => MEALS.forEach(mm => { const s = p[dd][mm]; if (s.r === old.r && s.lo && !s.fz) p[dd][mm] = {r: rid, lo: true, fz: ''}; }));
  }
  return p;
}
function swapSuggestions(plan, d, m, o) {
  const base = buildList(plan, o);
  const cur = plan[d][m] && plan[d][m].r;
  const bought = new Set(base.items.filter(i => !i.pantry && i.qMain > 0).map(i => i.id));
  const inPlan = new Set(cookedIds(plan));
  const want = m === 'S' ? 'dessert' : (m === 'L' ? null : 'dinner');
  const avoids = avoidTest(o.avoid);
  const pool = allRecipes(o.hidden).filter(r => r.id !== cur && !avoids(r) && (!r.occ || o.withOcc) && (isSideSlot(m) ? isSide(r) : m === 'K' ? isDrink(r) : want ? r.meal.includes(want) : (r.meal.includes('lunch') || r.meal.includes('dinner'))));
  return pool.map(r => {
    const np = setSlotInPlan(plan, d, m, r.id, false);
    const l = buildList(np, o);
    const delta = (m === 'S' ? (l.optTill - base.optTill) : m === 'K' ? (l.drinkTill - base.drinkTill) : (l.till - base.till));
    const own = ingItems(r).map(i => i[0]).filter(id => ITEMS[id] && !ITEMS[id].flags.includes('p'));
    const shared = [...new Set(own.filter(id => bought.has(id)))];
    const season = seasonScore(r, o.month);
    const slow = m === 'D' && !WEEKEND[d] && totalTime(r) > 45;
    const score = -delta * 1.1 + shared.length * 1.3 + season * 2 + ((o.favs || {})[r.id] || r.fav ? 1 : 0) - (slow ? 4 : 0) - (inPlan.has(r.id) ? 8 : 0) - l.waste * 0.8;
    return {r, delta, shared, season, slow, dup: inPlan.has(r.id), score, waste: l.waste - base.waste};
  }).sort((a, b) => b.score - a.score);
}
