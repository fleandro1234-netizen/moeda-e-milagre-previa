// Dívida sem parcela certa: cartão não pago inteiro e valor em aberto.
// state.owed=[{id,k,n,date,limit,old,unknown,guar,closed,log:[{id,date,v,paid,fee,more,was,deal}]}]
// O lançamento que uma anotação cria em Despesas guarda o id dela em x[8].from, para desfazer os dois juntos.
// k: 'cartao' | 'aberta'. Vale sempre a última anotação: o saldo novo substitui o antigo, nunca soma.
// old: parte do cartão que ainda não está em Despesas. Ela vira gasto quando é paga; o resto já foi gasto antes.
// O aplicativo não calcula juros: usa o que a pessoa lê no banco ou na fatura.
const owedKinds={cartao:'Cartão de crédito',aberta:'Sem parcela certa'}
const owedList=()=>state.owed??=[]
const owedOf=id=>owedList().find(o=>o.id===id)
const owedLast=o=>o.log.at(-1)
const owedNow=o=>o.closed||o.unknown?0:owedLast(o).v
const owedCounts=o=>!o.guar&&!o.unknown&&!o.closed
const owedTotal=()=>round(owedList().filter(owedCounts).reduce((s,o)=>s+owedNow(o),0))
// Só entra no compromisso do mês o que tem data naquele mês.
const owedDue=m=>round(owedList().filter(o=>owedCounts(o)&&o.date?.startsWith(m)).reduce((s,o)=>s+owedNow(o),0))
// Compra de fatura que não foi paga inteira: continua em Meus cartões, mas em Despesas vale cada pagamento, no mês em que ele saiu.
const counts=x=>!x[8]?.held
const heldBy=ids=>state.items.filter(x=>x[8]?.held&&(ids.includes(x[8].paidBy)||ids.includes(x[8].from)))
const heldSum=ids=>round(sum(heldBy(ids)))
// Reparte o pagamento nas categorias das compras. O que passa delas (juros, compra não anotada) fica na categoria do próprio pagamento.
function spread(x,ids,whole,amount=x[1]){
 const by=new Map(),add=(m,c,v)=>v>0&&m.set(c,round((m.get(c)||0)+v)),held=heldBy(ids)
 if(!held.length||amount<=0)return x
 for(const h of held)for(const [c,v] of h[8].parts||[[h[4],h[1]]])add(by,c,v)
 add(by,x[4],round(whole-sum(held)))
 const all=[...by],size=all.reduce((s,p)=>s+p[1],0),out=new Map();let run=0,gone=0
 for(const [c,v] of all){run+=v;const upto=Math.round(amount*100*run/size);add(out,c,(upto-gone)/100);gone=upto}
 add(out,x[4],round(x[1]-amount))
 const parts=[...out];x[4]=parts.reduce((a,b)=>b[1]>a[1]?b:a)[0]
 if(parts.length>1)x[8].parts=parts
 return x
}
const owedSpread=(o,x,amount)=>spread(x,o.log.map(l=>l.id),round(o.log[0].v+(o.log[0].paid||0)+heldSum(o.log.slice(1).map(l=>l.id))),amount)
// Vencimento que entrou sozinho em Despesas e a pessoa excluiu: não saiu do bolso, então não conta como pago.
const owedSkip=(o,x)=>(x.auto||x===o.log[0]&&heldBy([x.id]).length)&&!state.items.some(i=>meta(i).from===x.id&&counts(i))?x===o.log[0]?x.paid||0:o.k==='cartao'?Math.min(x.was?.old||0,x.paid||0):x.paid||0:0
// O que saiu do bolso em cada anotação. Compra nova da fatura fica fora: já está nos gastos de cada mês.
// Fatura anotada aqui e paga em parte: as compras dela não contam mais, então vale tudo o que foi pago.
function owedOut(o,x,j){
 const paid=round((x.paid||0)-owedSkip(o,x)),tied=state.items.some(i=>i[8]?.paidBy===x.id&&counts(i))
 if(!j)return tied||state.items.some(i=>i[8]?.from===x.id&&!i[6])?paid:0
 return o.k==='cartao'&&!(tied&&x.v)?Math.min(paid,round(o.log[j-1].v+(x.fee||0)+heldSum([x.id]))):paid
}
const owedPaid=m=>round(owedList().reduce((s,o)=>s+o.log.reduce((t,x,j)=>x.date.startsWith(m)?t+owedOut(o,x,j):t,0),0))
const owedMonth=m=>round(owedDue(m)+owedPaid(m))
const owedNumber=(label,id,v='',hint='')=>input(label,id,v,0)+(hint?'<small>'+hint+'</small>':'')
const owedDate=(label,v='',must=false)=>'<label>'+label+'<input type="date" id="odue" min="'+(must?today+'" required':'2000-01-01"')+' max="2200-12-31" value="'+esc(v)+'"></label>'
const owedFree=(label,id)=>'<label>'+label+'<input inputmode="decimal" type="number" min="0" max="9999999" step=".01" id="'+id+'"></label>'
const owedAll='<label class="check"><input type="checkbox" id="oquit">Com esse pagamento a dívida acabou, mesmo com desconto</label>'
const owedYes=(label,id,yes,no)=>sel(label,id,opt('','Escolha uma opção','')+opt('1',yes,'-')+opt('0',no,'-'))
const owedAsk=()=>owedYes('As compras dessa fatura já estão em Despesas aqui no aplicativo?','olist','Sim, eu anotei as compras','Não, não anotei essas compras aqui')
// Parcela já cadastrada que veio dentro da fatura: vira gasto agora e sai das parcelas, sem dinheiro sair do bolso.
const owedNext=()=>state.plans.filter(d=>!d.bill&&(d.card||!d.kind||debtOrigin(d.kind)==='Cartão de crédito')).map(d=>unpaid().find(t=>t.d.id===d.id)).filter(Boolean)
const owedParts=()=>owedNext().map((t,i)=>'<label class="check"><input type="checkbox" id="opar'+i+'">A parcela '+(t.j+1)+' de '+t.d.count+' de '+esc(t.d.n)+' ('+money(t.d.p)+') veio nessa fatura</label>').join('')
const owedPicked=()=>owedNext().filter((t,i)=>$('#opar'+i)?.checked)
function owedTakeParts(name,from,date){
 for(const t of owedPicked())state.items.push([t.d.n+' · '+(t.j+1)+'/'+t.d.count,partCost(t.d,t.d.p),6,date,t.d.cat,cc,t.key,name,{id:unique(),cash:0,from,held:true}])
}
// Toda dívida tem dia para sair do caixa, de hoje em diante. O que já passou é despesa.
const owedAhead=()=>str('odue')>=today||owedSay('Escolha o dia em que você vai pagar, de hoje em diante. O que já está atrasado você lança direto em Minhas despesas.')
const owedSay=t=>{$('#oerr').textContent=t}

// Fatura em aberto: compras anotadas num cartão que ainda não foram pagas. No dia do vencimento ela sai das dívidas.
function openInvoices(from=today){
 const map=new Map()
 for(const x of state.items){
  if(x[2]!==6||x[5]!==cc||x[6]||meta(x).bill||isOpeningBalance(x[4])||!cardAt(x[7]))continue
  const date=cashDate(x);if(date<from)continue
  const key=x[7]+'|'+date,v=map.get(key)||{card:x[7],date,v:0,items:[]}
  v.v=round(v.v+x[1]);v.items.push(x);map.set(key,v)
 }
 return [...map.values()].sort((a,b)=>a.date.localeCompare(b.date))
}
// Fatura registrada com o total do banco e ainda dentro do prazo.
const openBills=()=>state.bills.filter(b=>!rolled(b)&&owing(b)>0)
const invoiceTotal=()=>round(openInvoices().reduce((s,v)=>s+v.v,0)+openBills().reduce((s,b)=>s+owing(b),0))
// Compras à vista no cartão que vencem naquele mês. As parceladas já contam entre as parcelas.
const cardSingles=m=>round(sum(state.items.filter(x=>x[2]===6&&x[5]===cc&&!x[6]&&!x[8]?.settled&&!x[8]?.buy&&counts(x)&&!stillOwed(x)&&!isOpeningBalance(x[4])&&cardAt(x[7])&&cashDate(x).startsWith(m))))
// A fatura desta compra virou outra dívida (o que faltou pagar ou o parcelamento do banco)?
function invoiceDebt(x){
 const by=x[8]?.paidBy
 return by?owedList().flatMap(o=>o.log).find(l=>l.id===by)||state.plans.find(d=>'p'+d.id===by):null
}
// Enquanto ela não é quitada, o valor conta lá, e não outra vez na compra.
const stillOwed=x=>{const d=invoiceDebt(x);return !!d&&d.v!==0}
// Compra de fatura que a pessoa já marcou como paga: conta no mês do pagamento.
const paidEarly=x=>!!x[8]?.bill&&counts(x)&&!stillOwed(x)&&!!state.bills.find(b=>b.id===x[8].bill)?.auto
const rebill=()=>{for(const b of state.bills)if(b.auto)b.total=b.paid=round(sum(billItems(b)));state.bills=state.bills.filter(b=>!b.auto||billItems(b).length)}
// Baixa a fatura: as compras dela contam em Despesas na data dada. `by` é a anotação da dívida que ficou, para desfazer junto.
function settleInvoice(v,date,by){
 let b=state.bills.find(b=>b.auto&&b.card===v.card&&b.date===date)
 if(!b)state.bills.push(b={id:unique(),card:v.card,date,total:0,paid:0,mode:modesBill[1],auto:true})
 for(const x of v.items)Object.assign(meta(x),{bill:b.id,manual:true},by?{paidBy:by,held:true}:{})
 rebill()
}
function reopenInvoices(test){for(const x of state.items)if(x[8]?.bill&&test(x)){delete x[8].bill;delete x[8].manual;delete x[8].paidBy;delete x[8].held}rebill()}
function unpayInvoice(i){const b=state.bills[i];if(b?.auto)reopenInvoices(x=>x[8].bill===b.id);invoicePeriod=cardStart();go(12)}
const invoiceAt=(i,date)=>openInvoices().find(v=>v.card===state.cards[i]?.n&&v.date===date)
function payInvoice(i,date){
 const v=invoiceAt(i,date);if(!v)return go(page)
 modal('Já paguei a fatura',row(esc(v.card),money(v.v))+'<form><label>Pago em<input type="date" id="when" required min="'+v.items.map(x=>x[3]).sort().at(-1)+'" max="'+today+'" value="'+today+'"></label><small>As compras entram em Despesas no mês desse pagamento.</small>'+btn('Salvar pagamento','','gold wide')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();settleInvoice(v,str('when'));go(page)}}
const invoiceButtons=v=>{const at='('+state.cards.findIndex(c=>c.n===v.card)+",'"+v.date+"')";return actions(btn('Já paguei','payInvoice'+at,'dark'),btn('Não vou pagar inteira','shortInvoice'+at,'link'))}
const shortInvoice=(i,date)=>owedForm(invoiceAt(i,date))
function invoiceCards(){
 const all=openInvoices(),loose=looseItems()
 return [...new Set(all.map(v=>v.card))].map(name=>{
  const list=all.filter(v=>v.card===name)
  return card(tag('Cartão de crédito')+head(esc(name))+'<div class="row"><span>Faturas em aberto</span><b>'+money(round(list.reduce((s,v)=>s+v.v,0)))+'</b></div>'+
   list.map((v,i)=>'<details'+(i?'':' open')+'><summary>Vence em '+isoDay(v.date)+' · '+money(v.v)+'</summary>'+v.items.map(x=>row(esc(partName(x))+'<small> · compra em '+isoDay(x[3])+'</small>',money(x[1]))).join('')+(i?'':invoiceButtons(v))+'</details>').join('')+
   '<small>Cada compra entra em Despesas no mês em que a fatura é paga. Depois do vencimento, a fatura sai daqui.</small>')
 }).join('')+
 openBills().map(b=>card(tag('Cartão de crédito')+head(esc(b.card))+row('Vence em '+isoDay(b.date),money(owing(b)))+small('Detalhes e pagamento','billDetails('+state.bills.indexOf(b)+')'))).join('')+
 (loose.length?card(head('Compras sem cartão cadastrado')+row('Total',money(sum(loose)))+'<p>Cadastre o cartão para essas compras ficarem na fatura certa. Por enquanto, elas contam em Despesas na data da compra.</p>'+btn('Cadastrar cartão','registerCard()','dark')):'')
}
// Escolha da fatura já anotada, nas janelas de fatura não paga inteira e de fatura parcelada pelo banco.
// Só as que já venceram há pouco e a próxima de cada cartão: as outras ainda nem fecharam.
const invoiceChoices=()=>openInvoices(plusMonths(today,-1)).filter((v,i,all)=>v.date<today||!all.slice(0,i).some(q=>q.card===v.card&&q.date>=today))
const invoicePick=list=>list.length?sel('Qual fatura?','oinv',opt('','Escolha uma opção','')+list.map((v,i)=>opt(String(i),v.card+' · vence em '+isoDay(v.date)+' · '+money(v.v),'-')).join('')+opt('-','Outra, que eu não anotei aqui','')):''
function wireInvoices(list,name,fill,pick){
 const chosen=()=>list[$('#oinv')?.value]
 if(!list.length)return chosen
 const show=()=>{
  const v=chosen(),other=str('oinv')==='-'
  for(const id of [name,'olist'])$('#'+id).closest('label').hidden=!other
  $('#'+name).required=other
  if(v){$('#'+name).value=v.card;$('#olist').value='1';fill(v)}else $('#olist').value=''
 }
 $('#oinv').onchange=show
 if(pick)$('#oinv').value=String(list.findIndex(v=>v.card===pick.card&&v.date===pick.date))
 show()
 return chosen
}

// Um formulário só, como o de despesa. Pergunta a mais só aparece quando, sem ela, a conta sairia errada.
// As categorias de dívida ficam em state.labels[7], ao lado das de receita (5) e de despesa (6): dá para criar, editar e excluir.
const debtKinds=['Cartão de crédito','Empréstimo','Financiamento','Carnê ou crediário','Acordo','Parente ou amigo','Imposto','Outra']
const debtHints={
 'Cartão de crédito':'É a fatura que ficou sem pagar. Compra nova no cartão você anota em Minhas despesas.'}
// Qual categoria de fábrica é esta, mesmo que a pessoa tenha trocado o nome dela.
const debtOrigin=c=>debtKinds.find(s=>categoryDestination(7,s)===c)
const debtTag=o=>o.kind?esc(o.kind)+' · ':''
const kindPick=(id,v)=>sel('Categoria',id,(state.labels[7].includes(v)?'':opt('','Sem categoria',''))+opts(state.labels[7],v))
function newDebt(i=-1){
 if(i>=0)return partsDebt(i)
 const list=invoiceChoices(),known=new Set(list.flatMap(v=>v.items))
 // Há compra recente no crédito fora das faturas da lista? Só nesse caso é preciso perguntar se as compras já foram anotadas.
 const noted=state.items.some(x=>x[2]===6&&[cc,'Não informado'].includes(x[5])&&!known.has(x)&&!isOpeningBalance(x[4])&&x[3]>=plusMonths(today,-3))
 modal('Cadastrar dívida','<form>'+sel('Categoria','cat',opt('','Escolha uma opção','')+opts(state.labels[7],'')+opt('+','Criar categoria…',''),'showCustom()')+'<div id="otherCat" hidden><label>Nova categoria<input id="custom" maxlength="36" pattern=".*\\S.*"></label></div><small id="khint" hidden></small>'+
  (list.length?sel('Qual fatura?','oinv',opt('','Escolha uma opção','')+list.map((v,i)=>opt(String(i),v.card+' · vence em '+isoDay(v.date)+' · '+money(v.v),'-')).join('')+opt('-','Outra fatura','')):'')+
  '<label>Para quem você deve?<input id="on" maxlength="36" placeholder="Ex.: banco, loja, parente"></label>'+
  '<label>Quantas parcelas faltam?<input id="count" type="number" inputmode="numeric" min="1" max="1200" required value="1"></label><small id="chint"></small>'+
  owedFree('Quanto você deve hoje? (R$)','oval')+owedDate('Quando você vai pagar?')+owedAsk()+owedFree('Quanto era a dívida antes de parcelar? (R$)','before')+
  '<div id="calc"></div><small id="dhint"></small><p id="oerr" role="alert"></p>'+gold('Confirmar e salvar','')+'</form>')
 const f=$('dialog form'),label=(id,t)=>{$('#'+id).closest('label').firstChild.data=t},show=(id,on)=>{$('#'+id).closest('label').hidden=$('#'+id).disabled=!on}
 let filled=''
 const warned=new Set(),warn=(id,t)=>!warned.has(id)&&(warned.add(id),owedSay(t),true)
 const read=()=>{
  const fresh=str('cat')==='+',kind=fresh?str('custom'):str('cat'),origin=fresh?null:debtOrigin(kind),k=origin==='Cartão de crédito'?'cartao':'aberta'
  const n=val('count'),chosen=k==='cartao'?list[$('#oinv')?.value]:null
  const ask=k==='cartao'&&!chosen&&noted&&(!list.length||str('oinv')==='-')
  return {fresh,kind,origin,k,n,chosen,ask,was:ask&&str('olist')==='1',ready:chosen&&n<2?Math.max(0,round(chosen.v-val('oval'))):0}
 }
 f.oninput=()=>{
  const {origin,k,n,chosen,ask,was,ready}=read(),many=n>1
  $('#khint').textContent=debtHints[origin]||'';$('#khint').hidden=!debtHints[origin]
  if(list.length)show('oinv',k==='cartao')
  show('on',!chosen);label('on',k==='cartao'?'Qual cartão?':'Para quem você deve?')
  $('#chint').textContent=many?'Conte só as que ainda vão vencer. O que está atrasado você lança direto em Minhas despesas.':k==='cartao'?'Se o banco não parcelou a fatura, deixe 1.':'Se não é parcelada, deixe 1.'
  label('oval',many?'Valor de cada parcela (R$)':k==='cartao'?'Quanto falta pagar da fatura? (R$)':'Quanto você deve hoje? (R$)')
  label('odue',many?'Próximo vencimento':'Quando você vai pagar?')
  show('olist',ask);show('before',ask&&many&&str('olist')==='1')
  // escolheu a fatura: o valor dela já entra, e some se virar parcela ou outra fatura
  if($('#oval').value===filled){filled=chosen&&!many?String(chosen.v):'';$('#oval').value=filled}
  $('#calc').innerHTML=many&&val('oval')?row('Total a pagar',money(val('oval')*n))+(str('odue')?row('Última parcela',isoDay(plusMonths(str('odue'),n-1))):''):''
  $('#dhint').textContent=many?'Cada parcela entra sozinha em Minhas despesas no dia do vencimento.':was?'Nesse dia, sai das dívidas. As compras já estão em Minhas despesas.':(ready&&val('oval')?'Os '+money(ready)+' que você já pagou entram em Minhas despesas hoje. O resto entra sozinho no dia que você escolheu.':'Nesse dia, entra sozinha em Minhas despesas.')
 }
 f.oninput()
 f.onsubmit=e=>{e.preventDefault()
  const {fresh,kind,k,n,chosen,ask,was,ready}=read(),v=val('oval'),name=chosen?chosen.card:str('on')||kind
  if(!kind)return owedSay(fresh?'Digite o nome da categoria.':'Escolha a categoria.')
  if(fresh&&(kind.includes('›')||kind==='+'||state.labels[7].some(s=>s.toLocaleLowerCase()===kind.toLocaleLowerCase())))return owedSay('Essa categoria já existe ou tem um sinal que não pode usar.')
  if(k==='cartao'&&list.length&&!str('oinv'))return owedSay('Escolha qual é a fatura.')
  if(ask&&!str('olist'))return owedSay('Responda se as compras já estão em Despesas.')
  // o aplicativo controla o caixa: só entra dívida que vai ser paga, com valor e data
  if(v<=0)return owedSay(n>1?'Digite o valor de cada parcela.':'Digite quanto você deve.')
  if(!owedAhead())return
  if(n>1&&ask&&was&&val('before')<=0)return owedSay('Digite quanto era a dívida antes de parcelar.')
  const key=JSON.stringify([merchant(name),k,n,n>1?v:0])
  const twin=n>1?unpaid().some(t=>merchant(t.d.n)===merchant(name)&&t.d.p===v):owedList().some(q=>q.k===k&&!q.closed&&(owedNow(q)||q.unknown)&&merchant(q.n)===merchant(name))
  if(twin&&warn(key,'Você já cadastrou uma dívida com esse nome. Salve de novo só se for outra.'))return
  if(fresh)state.labels[7].push(kind)
  if(n>1){
   const d={n:name,kind,p:v,count:n,date:str('odue'),cat:categoryDestination(6,'Dívidas')||allCats()[0],id:++state.counter}
   // compras já contadas em Despesas: só o que passar desse valor é gasto novo
   if(was)d.base=val('before')
   if(chosen)settleInvoice(chosen,chosen.date,'p'+d.id)
   state.plans.push(d);planMonth=period=d.date.slice(0,7);category=payment=''
  }else{
   const o={id:unique(),k,kind,n:name,log:[{id:unique(),date:today,v}]}
   if(k==='cartao')o.old=was?0:v
   o.date=str('odue')
   if(chosen){settleInvoice(chosen,chosen.date,o.log[0].id);if(ready)owedFirst(o,ready)}
   owedList().push(o)
  }
  state.has=1;go(7)}}

// O que já foi pago da fatura entra em Despesas hoje.
function owedFirst(o,paid){
 const line=o.log[0];line.paid=paid
 state.items.push(owedSpread(o,['Pagamento · '+o.n,paid,6,today,categoryDestination(6,'Dívidas')||allCats()[0],'Pix',null,null,{id:unique(),from:line.id}]))
}
// Fatura não paga inteira, com o total e o que já foi pago dela: abre pela fatura, em Meus cartões.
function owedForm(pick){
 const k='cartao',list=invoiceChoices()
 const body=invoicePick(list)+field('Qual cartão?','on')+owedNumber('Quanto veio na fatura toda? (R$)','otot')+owedNumber('Quanto você já pagou dela? (R$)','opaid',0)+owedDate('Quando você vai pagar o que falta?')+owedAsk()+
   '<label class="check" id="onoteBox" hidden><input type="checkbox" id="onote" checked>O que eu já paguei dela ainda não está em Despesas. Anotar agora</label>'+owedParts()
 modal(owedKinds[k],'<form>'+body+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Salvar dívida','','gold wide')+'</form>')
 $('#on').placeholder='Ex.: Cartão azul'
 if(cardList().length){$('#on').insertAdjacentHTML('afterend','<datalist id="ocards">'+cardList().map(n=>'<option>'+esc(n)+'</option>').join('')+'</datalist>');$('#on').setAttribute('list','ocards')}
 const chosen=wireInvoices(list,'on',v=>{$('#otot').value=v.v;const next=plusMonths(v.date,1);if(next>=today)$('#odue').value=next},pick)
 const beyond=()=>chosen()?Math.max(0,round(val('otot')-chosen().v)):0
 const f=$('dialog form')
 let allow=''
 f.oninput=()=>{$('#onoteBox').hidden=!(val('opaid')&&str('olist')==='0');$('#ocalc').innerHTML=str('otot')&&val('otot')>val('opaid')?row('Falta pagar',money(round(val('otot')-val('opaid'))))+'<small>O banco cobra juros sobre esse valor. Quando a próxima fatura chegar, toque em Atualizar.</small>'+(beyond()?' <small>Na fatura há '+money(beyond())+' que você não anotou. Esse valor entra em Despesas quando você pagar.</small>':'')+(chosen()?' <small>Em Despesas entra só o que você pagar: '+(val('opaid')?money(val('opaid'))+' hoje e ':'')+money(round(val('otot')-val('opaid')))+' no dia que você escolher.</small>':''):''}
 f.onsubmit=e=>{e.preventDefault()
  const o={id:unique(),k,n:str('on'),log:[]}
  const v=round(val('otot')-val('opaid'))
  if(list.length&&!str('oinv'))return owedSay('Escolha qual é a fatura.')
  if(v<=0)return owedSay('Se a fatura foi paga inteira, não há dívida para cadastrar.')
  if(!owedAhead())return
  if(!str('olist'))return owedSay('Responda se as compras já estão em Despesas.')
  const parts=round(owedPicked().reduce((s,t)=>s+t.d.p,0))
  if(parts>val('otot'))return owedSay('As parcelas marcadas somam mais que a fatura. Confira.')
  o.old=!chosen()&&str('olist')==='1'?Math.min(v,parts):v
  o.date=str('odue')
  if(allow!==o.n&&owedList().some(q=>q.k===k&&!q.closed&&(owedNow(q)||q.unknown)&&merchant(q.n)===merchant(o.n))){allow=o.n;return owedSay('Você já cadastrou uma dívida com esse nome. Salve de novo só se for outra.')}
  const line={id:unique(),date:today,v}
  o.log.push(line)
  if(!$('#onoteBox').hidden&&$('#onote').checked){line.paid=val('opaid');state.items.push(['Pagamento · '+o.n,val('opaid'),6,today,categoryDestination(6,'Dívidas')||allCats()[0],'Pix',null,null,{id:unique(),from:line.id}])}
  owedTakeParts(o.n,line.id,today)
  if(chosen()){settleInvoice(chosen(),chosen().date,line.id);if(val('opaid'))owedFirst(o,val('opaid'))}
  owedList().push(o);state.has=1;go(7)}}

// O que muda no saldo e o que entra em Despesas, a partir do que está escrito na janela.
function owedStep(o){
 const was=owedNow(o),paid=$('#opaid')?val('opaid'):0,fee=$('#ofee')?val('ofee'):0,more=$('#omore')?val('omore'):0
 if(o.k==='cartao'){
  const more2=round(($('#otake')?.checked?owedNextInvoice(o).v:0)+owedPicked().reduce((s,t)=>s+t.d.p,0)),pool=round((o.old||0)+more2)
  const v=$('#oquit').checked?0:round(val('otot')-paid),part=Math.min(pool,Math.max(0,round(paid-fee)))
  return {v,was,paid,fee,more,cost:round(fee+part),part,fresh:Math.max(0,round(val('otot')-was-fee-more2)),old:Math.min(Math.max(0,v),round(pool-part))}
 }
 return {v:$('#oval')?val('oval'):$('#oquit').checked?0:round(was+more-paid),was,paid,fee,more,cost:paid,fresh:0,old:0}
}
// A próxima fatura do mesmo cartão, com as compras anotadas aqui.
const owedNextInvoice=o=>openInvoices(owedLast(o).date).find(v=>merchant(v.card)===merchant(o.n))
function owedUpdate(id){
 const o=owedOf(id);if(!o)return go(7)
 const next=o.k==='cartao'?owedNextInvoice(o):null
 let touched=false
 const body=o.k==='cartao'?row('Faltava pagar',money(owedNow(o)))+owedNumber('Quanto veio na fatura nova? (R$)','otot')+owedNumber('Quanto você pagou dela? (R$)','opaid',0)+owedNumber('Quanto veio de juros e taxas nessa fatura? (R$)','ofee',0)+owedDate('Quando você vai pagar o que falta?',o.date?plusMonths(o.date,1):'')+(next?'<label class="check"><input type="checkbox" id="otake">As compras que anotei para a fatura de '+isoDay(next.date)+' ('+money(next.v)+') estão nesse valor</label>':'')+owedAll+owedParts()
  :(o.unknown?owedNumber('Agora eu sei: quanto você deve hoje? (R$)','oval'):row('Você deve',money(owedNow(o)))+owedNumber('Quanto você pagou agora? (R$)','opaid',0)+owedNumber('Quanto a dívida aumentou? Juros, multa ou compra nova (R$)','omore',0)+owedAll)+owedDate('Quando você vai pagar o que falta?',o.date||'')
 modal('Atualizar · '+esc(o.n),'<form>'+body+'<label>Quando foi?<input type="date" id="owhen" required min="1900-01-01" max="'+today+'" value="'+today+'"></label>'+(o.unknown?'':sel('Forma de pagamento','omethod',opts(methods.filter(m=>m!==cc),'Pix')))+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Salvar','','gold wide')+'</form>')
 const f=$('dialog form'),first=$('#otot')||$('#oval')||$('#opaid')
 let allow=''
 if(next)$('#otake').onchange=()=>{touched=true;f.oninput()}
 f.oninput=()=>{
  owedSay('')
  if(next&&!touched)$('#otake').checked=val('otot')>=round(owedNow(o)+val('ofee')+next.v)
  if(!first.value)return $('#ocalc').innerHTML=''
  const s=owedStep(o)
  $('#ocalc').innerHTML=row('Vai ficar devendo',money(Math.max(0,s.v)))+(o.unknown?'':row('Entra em Despesas',money(s.cost)))+
   (s.fresh?row('Compras novas nessa fatura',money(s.fresh))+'<small>Confira se elas já estão em Despesas. </small>':'')+
   (o.k!=='aberta'&&s.old+s.part>0?'<small>Em Despesas entra só o que você pagou agora.</small>':o.k!=='aberta'?'<small>Os juros entram como gasto. As compras já feitas não entram de novo.</small>':'')
 }
 f.onsubmit=e=>{e.preventDefault()
  const s=owedStep(o),d=str('owhen'),cat=categoryDestination(6,'Dívidas')||allCats()[0]
  if($('#oquit')?.checked&&!s.paid)return owedSay('Digite quanto você pagou.')
  if(s.v<0)return owedSay('O pagamento ficou maior que a dívida. Confira os números.')
  if(o.unknown&&s.v<=0)return owedSay('Digite quanto você deve.')
  if(o.k==='aberta'&&!o.unknown&&!s.paid&&!s.more&&str('odue')===(o.date||''))return owedSay('Digite quanto você pagou ou quanto a dívida aumentou.')
  if(o.k==='aberta'&&d<owedLast(o).date&&allow!==d){allow=d;return owedSay('Essa data é anterior à última atualização, de '+isoDay(owedLast(o).date)+'. Salve de novo se o pagamento foi mesmo nesse dia.')}
  if(o.k!=='aberta'&&d<owedLast(o).date)return owedSay('A última atualização é de '+isoDay(owedLast(o).date)+'. Use essa data ou uma mais nova.')
  if(s.v>0&&!owedAhead())return
  const line={id:unique(),date:d,v:s.v,paid:s.paid,fee:s.fee,more:s.more,was:{date:o.date||null,old:o.old||0,unknown:!!o.unknown}}
  if(s.cost>0){
   const x=[(o.k==='aberta'||s.cost>s.fee?'Pagamento · ':'Juros e taxas · ')+o.n,s.cost,6,d,cat,str('omethod')||'Pix',null,null,{id:unique(),from:line.id}],key=JSON.stringify(x.slice(0,8))
   if(key!==allow&&state.items.some(a=>near(a,x))){allow=key;return owedSay('Já existe uma despesa parecida em Despesas. Salve de novo só se for outro pagamento.')}
   state.items.push(x)
  }
  if(o.k==='cartao')owedTakeParts(o.n,line.id,d)
  if($('#otake')?.checked)settleInvoice(next,s.v===0?d:next.date,line.id)
  delete o.unknown
  if(o.k==='cartao')o.old=s.old
  if(s.v>0)o.date=str('odue');else delete o.date
  o.log.push(line)
  const pay=o.k==='cartao'&&state.items.find(x=>meta(x).from===line.id&&counts(x));if(pay)owedSpread(o,pay,s.part)
  go(7)}}

function owedUndo(id){modal('Desfazer a última anotação?',msg('O saldo volta ao que era antes. A despesa que essa anotação criou sai do histórico.')+wide('Desfazer anotação',"owedBack('"+id+"')"))}
function owedBack(id){
 const o=owedOf(id);if(!o||o.log.length<2)return go(7)
 const line=o.log.at(-1),was=line.was||{}
 binSave(o.n,()=>{
  o.log.pop()
  state.items=state.items.filter(x=>meta(x).from!==line.id)
  reopenInvoices(x=>x[8].paidBy===line.id)
  if(was.date)o.date=was.date;else delete o.date
  if(o.k==='cartao')o.old=was.old||0
  if(was.unknown)o.unknown=true
 })}
// Trocar por parcelas: o saldo sai daqui e o acordo entra como dívida parcelada, sem contar o gasto de novo.
function owedDeal(id){
 const o=owedOf(id);if(!o)return go(7)
 partsDebt(-1,o.n.slice(0,27)+' · acordo',d=>{const spent=o.k==='aberta'?0:round(owedNow(o)-(o.old||0));if(spent>0)d.base=spent;o.closed=d.id})}
function owedBroken(id){
 const o=owedOf(id);if(!o)return go(7)
 form('O acordo foi quebrado',msg('As parcelas que faltavam saem da lista. O que você já pagou continua em Despesas.')+owedNumber('Quanto você deve agora? (R$)','oval')+owedDate('Quando você vai pagar?','',true),()=>{
  const plan=state.plans.find(d=>d.id===o.closed)
  binSave(o.n,()=>{
   if(plan){state.plans=state.plans.filter(d=>d!==plan);state.items.forEach(x=>{if(x[6]?.startsWith(plan.id+'-')){x[6]=null;meta(x).settled=true}})}
   o.log.push({id:unique(),date:today,v:val('oval'),paid:0,fee:0,more:0,deal:true})
   delete o.closed;o.date=str('odue')
  })})}
// Fatura cadastrada e ainda sem nenhuma atualização: excluir desfaz tudo.
const owedWhole=o=>o.log.length===1&&heldBy([o.log[0].id]).some(x=>x[8].paidBy)
function owedDrop(id){const o=owedOf(id);if(!o)return go(7);modal('Excluir dívida?',msg('Ela vai para a Lixeira por 30 dias. '+(owedWhole(o)?'A fatura volta inteira para o mês dela'+(o.log[0].paid?', e o pagamento lançado sai de Despesas.':'.'):'Os pagamentos e juros já lançados continuam em Despesas.'))+wide('Excluir dívida',"owedGone('"+id+"')"))}
function owedGone(id){const o=owedOf(id);if(!o)return go(7);binSave(o.n,()=>{state.owed=state.owed.filter(x=>x!==o);if(o.log.length===1){const full=owedWhole(o);reopenInvoices(x=>x[8].paidBy===o.log[0].id);state.items=state.items.filter(x=>!((x[6]||full)&&meta(x).from===o.log[0].id))}})}

function owedEdit(id){const o=owedOf(id);if(!o)return go(7)
 form('Editar dívida',kindPick('okind',o.kind)+field(o.k==='cartao'?'Qual cartão?':'Para quem você deve?','on',o.n)+(owedNow(o)?owedDate('Quando você vai pagar?',o.date||'',true):'')+(o.guar?'<label class="check"><input type="checkbox" id="oguar" checked>A dívida é de outra pessoa e eu sou fiador</label>':''),()=>{o.n=str('on');if($('#odue'))o.date=str('odue');if(str('okind'))o.kind=str('okind');if($('#oguar'))o.guar=$('#oguar').checked})}
// Quitar a dívida parcelada por outro valor: o pagamento fecha todas as parcelas que faltavam.
function quitPlan(id){
 const d=state.plans.find(x=>x.id===id),left=unpaid().filter(t=>t.d.id===id);if(!d||!left.length)return go(7)
 const total=totalDue(left)
 modal('Quitar o que falta',row('Faltam '+left.length+' parcelas',money(total))+'<form>'+input('Quanto você pagou para quitar? (R$)','paidNow','',.01)+'<label>Pago em<input type="date" id="when" required min="1900-01-01" max="'+today+'" value="'+today+'"></label>'+sel('Forma de pagamento','method',opts(methods.filter(m=>m!==cc),'Pix'))+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Quitar dívida','','gold wide')+'</form>')
 const f=$('dialog form')
 let allow=''
 f.oninput=()=>{const gap=round(total-val('paidNow'));$('#ocalc').innerHTML=str('paidNow')?row(gap<0?'Pagou a mais':'Você economizou',money(Math.abs(gap))):''}
 f.onsubmit=e=>{e.preventDefault()
  const cash=val('paidNow'),done=state.items.filter(x=>x[6]?.startsWith(id+'-')),add=g=>round(done.reduce((s,x)=>s+g(x),0))
  const cost=d.base?Math.max(0,round(add(cashOut)+cash-d.base-add(x=>x[1]))):cash
  const x=['Quitação · '+d.n,cost,6,str('when'),d.cat,str('method'),left[0].key,null,{id:unique(),...(d.base?{cash}:{})}],key=JSON.stringify(x.slice(0,8))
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
  const own=t.d.base||t.d.card?-1:state.items.findIndex(a=>a[2]===6&&!a[6]&&a[1]===t.d.p&&a[5]!==cc&&!['settled','from','buy','bill'].some(k=>a[8]?.[k])&&distance(a[3],t.date)<=3&&rootOf(a[4])===rootOf(t.d.cat))
  if(own>=0)linkPayment(own,t.key)
  else state.items.push(partPayment(t,t.d.p,t.date,t.d.card?cc:'Não informado',{auto:true}))
 }
 for(const o of owedList()){
  const v=owedNow(o)
  if(!owedCounts(o)||!v||!o.date||o.date>today)continue
  const cost=o.k==='cartao'?Math.min(o.old||0,v):v,line={id:unique(),date:o.date,v:0,paid:v,fee:0,more:0,auto:true,was:{date:o.date,old:o.old||0,unknown:false}}
  if(cost)state.items.push(owedSpread(o,['Pagamento · '+o.n,cost,6,o.date,categoryDestination(6,'Dívidas')||allCats()[0],'Não informado',null,null,{id:unique(),from:line.id}]))
  if(o.k==='cartao')o.old=round((o.old||0)-cost)
  delete o.date;o.log.push(line)
 }
 // dívida quitada de uma vez: se a pessoa desfizer, os vencimentos que passaram ainda precisam entrar
 for(const d of state.plans)if(!(d.auto>=next)&&!(d.quit&&state.items.some(x=>x[6]===d.quit)))d.auto=next
}
function owedCards(){
 return owedList().map(o=>{
  const v=owedNow(o),plan=o.closed&&state.plans.some(d=>d.id===o.closed)
  const gone=round(o.log.reduce((s,x)=>s+owedSkip(o,x),0)),add=k=>round(o.log.reduce((s,x)=>s+(x[k]||0),0)-(k==='paid'?gone:0)),q="('"+o.id+"')"
  if(o.closed)return card(tag(plan?'Agora em parcelas':'Sem acordo')+head(esc(o.n))+'<p>'+(plan?'Acompanhe pelas parcelas do acordo.':'O cadastro das parcelas foi excluído. Se você ainda deve, toque abaixo.')+'</p>'+btn(plan?'O acordo foi quebrado':'Ainda devo','owedBroken'+q,'link')+btn('Excluir','owedDrop'+q,'link'))
  return card(tag(o.unknown?'Valor ainda não informado':o.guar?'Você é fiador':v===0?gone?'Saiu das dívidas':'Quitada':esc(o.kind||owedKinds[o.k]))+head(esc(o.n))+
   (o.unknown?'<p>Peça o valor por escrito e anote aqui.</p>':'<div class="row"><span>'+(o.guar?'Não soma no seu total':'Você deve')+'</span><b>'+money(v)+'</b></div>')+
   (o.date&&(v||o.unknown)?row('Vence em',isoDay(o.date)):v&&!o.guar?'<p>Toque em Editar e escolha o dia do pagamento, para ela entrar em Minhas despesas.</p>':'')+
   (add('paid')?row('Já pago',money(add('paid'))):'')+(add('fee')?row('Juros e taxas até agora',money(add('fee'))):'')+row('Última atualização',isoDay(o.log.map(x=>x.date).sort().at(-1)))+
   (o.log.length>1?'<details><summary>Ver histórico</summary>'+o.log.map(x=>row(isoDay(x.date),money(x.v))).join('')+(owedLast(o).auto?'':owedLast(o).deal?'<small>Para voltar ao acordo, restaure pela Lixeira.</small>':btn('Desfazer a última anotação','owedUndo'+q,'link'))+'</details>':'')+
   btn(o.unknown?'Já sei o valor':'Atualizar ou pagar','owedUpdate'+q,'dark')+(v>0?btn('Fiz um acordo em parcelas','owedDeal'+q,'link'):'')+btn('Editar','owedEdit'+q,'link')+btn('Excluir','owedDrop'+q,'link'))
 }).join('')}
