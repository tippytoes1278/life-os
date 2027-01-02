"""Ingredients used by dishes.py. Values per 100 g come from USDA SR28 (public domain, CC0), looked up by food number.
OWN holds the few Indian ingredients USDA doesn't list: kcal, protein, carbs, fat."""
USDA = dict(
    rice='20044', cooked_rice='20445', brown_rice_cooked='20037', atta='20080', maida='20481', suji='20466', besan='16157',
    chana='16056', chana_boiled='16057', rajma='16033', masoor='16144', moong='16080', sprouts='11043', urad='16083', toor='16101',
    onion='11282', tomato='11529', potato='11352', potato_boiled='11367', sweet_potato='11510', gobi='11135', bhindi='11278',
    baingan='11209', palak='11457', sarson='11270', peas='11304', capsicum='11333', carrot='11124', cabbage='11109', beans='11052',
    lauki='11218', karela='11024', mushroom='11260', broccoli='11090', pumpkin='11422', corn='11168', cucumber='11205', lettuce='11252',
    beetroot='11081', ginger='11216', garlic='11215', tamarind='09322', coconut='12104', coconut_milk='12118', coconut_water='12119',
    oil='04044', olive_oil='04053', ghee='01003', butter='01001', cream='01053', curd='01116', milk='01079', whole_milk='01077',
    milk_powder='01090', condensed='01095', cheese='01009', mozzarella='01026', feta='01019', sugar='19335', honey='19296',
    cashew='12087', almond='12061', walnut='12155', peanut='16390', pista='12151', dates='09087', raisins='09298', sesame='12023',
    chia='12006', pumpkin_seed='12014', sunflower_seed='12036', flax='12220', chicken_breast='05314', chicken='05096',
    chicken_cooked='05064', goat='17168', egg='01123', fish='15261', fish_cooked='15262', salmon='15237', prawn='15149', tuna='15121',
    sabudana='20068', makki='20020', cornflour='20027', bajra='20031', jowar='20648', rice_flour='20061', puffed_rice='08066',
    bun='18350', bread='18069', brown_bread='18075', tortilla='18364', pasta='20420', oats='20038', quinoa='20137', black_beans='16015',
    ketchup='11935', mayo='04025', soy='16123', fries='31029', hummus='16158', ice_cream='19095', dark_choc='19904', avocado='09037',
    blueberry='09050', strawberry='09316', watermelon='09326', grapes='09132', anar='09286', guava='09139', papaya='09226',
    mango='09176', orange='09200', pineapple='09266', pear='09252', kiwi='09148', apple='09003', banana='09040',
)
OWN = dict(
    paneer=(265, 18.3, 1.2, 20.8),      # the app's own basic, in line with Indian pack labels
    soya=(345, 52, 33, 0.5),            # dry soya chunks, pack labels
    poha=(350, 7, 77, 1), sev=(560, 15, 45, 36), jaggery=(383, 0.4, 97, 0.1), ragi=(330, 7.2, 72, 1.9),
    khoya=(310, 16.5, 24, 16.7),        # milk cooked down, as whole milk powder with water
    puri_shell=(480, 9, 60, 23), papad=(340, 23, 58, 2),
)
