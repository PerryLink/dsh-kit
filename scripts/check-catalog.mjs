import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const catalog=JSON.parse(readFileSync(ROOT+'/perrylink-dsh-kit/data/catalog.json','utf8'))
const errors=[]
if(catalog.schema!=='dsh-catalog/1') errors.push('schema')
if(!Array.isArray(catalog.plugins)||catalog.plugins.length<170) errors.push('count')
const ids=new Set()
for(const p of catalog.plugins){ for(const k of ['id','repo','npmName','displayName','summary_en','tags','group','status','install']) if(p[k]===undefined||p[k]==='') errors.push(p.id+': missing '+k);
 if(ids.has(p.id)) errors.push(p.id+': duplicate'); ids.add(p.id);
 if(!Array.isArray(p.tags)||p.tags.length===0) errors.push(p.id+': no tags');
 try{JSON.parse(readFileSync(ROOT+'/dsh-plugin-portal/data/catalog.json','utf8'))}catch{errors.push('portal catalog missing')} }
if(errors.length){console.error('catalog FAIL'); for(const e of errors.slice(0,20))console.error(' -',e); process.exit(1)}
const zh=catalog.plugins.filter(p=>p.summary_zh).length; console.log('catalog ok:',catalog.plugins.length,'entries,',zh,'with Chinese summary, tags avg',(catalog.plugins.reduce((a,p)=>a+p.tags.length,0)/catalog.plugins.length).toFixed(1))
