// Leitor da fatura do cartão em PDF. Recebe o texto com a posição de cada pedaço e devolve as compras. Nada sai do aparelho.
// Cada banco desenha a fatura de um jeito: em vez de uma regra por banco, a leitura junta os pedaços em linhas e procura data, nome e valor.
// Onde o desenho deixa dúvida (sinal, coluna em dólar, parcela da próxima fatura), vale a leitura cuja soma bate com o total impresso.
// pages=[[{s,x,y,w}]], em pontos; y cresce para cima. Valores em centavos.
// Volta {bank,due,close,total,sum,match,buys:[{day,name,v,part,count}],back:[{day,name,v}],out:[{day,name,v,why}]} ou {error}.
// Os pedaços de texto de uma página, como a biblioteca de PDF entrega. Página deitada ou girada fica em pé, e o texto de lado na margem sai.
function statementItems(items){
 const turn=({transform:[a,b]})=>Math.abs(a)>=Math.abs(b)?a<0?2:0:b>0?1:3,seen=[0,0,0,0],all=items.filter(x=>x.str!=null)
 for(const x of all)seen[turn(x)]+=x.str.trim().length
 const way=seen.indexOf(Math.max(...seen))
 return all.filter(x=>turn(x)===way).map(x=>{const [,,,,a,b]=x.transform;return {s:x.str,x:[a,b,-a,-b][way],y:[b,-a,-b,a][way],w:x.width}})
}
const readStatement=(()=>{
const MONTHS={jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12}
const WORD='(?:jan(?:eiro)?|fev(?:ereiro)?|mar(?:co)?|abr(?:il)?|maio?|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|set(?:embro)?|out(?:ubro)?|nov(?:embro)?|dez(?:embro)?)'
const DAY='(\\d{1,2})(?:\\/(\\d{1,2})|(?:\\s+(?:de\\s+)?|\\/)('+WORD+')\\.?)(?:\\/(\\d{4}|\\d{2})|\\s+(?:de\\s+)?(20\\d\\d))?(?=[\\s.,;)]|$)'
const MONEY='([-−–+]\\s*)?(?:r\\$\\s*)?([-−–+]\\s*)?(\\d{1,3}(?:\\.\\d{3})+|\\d+),(\\d{2})(?:\\s?([-−–])|\\s?([dc]))?(?=\\s|$)(?!\\s*%)'
const BANKS=[[/nubank|nu pagamentos/g,'Nubank'],[/itau/g,'Itaú'],[/bradesco/g,'Bradesco'],[/santander/g,'Santander'],[/banco do brasil|ourocard/g,'Banco do Brasil'],[/caixa economica|cartoes caixa/g,'Caixa'],[/banco inter\b|cartao inter\b|bancointer/g,'Inter'],[/c6 ?bank|c6 carbon|banco c6/g,'C6'],[/porto ?bank|portoseg/g,'Porto'],[/picpay/g,'PicPay'],[/mercado pago/g,'Mercado Pago'],[/pagbank|pagseguro internet/g,'PagBank'],[/banco pan\b/g,'Pan'],[/sicredi/g,'Sicredi'],[/sicoob/g,'Sicoob'],[/btg pactual/g,'BTG'],[/banco neon|neon pagamentos/g,'Neon'],[/will bank|will financeira/g,'Will']]
const pad=n=>String(n).padStart(2,'0')
// sem acento e em minúsculas, com o mesmo número de letras: a posição vale nos dois textos
const flat=s=>[...s].map(c=>{const n=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return n.length===c.length?n:c}).join('')
const cents=(a,b)=>+a.replace(/\./g,'')*100+ +b
const lastDay=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate()
function day(m,at=1){
 const d=+m[at],month=m[at+1]?+m[at+1]:MONTHS[m[at+2]?.slice(0,3)];let y=+(m[at+3]||m[at+4]||0);if(y&&y<100)y+=2000
 return month>=1&&month<=12&&d>=1&&d<=lastDay(y||2028,month)?{d,m:month,y}:null
}
const iso=({d,m,y})=>y+'-'+pad(m)+'-'+pad(Math.min(d,lastDay(y,m)))
const NEWDAY=new RegExp('^[^a-z]{0,8}?'+DAY)

// pedaços viram linhas, da esquerda para a direita. Espaço grande (três) separa blocos.
function line(n,col,y,pieces){
 pieces.sort((a,b)=>a.x-b.x)
 let t='',end=null,pure=false;const at=[]
 for(const p of pieces){
  const value=/^[-−–+]?\s*(?:R\$\s*)?[\d.]+,\d\d\s*[-−–DC]?$/i.test(p.s),gap=end==null?0:p.x-end
  if(t)t+=gap>14?'   ':gap>1||value||pure||p.sp?' ':''
  at.push(t.length);t+=p.s;end=p.x+p.w;pure=value||/^\d\d\/\d\d(\/\d+)?$/.test(p.s)
 }
 return {n,col,y,p:pieces,at,t,f:flat(t)}
}
const xAt=(l,i)=>{let k=l.at.length-1;while(k&&l.at[k]>i)k--;return l.p[k].x}
function lines(pages){
 return pages.flatMap((items,n)=>{
  const rows=[],at=new Map();let space=false
  for(const it of items){
   const s=String(it.s).normalize('NFC').replace(/\s+/g,' ').trim().slice(0,200);if(!s){space=true;continue}
   // espaço no começo deste pedaço ou no fim do anterior separa as palavras, mesmo sem distância entre eles
   const p={s,x:it.x,w:it.w,sp:space||/^\s/.test(it.s)},k=Math.round(it.y/2.5);let row=null
   for(const j of [k,k-1,k+1])row??=at.get(j)?.find(r=>Math.abs(r.y-it.y)<=2.5)
   space=/\s$/.test(it.s);if(row){row.p.push(p);continue}
   rows.push(row={y:it.y,p:[p]});at.has(k)?at.get(k).push(row):at.set(k,[row])
  }
  return rows.sort((a,b)=>b.y-a.y).map(r=>line(n,0,r.y,r.p))
 })
}
// Desenho de aplicativo: o nome em cima, a data embaixo e o valor à direita, na altura entre os dois. Viram uma linha só.
const ALONE=new RegExp('^'+MONEY+'$'),DATED=new RegExp('^'+DAY)
function stacked(all){
 const out=[]
 for(let i=0;i<all.length;i++){const [a,v,b]=all.slice(i,i+3),near=(p,q)=>p.n===q.n&&p.col===q.col&&p.y-q.y<=9
  if(!b||!ALONE.test(v.f)||!near(a,v)||!near(v,b)||!/[a-z]{2}/.test(a.f)||/\d,\d\d/.test(a.f+b.f)||DATED.test(a.f)){out.push(a);continue}
  const m=DATED.exec(b.f);if(!m||!day(m)){out.push(a);continue}
  const x=b.p[0].x,parts=[b.t.slice(0,m[0].length),a.t,b.t.slice(m[0].length),v.t].filter(s=>s.trim())
  out.push({...line(b.n,b.col,b.y,parts.map((s,k)=>({s,x:x+k*200,w:100}))),left:b.left});i+=2}
 return out
}
// As compras de uma linha: a data abre e o valor fecha. Depois do valor pode começar outra (duas colunas na mesma altura).
function split(l){
 const out=[],f=l.f,dayAt=new RegExp(DAY,'y'),money=new RegExp('(?:^|\\s)'+MONEY,'g');let pos=0
 for(;;){
  let i=pos,m=null
  while(i<f.length&&i<=pos+8&&!/[a-z]/.test(f.slice(pos,i))){dayAt.lastIndex=i;if((!i||!/[\d/]/.test(f[i-1]))&&(m=dayAt.exec(f)))break;i++}
  const d=m&&day(m);if(!d)return out
  const from=i+m[0].length,x={d,x:xAt(l,i),from,l,vals:[],name:''};money.lastIndex=from
  let v=money.exec(f);if(!v){x.name=l.t.slice(from).trim();x.open=true;out.push(x);return out}
  x.name=l.t.slice(from,v.index).trim()
  do{x.vals.push(amount(v));x.to=v.index;pos=money.lastIndex;v=money.exec(f)}while(v&&/^\s*(?:us\$|r\$)?\s*$/.test(f.slice(pos,v.index)))
  // "LOJA 1,99 UTILIDADES   45,00": o primeiro número é do nome e o valor vem depois. Outra data no meio já é outra compra.
  if(v&&!NEWDAY.test(f.slice(pos,v.index))&&/[a-z]{2}/.test(f.slice(pos,v.index))){
   x.wide={name:l.t.slice(from,v.index).trim(),vals:[],code:/^\s*(?:usd?|eur|us\$|dolar(?:es)?)\b/.test(f.slice(pos,v.index))};let end=pos
   do{x.wide.vals.push(amount(v));end=money.lastIndex;v=money.exec(f)}while(v&&/^\s*(?:us\$|r\$)?\s*$/.test(f.slice(end,v.index)))
   pos=end
  }
  out.push(x)
 }
}
const amount=v=>({c:cents(v[3],v[4]),dash:/[-−–]/.test((v[1]||'')+(v[2]||'')+(v[5]||''))||v[6]==='c',plus:/\+/.test((v[1]||'')+(v[2]||''))||v[6]==='c'})
// Página com duas listas lado a lado: a segunda começa bem à direita da primeira, e cada uma se lê de cima a baixo.
function columns(all){
 const out=[]
 for(const n of new Set(all.map(l=>l.n))){
  const page=all.filter(l=>l.n===n),seen=page.flatMap(l=>{
    const xs=split(l).filter(e=>e.vals.length&&e.name||e.open&&/[a-z]{2}/i.test(e.name)).map(e=>e.x)
    // compra na coluna da direita com outra coisa à esquerda na mesma altura
    if(!DATED.test(l.f))for(const [k,p] of l.p.entries())if(k&&DATED.test(flat(p.s))&&/[a-z]{2}.*\d,\d\d/.test(flat(l.p.slice(k).map(q=>q.s).join(' ')))){xs.push(p.x);break}
    return xs}).sort((a,b)=>a-b),
   // data solta num canto da página não abre coluna: são precisas duas compras começando no mesmo lugar
   xs=seen.filter((x,i)=>x-seen[i-1]<=12||seen[i+1]-x<=12||seen.length<2),cut=xs.filter((x,i)=>i&&x-xs[i-1]>150)
  if(!cut.length){for(const l of page){l.left=xs[0];out.push(l)}continue}
  const parts=cut.map(()=>[]).concat([[]])
  for(const l of page)parts.forEach((list,k)=>{const p=l.p.filter(p=>p.x>=(k?cut[k-1]-3:-1e9)&&p.x<(k<cut.length?cut[k]-3:1e9));if(p.length){const r=line(n,k,l.y,p);r.left=k?cut[k-1]:xs[0];list.push(r)}})
  out.push(...parts.flat())
 }
 return out
}
const NEXT=/^(?:compras parceladas\b.*(?:proxim|futur|a vencer).*|(?:lancamentos|parcelas|compras) (?:futur[ao]s?|a vencer)|proximas? faturas?|demais faturas)[\s:\-]*(?:r\$\s*)?[\d.,]*$/
const NOW=/^(?:lancamentos?|transac(?:ao|oes)|compras e saques|despesas da fatura|detalhamento|pagamentos|compras (?:nacionais|internacionais|a vista)|cartao (?:virtual|adicional|final))\b/
const PARCEL=/^\(?parc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\)?$/
const FEE=/^(?:repasse de )?iof\b|^(?:juros|multa|encargos|tarifa|anuidade|seguro)\b/
const SKIP=/total|saldo|limite|minimo|cotacao|conversao|valor|dolar|\busd\b|\beur\b/
const HEADING=new RegExp('^(?:(?:segunda|terca|quarta|quinta|sexta)(?:[- ]feira)?,?\\s*|(?:sabado|domingo),?\\s*)?'+DAY+'$')
// Fatura que põe o dia como título e as compras embaixo, sem data: só é tentada quando a leitura comum não fecha.
function grouped(all){
 const out=[];let now=null,next=false
 for(const l of all){
  const h=HEADING.exec(l.f),d=h&&day(h);if(d){now={d,l};continue}
  if(NEXT.test(l.f))next=true;else if(NOW.test(l.f))next=false
  const v=new RegExp('(?:^|\\s)'+MONEY).exec(l.f);if(!v||!now||split(l).length)continue
  const name=l.t.slice(0,v.index)+'   '+l.t.slice(v.index+v[0].length);if(SKIP.test(flat(name))||!/[a-z]{2}/.test(flat(name)))continue
  out.push({d:now.d,x:l.p[0].x,from:0,l,vals:[amount(v)],name,next})}
 // os nomes das compras começam todos no mesmo lugar; propaganda e resumo, não
 const starts=e=>e.l.p.filter(p=>/[a-z]{2}/i.test(p.s)).map(p=>Math.round(p.x)),count=new Map();for(const e of out)for(const x of starts(e))count.set(x,(count.get(x)||0)+1)
 const at=[...count].sort((a,b)=>b[1]-a[1])[0]?.[0];return out.filter(e=>starts(e).some(x=>Math.abs(x-at)<=3))
}
function entries(all){
 const out=[],fees=[];let next=false,wait=null,last=null
 for(const [i,l] of all.entries()){
  const same=o=>o&&o.l.n===l.n&&o.l.col===l.col
  let at=0
  for(const b of l.t.split('   ')){const f=flat(b).trim(),x=xAt(l,at);at+=b.length+3
   if(l.left==null||x<l.left-60||x>l.left+150||f.length>70)continue
   // com valor na mesma linha e antes de qualquer compra, é só o quadro-resumo
   if(NEXT.test(f))next=next||out.length>0||!/\d,\d\d/.test(f);else if(NOW.test(f))next=false}
  const found=split(l)
  for(const e of found){e.next=next
   if(e.open){if(/[a-z]{2}/i.test(e.name))wait={...e,y:l.y,rows:0};continue}
   wait=null
   if(!/[a-z]{2}/.test(flat(plain(e.name))))e.name=around(all,i,e)||e.name
   out.push(last=e)}
  if(found.length)continue
  const v=new RegExp('(?:^|\\s)'+MONEY+'$').exec(l.f),text=v?l.t.slice(0,v.index).trim():l.t
  if(wait&&same(wait)&&++wait.rows<=5&&wait.l.y-l.y<=70){
   const letters=/[a-z]/i.test(text)
   if(v&&(!letters||wait.y-l.y<=14&&!SKIP.test(l.f))){out.push(last={...wait,open:false,name:letters?wait.name+' '+text:wait.name,vals:[amount(v)]});wait=null;continue}
  }else if(wait)wait=null
  const p=PARCEL.exec(l.f);if(p&&same(last)&&last.l.y-l.y<=16)last.parcel=[+p[1],+p[2]]
  if(v&&FEE.test(l.f))fees.push({name:text.replace(/\s+em(?:\s+r\$)?$|\s*r\$$/i,'').replace(/[\s:\-]+$/,''),v:amount(v).c})
 }
 return {out,fees}
}
// nome quebrado: o texto logo acima e logo abaixo, entre a data e o valor
function around(all,i,e){
 const l=e.l,a=xAt(l,e.from-1),b=xAt(l,l.f.slice(0,e.to+1).length),got=[]
 for(let k=Math.max(0,i-3);k<Math.min(all.length,i+4);k++){const o=all[k]
  if(k===i||o.n!==l.n||o.col!==l.col||Math.abs(o.y-l.y)>11||split(o).length||new RegExp('(?:^|\\s)'+MONEY).test(o.f))continue
  got.push(...o.p.filter(p=>p.x>a&&p.x<b).map(p=>p.s))}
 return got.join(' ')
}
// Colunas ao lado do nome (hora, tipo da compra, final do cartão, cidade) não são nome. A da parcela continua com ele.
const ASIDE=/^(?:(?:compra )?(?:online|presencial|a vista|nacional|internacional|fisic[ao]|virtual|digital|por aproximacao)|credito|debito|estorno|estornad[oa]|devolvid[oa]|bra?|brasil|usd?|us\$|eur|r\$|[•●*·.x\s]*\d{4})$/
const PART=/^\(?(?:parc(?:ela)?\.?\s*)?\d{1,2}ª?\s*(?:\/|de)\s*\d{1,2}(?:\s*(?:x|vezes))?\)?$/
function plain(s){
 const blocks=s.split(/ {3,}/).map(b=>b.replace(/^\s*\d{2}[:h]\d{2}(?::\d{2})?(?=\s|$)/,'').replace(/^[•●*·.x\s]{2,}\d{4}(?=\s|$)/i,'').replace(/^[\s•·|]+/,'').trim()).filter(Boolean)
 const own=blocks.filter(b=>!ASIDE.test(flat(b))),part=own.find(b=>PART.test(flat(b))),name=own.find(b=>b!==part&&/[a-z]{2}/.test(flat(b)))
 return name?name+(part?' '+part:''):own.join(' ')
}
const small=new Set(['de','da','do','das','dos','e'])
function tidy(s){
 s=s.replace(/^[•●*·.x\s]{2,}\d{4}\s+/i,'').replace(/r\$\s*$/i,'').replace(/\s+/g,' ').replace(/\s+BRA?$/,'').replace(/\s+[àa] vista$/i,'').replace(/^[\s\-–−:•]+|[\s\-–−:+]+$/g,'').slice(0,60).trim()
 if(s!==s.toUpperCase())return s
 return s.toLowerCase().split(' ').map((w,i)=>w==='iof'?'IOF':i&&small.has(w)?w:w.replace(/\p{L}/u,c=>c.toUpperCase())).join(' ')
}
function shape(e){
 let part=0,count=0,name=plain(e.name);const f=flat(name)
 if(e.parcel)[part,count]=e.parcel
 for(const m of f.matchAll(/(?:^|[^\d/])((?:parc(?:ela)?\.?\s*)?)(\d{1,2})ª?\s*(\/|de)\s*(\d{1,2})(?![\d/])(\s*(?:x|vezes)\b)?/g)){
  // "05 DE 10" fechando o nome é parcela; "15 de 20" no meio dele, não
  const a=+m[2],b=+m[4],said=!!(m[1]||m[5])||m[3]==='de'&&/\d\d de \d\d$/.test(f)&&m.index+m[0].length===f.length;if(a<1||a>b||m[3]==='de'&&!said||!said&&a===e.d.d&&b===e.d.m)continue
  const i=m.index+m[0].search(/parc|\d/),before=name.slice(0,i).replace(/[\s\-–−(]+$/,'')
  name=(before||name.slice(m.index+m[0].length)).trim();part=b>1?a:0;count=b>1?b:0;break}
 return {name:tidy(name),part,count}
}
const PAID=/^(?:inclusao de )?(?:pagamento|pagto|pgto)s?\b(?!\s*\*)|^pag\.? (?:efetuado|recebido|fat(?:ura)?\b|boleto|titulo|debito)|\bobrigado pelo pagamento\b|\bvoce pagou\b|^saldo\b|^(?:debito automatico|deb\.? aut)|^credito de pagamento/
const BACK=/\b(?:estorno|devolucao|devolvid[oa]|reembolso|cancelamento)\b/
// Linha de resumo com data e valor. "Total Fitness" e "Limite Zero Esportes" são lojas: só vale o rótulo inteiro.
const DROP=/^(?:a|ate)\s+\d{1,2}(?:\/\d|\s+(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez))|^(?:pagamento|valor) minimo\b|^limite (?:de |do |total|disponivel|utilizado|para )|^(?:sub)?total(?: (?:a pagar|geral|parcial|nacional|internacional)| (?:d[aeo]s? )?(?:sua |esta |seus? )?(?:fatura|compras|lancamentos|cartao|gastos|despesas|creditos?|debitos?|pagamentos|encargos|saques|parcelas|saldo))?(?: |$)(?=$|[\d(r]|em |final|atual|nacion|internac|no |do |da )|^(?:vencimento|fechamento|emissao)(?:$| *[:\d]| d[aeo] )/
// Uma leitura: qual sinal quer dizer devolução, qual coluna é o real e o que fazer com as parcelas que ainda vão vencer.
function reading(list,{sign,pick,later,wide},totals){
 const buys=[],back=[],out=[],twin=new Set(list.filter(e=>e.count).map(e=>e.key+e.part))
 for(const e of list){
  const own=wide&&e.wide||e,v=own.vals[pick==='last'?own.vals.length-1:0],x={day:e.day,name:own.name,v:v.c}
  if(!e.named&&(e.d.y||totals.includes(v.c)))continue
  if(DROP.test(e.f)){out.push({...x,why:'label'});continue}
  const minus=v[sign]
  if(later!=='ignore'&&e.next||later==='both'&&e.count&&twin.has(e.key+(e.part-1)))out.push({...x,why:'next'})
  else if(PAID.test(e.f))out.push({...x,why:'payment'})
  else if(minus||BACK.test(e.raw))back.push(x)
  else buys.push(own.count?{...x,part:own.part,count:own.count}:x)
 }
 return {buys,back,out,sum:[...buys].reduce((s,x)=>s+x.v,0)-back.reduce((s,x)=>s+x.v,0)}
}
// Rótulo e valor na mesma linha ou, em quadros, o valor logo abaixo do rótulo.
function near(all,label,find){
 const out=[]
 for(const [i,l] of all.entries())for(const m of l.f.matchAll(label)){
  const here=find(l.f.slice(m.index+m[0].length),true);if(here!=null){out.push(here);continue}
  const x=xAt(l,m.index)
  for(let k=i+1;k<Math.min(all.length,i+4)&&all[k].n===l.n&&l.y-all[k].y<=40;k++){
   const p=all[k].p.filter(p=>Math.abs(p.x-x)<=60).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).map(p=>find(flat(p.s),false)).find(v=>v!=null)
   if(p!=null){out.push(p);break}}
 }
 return out
}
function header(all,now){
 const money=(t,after)=>{const m=new RegExp('^'+(after?'(?: em r(?:eal|eais|\\$))?[\\s:.=]*':'\\s*')+MONEY).exec(t);return m?cents(m[3],m[4]):null}
 const date=(t,after)=>{const m=new RegExp('^'+(after?'[^\\d]{0,40}?':'\\s*')+DAY).exec(t);return m?day(m):null}
 const main=near(all,/total (?:a pagar|(?:(?:da|de|desta|dessa)(?: sua)? )?fatura(?: atual)?)(?! anterior)\b|valor (?:total )?(?:(?:da|desta|dessa)(?: sua)? )?fatura(?! anterior)\b|o valor total e\b/g,money)
 const parts=all.filter(l=>/\btotal\b/.test(l.f)&&!/anterior|limite|minimo|proxim/.test(l.f)).map(l=>new RegExp('(?:^|\\s)'+MONEY+'$').exec(l.f)).filter(Boolean).map(m=>cents(m[3],m[4]))
 const calm=all.filter(l=>!/proxima|anterior/.test(l.f)),dues=near(calm,/\bvenc(?:imento|e em|e)?\b/g,date).concat(near(calm,/\bfatura(?= \d)/g,date)),full=dues.filter(d=>d.y).map(iso)
 const closes=near(all,/fechamento|\bfecha em\b/g,date).concat(near(all,/\bemissao(?: e envio)?\b/g,date)),ref=closes.find(d=>d.y)
 let due=full.sort((a,b)=>full.filter(x=>x===b).length-full.filter(x=>x===a).length)[0]||''
 if(!due&&dues.length){
  // vencimento sem o ano: o ano que deixa a data mais perto do fechamento ou de hoje
  const base=Date.parse(ref?iso(ref):now),y=+new Date(base).getUTCFullYear()
  due=[y-1,y,y+1].map(y=>iso({...dues[0],y})).sort((a,b)=>Math.abs(Date.parse(a)-base)-Math.abs(Date.parse(b)-base))[0]}
 return {due,close:closes[0]?.d||null,main:main.filter(Boolean),parts:parts.filter(Boolean)}
}
return (pages,due='',now=new Date().toISOString().slice(0,10))=>{
 const raw=lines(pages);if(raw.reduce((s,l)=>s+l.t.replace(/\s/g,'').length,0)<40)return {error:'image'}
 const all=stacked(columns(raw)),{out:found,fees}=entries(all),head=header(raw,now);if(due)head.due=due
 const [Y,M,D]=(head.due||now).split('-').map(Number),busy=new Set(found.map(e=>e.l.n+'|'+e.l.y)),text=raw.filter(l=>!busy.has(l.n+'|'+l.y)).map(l=>l.f).join('\n')
 const use=(entries)=>entries.map(e=>{
  const s=shape(e),d=e.d,full=v=>v.filter(v=>v.c),w=e.wide&&{...shape({...e,name:e.wide.name}),vals:full(e.wide.vals)}
  // sem o ano na linha, a compra nunca fica depois do vencimento; a parcela 12 de 12 é de um ano antes
  const months=d.y?0:(d.m>M||d.m===M&&d.d>D?12:0)+M-d.m,year=d.y||Y-(M-d.m!==months)-(!!s.count&&Math.abs(months+12-s.part)<=1)
  return {...e,...s,f:flat(s.name),named:!!s.name,name:s.name||'Compra sem nome',key:flat(s.name)+'|'+d.d+'/'+d.m+'|'+s.count+'|',vals:full(e.vals),wide:w&&w.vals.length?w:null,code:e.wide?.code,raw:flat(e.name),day:iso({...d,y:year})}
 }).filter(e=>e.vals.length)
 const totals=[...head.main,...head.parts]
 const real=all.find(l=>/r\$/.test(l.f)&&/us\$/.test(l.f)&&!/\d/.test(l.f)),first=real&&real.f.search(/(?:^|[^s])r\$/)<real.f.indexOf('us$')
 const tries=[],titled=use(grouped(all))
 for(const list of [use(found),...titled.length>1?[titled]:[]]){
  const plus=list.some(e=>e.vals.some(v=>v.plus&&!v.dash)),wides=list.some(e=>e.wide)?list.some(e=>e.wide&&!e.code)?[true,false]:[false,true]:[false]
  for(const later of ['both','header','ignore'])for(const sign of plus?['plus','dash']:['dash','plus'])for(const pick of first?['first','last']:['last','first'])for(const wide of wides)tries.push(reading(list,{sign,pick,later,wide},totals))
 }
 // o total impresso manda. Sem ele, vale o maior subtotal: o de um cartão só não prova que os outros foram lidos
 const aim=head.main.length?head.main:head.parts.length?[Math.max(...head.parts),head.parts.reduce((s,v)=>s+v,0)]:[]
 let r,total=null
 for(const t of tries)if(!r&&t.buys.length){
  const gap=aim.map(v=>v-t.sum)
  if(gap.includes(0)){r=t;total=t.sum}
  // imposto e juros que a fatura soma sem dizer o dia: entram quando são eles que faltam
  else for(const some of [fees,...fees.map(x=>[x])])if(!r&&some.length&&gap.includes(some.reduce((s,x)=>s+x.v,0))){
   const last=t.buys.map(x=>x.day).sort().at(-1);r={...t,buys:[...t.buys,...some.map(x=>({day:last,name:tidy(x.name),v:x.v}))]}
   total=r.sum=t.sum+some.reduce((s,x)=>s+x.v,0)}
 }
 const match=!!r;if(!r)r=tries.find(t=>t.buys.length&&head.parts.includes(t.sum))||tries.find(t=>t.buys.length)
 if(!r)return {error:'empty'}
 const bank=BANKS.map(([re,n])=>[n,(text.match(re)||[]).length]).sort((a,b)=>b[1]-a[1])[0]
 return {bank:bank[1]?bank[0]:'',due:head.due,close:head.close,total:match?total:head.main[0]??null,sum:r.sum,match,buys:r.buys,back:r.back,out:r.out}
}
})()
