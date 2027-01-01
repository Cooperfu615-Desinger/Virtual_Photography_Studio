#!/usr/bin/env python3
"""把工作目錄相對 HEAD 的修改登記成歷史回放紀錄(提交前執行一次,可重跑)。

用法:python3 scripts/make_history_record.py <名稱> <檔案...>
產生 scripts/lib/<名稱>History.json,並在 wardrobeVisibilityHistory.json 補同一筆 revision。
之後仍要手動把 <名稱> 接進 scripts/lib/gestureExpressionGazeHistoricalReplay.mjs(import、反推、路徑清單)。
"""
import difflib, hashlib, json, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parents[1]
name, paths = sys.argv[1], sys.argv[2:]
base = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip()
sha = lambda text: hashlib.sha256(text.encode()).hexdigest()
lines = lambda text: text.splitlines(keepends=True) if '\r' in text else [l + '\n' for l in text.split('\n')[:-1]] + ([text.split('\n')[-1]] if text.split('\n')[-1] else [])

files = []
for path in paths:
    before = subprocess.check_output(['git', 'show', f'HEAD:{path}'], cwd=root).decode()
    after = (root / path).read_bytes().decode()
    a, b = lines(before), lines(after)
    edits = [{'line': j1, 'before': a[i1:i2], 'after': b[j1:j2]}
             for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if tag != 'equal']
    files.append({'path': path, 'beforeHash': sha(before), 'afterHash': sha(after), 'edits': edits})

dump = lambda data: json.dumps(data, ensure_ascii=False, indent=2) + '\n'
(root / f'scripts/lib/{name}History.json').write_text(dump({'base': base, 'files': files}))
ledger_path = root / 'scripts/lib/wardrobeVisibilityHistory.json'
ledger = json.loads(ledger_path.read_text())
ledger['revisions'] = [r for r in ledger['revisions'] if r['base'] != base]
# 穿搭可見性帳本要能一路反推回最早基準:只收帳本已有的檔案,或從最早基準到 HEAD 沒變過的檔案。
listed = {f['path'] for step in [ledger, *ledger['revisions']] for f in step['files']}
unchanged = lambda path: subprocess.run(['git', 'diff', '--quiet', ledger['base'], 'HEAD', '--', path], cwd=root).returncode == 0 \
    and subprocess.run(['git', 'cat-file', '-e', f"{ledger['base']}:{path}"], cwd=root, capture_output=True).returncode == 0
ledger['revisions'].append({'base': base, 'files': [{**f, 'afterBytes': len((root / f['path']).read_bytes())} for f in files if f['path'] in listed or unchanged(f['path'])]})
ledger_path.write_text(dump(ledger))
print(name, base[:8], {f['path'].split('/')[-1]: len(f['edits']) for f in files})
