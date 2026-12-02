import json, subprocess, sys, unicodedata, re
pdf, entries, out = sys.argv[1], sys.argv[2], sys.argv[3]
E = json.load(open(entries))
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
norm = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip()
pages = [norm(subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', pdf, '-'], capture_output=True, text=True).stdout) for i in range(1, n + 1)]
res = {}; start = 3
for lvl, t in E:
    key = norm(t)[:45]
    for i in range(start - 1, n):
        if key in pages[i]:
            res[t] = i + 1; start = i + 1; break
    else:
        print("NOT FOUND", t)
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(res), "of", len(E))
