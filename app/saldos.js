// Dívida sem parcela certa: um valor em aberto, com dia para pagar.
// state.owed=[{id,k,n,kind,date,unknown,guar,closed,log:[{id,date,v,paid,more,was,deal,auto}]}]
// O lançamento que uma anotação cria em Despesas guarda o id dela em x[8].from, para desfazer os dois juntos.
// Vale sempre a última anotação: o saldo novo substitui o antigo, nunca soma.
// O aplicativo não calcula juros: usa o que a pessoa lê no banco ou no contrato.
const owedList=()=>state.owed??=[]
const owedOf=id=>owedList().find(o=>o.id===id)
const owedLast=o=>o.log.at(-1)
const owedNow=o=>o.closed||o.unknown?0:owedLast(o).v
const owedCounts=o=>!o.guar&&!o.unknown&&!o.closed
const owedTotal=()=>round(owedList().filter(owedCounts).reduce((s,o)=>s+owedNow(o),0))
// Só entra no compromisso do mês o que tem data naquele mês.
const owedDue=m=>round(owedList().filter(o=>owedCounts(o)&&o.date?.startsWith(m)).reduce((s,o)=>s+owedNow(o),0))
// Vencimento que entrou sozinho em Despesas e a pessoa excluiu: não saiu do bolso, então não conta como pago.
const owedSkip=x=>x.auto&&!state.items.some(i=>meta(i).from===x.id)?x.paid||0:0
const owedPaid=m=>round(owedList().reduce((s,o)=>s+o.log.reduce((t,x)=>x.date.startsWith(m)?t+(x.paid||0)-owedSkip(x):t,0),0))
const owedMonth=m=>round(owedDue(m)+owedPaid(m))
const owedNumber=(label,id,v='',hint='')=>input(label,id,v,0)+(hint?'<small>'+hint+'</small>':'')
const owedDate=(label,v='',must=false)=>'<label>'+label+'<input type="date" id="odue" min="'+(must?today+'" required':'2000-01-01"')+' max="2200-12-31" value="'+esc(v)+'"></label>'
const owedFree=(label,id)=>'<label>'+label+'<input inputmode="decimal" type="number" min="0" max="9999999" step=".01" id="'+id+'"></label>'
const owedAll='<label class="check"><input type="checkbox" id="oquit">Com esse pagamento a dívida acabou, mesmo com desconto</label>'
// Toda dívida tem dia para sair do caixa, de hoje em diante. O que já passou é despesa.
const owedAhead=()=>str('odue')>=today||owedSay('Escolha o dia em que você vai pagar, de hoje em diante. O que já está atrasado você lança direto em Minhas despesas.')
const owedSay=t=>{$('#oerr').textContent=t}

// Fatura em aberto: compras anotadas num cartão, até o dia do vencimento. Nesse dia ela é paga inteira e sai das dívidas.
function cardInvoices(){
 const map=new Map()
 for(const x of state.items){
  if(x[2]!==6||x[5]!==cc||x[6]||meta(x).bill||isOpeningBalance(x[4])||!cardAt(x[7]))continue
  const date=cashDate(x),key=x[7]+'|'+date,v=map.get(key)||{card:x[7],date,v:0,items:[]}
  v.v=round(v.v+x[1]);v.items.push(x);map.set(key,v)
 }
 return [...map.values()].sort((a,b)=>a.date.localeCompare(b.date))
}
const openInvoices=()=>cardInvoices().filter(v=>v.date>today)
// Fatura registrada com o total do banco e ainda dentro do prazo.
const openBills=()=>state.bills.filter(b=>owing(b)>0)
const invoiceTotal=()=>round(openInvoices().reduce((s,v)=>s+v.v,0)+openBills().reduce((s,b)=>s+owing(b),0))
// Compras à vista no cartão que vencem naquele mês. As parceladas já contam entre as parcelas.
const cardSingles=m=>round(sum(state.items.filter(x=>x[2]===6&&x[5]===cc&&!x[6]&&!x[8]?.settled&&!x[8]?.buy&&!isOpeningBalance(x[4])&&cardAt(x[7])&&cashDate(x).startsWith(m))))
// O total de toda fatura é a soma das compras dela, para Meus cartões e Despesas dizerem o mesmo valor.
function rebill(){
 // compra que trocou de cartão ou de forma de pagamento sai da fatura antiga
 for(const x of state.items){const b=meta(x).bill&&state.bills.find(b=>b.id===x[8].bill);if(b&&(x[5]!==cc||x[7]&&x[7]!==b.card))delete x[8].bill}
 for(const b of state.bills)b.total=b.paid=round(sum(billItems(b)))
 state.bills=state.bills.filter(b=>billItems(b).length)
 for(const x of state.items)if(meta(x).bill&&!state.bills.some(b=>b.id===x[8].bill))delete x[8].bill
}
// Guarda a data de uma fatura que já venceu, para ela não mudar quando a pessoa troca os dias do cartão.
function settleInvoice(v){
 let b=state.bills.find(b=>b.auto&&b.card===v.card&&b.date===v.date)
 if(!b)state.bills.push(b={id:unique(),card:v.card,date:v.date,total:0,paid:0,mode:paidBill,auto:true})
 for(const x of v.items)Object.assign(meta(x),{bill:b.id,manual:true})
 rebill()
}
function invoiceCards(){
 const all=openInvoices(),loose=looseItems()
 return [...new Set(all.map(v=>v.card))].map(name=>{
  const list=all.filter(v=>v.card===name)
  return card(tag('Cartão de crédito')+head(esc(name))+'<div class="row"><span>Faturas em aberto</span><b>'+money(round(list.reduce((s,v)=>s+v.v,0)))+'</b></div>'+
   list.map(v=>fold('f'+name+v.date,'Vence em '+isoDay(v.date)+' · '+money(v.v),v.items.map(x=>row(esc(partName(x))+'<small> · compra em '+isoDay(x[3])+'</small>',money(x[1]))).join(''))).join('')+
   '<small>Cada compra entra em Despesas no mês em que a fatura vence. No dia do vencimento, a fatura sai daqui.</small>')
 }).join('')+
 openBills().map(b=>card(tag('Cartão de crédito')+head(esc(b.card))+row('Vence em '+isoDay(b.date),money(owing(b)))+small('Detalhes','billDetails('+state.bills.indexOf(b)+')'))).join('')+
 (loose.length?card(head('Compras sem cartão cadastrado')+row('Total',money(sum(loose)))+'<p>Cadastre o cartão para essas compras ficarem na fatura certa. Por enquanto, elas contam em Despesas na data da compra.</p>'+btn('Cadastrar cartão','registerCard()','dark')):'')
}
// Cadastro feito quando a fatura podia ser paga em parte, parcelada pelo banco ou paga antes do dia: passa para a regra única, uma vez só.
// O dinheiro digitado não some nem dobra: as compras voltam inteiras para o vencimento; do que foi pago e do que faltava,
// fica só o que passa do valor delas (compras não anotadas, juros), como gasto comum e dívida comum.
function oneCardRule(){
 if(state.cardRule)return
 state.cardRule=true
 const cards=owedList().filter(o=>o.k==='cartao'),lines=new Set(cards.flatMap(o=>o.log.map(l=>l.id)))
 const own=(x,d)=>!!d&&!!x[6]?.startsWith(d.id+'-'),plain=o=>{o.k='aberta';delete o.old}
 // parcela paga de um cadastro que já saiu da lista: só o nome diz de quem ela é
 const known=new Set([...lines,...state.plans.map(d=>'p'+d.id)]),logged=new Set(owedList().flatMap(o=>o.log.map(l=>l.id)))
 const paidFor=(x,n)=>!x[8].held&&x[5]!==cc&&(x[8].settled||x[8].from&&!logged.has(x[8].from))&&x[0].replace(/^(Pagamento|Quitação) · /,'').split(' · ')[0]===n
 function trim(pays,keep){
  for(const x of [...pays].reverse()){const v=Math.min(keep,x[1]);keep=round(keep-v);if(v<x[1]){x[1]=v;delete x[8].parts}}
  state.items=state.items.filter(x=>!pays.includes(x)||x[1]>0)
  return pays.filter(x=>x[1]>0)
 }
 function convert(o,d){
  const ids=[...(o?o.log.map(l=>l.id):[]),...(d?['p'+d.id]:[])],from=x=>ids.includes(x[8].paidBy)||ids.includes(x[8].from)
  const tied=state.items.filter(x=>x[8].held&&from(x)),pays=state.items.filter(x=>!x[8].held&&(from(x)||own(x,d)||o&&tied.length&&paidFor(x,o.n))).sort((a,b)=>a[3].localeCompare(b[3]))
  if(!tied.length&&(d?!d.base:o.unknown))return plain(o)
  const open=d?Math.min(totalDue(unpaid().filter(t=>t.d===d)),Math.max(0,d.count*d.p-(d.base||0)-sum(state.items.filter(x=>own(x,d))))):o.unknown||o.closed?0:Math.min(o.old||0,owedLast(o).v)
  const extra=Math.max(0,round(sum(pays)+open-sum(tied)));const keep=Math.min(extra,round(sum(pays)))
  const rest=round(extra-keep)
  const kept=trim(pays,keep)
  if(!d&&rest){
   // continua como dívida comum, com os pagamentos no histórico
   let v=extra
   plain(o);o.log=[{id:unique(),date:o.log[0].date,v}]
   for(const x of kept){const line={id:unique(),date:x[3],v:v=round(v-x[1]),paid:x[1],more:0,was:{date:o.date||null,unknown:false}};o.log.push(line);x[8].from=line.id;delete x[8].settled}
   return
  }
  for(const x of state.items)if(kept.includes(x)||own(x,d)){x[6]=null;x[8].settled=true;if(!x[8].held)delete x[8].from}
  if(o)state.owed=owedList().filter(a=>a!==o)
  if(!d)return
  const n=Math.floor(round(rest/d.p)+1e-9),at=d.count-n,left=round(rest-n*d.p),date=d.date
  if(left>0)state.owed.push({id:unique(),k:'aberta',n:d.n,...(d.kind?{kind:d.kind}:{}),date:plusMonths(date,at-1),log:[{id:unique(),date:today,v:left}]})
  if(n){Object.assign(d,{count:n,date:plusMonths(date,at)});delete d.base;delete d.quit}else state.plans=state.plans.filter(a=>a!==d)
 }
 for(const o of cards)convert(o,state.plans.find(d=>d.id===o.closed))
 for(const d of [...state.plans])if(d.base||state.items.some(x=>x[8].paidBy==='p'+d.id))convert(null,d)
 // dívida ou parcelamento que a pessoa já tinha excluído: a compra volta, e os pagamentos que ficaram não contam de novo
 const lost=state.items.filter(x=>x[8].held&&!known.has(x[8].paidBy||x[8].from)),left=state.items.filter(x=>lost.some(y=>paidFor(x,y[7])))
 for(const x of trim(left,Math.max(0,round(sum(left)-sum(lost))))){delete x[8].from;x[8].settled=true}
 // fatura que já venceu fica no mês em que contou; as outras voltam para o vencimento
 const auto=new Map(state.bills.filter(b=>b.auto).map(b=>[b.id,b]))
 const purchase=x=>{
  const m=x?.[8];if(!m)return
  const b=auto.get(m.bill)
  if(b||m.paidBy&&!state.bills.some(z=>z.id===m.bill)){const id=m.bill;delete m.bill;if(b?.date<=today&&cashDate(x)<=today)m.bill=id;else delete m.manual}
  if(m.held)delete m.from
  for(const k of ['held','paidBy','cash'])delete m[k]
 }
 const whole=b=>{
  if(!b)return
  b.total=Math.max(0,round(b.total-((b.prior?b.carriedAmount:b.adjustments?.previous)||0)))
  delete b.prior;delete b.carriedAmount;if(b.adjustments)delete b.adjustments.previous
  b.paid=b.total;b.mode=paidBill
 }
 // Lixeira: dívida de cartão, pagamento dela e parcelamento de fatura não voltam; compra e fatura voltam na regra única
 state.bin=(state.bin||[]).filter(t=>!t.changes.some(c=>[c.a,c.b].some(x=>x&&(c.k==='items'?x[8]?.held||x[8]?.paidBy||lines.has(x[8]?.from):c.k==='owed'?x.k==='cartao':c.k==='plans'&&x.base))))
 for(const t of state.bin){
  for(const c of t.changes)if(c.k==='bills'&&c.a.auto)auto.set(c.a.id,c.a)
  t.changes=t.changes.filter(c=>c.k!=='bills'||!c.b&&t.changes.some(y=>y.k==='items'&&y.a[8]?.bill===c.a.id))
  for(const c of t.changes)if(c.k==='items'){purchase(c.a);purchase(c.b)}else if(c.k==='bills')whole(c.a)
 }
 state.bin=state.bin.filter(t=>t.changes.length)
 state.items.forEach(x=>purchase(x));state.bills.forEach(whole)
 // fatura por vencer com total maior que as compras anotadas: o que passa vira dívida comum, com o mesmo vencimento
 for(const b of state.bills){const v=round(b.total-sum(billItems(b)));if(!b.auto&&b.date>today&&v>0)state.owed.push({id:unique(),k:'aberta',n:b.card,date:b.date,log:[{id:unique(),date:today,v}]})}
 rebill()
 // cartão deixa de ser categoria de dívida; se a pessoa deu outro nome a ela, a categoria é dela e fica
 if(state.labels[7].includes(cc)){
  state.labels[7]=state.labels[7].filter(n=>n!==cc);if(!state.labels[7].length)state.labels[7]=['Outra']
  moveLabel(7,cc,categoryDestination(7,'Outra')||state.labels[7][0]);delete state.categoryMoves[7]['@'+cc]
 }
}

// Um formulário só, como o de despesa.
// As categorias de dívida ficam em state.labels[7], ao lado das de receita (5) e de despesa (6): dá para criar, editar e excluir.
const debtKinds=['Empréstimo','Financiamento','Carnê ou crediário','Acordo','Parente ou amigo','Imposto','Outra']
const debtTag=o=>o.kind?esc(o.kind)+' · ':''
const kindPick=(id,v)=>sel('Categoria',id,(state.labels[7].includes(v)?'':opt('','Sem categoria',''))+opts(state.labels[7],v)+createCat())
function newDebt(i=-1){
 if(i>=0)return partsDebt(i)
 modal('Registrar dívida','<form>'+sel('Categoria','cat',opt('','Escolha uma opção','')+opts(state.labels[7],'')+createCat(),'showCustom()')+'<div id="otherCat" hidden><label>Nova categoria<input id="custom" maxlength="36" pattern=".*\\S.*"></label></div><small>Fatura de cartão não se registra aqui: ela aparece sozinha, com as compras que você anotou em Minhas despesas.</small>'+
  '<label>Para quem você deve?<input id="on" maxlength="36" placeholder="Ex.: banco, loja, parente"></label>'+
  '<label>Quantas parcelas faltam?<input id="count" type="number" inputmode="numeric" min="1" max="1200" required value="1"></label><small id="chint"></small>'+
  owedFree('Quanto você deve hoje? (R$)','oval')+owedDate('Quando você vai pagar?')+
  '<div id="calc"></div><small id="dhint"></small><p id="oerr" role="alert"></p>'+gold('Confirmar e salvar','')+'</form>')
 const f=$('dialog form'),label=(id,t)=>{$('#'+id).closest('label').firstChild.data=t}
 const warned=new Set(),warn=(id,t)=>!warned.has(id)&&(warned.add(id),owedSay(t),true)
 f.oninput=()=>{
  owedSay('')
  const n=val('count'),many=n>1
  $('#chint').textContent=many?'Conte só as que ainda vão vencer. O que está atrasado você lança direto em Minhas despesas.':'Se não é parcelada, deixe 1.'
  label('oval',many?'Valor de cada parcela (R$)':'Quanto você deve hoje? (R$)')
  label('odue',many?'Próximo vencimento':'Quando você vai pagar?')
  $('#calc').innerHTML=many&&val('oval')?row('Total a pagar',money(val('oval')*n))+(str('odue')?row('Última parcela',isoDay(plusMonths(str('odue'),n-1))):''):''
  $('#dhint').textContent=many?'Cada parcela entra sozinha em Minhas despesas no dia do vencimento.':'Nesse dia, entra sozinha em Minhas despesas.'
 }
 f.oninput()
 f.onsubmit=e=>{e.preventDefault()
  const fresh=str('cat')==='+',kind=fresh?str('custom'):str('cat'),n=val('count'),v=val('oval'),name=str('on')||kind
  if(!kind)return owedSay(fresh?'Digite o nome da categoria.':'Escolha a categoria.')
  if(fresh&&(kind.includes('›')||kind==='+'||state.labels[7].some(s=>s.toLocaleLowerCase()===kind.toLocaleLowerCase())))return owedSay('Essa categoria já existe ou tem um sinal que não pode usar.')
  // o aplicativo controla o caixa: só entra dívida que vai ser paga, com valor e data
  if(v<=0)return owedSay(n>1?'Digite o valor de cada parcela.':'Digite quanto você deve.')
  if(!owedAhead())return
  const key=JSON.stringify([merchant(name),n,n>1?v:0])
  const twin=n>1?unpaid().some(t=>merchant(t.d.n)===merchant(name)&&t.d.p===v):owedList().some(q=>!q.closed&&(owedNow(q)||q.unknown)&&merchant(q.n)===merchant(name))
  if(twin&&warn(key,'Você já cadastrou uma dívida com esse nome. Salve de novo só se for outra.'))return
  if(fresh)state.labels[7].push(kind)
  if(n>1){
   const d={n:name,kind,p:v,count:n,date:str('odue'),cat:categoryDestination(6,'Dívidas')||allCats()[0],id:++state.counter}
   state.plans.push(d);planMonth=period=d.date.slice(0,7);category=payment=''
  }else owedList().push({id:unique(),k:'aberta',kind,n:name,date:str('odue'),log:[{id:unique(),date:today,v}]})
  state.has=1;go(7)}}

function owedUpdate(id){
 const o=owedOf(id);if(!o)return go(7)
 const body=(o.unknown?owedNumber('Agora eu sei: quanto você deve hoje? (R$)','oval'):row('Você deve',money(owedNow(o)))+owedNumber('Quanto você pagou agora? (R$)','opaid',0)+owedNumber('Quanto a dívida aumentou? Juros, multa ou compra nova (R$)','omore',0)+owedAll)+owedDate('Quando você vai pagar o que falta?',o.date||'')
 modal('Atualizar · '+esc(o.n),'<form>'+body+'<label>Quando foi?<input type="date" id="owhen" required min="1900-01-01" max="'+today+'" value="'+today+'"></label>'+(o.unknown?'':sel('Forma de pagamento','omethod',opts(methods.filter(m=>m!==cc),'Pix')))+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Salvar','','gold wide')+'</form>')
 const f=$('dialog form'),first=$('#oval')||$('#opaid')
 let allow=''
 // o que muda no saldo e o que entra em Despesas, a partir do que está escrito na janela
 const step=()=>{const paid=$('#opaid')?val('opaid'):0,more=$('#omore')?val('omore'):0;return {paid,more,v:$('#oval')?val('oval'):$('#oquit').checked?0:round(owedNow(o)+more-paid)}}
 f.oninput=()=>{
  owedSay('')
  if(!first.value)return $('#ocalc').innerHTML=''
  const s=step()
  $('#ocalc').innerHTML=row('Vai ficar devendo',money(Math.max(0,s.v)))+(o.unknown?'':row('Entra em Despesas',money(s.paid)))
 }
 f.onsubmit=e=>{e.preventDefault()
  const s=step(),d=str('owhen'),cat=categoryDestination(6,'Dívidas')||allCats()[0]
  if($('#oquit')?.checked&&!s.paid)return owedSay('Digite quanto você pagou.')
  if(s.v<0)return owedSay('O pagamento ficou maior que a dívida. Confira os números.')
  if(o.unknown&&s.v<=0)return owedSay('Digite quanto você deve.')
  if(!o.unknown&&!s.paid&&!s.more&&str('odue')===(o.date||''))return owedSay('Digite quanto você pagou ou quanto a dívida aumentou.')
  if(d<owedLast(o).date&&allow!==d){allow=d;return owedSay('Essa data é anterior à última atualização, de '+isoDay(owedLast(o).date)+'. Salve de novo se o pagamento foi mesmo nesse dia.')}
  if(s.v>0&&!owedAhead())return
  const line={id:unique(),date:d,v:s.v,paid:s.paid,more:s.more,was:{date:o.date||null,unknown:!!o.unknown}}
  if(s.paid>0){
   const x=['Pagamento · '+o.n,s.paid,6,d,cat,str('omethod')||'Pix',null,null,{id:unique(),from:line.id}],key=JSON.stringify(x.slice(0,8))
   if(key!==allow&&state.items.some(a=>near(a,x))){allow=key;return owedSay('Já existe uma despesa parecida em Despesas. Salve de novo só se for outro pagamento.')}
   state.items.push(x)
  }
  delete o.unknown
  if(s.v>0)o.date=str('odue');else delete o.date
  o.log.push(line)
  go(7)}}

function owedUndo(id){modal('Desfazer a última anotação?',msg('O saldo volta ao que era antes. A despesa que essa anotação criou sai do histórico.')+wide('Desfazer anotação',"owedBack('"+id+"')"))}
function owedBack(id){
 const o=owedOf(id);if(!o||o.log.length<2)return go(7)
 const line=o.log.at(-1),was=line.was||{}
 binSave(o.n,()=>{
  o.log.pop()
  state.items=state.items.filter(x=>meta(x).from!==line.id)
  if(was.date)o.date=was.date;else delete o.date
  if(was.unknown)o.unknown=true
 })}
// Trocar por parcelas: o saldo sai daqui e o acordo entra como dívida parcelada.
function owedDeal(id){
 const o=owedOf(id);if(!o)return go(7)
 partsDebt(-1,o.n.slice(0,27)+' · acordo',d=>{o.closed=d.id})}
function owedBroken(id){
 const o=owedOf(id);if(!o)return go(7)
 form('O acordo foi quebrado',msg('As parcelas que faltavam saem da lista. O que você já pagou continua em Despesas.')+owedNumber('Quanto você deve agora? (R$)','oval')+owedDate('Quando você vai pagar?','',true),()=>{
  const plan=state.plans.find(d=>d.id===o.closed)
  binSave(o.n,()=>{
   if(plan){state.plans=state.plans.filter(d=>d!==plan);state.items.forEach(x=>{if(x[6]?.startsWith(plan.id+'-')){x[6]=null;Object.assign(meta(x),{settled:true,debt:o.id})}})}
   o.log.push({id:unique(),date:today,v:val('oval'),paid:0,more:0,deal:true})
   delete o.closed;o.date=str('odue')
  })})}
function owedDrop(id){const o=owedOf(id);if(o)askDrop(o.n,"owedGone('"+id+"')")}
function owedGone(id){const o=owedOf(id);if(!o)return go(7);dropDebt(o.n,state.plans.find(d=>d.id===o.closed),o)}

function owedEdit(id){const o=owedOf(id);if(!o)return go(7)
 form('Editar dívida',kindPick('okind',o.kind)+field('Para quem você deve?','on',o.n)+(owedNow(o)?owedDate('Quando você vai pagar?',o.date||'',true):'')+(o.guar?'<label class="check"><input type="checkbox" id="oguar" checked>A dívida é de outra pessoa e eu sou fiador</label>':''),()=>{o.n=str('on');if($('#odue'))o.date=str('odue');if(str('okind'))o.kind=str('okind');if($('#oguar'))o.guar=$('#oguar').checked})
 createKind('okind')}
// Quitar a dívida parcelada por outro valor: o pagamento fecha todas as parcelas que faltavam.
function quitPlan(id){
 const d=state.plans.find(x=>x.id===id),left=unpaid().filter(t=>t.d.id===id);if(!d||!left.length)return go(7)
 const total=totalDue(left)
 modal('Quitar o que falta',row('Faltam '+left.length+' parcelas',money(total))+'<form>'+input('Quanto você pagou para quitar? (R$)','paidNow','',.01)+'<label>Pago em<input type="date" id="when" required min="1900-01-01" max="'+today+'" value="'+today+'"></label>'+sel('Forma de pagamento','method',opts(methods.filter(m=>m!==cc),'Pix'))+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Quitar dívida','','gold wide')+'</form>')
 const f=$('dialog form')
 let allow=''
 f.oninput=()=>{owedSay('');const gap=round(total-val('paidNow'));$('#ocalc').innerHTML=str('paidNow')?row(gap<0?'Pagou a mais':'Você economizou',money(Math.abs(gap))):''}
 f.onsubmit=e=>{e.preventDefault()
  const x=['Quitação · '+d.n,val('paidNow'),6,str('when'),d.cat,str('method'),left[0].key,null,{id:unique()}],key=JSON.stringify(x.slice(0,8))
  if(key!==allow&&state.items.some(a=>!a[6]&&near(a,x))){allow=key;return owedSay('Já existe uma despesa parecida em Despesas. Salve de novo só se for outro pagamento.')}
  state.items.push(x);d.quit=left[0].key;go(7)}}

// No dia do vencimento a parcela entra sozinha em Despesas, qualquer que seja a categoria da dívida, e sai do que falta pagar.
// Nada espera confirmação: o que já venceu nunca fica em Dívidas. `auto` é o próximo dia a conferir: cada vencimento passa por aqui uma vez só,
// e a parcela que a pessoa excluiu de Despesas não volta (ver schedule).
function postDue(){
 if(!state?.plans||!state.labels?.[7])return
 const next=new Date(Date.parse(today+'T12:00Z')+864e5).toISOString().slice(0,10)
 for(const t of schedule()){
  if(t.paid!=null||t.date>today)continue
  // a pessoa já tinha anotado este pagamento à mão: usa a anotação dela, sem repetir o gasto
  const own=t.d.card?-1:state.items.findIndex(a=>a[2]===6&&!a[6]&&a[1]===t.d.p&&a[5]!==cc&&!['settled','from','buy','bill'].some(k=>a[8]?.[k])&&distance(a[3],t.date)<=3&&rootOf(a[4])===rootOf(t.d.cat))
  if(own>=0)linkPayment(own,t.key)
  else state.items.push(partPayment(t,t.d.p,t.date,t.d.card?cc:'Não informado',{auto:true}))
 }
 for(const o of owedList()){
  const v=owedNow(o)
  if(!owedCounts(o)||!v||!o.date||o.date>today)continue
  // o mesmo vencimento tem o mesmo identificador em qualquer aparelho: quem abriu depois reconhece que ele já entrou
  let id=o.id.slice(0,40)+'-'+o.date;while(o.log.some(l=>l.id===id)||state.items.some(x=>x[8]?.id===id))id+='-2'
  const line={id,date:o.date,v:0,paid:v,more:0,auto:true,was:{date:o.date,unknown:false}}
  state.items.push(['Pagamento · '+o.n,v,6,o.date,categoryDestination(6,'Dívidas')||allCats()[0],'Não informado',null,null,{id,from:id}])
  delete o.date;o.log.push(line)
 }
 // dívida quitada de uma vez: se a pessoa desfizer, os vencimentos que passaram ainda precisam entrar
 for(const d of state.plans)if(!(d.auto>=next)&&!(d.quit&&state.items.some(x=>x[6]===d.quit)))d.auto=next
}
function owedCards(){
 return owedList().map(o=>{
  const v=owedNow(o),plan=o.closed&&state.plans.some(d=>d.id===o.closed)
  const gone=round(o.log.reduce((s,x)=>s+owedSkip(x),0)),paid=round(o.log.reduce((s,x)=>s+(x.paid||0),0)-gone),q="('"+o.id+"')"
  if(o.closed)return card(tag(plan?'Agora em parcelas':'Sem acordo')+head(esc(o.n))+'<p>'+(plan?'Acompanhe pelas parcelas do acordo.':'O cadastro das parcelas foi excluído. Se você ainda deve, toque abaixo.')+'</p>'+debtTools(small(plan?'O acordo foi quebrado':'Ainda devo','owedBroken'+q),small('Excluir','owedDrop'+q)))
  return card(tag(o.unknown?'Valor ainda não informado':o.guar?'Você é fiador':v===0?gone?'Saiu das dívidas':'Quitada':esc(o.kind||'Sem parcela certa'))+head(esc(o.n))+
   (o.unknown?'<p>Peça o valor por escrito e anote aqui.</p>':'<div class="row"><span>'+(o.guar?'Não soma no seu total':'Você deve')+'</span><b>'+money(v)+'</b></div>')+
   (o.date&&(v||o.unknown)?row('Vence em',isoDay(o.date)):v&&!o.guar?'<p>Toque em Editar e escolha o dia do pagamento, para ela entrar em Minhas despesas.</p>':'')+
   (paid?row('Já pago',money(paid)):'')+row('Última atualização',isoDay(o.log.map(x=>x.date).sort().at(-1)))+
   (o.log.length>1?'<details><summary>Ver histórico</summary>'+o.log.map(x=>row(isoDay(x.date),money(x.v))).join('')+(owedLast(o).auto?'':owedLast(o).deal?'<small>Para voltar ao acordo, restaure pela Lixeira.</small>':btn('Desfazer a última anotação','owedUndo'+q,'link'))+'</details>':'')+
   btn(o.unknown?'Já sei o valor':'Atualizar ou pagar','owedUpdate'+q,'dark')+debtTools(v>0?small('Fiz um acordo em parcelas','owedDeal'+q):'',small('Editar','owedEdit'+q),small('Excluir','owedDrop'+q)))
 }).join('')}
