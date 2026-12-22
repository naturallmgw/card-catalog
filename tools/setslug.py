# usage: python3 tools/setslug.py f1=what-a-database-is f2=...
import re, sys
p = 'src/data/curriculum.js'; s = open(p).read()
for a in sys.argv[1:]:
    mid, slug = a.split('=')
    m = re.search(r"^\['%s',(.*)\],$" % mid, s, re.M)
    if not m: print('not found', mid); continue
    line = m.group(0)
    # split fields respecting quotes
    fields = re.findall(r"'(?:\\'|[^'])*'", line)
    if len(fields) >= 7: fields[5] = "'%s'" % slug
    elif len(fields) == 6: fields[5] = "'%s'" % slug
    else: fields.append("'%s'" % slug)
    new = '[' + ','.join(fields) + '],'
    s = s.replace(line, new)
open(p, 'w').write(s)
