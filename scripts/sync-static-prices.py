#!/usr/bin/env python3
"""
Syncs the STATIC (pre-JS) text of every [data-price*] element in every HTML
file, and the meta descriptions, to match prices.js. The pages show exactly
this static text: nothing overrides prices in the browser.

Runs automatically via .github/workflows/sync-prices.yml on every push that
touches prices.js. To run by hand: python3 scripts/sync-static-prices.py
(from anywhere — it locates the repo root from its own path).
"""
import re, glob, os, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load_prices():
    """Strict on purpose: one bad line stops the sync, so the site keeps its last good prices."""
    text = open(os.path.join(REPO, "prices.js"), encoding="utf-8").read()
    m = re.search(r"var PRICES\s*=\s*\{(.*?)\n\};", text, re.S)
    if not m:
        sys.exit("Could not find PRICES object in prices.js")
    prices, errors = {}, []
    for line in m.group(1).split("\n"):
        code = line.split("//")[0].strip()
        if not code:
            continue
        km = re.fullmatch(r"(\w+)\s*:\s*([1-9]\d{0,4})\s*,?", code)
        if not km:
            errors.append(f"  {line.strip()}")
        elif km.group(1) in prices:
            errors.append(f"  {line.strip()}  (повтор)")
        else:
            prices[km.group(1)] = int(km.group(2))
    if errors:
        sys.exit("ОШИБКА В ЦЕНАХ, сайт не обновлён. Нужно одно целое число, например «titan: 76,»:\n" + "\n".join(errors))
    return prices

PRICES = load_prices()

TAG = r"[a-z]+"

def unit_of(text):
    return " UAH/kg" if "UAH" in text else " грн/кг"

def repl_data_price(m):
    open_tag, key, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    if key not in PRICES:
        return m.group(0)
    new_text = f"{PRICES[key]}{unit_of(content)}"
    return f"{open_tag}{new_text}{close_tag}"

def repl_data_price_range(m):
    open_tag, keys, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    parts = [k.strip() for k in keys.split(",")]
    if len(parts) < 2 or parts[0] not in PRICES or parts[1] not in PRICES:
        return m.group(0)
    v1, v2 = PRICES[parts[0]], PRICES[parts[1]]
    mn, mx = min(v1, v2), max(v1, v2)
    new_text = f"{mn}–{mx}{unit_of(content)}"
    return f"{open_tag}{new_text}{close_tag}"

def repl_data_price_mix(m):
    open_tag, key, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    if key not in PRICES:
        return m.group(0)
    new_text = f"-0.5% → {PRICES[key]}{unit_of(content)}"
    return f"{open_tag}{new_text}{close_tag}"

def repl_data_price_num(m):
    open_tag, key, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    if key not in PRICES:
        return m.group(0)
    return f"{open_tag}{PRICES[key]}{close_tag}"

def repl_data_price_weight(m):
    """data-price-weight="key,minKg,maxKg" -> money for one item, rounded to 5 (small sums to 1)."""
    open_tag, spec, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    key, lo, hi = [x.strip() for x in spec.split(",")]
    step = 5 if float(lo) * PRICES[key] >= 100 else 1
    lo, hi = (int(step * round(float(k) * PRICES[key] / step)) for k in (lo, hi))
    unit = " UAH" if "UAH" in content else " грн"
    return f"{open_tag}{lo}–{hi}{unit}{close_tag}"

def repl_data_price_sum(m):
    """data-price-sum="key,kg" -> exact money for that weight."""
    open_tag, spec, content, close_tag = m.group(1), m.group(2), m.group(3), m.group(4)
    key, kg = [x.strip() for x in spec.split(",")]
    money = f"{PRICES[key] * int(kg):,}".replace(",", "\u00a0")
    return f"{open_tag}{money}{' UAH' if 'UAH' in content else ' грн'}{close_tag}"

def sync_offers(text):
    """Copy the badge price into the Service structured data, so Google never sees an old one."""
    badge = re.search(r'class="price-badge"[^>]*>([^<]*)<', text)
    nums = [int(n) for n in re.findall(r"\d+", badge.group(1))] if badge else []
    if not nums:
        return text
    for key, value in (("lowPrice", min(nums)), ("highPrice", max(nums)), ("price", nums[0])):
        text = re.sub(rf'("{key}": ")\d+(")', rf"\g<1>{value}\g<2>", text)
    return text

def sync_meta(text):
    """Fill the three description tags from the page's own window.buildMetaDescription template."""
    m = re.search(r"window\.buildMetaDescription = function\(P\) \{\s*return (.*?);\s*\};", text, re.S)
    if not m:
        return text
    desc = "".join(a if k == "" else str(PRICES[k]) for a, k in re.findall(r"'([^']*)'|P\.(\w+)", m.group(1)))
    return re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")',
                  lambda x: x.group(1) + desc + x.group(2), text)

PATTERNS = [
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price="([\w]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price),
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price-range="([\w, ]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price_range),
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price-mix="([\w]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price_mix),
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price-num="([\w]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price_num),
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price-weight="([\w., ]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price_weight),
    (re.compile(r'(<' + TAG + r'[^>]*\bdata-price-sum="([\w, ]+)"[^>]*>)([^<]*)(</' + TAG + r'>)'), repl_data_price_sum),
]

total_files = 0
scanned = 0
for fp in glob.glob(os.path.join(REPO, "**/*.html"), recursive=True):
    text = open(fp, encoding="utf-8").read()
    new_text = text
    for pattern, repl in PATTERNS:
        new_text = pattern.sub(repl, new_text)
    new_text = sync_offers(sync_meta(new_text))
    scanned += 1
    if new_text != text:
        open(fp, "w", encoding="utf-8").write(new_text)
        total_files += 1
        print(f"synced: {os.path.relpath(fp, REPO)}")

print(f"\nDONE: {total_files} files updated (scanned {scanned} html files, {len(PRICES)} price keys)")
