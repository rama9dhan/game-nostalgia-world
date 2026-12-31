import {parseAst} from 'rollup/parseAst'
import fs from 'node:fs'
let count=0,issues=0
for(const f of fs.readdirSync('src',{recursive:true})){
 if(!f.endsWith('.js'))continue
 const src=fs.readFileSync('src/'+f,'utf8')
 const walk=(n,p,scope,hot=false)=>{
 if(!n?.type)return
 if(/Function/.test(n.type)){
   const k=n.id?.name||p.key?.name||p.id?.name||p.left?.property?.name||'anon'
   if(/^(?:tick|animate|frame|update|draw|step|render|apply|move|loop|paintFrame|sync)$/.test(k)){count++;hot=true}
   scope=scope+'.'+k
 }
 if(hot&&n.type==='NewExpression'&&/Vector[234]|Matrix[34]|Color|Quaternion|Euler/.test(n.callee.name||n.callee.property?.name)){
   console.log(f,src.slice(0,n.start).split('\n').length,scope,src.slice(n.start,Math.min(n.start+40,n.end)));issues++
 }
 for(let v of Object.values(n))if(Array.isArray(v))v.forEach(c=>walk(c,n,scope,hot));else if(v?.type)walk(v,n,scope,hot)
 }
 walk(parseAst(src),null,'')
}
console.log(count,'frame functions',issues,'math constructors')


if(issues)process.exitCode=1
