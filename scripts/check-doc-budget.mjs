import { readFileSync, readdirSync } from 'node:fs'
const ROOT='/mnt/d/Projects/dsh/plugins'
const OUT='/mnt/d/Projects/dsh/deepseek-community-hub/00-live/batch-2026-12-05'
const pre=JSON.parse(readFileSync(OUT+'/preflight.json','utf8'))
const active=pre.filter(r=>!r.archived&&r.d!=='dsh-wechat').map(r=>r.d)
let readmes=0,bytes=0,workflows=0,long=[]
for(const d of active){ const dir=ROOT+'/'+d; let fs=[]; try{fs=readdirSync(dir)}catch{continue}
 const rs=fs.filter(f=>/^README.*\.md$/.test(f)); readmes+=rs.length
 for(const f of rs){ try{const s=readFileSync(dir+'/'+f,'utf8'); bytes+=Buffer.byteLength(s); if(f==='README.md'&&s.split('\n').length>120)long.push([d,s.split('\n').length])}catch{} }
 try{workflows+=readdirSync(dir+'/.github/workflows').filter(f=>/\.ya?ml$/.test(f)).length}catch{} }
long.sort((a,b)=>b[1]-a[1]); console.log(JSON.stringify({active:active.length,readmes,bytes,workflows,over120:long.length,top:long.slice(0,10)}))
if(process.argv.includes('--fail')&&long.length>50)process.exit(1)