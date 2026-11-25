"""Egyszeri: a régi kangaboo.hu információs oldalai (jogi dokumentumok, áruházi galériák stb.) -> data/info.js + assets/img/info/.
Futtatás a projekt mappájából: python3 -I scripts/info.py"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

PAGES = [  # belső azonosító, cím, régi cím
    ('aszf', 'Általános szerződési feltételek', 'https://kangaboo.hu/aszf'),
    ('adatvedelem', 'Adatvédelmi szabályzat', 'https://kangaboo.hu/adatvedelmi-szabalyzat'),
    ('elallas', 'Elállási tájékoztató', 'https://kangaboo.hu/elallasi-tajekoztato'),
    ('cdrl', 'CDRL akció szabályzat', 'https://kangaboo.hu/cdrl-akcio-szabalyzat'),
    ('clippasafe', 'Clippasafe akció szabályzat', 'https://kangaboo.hu/index.php?route=information/information&information_id=31'),
    ('debrecen', 'Debreceni üzlet bemutató', 'https://kangaboo.hu/dedreceni_uzlet_bemutato'),
    ('termek-tesztek', 'Termék tesztek', 'https://kangaboo.hu/index.php?route=information/information&information_id=27'),
    ('primigi', 'Primigi cipők', 'https://kangaboo.hu/index.php?route=information/information&information_id=32'),
    ('termek-visszahivas', 'Termék visszahívás', 'https://kangaboo.hu/termek_visszahivas'),
] + [('galeria-%d' % i, 'Áruházi galéria', 'https://kangaboo.hu/index.php?route=information/information&information_id=%d' % i)
     for i in (22, 14, 13, 16, 15, 17)]
UA = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://kangaboo.hu/'}
os.makedirs('assets/img/info', exist_ok=True)

def get(url, binary=False):
    time.sleep(1.5)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            b = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 403: sys.exit('403: a régi oldal letiltott, megállok: ' + url)
        print('hiba', e.code, url); return None
    return b if binary else b.decode('utf8', 'ignore')

def text(x): return html.unescape(re.sub(r'<[^>]+>', ' ', x)).replace('\xa0', ' ').strip()

ONLY = sys.argv[1:]
prev = json.loads(open('data/info.js', encoding='utf8').read()[len('window.KB_INFO='):-2]) if ONLY else {}
out = prev
for key, title, url in PAGES:
    if ONLY and key not in ONLY: continue
    s = get(url)
    if not s: continue
    m = re.search(r'<div id="content"[^>]*>(.*?)<footer', s, re.S) or re.search(r'<body[^>]*>(.*)</body>', s, re.S)
    c = m.group(1)
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', c, re.S)
    blocks, n = [], 0
    # a képeket és a beágyazott dokumentumokat (virtualjog.hu) saját blokká tesszük, hogy a bekezdés ne nyelje el őket
    c = re.sub(r'<img[^>]*src="([^"]+)"[^>]*>', lambda m: '</p><img src="%s"></img><p>' % m.group(1), c)
    c = re.sub(r'<iframe[^>]*src="([^"]+)"[^>]*>\s*</iframe>', lambda m: '</p><iframe src="%s"></iframe><p>' % m.group(1), c)
    for tag, attrs, inner in re.findall(r'<(h2|h3|h4|p|li|img|iframe)([^>]*)>(?:(.*?)</\1>)?', c, re.S):
        if tag == 'iframe':
            blocks.append(['doc', html.unescape(re.search(r'src="([^"]+)"', attrs).group(1))]); continue
        if tag == 'img':
            src = re.search(r'src="([^"]+)"', attrs)
            if not src or 'pagespeed' in src.group(1) and 'logo' in src.group(1): continue
            u = urllib.parse.quote(html.unescape(src.group(1)), safe=':/?=&%'); u = u if u.startswith('http') else 'https://kangaboo.hu/' + u.lstrip('/')
            if not re.search(r'\.(jpe?g|png|webp)', u, re.I): continue
            n += 1; f = '%s-%d%s' % (key, n, os.path.splitext(u.split('?')[0])[1].lower()[:5])
            b = get(u, True)
            if b: open('assets/img/info/' + f, 'wb').write(b); blocks.append(['img', f])
            continue
        t = re.sub(r'\s+', ' ', text(inner or ''))
        if t: blocks.append([tag if tag in ('h2', 'h3', 'p', 'li') else 'h3', t])
    if not blocks:  # egyes oldalak csak <div> sorokból állnak
        blocks = [['p', t] for t in (re.sub(r'\s+', ' ', text(x)) for x in re.findall(r'<div[^>]*>(.*?)</div>', c, re.S)) if t]
    out[key] = {'title': text(h1.group(1)) if h1 and key.startswith('galeria') else title, 'body': blocks}
    print(key, len(blocks))

open('data/info.js', 'w', encoding='utf8').write('window.KB_INFO=' + json.dumps(out, ensure_ascii=False) + ';\n')
