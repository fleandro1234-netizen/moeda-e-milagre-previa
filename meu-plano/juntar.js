// A mesma conta em dois aparelhos: junta o que cada um fez desde a última versão que os dois conheciam.
// base: a versão comum; mine: a deste aparelho; theirs: a que o outro já gravou no servidor.
// Lançamento novo fica sempre. O que só um mudou vale como ele deixou. O mesmo campo mudado nos dois fica como neste
// aparelho, que gravou por último, e o nome sai em `notes` para a tela avisar.
// Excluído em um e alterado pela pessoa no outro: continua. O que o aplicativo lança sozinho nunca entra duas vezes.
// Uma dívida e os pagamentos dela são uma coisa só: se os dois mexeram de jeitos que não se somam, fica a versão inteira de
// um deles, e o dinheiro que a pessoa anotou no outro continua em Despesas, solto.
function joinAccounts(base,mine,theirs){
 const notes=new Set(),mapBy=(list,key)=>new Map((list||[]).map(x=>[key(x),x])),own=(o,k)=>o!=null&&Object.hasOwn(o,k)?o[k]:undefined
 base=copy(base||{});mine=copy(mine);theirs=copy(theirs)
 const docs=[base,mine,theirs],lists=['items','plans','cards','bills','owed','bin','forecast','legacy']
 for(const d of docs)for(const k of lists)d[k]??=[]
 // cadastro antigo, ainda sem identificador: não dá para saber o que é o mesmo lançamento
 for(const d of docs)for(const x of d.items)if(x[8]?.id==null)throw Error('sem identificador')
 // cadastro anterior à regra única do cartão: cada aparelho converteu do seu jeito
 if(!base.cardRule&&base.items.length)throw Error('cadastro antigo')

 // 1. Nomes: o que um aparelho renomeou vale nos três, para a troca de nome não parecer edição de cada lançamento.
 const inside=(d,fn)=>{const kept=state;state=d;try{fn()}finally{state=kept}}
 // Categoria principal renomeada em um: as subcategorias que o outro criou ou renomeou nela vão junto.
 for(const [from,other] of [[theirs,mine],[mine,theirs]])for(const k of [5,6,7])for(const old of (base.labels?.[k]||[]).filter(n=>rootOf(n)===n&&!from.labels[k].includes(n)&&other.labels[k].includes(n))){
  const to=from.categoryMoves?.[k]?.['@'+old],there=n=>to+n.slice(old.length);if(!to||base.labels[k].includes(to)||!from.labels[k].includes(to))continue
  for(const d of [other,base]){
   const move=d.labels[k].filter(n=>n===old||n.startsWith(old+sep))
   for(const n of move)inside(d,()=>moveLabel(k,n,there(n)))
   d.labels[k]=[...new Set(d.labels[k].map(n=>move.includes(n)?there(n):n))]
   const moves=d.categoryMoves?.[k]||{};for(const key of Object.keys(moves))if(key.startsWith('@'+old+sep))moves['@'+there(key.slice(1))]??=moves[key]
  }
 }
 // A mesma categoria renomeada nos dois para nomes diferentes: vale o deste aparelho, com aviso. Excluída em um e renomeada no
 // outro: continua com o nome novo, com aviso.
 for(const k of [5,6,7])for(const old of (base.labels?.[k]||[]).filter(n=>!mine.labels[k].includes(n)&&!theirs.labels[k].includes(n))){
  const [m,t]=[mine,theirs].map(d=>d.categoryMoves?.[k]?.['@'+old]),had=n=>base.labels[k].includes(n)
  if(!m||!t||m===t||m.toLocaleLowerCase()===t.toLocaleLowerCase())continue
  notes.add(had(m)&&!had(t)?t:m)
  if(had(t)&&!had(m)){inside(base,()=>moveLabel(k,old,t));base.labels[k]=base.labels[k].filter(n=>n!==old)}
  if(had(m)||had(t))continue
  const move=theirs.labels[k].filter(n=>n===t||n.startsWith(t+sep)),to=n=>m+n.slice(t.length)
  for(const n of move)inside(theirs,()=>moveLabel(k,n,to(n)))
  theirs.labels[k]=[...new Set(theirs.labels[k].map(n=>move.includes(n)?to(n):n))]
 }
 for(const [from,others] of [[mine,[base,theirs]],[theirs,[base,mine]]])for(const k of [5,6,7]){
  const had=base.labels?.[k]||[],now=from.labels[k]
  for(const old of had.filter(n=>!now.includes(n))){
   const to=from.categoryMoves?.[k]?.['@'+old]
   if(to)for(const d of others)if(d.labels?.[k]){inside(d,()=>moveLabel(k,old,to));d.labels[k]=[...new Set(d.labels[k].map(n=>n===old?to:n))]}
  }
 }
 // Cartões: durante a junção cada compra aponta para o identificador do cartão, porque o nome pode ter mudado de dono.
 // O nome volta no fim, e dois cartões nunca ficam com o mesmo.
 const known=new Set(base.cards.map(c=>c.id)),token=id=>'\u0000'+id,cardNames=docs.map(d=>new Map(d.cards.map(c=>[c.id,c.n]))),twins=new Map()
 for(const c of mine.cards)if(!known.has(c.id)){
  const twin=theirs.cards.find(t=>!known.has(t.id)&&t.id!==c.id&&merchant(t.n)===merchant(c.n))
  if(twin){
   twins.set(c.id,twin.id);if(twin.close!==c.close||twin.due!==c.due||!!twin.archived!==!!c.archived)notes.add(twin.n)
   // excluído em um e em uso no outro: continua
   if(!c.archived)twin.archived=false
  }
 }
 function binCards(e,to){for(const ch of e.changes||[])for(const x of [ch.a,ch.b])if(x){if(ch.k==='items'&&x[7])x[7]=to(x[7]);if((ch.k==='plans'||ch.k==='bills')&&x.card)x.card=to(x.card)}}
 for(const d of docs){
  const ids=new Map();for(const c of [...d.cards,...base.cards])if(!ids.has(c.n))ids.set(c.n,token(twins.get(c.id)??c.id))
  const to=n=>ids.get(n)??n
  d.items.forEach(x=>{if(x[7])x[7]=to(x[7])});for(const x of [...d.plans,...d.bills])if(x.card)x.card=to(x.card)
  // o que foi para a Lixeira agora também segue o cartão dele
  const here=new Map(d.cards.map(c=>[c.n,ids.get(c.n)]))
  if(d!==base)for(const e of d.bin)if(!base.bin.some(b=>b.at===e.at&&b.title===e.title))binCards(e,n=>here.get(n)??n)
  if(d===mine)d.cards=d.cards.filter(c=>!twins.has(c.id))
  d.cards.forEach(c=>{c.n=token(c.id)})
 }
 function nameCards(doc){
  const [nb,nm,nt]=cardNames,final=new Map(),taken=new Set()
  const pick=id=>{const b=nb.get(id),m=nm.get(id),t=nt.get(id);return b===undefined?{n:t??m,rank:t===undefined?3:2}:m!==undefined&&m!==b?{n:m,rank:3}:t!==undefined&&t!==b?{n:t,rank:2}:{n:b,rank:1}}
  const list=doc.cards.map(c=>({c,...pick(c.id)}))
  for(const {c,n} of [...list].sort((a,b)=>a.rank-b.rank)){
   let name=n;for(let k=2;taken.has(merchant(name));k++)name=n+' '+k
   if(name!==n){notes.add(n);notes.add(name)}
   const [b,m,t]=[nb,nm,nt].map(x=>x.get(c.id));if(b!==undefined&&m!==undefined&&t!==undefined&&m!==b&&t!==b&&m!==t)notes.add(name)
   taken.add(merchant(name));final.set(token(c.id),name);c.n=name
  }
  // compra de cartão que já não está na lista: fica com o nome que tinha
  for(const m of [nt,nm,nb])for(const [id,n] of m)if(!final.has(token(id)))final.set(token(id),n)
  const to=n=>final.get(n)??n
  doc.items.forEach(x=>{if(x[7])x[7]=to(x[7])});for(const x of [...doc.plans,...doc.bills])if(x.card)x.card=to(x.card)
  for(const e of doc.bin)binCards(e,to)
  return n=>typeof n==='string'?n.replace(/\u0000[A-Za-z0-9_-]+/g,to):n
 }

 // a mesma categoria escrita com maiúscula diferente: vale a escrita do outro aparelho, também na raiz da subcategoria
 {const low=s=>s.toLocaleLowerCase()
  for(const k of [5,6,7])for(const n of [...mine.labels[k]].sort((a,b)=>a.length-b.length)){
   if(theirs.labels[k].includes(n))continue
   const root=rootOf(n),there=theirs.labels[k].find(o=>low(o)===low(n)),other=theirs.labels[k].find(o=>o!==root&&low(o)===low(root))
   const to=there||(root!==n&&other?other+n.slice(root.length):null)
   if(!to||to===n)continue
   inside(mine,()=>moveLabel(k,n,to));mine.labels[k]=[...new Set(mine.labels[k].map(x=>x===n?to:x))]
  }}

 // 2. Números: dívida e fatura criadas nos dois aparelhos com o mesmo número são coisas diferentes, ou a mesma com dois números.
 const everyone=(d,fn)=>{
  const each=(k,x)=>x&&fn(k,x)
  for(const k of ['items','plans','bills','owed'])d[k].forEach(x=>each(k,x))
  for(const b of d.bin)for(const c of b.changes||[]){each(c.k,c.a);each(c.k,c.b)}
 }
 const planIds=new Set(base.plans.map(p=>p.id)),used=new Set([...base.plans,...theirs.plans].map(p=>p.id))
 // número já usado e excluído em um dos dois também não volta a servir
 for(const d of [base,theirs])everyone(d,(k,x)=>{if(k==='plans')used.add(x.id)})
 const wasPlan=new Set(planIds);everyone(base,(k,x)=>{if(k==='plans')wasPlan.add(x.id)})
 let counter=Math.max(base.counter||0,mine.counter||0,theirs.counter||0)
 const fresh=new Map()
 everyone(mine,(k,x)=>{if(k==='plans'&&!wasPlan.has(x.id)&&used.has(x.id)&&!fresh.has(x.id))fresh.set(x.id,++counter)})
 if(fresh.size){
  const id=v=>fresh.get(v)??v,key=v=>{const at=typeof v==='string'?v.lastIndexOf('-'):-1;if(at<0)return v;const n=v.slice(0,at),hit=[...fresh].find(([a])=>String(a)===n);return hit?hit[1]+v.slice(at):v}
  everyone(mine,(k,x)=>{
   if(k==='items'){x[6]=key(x[6]);if(x[8]?.planId!=null)x[8].planId=id(x[8].planId)}
   if(k==='plans'){x.id=id(x.id);if(x.quit)x.quit=key(x.quit)}
   if(k==='owed'&&x.closed!=null)x.closed=id(x.closed)
  })
 }
 const oldBills=new Set(base.bills.map(b=>b.id)),sameBill=new Map()
 for(const b of mine.bills)if(!oldBills.has(b.id)){const t=theirs.bills.find(t=>!oldBills.has(t.id)&&t.id!==b.id&&t.card===b.card&&t.date===b.date);if(t)sameBill.set(b.id,t.id)}
 if(sameBill.size){
  mine.bills=mine.bills.filter(b=>!sameBill.has(b.id))
  everyone(mine,(k,x)=>{
   if(k==='items'&&sameBill.has(x[8]?.bill))x[8].bill=sameBill.get(x[8].bill)
   if(k==='plans'&&sameBill.has(x.bill))x.bill=sameBill.get(x.bill)
   if(k==='bills'&&sameBill.has(x.prior))x.prior=sameBill.get(x.prior)
  })
 }

 // 3. Vencimentos que entraram sozinhos: saem dos dois lados, e a conferência (postDue) lança de novo depois de juntar, uma vez só
 // e já vendo o que a pessoa anotou no outro aparelho. Se ela mexeu no que entrou (excluiu, por exemplo), aquilo é escolha dela e fica.
 const planOf=x=>typeof x[6]==='string'?x[6].slice(0,x[6].lastIndexOf('-')):null
 const itemIds=new Set(base.items.map(x=>x[8].id)),money3=d=>JSON.stringify([d.items,d.plans,d.owed])
 function calmDue(d){
  const back=copy(d),day=s=>new Date(Date.parse(s+'T12:00Z')-864e5).toISOString().slice(0,10),days=[]
  const posted=(d,x)=>x[8].auto&&!itemIds.has(x[8].id)&&!x[8].buy
  for(const p of back.plans){const b=base.plans.find(b=>b.id===p.id);if(b?.auto&&p.auto>b.auto){days.push(day(p.auto));p.auto=b.auto}}
  back.items=back.items.filter(x=>!posted(back,x))
  for(const o of back.owed){
   const b=base.owed.find(b=>b.id===o.id),l=o.log.at(-1)
   if(!b||!l.auto||b.log.some(x=>x.id===l.id)||!l.was?.date||l.date>today)continue   // venceu no outro, e aqui a data ainda não chegou
   o.log.pop();o.date=l.was.date;days.push(l.date);back.items=back.items.filter(x=>x[8].from!==l.id)
  }
  if(!days.length)return
  const again=copy(back),kept=today
  try{today=days.sort().at(-1);inside(again,()=>postDue())}finally{today=kept}
  const auto=(d,p)=>d.items.filter(x=>posted(d,x)&&planOf(x)===String(p.id)).map(x=>JSON.stringify([...x.slice(0,8)])).sort().join()
  for(const p of back.plans){
   const now=d.plans.find(q=>q.id===p.id)
   if(auto(d,p)===auto(again,p))continue
   p.auto=now.auto;back.items.push(...d.items.filter(x=>posted(d,x)&&planOf(x)===String(p.id)))
  }
  for(const o of back.owed){
   const now=d.owed.find(q=>q.id===o.id);if(now.log.length===o.log.length)continue
   const line=now.log.at(-1),own=d.items.find(x=>x[8].from===line.id),same3=again.items.find(x=>x[8].from!=null&&x[8].from===again.owed.find(q=>q.id===o.id).log.at(-1).id)
   if(own&&same3&&same(own.slice(0,8),same3.slice(0,8)))continue
   Object.assign(o,copy(now));if(!now.date)delete o.date
   if(own)back.items.push(own)
  }
  // parcela sem cadastro na lista (excluído depois): fica como estava
  back.items.push(...d.items.filter(x=>posted(d,x)&&!d.plans.some(p=>String(p.id)===planOf(x))))
  const order=new Map(d.items.map((x,i)=>[x[8].id,i]));back.items.sort((a,b)=>order.get(a[8].id)-order.get(b[8].id))
  Object.assign(d,{items:back.items,plans:back.plans,owed:back.owed})
 }
 if(money3(mine)!==money3(base)&&money3(theirs)!==money3(base)){calmDue(mine);calmDue(theirs)}

 // 4. Registro a registro, campo a campo. Campos que só fazem sentido juntos andam em grupo.
 const flat=(x,group,skip=[])=>{const out={};for(const [k,v] of Object.entries(x))if(!skip.includes(k)&&v!==undefined&&v!==null){const g=group(k);(out[g]??={})[k]=v}return out}
 function fields(b,m,t,group,name,skip){
  const [fb,fm,ft]=[b,m,t].map(x=>flat(x,group,skip)),out={}
  for(const g of new Set([...Object.keys(ft),...Object.keys(fm),...Object.keys(fb)])){
   const [vb,vm,vt]=[fb,fm,ft].map(f=>own(f,g)),mineSame=equal(vm,vb),theirsSame=equal(vt,vb)
   if(!mineSame&&!theirsSame&&!equal(vm,vt))notes.add(name)
   Object.assign(out,mineSame?vt:vm)
  }
  for(const k of skip||[]){const v=own(t,k)??own(m,k);if(v!=null)out[k]=v}
  return out
 }
 const sorted=v=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])])):v
 const equal=(a,b)=>JSON.stringify(sorted(a??null))===JSON.stringify(sorted(b??null))
 // both(b,m,t): os dois mudaram. plain(x): o registro sem o que o aplicativo mexe sozinho, só para comparar.
 function records(b,m,t,key,both,plain=x=>x,name=()=>null){
  const [mb,mm,mt]=[b,m,t].map(l=>mapBy(l,key)),out=[]
  const quiet=(x,y)=>equal(plain(x),plain(y))
  const pick=k=>{
   const vb=mb.get(k),vm=mm.get(k),vt=mt.get(k)
   if(vm&&vt)return equal(vm,vt)||equal(vm,vb)?vt:equal(vt,vb)?vm:both(vb||{},vm,vt)
   if(!vb)return vm||vt
   const left=vm||vt
   if(!left||quiet(left,vb))return null
   if(name(left))notes.add(name(left))
   return left
  }
  for(const k of mt.keys()){const v=pick(k);if(v)out.push([k,v])}
  // o que só este aparelho tem entra depois do vizinho de antes e do que o outro acrescentou ali: a ordem da lista não muda
  let before=null
  for(const k of mm.keys()){
   if(!mt.has(k)){const v=pick(k);if(v){let at=before===null?0:out.findIndex(([o])=>o===before)+1;while(at<out.length&&!mb.has(out[at][0]))at++;out.splice(at,0,[k,v])}}
   if(out.some(([o])=>o===k))before=k
  }
  return out.map(([,v])=>v)
 }
 const counted=(list,key)=>{const seen=new Map();return list.map(x=>{const k=key(x),n=seen.get(k)||0;seen.set(k,n+1);return {k:k+'|'+n,x}})}
 const loose=(b,m,t,key,name)=>records(counted(b||[],key),counted(m||[],key),counted(t||[],key),x=>x.k,(x,y)=>{if(name)notes.add(name(y.x));return y},undefined,name?x=>name(x.x):undefined).map(o=>o.x)
 const texts=(b,m,t)=>loose(b,m,t,x=>JSON.stringify(x))
 const single=(b,m,t,name)=>{if(equal(m,b))return t;if(!equal(t,b)&&!equal(m,t)&&name)notes.add(name);return m}
 const dict=(b,m,t,name)=>{const out={};for(const k of new Set([...Object.keys(t||{}),...Object.keys(m||{})])){const v=single(own(b,k),own(m,k),own(t,k),name);if(v!==undefined)out[k]=v}return out}

 // Lançamento: valor e divisão juntos; data, forma, cartão, parcela e vínculos juntos; nome e categoria soltos.
 // A compra parcelada é uma coisa só: as linhas dela entram e saem juntas.
 const wide=x=>({...Object.fromEntries(x.slice(0,8).map((v,i)=>['#'+i,v])),...x[8]}),narrow=o=>{const x=Array.from({length:8},(_,i)=>o['#'+i]??null),m={};for(const k in o)if(k[0]!=='#')m[k]=o[k];x[8]=m;return x}
 const itemGroup=k=>k==='#1'||k==='parts'?'value':k==='#0'||k==='#4'||k==='originalDescription'?k:k==='payGroup'||k==='payBatch'?'pay':'when'
 const units=list=>{const out=new Map();for(const x of list){const k=x[8].buy?'buy '+x[8].buy:'id '+x[8].id;out.has(k)?out.get(k).push(x):out.set(k,[x])}return [...out].map(([k,xs])=>({k,xs}))}
 const calm=u=>u.xs.map(x=>{const o=wide(x);delete o.bill;delete o.manual;return o})
 const called=x=>x[0]
 let items=records(units(base.items),units(mine.items),units(theirs.items),u=>u.k,(b,m,t)=>{
  const n=m.xs.length
  if(b.xs&&n>1&&t.xs.length===n&&b.xs.length===n&&[m,t,b].every(u=>u.xs.every((x,i)=>x[8].part===i+1))){
   // as mesmas parcelas nos dois: junta parcela a parcela; o número de cada uma fica o do outro aparelho
   return {k:m.k,xs:m.xs.map((x,i)=>{const [vb,vm,vt]=[b.xs[i],x,t.xs[i]].map(wide);vb.id=vm.id=vt.id
    // a edição refaz as parcelas sem o vínculo com a fatura já fechada: ele continua se data, cartão e valor não mudaram
    if(vm.bill==null&&vt.bill!=null&&['#1','#3','#5','#7'].every(k=>equal(vm[k],vb[k]))){vm.bill=vb.bill=vt.bill;vm.manual=vb.manual=vt.manual}
    return narrow(fields(vb,vm,vt,itemGroup,called(x)))})}
  }
  if(n>1||t.xs.length>1||!b.xs){
   if(equal(calm(m),b.xs?calm(b):null))return t
   if(!(b.xs&&equal(calm(t),calm(b))))notes.add(called(m.xs[0]))
   return m
  }
  return {k:m.k,xs:[narrow(fields(wide(b.xs[0]),wide(m.xs[0]),wide(t.xs[0]),itemGroup,called(m.xs[0])))]}
 },calm,u=>called(u.xs[0])).flatMap(u=>u.xs)
 // compra que virou parcelada em um aparelho e mudou no outro: o mesmo lançamento não fica em duas compras
 {const seen=new Map();for(const x of [...items].sort((a,b)=>(b[8].buy?1:0)-(a[8].buy?1:0)))if(!seen.has(x[8].id))seen.set(x[8].id,x)
  items=items.filter(x=>seen.get(x[8].id)===x)
  const whole=new Set(items.filter(x=>x[8].buy&&x[8].part===1).map(x=>x[8].buy)),complete=new Set([...mine.items,...theirs.items].filter(x=>x[8].buy&&x[8].part===1).map(x=>x[8].buy))
  items=items.filter(x=>!x[8].buy||whole.has(x[8].buy)||!complete.has(x[8].buy))}

 // Dívidas: cada bloco é o cadastro, o acordo que nasceu dele e os pagamentos.
 const root=new Map(),find=k=>{while(root.has(k)&&root.get(k)!==k)k=root.get(k);return k},link=(a,b)=>{root.set(find(a),find(b))}
 for(const d of docs)for(const o of d.owed)if(o.closed!=null)link('p'+o.closed,'o'+o.id)
 const lineOf=new Map();for(const d of docs)for(const o of d.owed)for(const l of o.log)lineOf.set(l.id,'o'+o.id)
 const isPlan=new Set(docs.flatMap(d=>d.plans.map(p=>String(p.id)))),isOwed=new Set(docs.flatMap(d=>d.owed.map(o=>o.id)))
 const blockOf=x=>{
  if(x[8].buy)return null
  const p=planOf(x)??(x[8].planId!=null?String(x[8].planId):null)
  if(p!=null&&isPlan.has(p))return find('p'+p)
  if(lineOf.has(x[8].from))return find(lineOf.get(x[8].from))
  return x[8].debt!=null&&isOwed.has(x[8].debt)?find('o'+x[8].debt):null
 }
 const blockById=new Map();for(const d of docs)for(const x of d.items){const k=blockOf(x);if(k&&!blockById.has(x[8].id))blockById.set(x[8].id,k)}
 const blocks=new Set(docs.flatMap(d=>[...d.plans.map(p=>find('p'+p.id)),...d.owed.map(o=>find('o'+o.id))]))
 const verdict=new Map()   // bloco -> 'mine', 'theirs' ou 'both'
 const part=(d,k)=>({plans:d.plans.filter(p=>find('p'+p.id)===k),owed:d.owed.filter(o=>find('o'+o.id)===k),items:d.items.filter(x=>blockById.get(x[8].id)===k)})
 const bare=c=>({plans:c.plans.map(p=>({...p})).sort((a,b)=>a.id-b.id),owed:[...c.owed].sort((a,b)=>a.id<b.id?-1:1),items:c.items.map(x=>{const o=wide(x);delete o.bill;delete o.manual;return o}).sort((a,b)=>a.id<b.id?-1:1)})
 for(const k of blocks){
  const [B,M,T]=docs.map(d=>part(d,k)),[b,m,t]=[B,M,T].map(bare),title=(M.owed[0]||M.plans[0]||T.owed[0]||T.plans[0])?.n
  if(equal(m,b)||equal(m,t)){verdict.set(k,'theirs');continue}
  if(equal(t,b)){verdict.set(k,'mine');continue}
  const there=c=>c.plans.length+c.owed.length>0
  if(there(M)!==there(T)&&there(B)){verdict.set(k,there(M)?'mine':'theirs');notes.add(title);continue}
  // só acrescentaram pagamentos, sem mexer no cadastro nem desfazer nada: as duas partes se somam. As anotações são comparadas pelo
  // identificador: uma junção anterior pode ter posto outra no meio, ou diminuído ou tirado o vencimento que entrou sozinho.
  const form=o=>{const {log,date,unknown,...rest}=o;return rest},fixed=l=>[l.date,l.paid||0,l.more||0,!!l.auto,!!l.deal]
  const kept=(l,i,log)=>{const x=log.find(x=>x.id===l.id);return i===0?log[0].id===l.id&&log[0].v===l.v:l.auto?!x||x.auto&&x.date===l.date:!!x&&equal(fixed(x),fixed(l))}
  const gone=(c,x)=>c.owed.some((o,i)=>b.owed[i].log.some(l=>l.auto&&l.id===x.from)&&!o.log.some(l=>l.id===x.from))
  const adds=c=>equal(c.plans,b.plans)&&equal(c.owed.map(form),b.owed.map(form))&&c.owed.every((o,i)=>b.owed[i].log.every((l,j)=>kept(l,j,o.log)))&&b.items.every(x=>c.items.some(y=>y.id===x.id)||gone(c,x))
  if(adds(m)&&adds(t)){verdict.set(k,'both');continue}
  const quit=c=>c.plans.some(p=>p.quit&&!b.plans.some(q=>q.id===p.id&&q.quit===p.quit))
  verdict.set(k,quit(T)&&!quit(M)?'theirs':'mine');notes.add(title)
 }
 const from={mine,theirs},plans=[],owed=[]
 const inBlock=(kind,x)=>find((kind==='plans'?'p':'o')+x.id)
 for(const [kind,out] of [['plans',plans],['owed',owed]]){
  for(const x of theirs[kind])if(verdict.get(inBlock(kind,x))!=='mine')out.push(x)
  for(const x of mine[kind])if(verdict.get(inBlock(kind,x))==='mine')out.push(x)
  const order=new Map([...theirs[kind],...mine[kind]].map((x,i)=>[x.id,i]));out.sort((a,b)=>order.get(a.id)-order.get(b.id))
 }
 for(const o of owed)if(verdict.get(inBlock('owed',o))==='both'){
  // pagou nos dois aparelhos: o saldo desconta os dois. Valor digitado como novo saldo, ou quitação com desconto, vale como está.
  const m=mine.owed.find(x=>x.id===o.id),b=base.owed.find(x=>x.id===o.id),theirDate=o.date,trace=log=>JSON.stringify(log.map(l=>[l.id,l.v,l.paid||0]))
  if(trace(m.log)===trace(b.log)){if(!equal(m.date,b.date)&&equal(o.date,b.date)){if(m.date)o.date=m.date;else delete o.date};continue}
  if(trace(o.log)===trace(b.log)){
   Object.assign(o,copy(m));if(!m.date)delete o.date;if(!m.unknown)delete o.unknown
   if(m.date&&theirDate&&equal(m.date,b.date))o.date=theirDate
   continue
  }
  // digitado: o saldo da anotação não é a conta da anterior
  const had=new Map(b.log.map(l=>[l.id,l])),entry=log=>{let prior=log[0].v;return log.slice(1).map(l=>{const sum=round(prior+(l.more||0)-(l.paid||0)),typed=!had.has(l.id)&&!!b.unknown||l.v!==sum&&!(l.v===0&&sum<0);prior=l.v;return {l:copy(l),typed}})}
  const there=entry(o.log),now=entry(m.log),inThere=new Map(there.map(e=>[e.l.id,e])),inNow=new Map(now.map(e=>[e.l.id,e])),both=id=>inThere.has(id)&&inNow.has(id)
  // vencimento que uma junção anterior já tirou por estar pago não volta
  const out=id=>had.has(id)&&!both(id)
  // na ordem das datas, sem trocar a ordem de cada aparelho; no mesmo dia, o que a pessoa anotou vem antes do que entrou sozinho
  let rows=[]
  {const x=there.filter(e=>!out(e.l.id)),y=now.filter(e=>!out(e.l.id)),done=new Set(),put=e=>{if(!done.has(e.l.id)){done.add(e.l.id);rows.push(e)}}
   while(x.length||y.length){
    const [p,q]=[x[0],y[0]]
    if(p&&done.has(p.l.id)){x.shift();continue}
    if(q&&done.has(q.l.id)){y.shift();continue}
    if(!q)put(x.shift());else if(!p)put(y.shift())
    else if(p.l.id===q.l.id){
     // o vencimento diminuído em um dos dois fica diminuído
     const paid=e=>e.l.paid||0,was=had.get(p.l.id)?.paid||0;if(p.l.auto)p.l.paid=had.has(p.l.id)&&paid(q)!==was&&paid(p)===was?paid(q):had.has(p.l.id)&&paid(q)===was?paid(p):Math.min(paid(p),paid(q))
     p.typed=p.typed&&q.typed;y.shift();put(x.shift())
    }
    else if(both(p.l.id)&&!both(q.l.id))put(y.shift())
    else if(both(q.l.id)&&!both(p.l.id))put(x.shift())
    else put(q.l.date<p.l.date||q.l.date===p.l.date&&p.l.auto&&!q.l.auto?y.shift():x.shift())
   }}
  // valor corrigido em um aparelho, sem saber que o outro já tinha quitado: a quitação vem por último, e a dívida não reabre
  {const fresh=e=>!had.has(e.l.id)&&!e.l.auto&&!e.l.deal,at=rows.findIndex(e=>fresh(e)&&e.l.paid&&e.l.v===0),late=at<0?[]:rows.slice(at+1).filter(e=>fresh(e)&&!e.l.paid&&!e.l.more)
   if(late.length){rows=rows.filter(e=>!late.includes(e));rows.splice(at,0,...late)}}
  // o vencimento que entrou sozinho paga só o que ainda faltava: desconta o que a pessoa já tinha pago no outro aparelho
  for(;;){
   let v=o.log[0].v,over=0
   for(const e of rows){
    if(e.l.auto&&!e.typed)e.l.paid=Math.min(e.l.paid,round(v+(e.l.more||0)))
    const free=round(v+(e.l.more||0)-(e.l.paid||0));if(!e.typed){if(free<0)over=round(over-free);e.l.v=Math.max(0,free)}v=e.l.v
   }
   const auto=over&&rows.find(e=>e.l.auto&&e.l.paid);if(!auto)break
   auto.l.paid=round(auto.l.paid-Math.min(over,auto.l.paid))
  }
  rows=rows.filter(e=>!e.l.auto||e.l.paid)
  // a despesa do vencimento acompanha a anotação dele
  const sole=new Map(rows.filter(e=>e.l.auto).map(e=>[e.l.id,e.l.paid])),autos=new Set([...there,...now].filter(e=>e.l.auto).map(e=>e.l.id))
  items=items.flatMap(x=>{const id=x[8].from;if(!autos.has(id))return [x];if(!sole.has(id))return [];if(x[1]===sole.get(id))return [x];const y=copy(x);y[1]=sole.get(id);delete y[8].parts;return [y]})
  o.log=[o.log[0],...rows.map(e=>e.l)]
  const left=o.log.at(-1).v
  if(left===0)delete o.date;else o.date=(m.date&&!equal(m.date,b.date)?m.date:o.date)||m.date||b.date||[...there,...now].map(e=>e.l.was?.date).filter(Boolean).at(-1)
  if(!o.date)delete o.date
  notes.add(o.n)
 }
 // despesa de vencimento que saiu do histórico sai junto
 {const autos=new Map();for(const d of docs)for(const o of d.owed)for(const l of o.log)if(l.auto)autos.set(l.id,o.id)
  items=items.filter(x=>{const id=autos.get(x[8].from),o=id&&owed.find(o=>o.id===id);return !o||verdict.get(inBlock('owed',o))!=='both'||o.log.some(l=>l.id===x[8].from)})}
 // pagamentos: seguem a versão que ficou; o que a pessoa anotou na outra continua, solto
 {const out=[],ids=new Set(items.map(x=>x[8].id))
  for(const x of items){
   const k=blockById.get(x[8].id),v=verdict.get(k);if(!v||v==='both'){out.push(x);continue}
   const own=from[v].items.find(y=>y[8].id===x[8].id);if(own)out.push(own)
   else if(!itemIds.has(x[8].id)&&!x[8].auto){
    // o vencimento que entrou sozinho no outro aparelho não é pagamento a mais
    if(docs.some(d=>d.owed.some(o=>o.log.some(l=>l.auto&&l.id===x[8].from))))continue
    // o mesmo pagamento anotado nos dois: mesma parcela ou quitação, mesmo valor
    if(x[6]&&from[v].items.some(y=>!itemIds.has(y[8].id)&&y[6]===x[6]&&y[1]===x[1]))continue
    const y=copy(x);y[6]=null;for(const n of ['linked','from','debt','planId'])delete y[8][n];y[8].settled=true;out.push(y)
   }
  }
  for(const [id,k] of blockById)if(!ids.has(id)){const v=verdict.get(k),own=v!=='both'&&from[v]?.items.find(y=>y[8].id===id);if(own)out.push(own)}
  items=out}
 // a mesma parcela paga nos dois: fica uma. Vale a anotada pela pessoa; depois, a que já existia; depois, a do outro aparelho.
 {const rank=x=>(x[8].auto?4:0)+(itemIds.has(x[8].id)?0:2)+(theirs.items.some(y=>y[8].id===x[8].id)?0:1),best=new Map()
  for(const x of items)if(x[6]&&!x[8].buy&&(!best.has(x[6])||rank(x)<rank(best.get(x[6]))))best.set(x[6],x)
  items=items.filter(x=>{
   if(!x[6]||x[8].buy||best.get(x[6])===x||itemIds.has(x[8].id)&&itemIds.has(best.get(x[6])[8].id))return true
   if(!x[8].auto)notes.add(x[0])
   if(!x[8].linked)return false
   x[6]=null;delete x[8].linked;x[8].settled=true;return true
  })}
 const planIdsLeft=new Set(plans.map(p=>p.id))
 // a exclusão de uma dívida que continuou não fica na Lixeira: ela não teria como voltar
 for(const d of [mine,theirs])d.bin=d.bin.filter(e=>base.bin.some(b=>b.at===e.at&&b.title===e.title)||!e.changes.some(c=>!c.b&&(c.k==='plans'&&planIdsLeft.has(c.a.id)||c.k==='owed'&&owed.some(o=>o.id===c.a.id))))
 // o mesmo holerite registrado nos dois: fica o do outro aparelho, a não ser que só o deste tenha ligado desconto a parcela
 {const isNew=x=>!itemIds.has(x[8].id),pay=d=>new Map(d.items.filter(x=>x[8].payBatch&&isNew(x)).map(x=>[x[8].payBatch,x[8].payGroup])),here=pay(mine),there=pay(theirs)
  for(const [batch,g] of here){
   const other=there.get(batch);if(!other||other===g)continue
   const links=(d,g)=>d.items.filter(x=>x[8].payGroup===g&&x[6]).length,drop=links(mine,g)>links(theirs,other)?other:g,lost=drop===g?mine:theirs
   const out=items.filter(x=>x[8].payGroup===drop&&isNew(x)),made=new Set(out.map(planOf).filter(Boolean))
   items=items.filter(x=>!out.includes(x)).map(x=>{if(x[8].payGroup!==drop)return x;const b=base.items.find(b=>b[8].id===x[8].id);return b||x})
   for(let i=plans.length;i--;)if(made.has(String(plans[i].id))&&!planIds.has(plans[i].id)&&lost.plans.some(p=>p.id===plans[i].id)&&!items.some(x=>planOf(x)===String(plans[i].id)))plans.splice(i,1)
  }}

 const billPlain=b=>({...b,total:0,paid:0,mode:0})
 const doc={}
 const special=new Set(['items','plans','owed','bills','cards','bin','forecast','legacy','labels','categoryMoves','rules','journey','reserves','counter','goal','goalName','saved','sources','ignored','lessons','catalog','name'])
 for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)]))if(!special.has(k)){const v=single(own(base,k),own(mine,k),own(theirs,k));if(v!==undefined)doc[k]=v}
 doc.name=single(base.name,mine.name,theirs.name,'seu nome')
 Object.assign(doc,{items,plans,owed,counter})
 doc.cards=records(base.cards,mine.cards,theirs.cards,c=>c.id,(b,m,t)=>fields(b,m,t,k=>k==='close'||k==='due'||k==='sample'?'days':k,m.n),undefined,c=>c.n)
 // cartão excluído em um aparelho e usado no outro: continua
 for(const n of new Set([...items.filter(x=>x[5]===cc&&x[7]).map(x=>x[7]),...plans.map(p=>p.card).filter(Boolean)]))if(!doc.cards.some(c=>c.n===n)){
  const c=[...mine.cards,...theirs.cards].find(c=>c.n===n)
  if(c&&base.cards.some(b=>b.id===c.id)){doc.cards.push(copy(c));notes.add(n)}
 }
 doc.bills=records(base.bills,mine.bills,theirs.bills,b=>b.id,(b,m,t)=>fields(b,m,t,k=>k,'Fatura · '+m.card),billPlain)
 doc.bin=records(base.bin,mine.bin,theirs.bin,b=>JSON.stringify([b.at,b.title,...b.changes.map(c=>[c.k,keyFor(c.k,c.a)])]),(b,m)=>m).sort((a,b)=>b.at-a.at)
 doc.forecast=loose(base.forecast,mine.forecast,theirs.forecast,f=>f.k+'|'+f.cat,f=>f.cat)
 doc.legacy=texts(base.legacy,mine.legacy,theirs.legacy)
 for(const k of ['sources','ignored'])if(mine[k]||theirs[k])doc[k]=texts(base[k],mine[k],theirs[k])
 // lista estranha, de arquivo importado à mão, vale como se nada tivesse mudado naquele aparelho
 const learned=d=>[d.lessons,base.lessons,[]].find(Array.isArray)
 if(mine.lessons||theirs.lessons)doc.lessons=texts(learned(base),learned(mine),learned(theirs))
 if(mine.catalog||theirs.catalog)doc.catalog=loose(base.catalog,mine.catalog,theirs.catalog,c=>c.title,c=>c.title)
 doc.rules=dict(base.rules,mine.rules,theirs.rules)
 if(mine.categoryMoves||theirs.categoryMoves){doc.categoryMoves={};for(const k of new Set([...Object.keys(mine.categoryMoves||{}),...Object.keys(theirs.categoryMoves||{})]))doc.categoryMoves[k]=dict(base.categoryMoves?.[k],mine.categoryMoves?.[k],theirs.categoryMoves?.[k])}
 // a meta é uma coisa só: nome, valor e guardado mudam juntos na mesma janela
 {const goal=d=>[d.goalName,d.goal,d.saved],[goalName,g,saved]=single(goal(base),goal(mine),goal(theirs),'Meus sonhos');if(goalName!==undefined)doc.goalName=goalName;doc.goal=g;doc.saved=saved}

 // Categorias: a lista junta as novas dos dois; categoria em uso nunca some da lista.
 doc.labels={...theirs.labels}
 for(const k of [5,6,7]){
  const list=texts(base.labels?.[k],mine.labels[k],theirs.labels[k]),low=s=>s.toLocaleLowerCase()
  doc.labels[k]=list.filter((n,i)=>list.findIndex(o=>low(o)===low(n))===i)
  for(const n of list)if(!doc.labels[k].includes(n))inside({...doc,categoryMoves:doc.categoryMoves??={}},()=>moveLabel(k,n,doc.labels[k].find(o=>low(o)===low(n))))
 }
 const need=(k,n)=>{
  if(!n||doc.labels[k].includes(n))return
  const root=rootOf(n);if(root!==n)need(k,root)
  doc.labels[k].push(n)
 }
 for(const x of doc.items){need(x[2],x[4]);for(const p of x[8].parts||[])need(x[2],p[0])}
 for(const f of doc.forecast)need(f.k,f.cat)
 for(const d of doc.plans){need(6,d.cat);need(7,d.kind)}
 for(const o of doc.owed)need(7,o.kind)
 // subcategoria nunca fica sem a principal: segue o nome novo dela ou, sem ele, a principal volta à lista
 for(const k of [5,6,7])for(const n of [...doc.labels[k]]){
  const root=rootOf(n);if(doc.labels[k].includes(root))continue
  const to=doc.categoryMoves?.[k]?.['@'+root]
  if(!to||!doc.labels[k].includes(to)||to.includes(sep)){need(k,root);continue}
  const name=to+n.slice(root.length);inside(doc,()=>moveLabel(k,n,name));doc.labels[k]=[...new Set(doc.labels[k].map(x=>x===n?name:x))]
 }

 // Jornada: missão concluída em qualquer um dos dois está concluída.
 {const [b,m,t]=[renewJourney(base.journey)||{},renewJourney(mine.journey),renewJourney(theirs.journey)]
  if(m&&t){
   const done=new Set(texts(b.done,m.done,t.done))
   doc.journey={...t,course:single(b.course,m.course,t.course),done:[...done],awards:loose(b.awards,m.awards,t.awards,a=>a.course),notes:dict(b.notes,m.notes,t.notes,'sua atividade da Jornada')}
   if(m.drafts||t.drafts)doc.journey.drafts=dict(b.drafts,m.drafts,t.drafts,'sua atividade da Jornada')
   // o que a pessoa escreveu na Jornada antiga nunca se perde
   if(m.before||t.before)doc.journey.before={...m.before,...t.before,notes:dict(b.before?.notes,m.before?.notes,t.before?.notes,'sua atividade da Jornada')}
  }else if(m||t)doc.journey=m||t}

 // Reservas. Mudar o saldo substitui; distribuir tira de um lado e põe no outro, e aí o que vale é a diferença.
 {const [b,m,t]=[base.reserves||{pending:0,groups:[]},mine.reserves,theirs.reserves]
  // categoria com saldo que um excluiu ou renomeou e o outro também mudou: não dá para somar, fica a versão deste aparelho
  const money=r=>JSON.stringify([r.pending,r.groups]),touched=r=>r.pending!==b.pending&&r.pending+r.groups.reduce((s,g)=>s+g.cents,0)!==b.pending+b.groups.reduce((s,g)=>s+g.cents,0)
  const clash=m&&t&&money(m)!==money(t)&&(b.groups.some(g=>{
   const x=m.groups.find(o=>o.name===g.name),y=t.groups.find(o=>o.name===g.name)
   return !x&&!y?g.cents>0:!x&&y.cents!==g.cents||!y&&x.cents!==g.cents
  })||touched(m)&&touched(t))
  if(clash){doc.reserves=copy(m);notes.add('Minhas reservas')}
  else if(m&&t){
   const total=r=>r.pending+r.groups.reduce((s,g)=>s+g.cents,0),shift=r=>!equal({...r,goal:0},{...b,goal:0})&&total(r)===total(b),at=(r,n)=>r.groups.find(g=>g.name===n)
   const apply=(r,onto)=>{
    const out=copy(onto);out.pending+=r.pending-b.pending
    for(const n of new Set([...b.groups,...r.groups].map(g=>g.name))){
     const x=at(r,n),was=at(b,n),there=at(out,n)
     if(x&&!there){if(!was||x.cents!==was.cents)out.groups.push({...copy(x),cents:x.cents-(was?.cents||0)})}
     else if(x)there.cents+=x.cents-(was?.cents||0)
     else if(there&&was){out.pending+=there.cents-was.cents;out.groups=out.groups.filter(g=>g!==there)}
    }
    return out
   }
   let out=money(m)===money(b)?t:money(t)===money(b)||money(m)===money(t)?m:shift(m)?apply(m,t):shift(t)?apply(t,m):null
   if(out&&(out.pending<0||out.groups.some(g=>g.cents<0))){out=copy(m);notes.add('Minhas reservas')}
   out??={...t,pending:single(b.pending,m.pending,t.pending,'A classificar'),groups:records(b.groups,m.groups,t.groups,g=>g.name,(x,y,z)=>{if(!x.name&&!y.cents)return z;if(!x.name&&!z.cents)return y;notes.add(y.name);return y},undefined,g=>g.name)}
   out=copy(out)
   const goal=single(b.goal,m.goal,t.goal,'Meta das reservas');if(goal===undefined)delete out.goal;else out.goal=goal
   doc.reserves=out
  }else if(m||t)doc.reserves=m||t}
 const named=nameCards(doc)
 return {doc,notes:[...new Set([...notes].filter(Boolean).map(named))]}
}

// O aviso fica em todas as telas até a pessoa tocar em Entendi, mesmo que a página recarregue.
joinNote=remote.notes()
function joinWarning(){return joinNote.length?card('<p><b>Você mudou a mesma coisa em dois aparelhos.</b> Ficou a última alteração. Confira: '+joinNote.slice(0,5).map(esc).join(', ')+(joinNote.length>5?' e mais '+(joinNote.length-5):'')+'.</p>'+btn('Entendi','remote.notes(joinNote=[]);render()','link')):''}
// Põe na tela a conta que ficou depois de juntar, sem tirar da pessoa o campo em que ela está escrevendo.
function adoptAccount({doc,notes}){
 state=doc;newDay()
 rebill();sumForecast();updateReserveTotal();postDue()
 if(notes.length)remote.notes(joinNote=[...new Set([...joinNote,...notes])])
 const focus=document.activeElement,id=focus?.closest?.('main')&&focus.id,caret=id&&focus.selectionStart
 const typed=[...document.querySelectorAll('main input[id]')].map(f=>[f.id,f.type==='checkbox'?f.checked:f.value])
 render()
 for(const [name,v] of typed){const f=document.getElementById(name);if(f?.closest('main')){if(f.type==='checkbox')f.checked=v;else f.value=v}}
 if(id){const f=document.getElementById(id);f?.focus({preventScroll:true});try{if(caret!=null)f.setSelectionRange(caret,caret)}catch{}}
}
