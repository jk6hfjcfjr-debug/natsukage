"""fonts/*.woff を作る: src/fonts.js の看板の文字だけを抜き出す。実行: python3 src/make_fonts.py <google/fontsの場所>"""
import re, sys, shutil
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root = Path(__file__).resolve().parent.parent
gf = Path(sys.argv[1]) / 'ofl'
out = root / 'fonts'; out.mkdir(exist_ok=True)
js = (root / 'src' / 'fonts.js').read_text(encoding='utf-8')
table = js.split('const SIGNFONTS=[')[1].split('const fontFor')[0]
for key, path, texts in re.findall(r"\['(\w+)','NK \w+','([^']+)',\[([^\]]*)\]", table):
    chars = ''.join(re.findall(r"'([^']*)'", texts)) + ' 0123456789'
    src = gf / (path + '.ttf')
    cmap = TTFont(src).getBestCmap()
    missing = sorted({c for c in chars if ord(c) not in cmap})
    opts = subset.Options(); opts.flavor = 'woff'
    font = subset.load_font(str(src), opts)
    s = subset.Subsetter(opts); s.populate(text=chars); s.subset(font)
    subset.save_font(font, str(out / f'{key}.woff'), opts)
    lic = src.parent / 'OFL.txt'
    if lic.exists():
        shutil.copy(lic, out / f'OFL-{key}.txt')
    else:  # some families carry the licence only in METADATA.pb
        owner = re.search(r'copyright: "([^"]+)"', (src.parent / 'METADATA.pb').read_text(encoding='utf-8')).group(1)
        body = (gf / 'yujisyuku' / 'OFL.txt').read_text(encoding='utf-8').split('\n', 1)[1]
        (out / f'OFL-{key}.txt').write_text(owner + '\n' + body, encoding='utf-8')
    print(key, (out / f'{key}.woff').stat().st_size, 'missing:', ''.join(missing))
