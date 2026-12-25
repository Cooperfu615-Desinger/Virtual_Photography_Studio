# 用法（專案根目錄）：git show HEAD:scripts/lib/wardrobeVisibilityHistory.json | python3 Docs/projects/capture-v2/add-history-layer.py
# 只列歷史起點就存在的檔案，後來才新增的（例如 visualAtlas/catalog.js）不必登記。
# 只在提交前使用。再次修改下列任一檔後要重跑；歷史封存本身不變，只多一層逐字還原。
import json,hashlib,difflib,subprocess,sys
P='scripts/lib/wardrobeVisibilityHistory.json';raw=sys.stdin.read();d=json.loads(raw)
h=lambda b:hashlib.sha256(b).hexdigest();files=[]
PATHS=['data/observationCapturePromptOptions.js','features/page1/usePromptWorkspace.js','lib/observationCaptureImport.js',
 'lib/observationCaptureMode.js','lib/observationCaptureMode.test.js','lib/page1WorkspaceSummary.js']
for p in ['webapp/src/'+x for x in PATHS]:
    b=subprocess.check_output(['git','show','HEAD:'+p]);a=open(p,'rb').read();B=b.decode().splitlines(True);A=a.decode().splitlines(True)
    edits=[{'line':j1,'before':B[i1:i2],'after':A[j1:j2]} for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,B,A,False).get_opcodes() if t!='equal']
    files.append({'path':p,'beforeHash':h(b),'afterHash':h(a),'afterBytes':len(a),'edits':edits})
d['revisions'].append({'base':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'files':files})
form=next((i,s,n) for i in (None,1,2) for s in (None,(',',':')) for n in ('','\n') if json.dumps(json.loads(raw),ensure_ascii=False,indent=i,separators=s)+n==raw)
open(P,'w').write(json.dumps(d,ensure_ascii=False,indent=form[0],separators=form[1])+form[2])
