// Dívida sem parcela certa: cartão não pago inteiro, cheque especial e valor em aberto.
// state.owed=[{id,k,n,date,limit,old,unknown,guar,closed,log:[{id,date,v,paid,fee,more,was,deal}]}]
// O lançamento que uma anotação cria em Despesas guarda o id dela em x[8].from, para desfazer os dois juntos.
// k: 'cartao' | 'limite' | 'aberta'. Vale sempre a última anotação: o saldo novo substitui o antigo, nunca soma.
// old: parte do cartão que ainda não está em Despesas. Ela vira gasto quando é paga; o resto já foi gasto antes.
// O aplicativo não calcula juros: usa o que a pessoa lê no banco ou na fatura.
const owedKinds={cartao:'Cartão de crédito',limite:'Cheque especial',aberta:'Sem parcela certa'}
const owedList=()=>state.owed??=[]
const owedOf=id=>owedList().find(o=>o.id===id)
const owedLast=o=>o.log.at(-1)
const owedNow=o=>o.closed||o.unknown?0:owedLast(o).v
const owedCounts=o=>!o.guar&&!o.unknown&&!o.closed
const owedTotal=()=>round(owedList().filter(owedCounts).reduce((s,o)=>s+owedNow(o),0))
// Só entra no compromisso do mês o que tem data naquele mês. Cheque especial não tem data.
const owedDue=m=>round(owedList().filter(o=>owedCounts(o)&&o.date?.startsWith(m)).reduce((s,o)=>s+owedNow(o),0))
// O que saiu do bolso naquele mês. Compra nova da fatura fica fora: já está nos gastos de cada mês.
const owedPaid=m=>round(owedList().reduce((s,o)=>s+o.log.reduce((t,x,j)=>!j||!x.date.startsWith(m)?t:
 t+(o.k==='limite'?x.fee||0:o.k==='cartao'?Math.min(x.paid||0,round(o.log[j-1].v+(x.fee||0))):x.paid||0),0),0))
const owedMonth=m=>round(owedDue(m)+owedPaid(m))
const owedNumber=(label,id,v='',hint='')=>input(label,id,v,0)+(hint?'<small>'+hint+'</small>':'')
const owedDate=(label,v='')=>'<label>'+label+'<input type="date" id="odue" min="2000-01-01" max="2200-12-31" value="'+esc(v)+'"></label>'
const owedFree=(label,id)=>'<label>'+label+'<input inputmode="decimal" type="number" min="0" max="9999999" step=".01" id="'+id+'"></label>'
const owedAll='<label class="check"><input type="checkbox" id="oquit">Com esse pagamento a dívida acabou, mesmo com desconto</label>'
const owedYes=(label,id,yes,no)=>sel(label,id,opt('','Escolha uma opção','')+opt('1',yes,'-')+opt('0',no,'-'))
const owedAsk=k=>k==='limite'?owedYes('O que você gastou com esse dinheiro já está em Despesas aqui no aplicativo?','olist','Sim, eu anotei os gastos','Não, não anotei esses gastos aqui')
 :owedYes('As compras dessa fatura já estão em Despesas aqui no aplicativo?','olist','Sim, eu anotei as compras','Não, não anotei essas compras aqui')
// Parcela já cadastrada que veio dentro da fatura: vira gasto agora e sai das parcelas, sem dinheiro sair do bolso.
const owedNext=()=>state.plans.filter(d=>!d.bill).map(d=>unpaid().find(t=>t.d.id===d.id)).filter(Boolean)
const owedParts=()=>owedNext().map((t,i)=>'<label class="check"><input type="checkbox" id="opar'+i+'">A parcela '+(t.j+1)+' de '+t.d.count+' de '+esc(t.d.n)+' ('+money(t.d.p)+') veio nessa fatura</label>').join('')
const owedPicked=()=>owedNext().filter((t,i)=>$('#opar'+i)?.checked)
function owedTakeParts(name,from,date){
 for(const t of owedPicked())state.items.push([t.d.n+' · '+(t.j+1)+'/'+t.d.count,partCost(t.d,t.d.p),6,date,t.d.cat,cc,t.key,name,{id:unique(),cash:0,from}])
}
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
const cardSingles=m=>round(sum(state.items.filter(x=>x[2]===6&&x[5]===cc&&!x[6]&&!x[8]?.settled&&!x[8]?.buy&&!stillOwed(x)&&!isOpeningBalance(x[4])&&cardAt(x[7])&&cashDate(x).startsWith(m))))
// A fatura desta compra virou outra dívida (o que faltou pagar ou o parcelamento do banco)?
function invoiceDebt(x){
 const by=x[8]?.paidBy
 return by?owedList().flatMap(o=>o.log).find(l=>l.id===by)||state.plans.find(d=>'p'+d.id===by):null
}
// Enquanto ela não é quitada, o valor conta lá, e não outra vez na compra.
const stillOwed=x=>{const d=invoiceDebt(x);return !!d&&d.v!==0}
const rebill=()=>{for(const b of state.bills)if(b.auto)b.total=b.paid=round(sum(billItems(b)));state.bills=state.bills.filter(b=>!b.auto||billItems(b).length)}
// Baixa a fatura: as compras dela contam em Despesas na data dada. `by` é a anotação da dívida que ficou, para desfazer junto.
function settleInvoice(v,date,by){
 let b=state.bills.find(b=>b.auto&&b.card===v.card&&b.date===date)
 if(!b)state.bills.push(b={id:unique(),card:v.card,date,total:0,paid:0,mode:modesBill[1],auto:true})
 for(const x of v.items)Object.assign(meta(x),{bill:b.id,manual:true},by?{paidBy:by}:{})
 rebill()
}
function reopenInvoices(test){for(const x of state.items)if(x[8]?.bill&&test(x)){delete x[8].bill;delete x[8].manual;delete x[8].paidBy}rebill()}
function unpayInvoice(i){const b=state.bills[i];if(b?.auto)reopenInvoices(x=>x[8].bill===b.id);invoicePeriod=cardStart();go(12)}
const invoiceAt=(i,date)=>openInvoices().find(v=>v.card===state.cards[i]?.n&&v.date===date)
function payInvoice(i,date){
 const v=invoiceAt(i,date);if(!v)return go(page)
 modal('Já paguei a fatura',row(esc(v.card),money(v.v))+'<form><label>Pago em<input type="date" id="when" required min="'+v.items.map(x=>x[3]).sort().at(-1)+'" max="'+today+'" value="'+today+'"></label><small>As compras entram em Despesas no mês desse pagamento.</small>'+btn('Confirmar pagamento','','gold wide')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();settleInvoice(v,str('when'));go(page)}}
const invoiceButtons=v=>{const at='('+state.cards.findIndex(c=>c.n===v.card)+",'"+v.date+"')";return actions(btn('Já paguei','payInvoice'+at,'dark'),btn('Não vou pagar inteira','shortInvoice'+at,'link'))}
const shortInvoice=(i,date)=>owedForm('cartao',invoiceAt(i,date))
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

function newDebt(i=-1){
 if(i>=0)return partsDebt(i)
 modal('Cadastrar dívida','<p>O que você está devendo?</p>'+
  wide('Tem parcelas: empréstimo, financiamento, carnê, acordo','partsDebt()')+
  wide('Cartão de crédito: comprei parcelado','entry(6,-1,{pay:cc})')+
  wide('Cartão de crédito: não paguei a fatura inteira',"owedForm('cartao')")+
  wide('Cartão de crédito: o banco parcelou a fatura',"partsDebt(-1,'',null,'fatura')")+
  wide('Cheque especial: minha conta está no vermelho',"owedForm('limite')")+
  wide('Não tem parcela certa: conta atrasada, parente, fiado, imposto',"owedForm('aberta')")+
  '<p class="muted">Conta de todo mês que está em dia, como luz e aluguel, não é dívida. Ela entra em Despesas quando você paga.</p>')}

function owedForm(k,pick){
 const list=k==='cartao'?invoiceChoices():[]
 const body=k==='cartao'?invoicePick(list)+field('Qual cartão?','on')+owedNumber('Quanto veio na fatura toda? (R$)','otot')+owedNumber('Quanto você já pagou dela? (R$)','opaid',0)+owedDate('Até que dia você precisa pagar o que falta?')+owedAsk('fatura')+
   '<label class="check" id="onoteBox" hidden><input type="checkbox" id="onote" checked>O que eu já paguei dela ainda não está em Despesas. Anotar agora</label>'+owedParts()
  :k==='limite'?field('Qual conta?','on')+owedNumber('Quanto você está usando do cheque especial hoje? (R$)','oval','','Olhe no aplicativo do banco. É o valor negativo, sem o sinal de menos.')+owedFree('Limite que o banco deixa usar (se souber)','olim')
  :field('Para quem você deve?','on')+owedFree('Quanto você deve hoje? (R$)','oval')+'<label class="check"><input type="checkbox" id="ounk">Ainda não sei o valor</label>'+owedDate('Tem data para pagar? Deixe vazio se não tem.')+'<label class="check"><input type="checkbox" id="oguar">A dívida é de outra pessoa e eu sou fiador</label>'
 modal(owedKinds[k],'<form>'+body+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Salvar dívida','','gold wide')+'</form>')
 $('#on').placeholder={cartao:'Ex.: Cartão azul',limite:'Ex.: Conta do salário',aberta:'Ex.: Conta de luz'}[k]
 if(k==='cartao'&&cardList().length){$('#on').insertAdjacentHTML('afterend','<datalist id="ocards">'+cardList().map(n=>'<option>'+esc(n)+'</option>').join('')+'</datalist>');$('#on').setAttribute('list','ocards')}
 const chosen=wireInvoices(list,'on',v=>{$('#otot').value=v.v},pick)
 const beyond=()=>chosen()?Math.max(0,round(val('otot')-chosen().v)):0
 const f=$('dialog form')
 let allow=''
 f.oninput=()=>{if(k==='cartao')$('#onoteBox').hidden=!(val('opaid')&&str('olist')==='0');if(k==='cartao')$('#ocalc').innerHTML=str('otot')&&val('otot')>val('opaid')?row('Falta pagar',money(round(val('otot')-val('opaid'))))+'<small>O banco cobra juros sobre esse valor. Quando a próxima fatura chegar, toque em Atualizar.</small>'+(beyond()?'<small>Na fatura há '+money(beyond())+' que você não anotou. Esse valor entra em Despesas quando você pagar.</small>':''):''}
 f.onsubmit=e=>{e.preventDefault()
  const o={id:unique(),k,n:str('on'),log:[]}
  let v=k==='cartao'?round(val('otot')-val('opaid')):val('oval')
  if(k==='cartao'){
   if(list.length&&!str('oinv'))return owedSay('Escolha qual é a fatura.')
   if(v<=0)return owedSay('Se a fatura foi paga inteira, não há dívida para cadastrar.')
   if(!str('olist'))return owedSay('Responda se as compras já estão em Despesas.')
   const parts=round(owedPicked().reduce((s,t)=>s+t.d.p,0))
   if(parts>val('otot'))return owedSay('As parcelas marcadas somam mais que a fatura. Confira.')
   o.old=chosen()?Math.min(v,Math.max(0,round(beyond()-parts))):str('olist')==='1'?0:Math.max(0,round(v-parts))
  }
  if(k==='limite'){
   if(v<=0)return owedSay('Digite quanto você está usando.')
   if(str('olim')){o.limit=val('olim');if(v>o.limit)return owedSay('O valor usado está maior que o limite. Confira os dois números.')}
  }
  if(k==='aberta'){
   if($('#ounk').checked){o.unknown=true;v=0}
   else if(v<=0)return owedSay('Digite quanto você deve ou marque "Ainda não sei o valor".')
   if($('#oguar').checked)o.guar=true
  }
  if($('#odue')&&str('odue'))o.date=str('odue')
  if(allow!==o.n&&owedList().some(q=>q.k===k&&!q.closed&&(owedNow(q)||q.unknown)&&merchant(q.n)===merchant(o.n))){allow=o.n;return owedSay('Você já cadastrou uma dívida com esse nome. Salve de novo só se for outra.')}
  const line={id:unique(),date:today,v}
  o.log.push(line)
  if(k==='cartao'){
   if(!$('#onoteBox').hidden&&$('#onote').checked){line.paid=val('opaid');state.items.push(['Pagamento · '+o.n,val('opaid'),6,today,categoryDestination(6,'Dívidas')||allCats()[0],'Pix',null,null,{id:unique(),from:line.id}])}
   owedTakeParts(o.n,line.id,today)
   if(chosen())settleInvoice(chosen(),chosen().date,line.id)
  }
  owedList().push(o);state.has=1;go(7)}}

// O que muda no saldo e o que entra em Despesas, a partir do que está escrito na janela.
function owedStep(o){
 const was=owedNow(o),paid=$('#opaid')?val('opaid'):0,fee=$('#ofee')?val('ofee'):0,more=$('#omore')?val('omore'):0
 if(o.k==='limite')return {v:val('oval'),was,paid,fee,more,cost:fee,fresh:0,old:0}
 if(o.k==='cartao'){
  const v=$('#oquit').checked?0:round(val('otot')-paid),part=Math.min(o.old||0,Math.max(0,round(paid-fee)))
  return {v,was,paid,fee,more,cost:round(fee+part),fresh:Math.max(0,round(val('otot')-was-fee-($('#otake')?.checked?owedNextInvoice(o).v:0))),old:round((o.old||0)-part)}
 }
 return {v:$('#oval')?val('oval'):$('#oquit').checked?0:round(was+more-paid),was,paid,fee,more,cost:paid,fresh:0,old:0}
}
// A próxima fatura do mesmo cartão, com as compras anotadas aqui.
const owedNextInvoice=o=>openInvoices(owedLast(o).date).find(v=>merchant(v.card)===merchant(o.n))
function owedUpdate(id){
 const o=owedOf(id);if(!o)return go(7)
 const next=o.k==='cartao'?owedNextInvoice(o):null
 let touched=false
 const body=o.k==='cartao'?row('Faltava pagar',money(owedNow(o)))+owedNumber('Quanto veio na fatura nova? (R$)','otot')+owedNumber('Quanto você pagou dela? (R$)','opaid',0)+owedNumber('Quanto veio de juros e taxas nessa fatura? (R$)','ofee',0)+owedDate('Até que dia você precisa pagar o que falta?',o.date?plusMonths(o.date,1):'')+(next?'<label class="check"><input type="checkbox" id="otake">As compras que anotei para a fatura de '+isoDay(next.date)+' ('+money(next.v)+') estão nesse valor</label>':'')+owedAll+owedParts()
  :o.k==='limite'?row('Estava usando',money(owedNow(o)))+owedNumber('Quanto você está usando do cheque especial hoje? (R$)','oval')+owedNumber('Quanto o banco cobrou de juros e taxas desde a última vez? (R$)','ofee',0)
  :(o.unknown?owedNumber('Agora eu sei: quanto você deve hoje? (R$)','oval'):row('Você deve',money(owedNow(o)))+owedNumber('Quanto você pagou agora? (R$)','opaid',0)+owedNumber('Quanto a dívida aumentou? Juros, multa ou compra nova (R$)','omore',0)+owedAll)+owedDate('Tem data para pagar? Deixe vazio se não tem.',o.date||'')
 modal('Atualizar · '+esc(o.n),'<form>'+body+'<label>Quando foi?<input type="date" id="owhen" required min="1900-01-01" max="'+today+'" value="'+today+'"></label>'+(o.unknown?'':sel('Forma de pagamento','omethod',opts(methods.filter(m=>m!==cc),o.k==='limite'?'Débito':'Pix')))+'<div id="ocalc"></div><p id="oerr" role="alert"></p>'+btn('Salvar','','gold wide')+'</form>')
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
   (o.k==='limite'&&s.v<s.was?'<small>Você diminuiu a dívida em '+money(round(s.was-s.v))+'. Esse dinheiro cobriu a conta, não está sobrando. </small>':'')+
   (o.k!=='aberta'?'<small>Os juros entram como gasto. As compras já feitas não entram de novo.</small>':'')
 }
 f.onsubmit=e=>{e.preventDefault()
  const s=owedStep(o),d=str('owhen'),cat=categoryDestination(6,'Dívidas')||allCats()[0]
  if($('#oquit')?.checked&&!s.paid)return owedSay('Digite quanto você pagou.')
  if(s.v<0)return owedSay('O pagamento ficou maior que a dívida. Confira os números.')
  if(o.unknown&&s.v<=0)return owedSay('Digite quanto você deve.')
  if(o.k==='aberta'&&!o.unknown&&!s.paid&&!s.more&&str('odue')===(o.date||''))return owedSay('Digite quanto você pagou ou quanto a dívida aumentou.')
  if(o.k==='aberta'&&d<owedLast(o).date&&allow!==d){allow=d;return owedSay('Essa data é anterior à última atualização, de '+isoDay(owedLast(o).date)+'. Salve de novo se o pagamento foi mesmo nesse dia.')}
  if(o.k==='limite'&&o.limit&&s.v>o.limit)return owedSay('O valor usado está maior que o limite de '+money(o.limit)+'. Confira.')
  if(o.k!=='aberta'&&d<owedLast(o).date)return owedSay('A última atualização é de '+isoDay(owedLast(o).date)+'. Use essa data ou uma mais nova.')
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
  if($('#odue')){if(str('odue'))o.date=str('odue');else if(o.k==='aberta'||s.v===0)delete o.date}
  o.log.push(line);go(7)}}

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
 partsDebt(-1,o.n.slice(0,27)+' · acordo',d=>{const spent=o.k==='aberta'||o.k==='limite'&&str('olist')!=='1'?0:round(owedNow(o)-(o.old||0));if(spent>0)d.base=spent;o.closed=d.id},o.k==='limite'?'limite':'')}
function owedBroken(id){
 const o=owedOf(id);if(!o)return go(7)
 form('O acordo foi quebrado',msg('As parcelas que faltavam saem da lista. O que você já pagou continua em Despesas.')+owedNumber('Quanto você deve agora? (R$)','oval'),()=>{
  const plan=state.plans.find(d=>d.id===o.closed)
  binSave(o.n,()=>{
   if(plan){state.plans=state.plans.filter(d=>d!==plan);state.items.forEach(x=>{if(x[6]?.startsWith(plan.id+'-')){x[6]=null;meta(x).settled=true}})}
   o.log.push({id:unique(),date:today,v:val('oval'),paid:0,fee:0,more:0,deal:true})
   delete o.closed;delete o.date
  })})}
function owedDrop(id){modal('Excluir dívida?',msg('Ela vai para a Lixeira por 30 dias. Os pagamentos e juros já lançados continuam em Despesas.')+wide('Excluir dívida',"owedGone('"+id+"')"))}
function owedGone(id){const o=owedOf(id);if(!o)return go(7);binSave(o.n,()=>{state.owed=state.owed.filter(x=>x!==o);if(o.log.length===1){reopenInvoices(x=>x[8].paidBy===o.log[0].id);state.items=state.items.filter(x=>!(x[6]&&meta(x).from===o.log[0].id))}})}

function owedEdit(id){const o=owedOf(id);if(!o)return go(7)
 form('Editar nome',field(o.k==='cartao'?'Qual cartão?':o.k==='limite'?'Qual conta?':'Para quem você deve?','on',o.n)+(o.k==='aberta'?'<label class="check"><input type="checkbox" id="oguar" '+(o.guar?'checked':'')+'>A dívida é de outra pessoa e eu sou fiador</label>':''),()=>{o.n=str('on');if($('#oguar'))o.guar=$('#oguar').checked})}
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

function owedCards(){
 return owedList().map(o=>{
  const v=owedNow(o),late=v>0&&o.date&&o.date<today,plan=o.closed&&state.plans.some(d=>d.id===o.closed)
  const add=k=>round(o.log.reduce((s,x)=>s+(x[k]||0),0)),q="('"+o.id+"')"
  if(o.closed)return card(tag(plan?'Agora em parcelas':'Sem acordo')+head(esc(o.n))+'<p>'+(plan?'Acompanhe pelas parcelas do acordo.':'O cadastro das parcelas foi excluído. Se você ainda deve, toque abaixo.')+'</p>'+btn(plan?'O acordo foi quebrado':'Ainda devo','owedBroken'+q,'link')+btn('Excluir','owedDrop'+q,'link'))
  return card(tag(o.unknown?'Valor ainda não informado':o.guar?'Você é fiador':v===0?(o.k==='limite'?'Sem uso hoje':'Quitada'):late?'Atrasada':owedKinds[o.k])+head(esc(o.n))+
   (o.unknown?'<p>Peça o valor por escrito e anote aqui.</p>':'<div class="row"><span>'+(o.guar?'Não soma no seu total':'Você deve')+'</span><b>'+money(v)+'</b></div>')+
   (o.limit?row('Limite do banco',money(o.limit)):'')+(o.date&&(v||o.unknown)?row(late?'Venceu em':'Vence em',isoDay(o.date)):'')+
   (add('paid')?row('Já pago',money(add('paid'))):'')+(add('fee')?row('Juros e taxas até agora',money(add('fee'))):'')+row('Última atualização',isoDay(o.log.map(x=>x.date).sort().at(-1)))+
   (o.log.length>1?'<details><summary>Ver histórico</summary>'+o.log.map(x=>row(isoDay(x.date),money(x.v))).join('')+(owedLast(o).deal?'<small>Para voltar ao acordo, restaure pela Lixeira.</small>':btn('Desfazer a última anotação','owedUndo'+q,'link'))+'</details>':'')+
   btn(o.unknown?'Já sei o valor':o.k==='limite'?'Atualizar saldo':'Atualizar ou pagar','owedUpdate'+q,'dark')+(v>0?btn('Fiz um acordo em parcelas','owedDeal'+q,'link'):'')+btn('Editar nome','owedEdit'+q,'link')+btn('Excluir','owedDrop'+q,'link'))
 }).join('')}
