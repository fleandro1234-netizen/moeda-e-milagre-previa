const cardList=()=>state.cards.filter(c=>!c.archived).map(c=>c.n),cardAt=n=>state.cards.find(c=>c.n===n),billItems=b=>state.items.filter(x=>meta(x).bill===b.id)
const carried=b=>state.bills.some(q=>q.prior===b.id),owing=b=>carried(b)?0:Math.max(0,round(b.total-b.paid)),rolled=b=>b.prior||b.mode!=='Em aberto'||b.date<today,rollTotal=()=>round(state.bills.filter(rolled).reduce((s,b)=>s+owing(b),0))
function revolvingBox(){
 let a=state.bills.filter(b=>rolled(b)&&owing(b))
 return a.length?card(tag('Cartões · rotativo e saldos pendentes')+head(money(rollTotal()))+a.map(b=>row(esc(b.card)+' · '+isoDay(b.date),money(owing(b)))+small('Detalhes e pagamento','billDetails('+state.bills.indexOf(b)+')')).join('')+'<p class="muted">O pagamento reduz o saldo da fatura. Somente os encargos efetivamente lançados entram como nova despesa.</p>','warn'):''}
function dayIn(m,n){return plusMonths(m+'-'+String(n).padStart(2,'0'),0)}
function monthShift(m,n){return plusMonths(m+'-01',n).slice(0,7)}
function cycle(x){let c=cardAt(x[7]);if(!c)return x[3].slice(0,7);let m=x[3].slice(0,7);return monthShift(m,(x[3]>dayIn(m,c.close)?1:0)+(c.due<=c.close?1:0))}
const cardFilter=n=>!selectedCard||selectedCard===n
// A data original continua no lançamento. A fatura define a competência do crédito.
function isOpeningBalance(label){return merchant(label||'')==='saldo mes anterior'}
function cashDate(x){
 if(x[5]!==cc||isOpeningBalance(x[4]))return x[3]
 const b=x[8]?.bill&&state.bills.find(b=>b.id===x[8].bill)
 if(b)return b.date
 if(x[6])return x[3]
 const c=cardAt(x[7])
 return c?dayIn(monthShift(cycle(x),x[8]?.buy?x[8].part-1:0),c.due):x[3]
}
function expectedCardItems(){
 return unpaid().filter(t=>t.d.card).map(t=>{
   let x=[t.d.n,t.d.p,6,t.date,t.d.cat,cc,t.key,t.d.card,{forecast:true,part:(t.d.firstPart||0)+t.j+1,count:t.d.totalParts}]
   return x
 })
}
function cardMonth(m){invoicePeriod=m;period=m;category=payment='';go(12)}
function cardCategory(i,c){
 const x=state.items[i]
 if(!x||!allCats().includes(c))return
 for(const y of groupOf(x)){if(y[0]===y[4])y[0]=c;else remember(y[0],c);y[4]=c}
 syncPlanCategory(x);save();render()
}
function syncPlanCategory(x){
 if(!x?.[8]?.bill||x[8].parts)return
 const id=x[8].planId??(x[6]?Number(x[6].split('-')[0]):null)
 const d=state.plans.find(p=>p.id===id&&p.card===x[7])
 if(d)d.cat=x[4]
 else if(!id){
   const plans=state.plans.filter(p=>p.bill===x[8].bill&&p.n===x[0]&&p.p===x[1])
   if(plans.length===1)plans[0].cat=x[4]
 }
}
function purchaseCaption(x){
 const m=x[8]||{}
 return (m.forecast?'Prevista · ':'Compra em ')+isoDay(x[3])+(m.count>1?' · '+m.part+'/'+m.count:'')+' · '+esc(x[7]||'Cartão')
}
function cardPurchases(items){
 return items.map(x=>{
   const i=state.items.indexOf(x)
   const tools=i<0?small('Ver dívida','go(7)'):actions(small('Detalhes','detailsItem('+i+')'),small('Editar','entry(6,'+i+')'),small('Excluir','removeItem('+i+')'))
   return '<div class="receipt">'+row('<b>'+esc(x[0])+'</b><small>'+purchaseCaption(x)+'</small>',money(x[1]))+
    '<div class="changeCat">'+(i<0?'<span>'+esc(x[4])+'</span>':x[8]?.parts?small('Compra dividida','split('+i+')'):'<label>Categoria<select aria-label="Categoria de '+esc(x[0])+'" onchange="cardCategory('+i+',this.value)">'+opts(roots(),rootOf(x[4]))+'</select></label><label>Subcategoria<select aria-label="Subcategoria de '+esc(x[0])+'" onchange="cardCategory('+i+',this.value)">'+subOptions(rootOf(x[4]),x[4]).replace('Sem subcategoria','Nenhuma')+'</select></label>')+'</div>'+tools+'</div>'
 }).join('')||'<p>Nenhuma compra para este mês.</p>'
}
// O mesmo total no botão de atalho e na tela: a fatura registrada ou, sem ela, as compras e parcelas do mês.
function cardMonthTotal(m,all=false){
 const has=(x,date)=>(all||cardFilter(x))&&date.startsWith(m)
 return round(state.bills.filter(b=>has(b.card,b.date)).reduce((s,b)=>s+b.total,0)+
  sum(state.items.filter(x=>x[5]===cc&&!x[8]?.bill&&!x[8]?.from&&has(x[7],cashDate(x))))+sum(expectedCardItems().filter(x=>has(x[7],x[3]))))
}
// A tela abre na primeira fatura em aberto. Sem nenhuma, no mês de hoje.
const cardStart=()=>openInvoices()[0]?.date.slice(0,7)||month
function openCards(){selectedCard='';invoicePeriod=cardStart();go(12)}
function cardsPage(){
 if(selectedCard&&!cardList().includes(selectedCard))selectedCard=''
 const m=invoicePeriod
 const a=state.items.filter(x=>x[5]===cc&&!x[8]?.from&&cardFilter(x[7])&&cashDate(x).startsWith(m)).sort((a,b)=>b[3].localeCompare(a[3]))
 const future=expectedCardItems().filter(x=>cardFilter(x[7])&&x[3].startsWith(m))
 const bills=state.bills.filter(b=>cardFilter(b.card)&&b.date.startsWith(m))
 const categories=expanded().filter(x=>x[5]===cc&&cardFilter(x[7])&&cashDate(x).startsWith(m)).concat(future)
 const picker=cardList().length>1?sel('Cartão','chooseCard',opt('','Todos os cartões',selectedCard)+opts(cardList(),selectedCard),'selectedCard=this.value;go(12)'):''
 const chooser='<div class="billMonth"><button aria-label="Mês anterior" onclick="cardMonth(monthShift(invoicePeriod,-1))">‹</button><label>Mês da fatura<input type="month" value="'+m+'" onchange="if(this.value)cardMonth(this.value)"></label><button aria-label="Próximo mês" onclick="cardMonth(monthShift(invoicePeriod,1))">›</button></div>'
 const left=round(owedList().filter(o=>o.k==='cartao'&&owedCounts(o)).reduce((s,o)=>s+owedNow(o),0))
 const summary=card((cardList().length?'':'<p>Registre o cartão para cada compra entrar no mês em que a fatura vence.</p>')+gold('Registrar cartão','registerCard()')+'<p></p>'+btn('Registrar despesa no cartão','entry(6,-1,{pay:cc})','dark wide')+picker+chooser+
 tag((bills.length?a.length&&a.every(paidEarly)&&!future.length?'Fatura paga em ':'Fatura de ':'Compras de ')+monthName(m))+'<div class="summary">'+money(cardMonthTotal(m))+'</div>'+
 (bills.some(b=>!b.auto)&&a.some(x=>!x[8]?.bill)?row('Ainda sem vínculo com a fatura',money(sum(a.filter(x=>!x[8]?.bill)))):'')+
 (future.length?'<small>Inclui '+money(sum(future))+' em parcelas previstas.</small>':'')+
 bills.map(b=>{const i=state.bills.indexOf(b);return '<div class="receipt">'+row(esc(b.card),(b.auto&&!billItems(b).some(stillOwed)?'Paga em · ':'Vencimento · ')+isoDay(b.date))+statementBreakdown(b)+
 '<small>'+(carried(b)?'Saldo transferido':owing(b)?'Em aberto · '+money(owing(b)):b.auto&&billItems(b).some(stillOwed)?(billItems(b).some(x=>x[8].paidBy?.startsWith('p')&&state.plans.some(d=>'p'+d.id===x[8].paidBy))?'O banco parcelou esta fatura. ':'Não foi paga inteira. ')+'Acompanhe em Minhas dívidas':'Paga')+'</small>'+actions(small('Detalhes','billDetails('+i+')'),carried(b)?'':b.auto?(billItems(b).some(invoiceDebt)?small('Ver em Minhas dívidas','go(7)'):billItems(b).some(x=>!counts(x))?'':small('Desfazer pagamento','unpayInvoice('+i+')')):btn('Pagamento','billForm('+i+')','dark'))+'</div>'}).join('')+
 (categories.length?'<details><summary>Por categoria</summary>'+allCats().map(c=>{let v=sum(categories.filter(x=>x[4]===c));return v?row(esc(c),money(v)):''}).join('')+'</details>':'')+
 openInvoices().filter(v=>cardFilter(v.card)&&v.date.startsWith(m)).map(v=>'<div class="receipt">'+row(esc(v.card),'Vence em '+isoDay(v.date))+invoiceButtons(v)+'</div>').join('')+
 (left?row('Ficou sem pagar',money(left))+small('Ver em Minhas dívidas','go(7)'):'')+
 '<details'+(cardList().length?'':' open')+'><summary>Mais opções</summary>'+actions(cardList().length?btn('Editar ou excluir cartão','manageCards()'):'',btn('Não paguei a fatura inteira','owedForm()'),btn('Parcelas futuras','go(8)'))+'</details>')
 return '<div class="grid"><div>'+summary+'</div>'+card(head('Compras da fatura')+(a.length?'<small>Altere a categoria diretamente na lista.</small>':'')+cardPurchases(a.concat(future)))+'</div>'
}
function manageCards(){modal('Meus cartões',state.cards.map((c,i)=>row(esc(c.n)+(c.archived?' · arquivado':''),'Fecha '+c.close+' · Vence '+c.due)+actions(small('Editar','registerCard('+i+')'),c.archived?small('Reativar','state.cards['+i+'].archived=false;go(12)'):small('Excluir','deleteCard('+i+')'))).join('')+gold('Novo cartão','registerCard()'))}
let resumeEntry=null
function registerCard(i=-1,cb=null){resumeEntry=cb
 let c=state.cards[i]
 const loose=i<0?looseItems():[]
 modal('Dados do cartão','<form>'+field('Apelido','nick',c?.n||'')+['Fechamento','Vencimento'].map((n,j)=>'<label>Dia de '+n.toLowerCase()+'<input id="day'+j+'" type="number" required min="1" max="31" value="'+(j?c?.due||'':c?.close||'')+'"></label>').join('')+(loose.length?'<small>As compras no crédito que você já anotou passam para este cartão e contam no mês em que a fatura vence.</small>':'')+(c?'<small>Mudar os dias refaz as faturas em aberto deste cartão. As que já venceram ficam como estão.</small>':'')+'<p id="err"></p>'+gold('Salvar cartão','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();let n=str('nick')
 if(n==='+'||state.cards.some(t=>t!==c&&merchant(t.n)===merchant(n))){$('#err').textContent='Escolha outro apelido.';return}
 if(c&&(c.close!==val('day0')||c.due!==val('day1')))for(const v of openInvoices('').filter(v=>v.card===c.n&&v.date<today))settleInvoice(v,v.date)
 if(c){state.items.forEach(x=>{if(x[7]===c.n)x[7]=n});[...state.plans,...state.bills].forEach(x=>{if(x.card===c.n)x.card=n});for(const o of owedList())if(o.k==='cartao'&&merchant(o.n)===merchant(c.n))o.n=n}
 else{c={id:unique()};state.cards.push(c);for(const x of loose)x[7]=n}
 Object.assign(c,{n,close:val('day0'),due:val('day1'),archived:false,sample:false});selectedCard=n;if(typeof resumeEntry==='function'){let cb=resumeEntry;resumeEntry=null;cb(n)}else go(12)}}
function deleteCard(i){modal('Excluir cartão?',msg('O cartão sai da lista de novos lançamentos. As faturas, parcelas e compras anteriores continuam no histórico.')+wide('Confirmar exclusão','archiveCard('+i+')'))}
function archiveCard(i){let c=state.cards[i];selectedCard='';binSave(c.n,()=>{if([...state.bills,...state.plans].some(b=>b.card===c.n)||state.items.some(x=>x[7]===c.n))c.archived=true;else state.cards.splice(i,1)})}
const modesBill=['Em aberto','Pagamento integral','Pagamento mínimo','Pagamento parcial','Não paga'],dateInput=(id,v)=>'<label>Vencimento<input id="'+id+'" required type="date" min="1900-01-01" max="2200-12-31" value="'+v+'"></label>'
function defaultDue(n){let c=cardAt(n);if(!c)return today;let m=monthShift(month,(today>dayIn(month,c.close)?1:0)+(c.due<=c.close?1:0));return dayIn(m,c.due)}
function billForm(i=-1){
 if(i<0&&!cardList().length)ensureInvoiceCard('Cartão de crédito',today)
 let b=state.bills[i];if(b&&carried(b))return billDetails(i);let c=b?.card||selectedCard||cardList()[0],date=b?.date||defaultDue(c)
 let list=state.items.map((x,j)=>[x,j]).filter(([x])=>x[5]===cc&&x[7]===c&&!meta(x).bill&&cashDate(x).slice(0,7)===date.slice(0,7))
 let prior=state.bills.filter(q=>q.card===c&&q.date<date&&owing(q)>0).sort((a,b)=>b.date.localeCompare(a.date))[0]
 let total=b?.total??sum(list.map(p=>p[0]))
 modal(b?'Atualizar fatura':'Registrar fatura','<form>'+(b?tag(esc(c)):sel('Cartão','bcName',opts(cardList(),c),'selectedCard=this.value;billForm()'))+dateInput('bd',date)+(prior&&!b?'<label class="check"><input type="checkbox" id="carry">Incluir saldo anterior de '+money(owing(prior))+' da fatura de '+isoDay(prior.date)+'</label><small>Marque se o banco transferiu esse saldo. Confira o total final.</small>':'')+input('Total da fatura (R$)','bt',total,.01)+sel('Situação','bm',opts(modesBill,b?.mode||modesBill[0]),'payPreview()')+input('Total já pago nesta fatura (R$)','bp',b?.paid||0)+'<div id="rest"></div><small>Use o total pago até hoje. O restante fica em dívidas quando há pagamento parcial ou atraso. Confira se o total inclui o saldo anterior uma única vez.</small>'+(b?'':'<details open><summary>Vincular compras deste ciclo</summary>'+list.map(([x,j])=>'<label class="check"><input type="checkbox" checked id="bi'+j+'">'+esc(x[0])+' · '+money(x[1])+'</label>').join('')+'</details>')+'<p id="berr"></p>'+gold('Salvar fatura','')+'</form>')
 let f=$('dialog form');if($('#carry'))$('#carry').onchange=()=>{$('#bt').value=round(val('bt')+($('#carry').checked?1:-1)*owing(prior));payPreview()};$('#bt').oninput=payPreview;$('#bp').oninput=payPreview;payPreview()
 f.onsubmit=e=>{e.preventDefault()
 let d=str('bd'),v=val('bt'),paid=val('bp'),mode=str('bm')
 if(state.bills.some(q=>q!==b&&q.card===c&&q.date===d))return $('#berr').textContent='Já existe uma fatura deste cartão no mesmo vencimento. Abra a fatura existente para editar.'
 if((mode===modesBill[2]||mode===modesBill[3])&&(paid<=0||paid>=v))return $('#berr').textContent='Informe um valor pago entre zero e o total.'
 let bill={id:b?.id||unique(),card:c,date:d,total:v,paid,mode}
 if(b)delete b.auto
 if($('#carry')?.checked){if(d<=prior.date||v<owing(prior))return $('#berr').textContent='Confira o vencimento e o valor transferido.';bill.prior=prior.id;bill.carriedAmount=owing(prior)}
 ensureInvoiceCard(c,d)
 if(b){
   for(const plan of state.plans.filter(t=>t.bill===b.id)){plan.anchor=d;plan.date=plusMonths(d,1)}
   Object.assign(b,bill)
 }else state.bills.push(bill)
 invoicePeriod=d.slice(0,7)
 if(!b)for(let [x,j] of list)if($('#bi'+j).checked)Object.assign(meta(x),{bill:bill.id,manual:true})
 selectedCard=c;go(12);billDetails(state.bills.findIndex(x=>x.id===bill.id))}}
function payPreview(){let s=$('#bm').selectedIndex,v=val('bt');$('#bp').readOnly=![2,3].includes(s);if($('#bp').readOnly)$('#bp').value=s===1?v:0;$('#bp').max=v;$('#rest').innerHTML=row('Saldo não pago',money(round(v-val('bp'))))}
function statementBreakdown(b){
 const gross=round(sum(billItems(b))),delta=round(b.total-gross)
 if(!gross||!delta)return ''
 const details=b.adjustments&&round(b.adjustments.other+b.adjustments.previous)===delta?
   (b.adjustments.other?row('Outros lançamentos',money(b.adjustments.other)):'')+(b.adjustments.previous?row('Saldo anterior após pagamentos',money(b.adjustments.previous)):''):
   row('Diferença entre fatura e compras',money(delta))
 return '<details><summary>Compras e ajustes</summary>'+row('Compras brutas',money(gross))+details+row('Total da fatura',money(b.total))+'</details>'
}
function billDetails(i){
 let b=state.bills[i],a=billItems(b)
 modal('Fatura · '+esc(b.card),tag(isoDay(b.date))+(b.prior?row('Saldo anterior incluído',money(b.carriedAmount)):'')+(carried(b)?msg('O saldo foi transferido para outra fatura. Para desfazer a transferência, remova primeiro a fatura de destino.'):'')+row('Total',money(b.total))+row('Pagamentos',money(b.paid))+row('Saldo não pago',money(owing(b)))+(owing(b)&&rolled(b)?msg('Saldo pendente. Confira os encargos na próxima fatura. O app não estima juros.'):'')+row('Compras vinculadas',money(sum(a)))+statementBreakdown(b)+(Math.abs(sum(a)+(b.carriedAmount||0)-b.total)>.005&&!b.adjustments?msg('Há diferença entre as compras identificadas e o total informado. Confira o demonstrativo.'):'')+(carried(b)?'':actions(btn('Editar / pagar','billForm('+i+')','dark'),btn('Excluir fatura','deleteBill('+i+')')))+rows(a))}
function deleteBill(i){modal('Excluir fatura?',msg('As compras importadas e as previsões geradas por esta fatura serão removidas. As compras manuais conciliadas e parcelas de outras faturas ficarão no histórico.')+wide('Mover para lixeira','discardBill('+i+')'))}
function discardBill(i){
 let b=state.bills[i];binSave('Fatura · '+b.card,()=>{state.bills.splice(i,1)
 state.items=state.items.filter(x=>{let m=meta(x);if(m.bill!==b.id)return true;delete m.bill;return m.manual})
 state.plans=state.plans.filter(d=>{if(d.bill!==b.id)return true;for(let x of state.items)if(x[6]?.startsWith(d.id+'-'))x[6]=null;return false})})}
