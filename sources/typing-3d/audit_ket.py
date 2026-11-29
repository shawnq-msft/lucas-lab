"""Verify shipped single-word spellings against the supplied Cambridge August 2025 PDF.
Usage: uv run --with pymupdf python sources/typing-3d/audit_ket.py path/to/pdf
No PDF, example sentences or definitions are redistributed. Conservative headword match.
"""
from pathlib import Path
import sys,re,pymupdf,subprocess,json
root=Path(__file__).resolve().parents[2];doc=pymupdf.open(sys.argv[1]);assert 'August 2025' in doc[0].get_text()
text='\n'.join(p.get_text() for p in list(doc)[3:23]);heads=set()
for line in text.splitlines():
 m=re.match(r'^([a-zA-Z]{1,14})\s*\((?:adj|adv|n|v|det|conj|exclam|prep|pron|mv|av|modal|aux)',line.strip())
 if m:heads.add(m[1].lower())
assert 'a/an (det)' in text and "will ('ll) (mv)" in text
assert {'walk','help','leave','put','have','do','be'}<=heads
heads.update(['a','will']); appendix=doc[23].get_text();assert 'Days of the week' in appendix and 'Cardinal numbers' in appendix
sets=set('two three four five six seven eight nine ten first second third fourth monday tuesday wednesday thursday friday saturday sunday'.split())
forms=set('is are am was were been has had does did walked helped left'.split())
w,s=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {modes} from './typing/model.mjs';console.log(JSON.stringify([modes.words.items,modes.words.phrases]));"],cwd=root));
for vocab in [set(w),set(re.findall('[a-z]+',' '.join(s).lower()))]:
 missing=vocab-heads-sets-forms;assert not missing,sorted(missing)
print(f'{len(w)} unique word targets; {len(set(s))} original practice sentences; all sentence tokens passed the same headword/word-set/inflection check.')
