# 用法（專案根目錄）：git show HEAD:scripts/lib/wardrobeVisibilityHistory.json | python3 Docs/projects/workbench-v6/add-history-layer.py。改動下列任一檔後要重跑。
import json,hashlib,difflib,subprocess
P='scripts/lib/wardrobeVisibilityHistory.json';raw=open('/dev/stdin').read();d=json.loads(raw)
h=lambda b:hashlib.sha256(b).hexdigest();files=[]
for p in ['webapp/src/features/page1/midjourneyParameterState.js','webapp/src/features/page1/usePromptWorkspace.js','webapp/src/features/saved-cards/cardCodec.js','webapp/src/lib/engine.js','webapp/src/lib/engine/bodyTypeLegacyTestSupport.js','webapp/src/lib/engineCharacterIdentityBase.test.js','webapp/src/lib/enginePromptPipeline.test.js']:
    b=subprocess.check_output(['git','show','HEAD:'+p]);a=open(p,'rb').read();B=b.decode().splitlines(True);A=a.decode().splitlines(True)
    # reverseEdits 由後往前逐筆還原；line 是還原後面各段時的位置，等於 after 檔的行號（前段尚未還原）
    edits=[{'line':j1,'before':B[i1:i2],'after':A[j1:j2]} for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,B,A,False).get_opcodes() if t!='equal']
    files.append({'path':p,'beforeHash':h(b),'afterHash':h(a),'afterBytes':len(a),'edits':edits})
base=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
d['revisions'].append({'base':base,'files':files})
ind=None
for i in (None,1,2):
    for sep in (None,(',',':')):
        for nl in ('','\n'):
            if json.dumps(json.loads(raw),ensure_ascii=False,indent=i,separators=sep)+nl==raw: ind=(i,sep,nl)
print('格式',ind,len(raw));assert ind
open(P,'w').write(json.dumps(d,ensure_ascii=False,indent=ind[0],separators=ind[1])+ind[2])
