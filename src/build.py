"""src/ のファイルをまとめて ../index.html を作る。実行: python3 src/build.py"""
from pathlib import Path
src = Path(__file__).resolve().parent
read = lambda f: (src / f).read_text(encoding='utf-8')
head = read('a.html').split('<script src="SRC"></script>')[0]
js = ''.join(read(f) for f in ['engine.js', 'tex.js', 'world.js', 'town.js', 'game.js'])
page = ('<!doctype html>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + head + '<script>\n' + js + '</script>\n')
(src.parent / 'index.html').write_text(page, encoding='utf-8')
