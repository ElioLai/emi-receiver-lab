"""Run all functional checks from the project folder or from the checks folder."""
from pathlib import Path
from subprocess import run
import sys
base=Path(__file__).resolve().parent
for script in ['verify.py','practice.py','response.py','layout.py']:
    run([sys.executable,'-B',str(base/script)],check=True,cwd=base.parent)
(base/'results.txt').write_text('\n'.join((base/'v2'/name).read_text(encoding='utf-8') for name in ['results.txt','practice.txt','model.txt','layout.txt'])+'\n',encoding='utf-8')
