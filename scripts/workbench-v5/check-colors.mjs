// Ratchet existing CSS literals per file. Keep palette values in the two theme roots.
import {readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root=fileURLToPath(new URL('../../webapp/src/',import.meta.url))
const manifest=new URL('legacy-colors.json',import.meta.url)
const allowed=JSON.parse(readFileSync(manifest,'utf8'))
const current={}
for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.css')).sort()){
  let css=readFileSync(join(root,file),'utf8').replace(/\/\*[\s\S]*?\*\//g,'')
  if(file==='index.css') css=css.replace(/:root(?:\[data-theme="dark"\])?\s*\{[^}]*\}/g,'')
  for(const [,value] of css.matchAll(/(?:^|[;{])\s*[\w-]+\s*:\s*([^;}]+)/gm)){
    for(const [literal] of value.matchAll(/#[\da-f]{3,8}\b|(?:rgba?|hsla?|oklch|lab)\([^)]*\)|\b(?:black|white|red|blue|green|gray|grey|orange|yellow)\b/gi)){
      const counts=current[file]??={}
      counts[literal]=(counts[literal]??0)+1
      if(counts[literal]>(allowed[file]?.[literal]??0)){
        console.error(file,literal,'Use a theme token or review the artwork exception.')
        throw new Error("Theme validation failed")
      }
    }
  }
}
const palette=readFileSync(join(root,'index.css'),'utf8')
for(const name of ['action-fill','action-hover','accent-text','role-alt']){
  const values=[...palette.matchAll(new RegExp('--'+name+': *([^;]+);','g'))]
  if(values.length!==2||values.some(([,value])=>!/^#[a-f0-9]{6}$/i.test(value))){
    console.error('Missing or invalid light/dark token',name)
    throw new Error("Theme validation failed")
  }
}
