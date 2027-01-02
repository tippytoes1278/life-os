"""Builds frontend/public/data/{recipes,brands,foods}.json. Run with Python 3, no packages:
  python3 build.py recipes <SR28 folder>     FOOD_DES.txt and NUT_DATA.txt (USDA, public domain)
  python3 build.py brands <products.csv.gz>  Open Food Facts export:
      https://openfoodfacts-ds.s3.eu-west-3.amazonaws.com/en.openfoodfacts.org.products.csv.gz
  python3 build.py clean                     drops foods.json rows that are wrong or that recipes.json covers"""
import csv, gzip, json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../../public/data/')
sys.path.insert(0, HERE)
KEYS = ['energy-kcal_100g', 'proteins_100g', 'carbohydrates_100g', 'fat_100g']


def save(name, data):
    with open(OUT + name, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))


def recipes(folder):
    from ingredients import USDA, OWN
    from dishes import D
    want, got = {v: k for k, v in USDA.items()}, {}
    ids = {'208': 0, '203': 1, '205': 2, '204': 3}
    with open(os.path.join(folder, 'NUT_DATA.txt'), encoding='latin-1') as f:
        for line in f:
            r = [c.strip('~') for c in line.rstrip('\r\n').split('^')]
            if r[0] in want and r[1] in ids:
                got.setdefault(want[r[0]], [0, 0, 0, 0])[ids[r[1]]] = round(float(r[2]), 1)
    missing = set(USDA) - set(got)
    assert not missing, missing
    ing = {**got, **{k: list(v) for k, v in OWN.items()}}
    used = {k for d in D for k in d[3]}
    assert used <= set(ing), used - set(ing)
    assert len({d[0] for d in D}) == len(D), 'two dishes share a name'
    save('recipes.json', {'ingredients': {k: ing[k] for k in sorted(used)}, 'recipes': [[n, u, a, {k: g for k, g in i.items() if g}] for n, u, a, i in D]})
    print(len(D), 'recipes,', len(used), 'ingredients')


DRY = re.compile(r'\b(oats?|biscuits?|cookies?|chips|namkeen|bhujia|muesli|granola|flakes|noodles|nuts?|almonds?|cashews?|peanuts?|bars?|chocolates?|atta|flour|besan|rusk|crackers?|mixture|sev|whey|wafers?|protein powder|makhana|pasta|rice)\b', re.I)
WET = re.compile(r'\b(milk|drink|beverage|shake|yogh?urt|curd|dahi|cooked|ready to eat|ice|icecream|water|juice|lassi|dessert|cake|sauce|spread|khichdi|biryani|pudding)\b', re.I)
squash = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def num(v):
    try: return float(v)
    except (TypeError, ValueError): return None


def label_ok(name, m, fibre):
    """A label that can't be right is left out: the energy must add up from the macros, and dry food can't be mostly water."""
    k, p, c, f = m
    if min(m) < 0 or p + c + f > 102 or k > 905: return False
    est = 4 * p + 4 * c + 9 * f
    if abs(k - est) > max(20, .15 * est) and abs(k - est + 2 * (fibre or 0)) > max(20, .15 * est): return False
    return not (k < 250 and DRY.search(name) and not WET.search(name))


def brands(path):
    csv.field_size_limit(10 ** 9)
    best, seen, left_out = {}, 0, 0
    with gzip.open(path, 'rt', encoding='utf-8', errors='replace', newline='') as f:
        head = {k: i for i, k in enumerate(f.readline().rstrip('\n').split('\t'))}
        for line in f:
            r = line.rstrip('\n').split('\t')
            g = lambda k: r[head[k]].strip() if head[k] < len(r) else ''
            if 'en:india' not in g('countries_tags').split(',') and not g('code').startswith('890'): continue
            name, brand = re.sub(r'\s+', ' ', g('product_name')), re.sub(r'\s+', ' ', g('brands').split(',')[0])
            m = [num(g(k)) for k in KEYS]
            if None in m or len(squash(name)) < 3 or len(name) > 90 or not (name + brand).isascii() and not re.match(r'^[\x00-\u024f\u2010-\u2122]+$', name + brand): continue
            seen += 1
            if not label_ok(name, m, num(g('fiber_100g'))): left_out += 1; continue
            if squash(brand) and squash(name) == squash(brand): left_out += 1; continue  # "Amul" alone says nothing
            serving = num(g('serving_quantity'))
            serving = round(serving, 1) if serving and 2 <= serving <= 400 and serving != 100 else 100
            ml = 1 if re.search(r'\d\s*(ml|l)\b', g('quantity') + ' ' + g('serving_size'), re.I) else 0
            bare = squash(name).replace(squash(brand), '') if brand else squash(name)
            key = (squash(brand), bare)
            row = [name, brand, serving, ml, round(m[0]), *[round(x, 1) for x in m[1:]], int(num(g('unique_scans_n')) or 0)]
            rank = (row[8], num(g('last_modified_t')) or 0)
            if key not in best or rank > best[key][0]: best[key] = (rank, row)
    rows = sorted((v[1] for v in best.values()), key=lambda r: (-r[8], r[0]))
    save('brands.json', {'source': 'Open Food Facts contributors, https://world.openfoodfacts.org', 'license': 'Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/',
                         'changes': 'Products sold in India, labels that do not add up removed, duplicates merged, values rounded', 'made': time.strftime('%Y-%m-%d'),
                         'fields': ['name', 'brand', 'serving', 'isMl', 'kcal100', 'protein100', 'carbs100', 'fat100', 'scans'], 'rows': rows})
    print(seen, 'labels,', left_out, 'left out,', len(rows), 'kept')


def clean():
    from dishes import D
    ours = {squash(d[0]) for d in D} | {squash(n) for d in D for n in d[0].split(' / ')}
    with open(OUT + 'foods.json', encoding='utf-8') as f: rows = json.load(f)
    keep = []
    for r in rows:
        n, _, k, p, c, fat, src = r
        if src != 'b':
            names = [squash(x) for x in re.split(r'[(/)]', n) if x.strip()]
            if any(x in ours for x in names): continue
            if abs(4 * p + 4 * c + 9 * fat - k) > max(30, .2 * k): continue  # the numbers contradict each other
            # the databank counts all the frying oil (a samosa with 83 g of fat), so these can't be trusted
            if 9 * fat > .7 * k and (fat > 30 or re.search('soup|pakora|poori|fried|kachori|vada', n, re.I) and fat > 12): continue
        keep.append(r)
    save('foods.json', keep)
    print(len(rows), '->', len(keep))


if __name__ == '__main__':
    {'recipes': recipes, 'brands': brands, 'clean': clean}[sys.argv[1]](*sys.argv[2:])
