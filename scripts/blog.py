"""Egyszeri: a régi kangaboo.hu/blog cikkei (cím, kategória, dátum, kép, szöveg) -> data/blog.js + assets/img/blog/.
Lassan tölt (1,5 s szünet), 403-nál megáll. Futtatás a projekt mappájából: python3 -I scripts/blog.py"""
import html, json, os, re, sys, time, urllib.request

BASE = 'https://kangaboo.hu/blog/'
UA = {'User-Agent': 'Mozilla/5.0'}
os.makedirs('assets/img/blog', exist_ok=True)

def get(url, binary=False):
    time.sleep(1.5)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            b = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 403: sys.exit('403: a régi oldal letiltott, megállok: ' + url)
        raise
    return b if binary else b.decode('utf8', 'ignore')

urls, page = [], 1
while True:
    src = get('https://b.kangaboo.hu/' if page == 1 else f'https://b.kangaboo.hu/page/{page}/')
    found = [u for u in dict.fromkeys(re.findall(r'href="(https://kangaboo\.hu/blog/[a-z0-9-]+/)"', src))
             if '/page/' not in u and '/category/' not in u and '/tag/' not in u and '/author/' not in u]
    new = [u for u in found if u not in urls]
    if not new: break
    urls += new
    if f'/page/{page + 1}/' not in src: break
    page += 1

def text(x): return html.unescape(re.sub(r'<[^>]+>', '', x)).strip()

posts = []
for u in urls:
    s = get(u.replace('https://kangaboo.hu/blog/', 'https://b.kangaboo.hu/'))
    slug = u.rstrip('/').split('/')[-1]
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S) or re.search(r'<title>(.*?)(?: - kangaboo\.hu)?</title>', s, re.S)
    if not h1: print('kihagyva', u); continue
    title = text(h1.group(1))
    m = re.search(r'<meta property="og:image" content="([^"]+)"', s)
    imgf = ''
    if m:
        ext = os.path.splitext(m.group(1).split('?')[0])[1] or '.jpg'
        imgf = slug + ext
        open('assets/img/blog/' + imgf, 'wb').write(get(m.group(1), True))
    cat = re.search(r'rel="category tag"[^>]*>([^<]+)<', s)
    date = re.search(r'<meta property="article:published_time" content="(\d{4}-\d\d-\d\d)', s)
    body = re.search(r'<div[^>]*class="[^"]*entry-content[^"]*"[^>]*>(.*?)(?:</main>|<footer)', s, re.S)
    blocks = []
    for tag, inner in re.findall(r'<(h2|h3|p|li)[^>]*>(.*?)</\1>', body.group(1) if body else '', re.S):
        t = text(inner)
        if t: blocks.append([tag, t])
    posts.append({'slug': slug, 'title': title, 'cat': html.unescape(cat.group(1)) if cat else 'Blog',
                  'date': date.group(1) if date else '', 'img': imgf, 'body': blocks})
    print(len(posts), slug, len(blocks))

open('data/blog.js', 'w', encoding='utf8').write('window.KB_BLOG=' + json.dumps(posts, ensure_ascii=False) + ';\n')
