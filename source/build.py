"""Rebuilds ../index.html: base.html with every file of modules/ put in, in the order of their names.
Run: python3 source/build.py            Check only: python3 source/build.py --check"""
import glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
def read(p):
    with open(p, encoding='utf-8', newline='') as f: return f.read()
base, mark = read(os.path.join(here, 'base.html')), '//@@MODULES@@\n'
assert base.count(mark) == 1
page = base.replace(mark, ''.join(read(f) for f in sorted(glob.glob(os.path.join(here, 'modules', '*.js')))))
out = os.path.join(here, '..', 'index.html')
if '--check' in sys.argv:
    same = read(out) == page; print('index.html is up to date' if same else 'index.html is OLD: run python3 source/build.py'); sys.exit(not same)
with open(out, 'w', encoding='utf-8', newline='') as f: f.write(page)
print('index.html built,', len(page), 'characters')
