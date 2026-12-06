import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const ROOT='/mnt/d/Projects/dsh/plugins'
const OUT='/mnt/d/Projects/dsh/deepseek-community-hub/00-live/batch-2026-12-05'
const pre=JSON.parse(readFileSync(OUT+'/preflight.json','utf8'))
const active=pre.filter(r=>!r.archived&&r.d!=='dsh-wechat').map(r=>r.d)
let family={repos:[]}; try{family=JSON.parse(readFileSync(ROOT+'/dsh-kit/data/family.json','utf8'))}catch{}
const fam=new Map((family.repos||[]).map(r=>[r.name,r]))
const map={finance:'finance','安全':'security','公文':'office','集成':'integration','会话':'session','招投标':'tender',tender:'tender','观测':'observability',safety:'security','生态':'ecosystem','质量':'quality',research:'research','桌面':'desktop',construction:'construction',legal:'legal','外贸':'trade',data:'data',documents:'office','工程建设':'construction','研究':'research','developer-tools':'dev','法律':'legal',logistics:'logistics',esg:'esg',integration:'integration',trade:'trade','医疗':'medical',customs:'customs',tools:'dev',UX:'ux',workflow:'workflow',dev:'dev',quality:'quality',security:'security','治理':'governance'};
const allow=new Set(['finance','security','office','integration','session','tender','observability','ecosystem','quality','research','desktop','construction','legal','trade','data','dev','logistics','esg','medical','customs','ux','workflow','governance','compliance','other'])
const groups=[['tender',/tender|bid-|rfq|protest/i],['finance',/finops|einvoice|bankrec|ar-aging|ar-collection|ap-three|budget|invoice|payroll|travel-recon|settlement|payment|forecast/i],['research',/research|lit-|cite|manuscript|meta-analysis|statcheck|sr-|retraction|zotero|library|doc-anchor|repro|paper|essay|grant|irb|nsfc|claim/i],['office',/docx|pdf-|excel|table-|gongwen|translate|office|word|image-integrity/i],['legal',/legal|contract|lawcite|pleading|labor|evidence|preclaim/i],['compliance',/check$|-check|-qc$|audit|ledger|register|record|quality/i],['dev',/github|lsp|mcp|plugin|codemod|scaffold|test-|checkpoint|session|observe|budget|composer|output|permission|memory|memento|cert|security|skill|local-ai|autotier|auto-review|mask|fast|dida|draw|click|phone|reach|locator|catalog|kit/i]];
function groupOf(d,desc,f){ const c=(f?.categories||[]).find(x=>allow.has(x)); if(c) return c; const g=map[f?.group]; if(g&&allow.has(g)) return g; for(const [g2,re] of groups) if(re.test(d)||re.test(desc)) return g2; return 'other' }
function display(d,f){ if(f?.displayName) return f.displayName; let s=d.replace(/^dsh-/,'').replace(/-/g,' '); return s.replace(/\b\w/g,c=>c.toUpperCase()) }
function countTools(dir){ let n=0; const walk=(x)=>{ let es=[]; try{es=readdirSync(x,{withFileTypes:true})}catch{return}; for(const f of es){ if(f.name==='node_modules'||f.name==='.git')continue; const q=x+'/'+f.name; if(f.isDirectory())walk(q); else if(/\.(ts|mts|js|mjs)$/.test(f.name)){ let s='';try{s=readFileSync(q,'utf8')}catch{continue}; n+=(s.match(/defineTool\(|registerTool\(|tools\.register\(/g)||[]).length } } }; walk(dir+'/src'); return n }
const plugins=[]
for(const d of active){ const dir=ROOT+'/'+d; let p={}; try{p=JSON.parse(readFileSync(dir+'/package.json','utf8'))}catch{continue} const f=fam.get(d);
 const desc=(p.description||'').replace(/\s+/g,' ').trim(); const group=groupOf(d,desc,f);
 const zhRaw=desc.match(/[\u4e00-\u9fff]/)?desc.slice(0,80):''; const zh=zhRaw||(f?.displayNameZh?`${f.displayNameZh}（${f.group||group}）`:'');
 const tools=countTools(dir); let readme=0; try{readme=readFileSync(dir+'/README.md','utf8').split('\n').length}catch{}
 const kw=(p.keywords||[]).filter(k=>/^dsh-plugin$|^deepseek-harness$/.test(k)===false).slice(0,6);
 let updatedAt=''; try{updatedAt=execFileSync('git',['log','-1','--format=%cI'],{cwd:dir}).toString().trim()}catch{}
 plugins.push({id:d,repo:'PerryLink/'+d,npmName:p.name||d,displayName:{zh:f?.displayNameZh||display(d,f),en:f?.displayName||display(d,f)},summary_en:desc.slice(0,200),summary_zh:zh,tags:[...new Set([group,...((f?.categories)||[]),...(f?.group?[f.group]:[]),...kw])],group,groupLabel:f?.group||'',aliases:[...(f?.displayNameZh?[f.displayNameZh]:[]),...(f?.displayName?[f.displayName]:[])],status:f?.status||'active',install:`dsh plugin --profile web add ${p.name||d}`,tools,readmeLines:readme,updatedAt})
}
plugins.sort((a,b)=>a.group.localeCompare(b.group)||a.id.localeCompare(b.id))
const out={schema:'dsh-catalog/1',generatedAt:new Date().toISOString(),count:plugins.length,plugins}
const text=JSON.stringify(out,null,2)+'\n'
writeFileSync(ROOT+'/dsh-kit/data/catalog.json',text); try{writeFileSync(ROOT+'/dsh-plugin-portal/data/catalog.json',text)}catch{}
const gc={}; for(const p of plugins)gc[p.group]=(gc[p.group]||0)+1;
console.log('wrote',plugins.length,'groups',JSON.stringify(gc),'tools',plugins.reduce((a,b)=>a+b.tools,0),'noSummaryZh',plugins.filter(p=>!p.summary_zh).length)