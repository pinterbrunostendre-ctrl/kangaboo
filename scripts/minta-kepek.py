"""Egyszeri: a docs/latvanyterv/fooldal-banner.html base64 képeit kibontja az assets/img/fooldal/ mappába."""
import base64, re, sys
src = open('docs/latvanyterv/fooldal-banner.html', encoding='utf8').read()
out = 'assets/img/fooldal/'
def save(name, uri):
    m = re.match(r'data:image/([a-z+]+);base64,(.+)', uri, re.S)
    ext = {'jpeg': 'jpg', 'svg+xml': 'svg'}.get(m.group(1), m.group(1))
    open(out + name + '.' + ext, 'wb').write(base64.b64decode(m.group(2)))
    print(name + '.' + ext)
# bannerek (sorrendben)
for i, (alt, uri) in enumerate(re.findall(r'<a class="bn-slide"[^>]*><img src="(data:[^"]+)" alt="([^"]*)"', src) and
                                [(a, u) for u, a in re.findall(r'<a class="bn-slide"[^>]*><img src="(data:[^"]+)" alt="([^"]*)"', src)]):
    save(['banner-ajandek', 'banner-coccodrillo', 'banner-babysys-malplay', 'banner-huanger'][i], uri)
# kampányképek
for code, uri in re.findall(r'"(AKC\d+)": "(data:[^"]+)"', src):
    save('kamp-' + code, uri)
save('babaszoba', re.search(r'<img src="(data:[^"]+)" alt="Berendezett babaszoba"', src).group(1))
for i, uri in enumerate(re.findall(r'<a class="post"[^>]*><img src="(data:[^"]+)"', src)):
    save('blog-%d' % (i + 1), uri)
for name, alt in [('fiz-arukereso', 'Árukereső.hu'), ('fiz-simplepay', 'OTP SimplePay'), ('fiz-milpay', 'MilPay')]:
    save(name, re.search(r'<img src="(data:[^"]+)" alt="' + re.escape(alt), src).group(1))
save('logo', re.search(r'<a class="logo"[^>]*><img src="(data:[^"]+)"', src).group(1))
