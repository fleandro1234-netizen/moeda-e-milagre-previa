const cardList=()=>state.cards.filter(c=>!c.archived).map(c=>c.n),cardAt=n=>state.cards.find(c=>c.n===n),billItems=b=>state.items.filter(x=>meta(x).bill===b.id)
// Toda fatura é paga inteira, no dia do vencimento: até lá está em aberto, dali em diante está paga.
const owing=b=>b.date>today?b.total:0,paidBill='Pagamento integral'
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
// Um bloco por cartão: o total da fatura do mês, a lista de despesas e os botões do cartão. Cartão novo aparece mesmo sem compra.
// Ao entrar numa tela, toda lista começa fechada; a que a pessoa abriu continua aberta enquanto ela mexe ali (go zera).
let openLists={}
const fold=(key,title,body,more='')=>'<details '+more+' data-fold="'+esc(key)+'" ontoggle="openLists[this.dataset.fold]=this.open"'+(openLists[key]?' open':'')+'><summary>'+title+'</summary>'+body+'</details>'
function cardBlocks(m,list){
 const bill=x=>state.bills.find(b=>b.id===x[8]?.bill),of=x=>bill(x)?.card||x[7],day=x=>bill(x)?.date||cashDate(x)
 const block=(name,i,mine)=>{
  const c=state.cards[i],bills=c?state.bills.filter(b=>b.card===name&&b.date.startsWith(m)):[]
  const days=c?[...new Set(mine.length?mine.filter(x=>!isOpeningBalance(x[4])||bill(x)).map(day):[dayIn(m,c.due)])].sort():[]
  return card(tag(c?c.archived?'Cartão excluído':'Cartão de crédito':'Sem cartão cadastrado')+head(esc(name))+'<div class="summary">'+money(sum(mine))+'</div>'+
   days.map(d=>row(d>today?'Vence em':'Vencimento',isoDay(d)+(mine.length&&d<=today?' · Paga':''))).join('')+
   (mine.length?fold('c'+(c?.id||''),'Ver despesas ('+mine.length+')',rows(mine,true)):'<p>Nenhuma despesa nesta fatura.</p>')+
   actions(...!c?[small('Cadastrar cartão','registerCard()')]:c.archived?[small('Reativar cartão','state.cards['+i+'].archived=false;go(12)')]:[small('Editar cartão','registerCard('+i+')'),small('Excluir cartão','deleteCard('+i+')')],...bills.map(b=>small('Detalhes da fatura','billDetails('+state.bills.indexOf(b)+')'))))
 }
 const loose=list.filter(x=>!cardAt(of(x)))
 return state.cards.map((c,i)=>{const mine=list.filter(x=>of(x)===c.n);return cardFilter(c.n)&&(!c.archived||mine.length)?block(c.n,i,mine):''}).join('')+(loose.length?block('Compras sem cartão',-1,loose):'')
}
// O mesmo total no botão de atalho e na tela: a fatura registrada ou, sem ela, as compras e parcelas do mês.
function cardMonthTotal(m,all=false){
 const has=(x,date)=>(all||cardFilter(x))&&date.startsWith(m)
 return round(state.bills.filter(b=>has(b.card,b.date)).reduce((s,b)=>s+b.total,0)+
  sum(state.items.filter(x=>x[5]===cc&&!x[8]?.bill&&has(x[7],cashDate(x))))+sum(expectedCardItems().filter(x=>has(x[7],x[3]))))
}
// A tela abre na primeira fatura em aberto. Sem nenhuma, no mês de hoje.
const cardStart=()=>openInvoices()[0]?.date.slice(0,7)||month
function openCards(){selectedCard='';invoicePeriod=cardStart();go(12)}
function cardsPage(){
 if(selectedCard&&!cardList().includes(selectedCard))selectedCard=''
 const m=invoicePeriod
 // a mesma conta de cardMonthTotal: a compra conta no mês da fatura dela
 const a=state.items.filter(x=>{const b=state.bills.find(b=>b.id===x[8]?.bill);return x[5]===cc&&cardFilter(b?.card||x[7])&&(b?.date||cashDate(x)).startsWith(m)})
 const future=expectedCardItems().filter(x=>cardFilter(x[7])&&x[3].startsWith(m))
 const bills=state.bills.filter(b=>cardFilter(b.card)&&b.date.startsWith(m))
 const categories=expanded().filter(x=>x[5]===cc&&cardFilter(x[7])&&cashDate(x).startsWith(m)).concat(future)
 const picker=cardList().length>1?sel('Cartão','chooseCard',opt('','Todos os cartões',selectedCard)+opts(cardList(),selectedCard),'selectedCard=this.value;go(12)'):''
 const chooser='<div class="billMonth"><button aria-label="Mês anterior" onclick="cardMonth(monthShift(invoicePeriod,-1))">‹</button><label>Mês da fatura<input type="month" value="'+m+'" onchange="if(this.value)cardMonth(this.value)"></label><button aria-label="Próximo mês" onclick="cardMonth(monthShift(invoicePeriod,1))">›</button></div>'
 const summary=card((cardList().length?'':'<p>Registre o cartão para cada compra entrar no mês em que a fatura vence.</p>')+gold('Registrar cartão','registerCard()')+'<p></p>'+actions(btn('Registrar despesa','entry(6,-1,{pay:cc})','dark',6),small('Categorias','labelKind=6;go(13)'))+picker+chooser+
 tag((bills.length?'Fatura de ':'Compras de ')+monthName(m))+'<div class="summary">'+money(cardMonthTotal(m))+'</div>'+
 (future.length?'<small>Inclui '+money(sum(future))+' em parcelas previstas.</small>':'')+
 (categories.length?'<details><summary>Por categoria</summary>'+allCats().map(c=>{let v=sum(categories.filter(x=>x[4]===c));return v?row(esc(c),money(v)):''}).join('')+'</details>':'')+
 '<details'+(cardList().length?'':' open')+'><summary>Mais opções</summary>'+actions(cardList().length?btn('Editar ou excluir cartão','manageCards()'):'',btn('Parcelas futuras','go(8)'))+'</details>')
 return '<div class="grid"><div>'+summary+'</div><div>'+cardBlocks(m,a.concat(future))+'</div></div>'
}
function manageCards(){modal('Meus cartões',state.cards.map((c,i)=>row(esc(c.n)+(c.archived?' · arquivado':''),'Fecha '+c.close+' · Vence '+c.due)+actions(small('Editar','registerCard('+i+')'),c.archived?small('Reativar','state.cards['+i+'].archived=false;go(12)'):small('Excluir','deleteCard('+i+')'))).join('')+gold('Novo cartão','registerCard()'))}
let resumeEntry=null
function registerCard(i=-1,cb=null){resumeEntry=cb
 let c=state.cards[i]
 const loose=i<0?looseItems():[]
 modal('Dados do cartão','<form>'+field('Apelido','nick',c?.n||'')+['Fechamento','Vencimento'].map((n,j)=>'<label>Dia de '+n.toLowerCase()+'<input id="day'+j+'" type="number" required min="1" max="31" value="'+(j?c?.due||'':c?.close||'')+'"></label>').join('')+(loose.length?'<small>As compras no crédito que você já anotou passam para este cartão e contam no mês em que a fatura vence.</small>':'')+(c?'<small>Mudar os dias refaz as faturas em aberto deste cartão. As que já venceram ficam como estão.</small>':'')+'<p id="err"></p>'+gold('Salvar cartão','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();let n=str('nick')
 const twin=state.cards.find(t=>t!==c&&merchant(t.n)===merchant(n))
 // cartão excluído com o mesmo apelido volta, com as compras dele
 if(!c&&twin?.archived)c=twin
 else if(n==='+'||twin){$('#err').textContent='Escolha outro apelido.';return}
 if(c&&(c.close!==val('day0')||c.due!==val('day1')))for(const v of cardInvoices().filter(v=>v.card===c.n&&v.date<=today))settleInvoice(v)
 if(c){state.items.forEach(x=>{if(x[7]===c.n)x[7]=n});[...state.plans,...state.bills].forEach(x=>{if(x.card===c.n)x.card=n})}
 else{c={id:unique()};state.cards.push(c)}
 for(const x of loose)x[7]=n
 Object.assign(c,{n,close:val('day0'),due:val('day1'),archived:false,sample:false});selectedCard='';if(typeof resumeEntry==='function'){let cb=resumeEntry;resumeEntry=null;cb(n)}else go(12)}}
function deleteCard(i){modal('Excluir cartão?','<p><b>'+esc(state.cards[i].n)+'</b></p>'+msg('O cartão sai da lista de novos lançamentos. As faturas, parcelas e compras anteriores continuam no histórico.')+wide('Confirmar exclusão','archiveCard('+i+')'))}
function archiveCard(i){let c=state.cards[i];selectedCard='';binSave(c.n,()=>{if([...state.bills,...state.plans].some(b=>b.card===c.n)||state.items.some(x=>x[7]===c.n))c.archived=true;else state.cards.splice(i,1)})}
const dateInput=(id,v)=>'<label>Vencimento<input id="'+id+'" required type="date" min="1900-01-01" max="2200-12-31" value="'+v+'"></label>'
function billForm(i){
 const b=state.bills[i],c=b.card
 modal('Atualizar fatura','<form>'+tag(esc(c))+dateInput('bd',b.date)+row('Total da fatura',money(b.total))+'<small>O total é a soma das compras anotadas, e o aplicativo considera a fatura paga inteira no dia do vencimento.</small><p id="berr"></p>'+gold('Salvar fatura','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault()
 const d=str('bd')
 if(state.bills.some(q=>q!==b&&q.card===c&&q.date===d))return $('#berr').textContent='Já existe uma fatura deste cartão no mesmo vencimento. Abra a fatura existente para editar.'
 delete b.auto
 ensureInvoiceCard(c,d)
 for(const plan of state.plans.filter(t=>t.bill===b.id)){plan.anchor=d;plan.date=plusMonths(d,1)}
 b.date=d;rebill()
 invoicePeriod=d.slice(0,7)
 selectedCard=c;go(12);billDetails(state.bills.indexOf(b))}}
function billDetails(i){
 let b=state.bills[i],a=billItems(b)
 modal('Fatura · '+esc(b.card),tag(isoDay(b.date))+row('Total',money(b.total))+actions(btn('Editar','billForm('+i+')','dark'),btn('Excluir fatura','deleteBill('+i+')'))+rows(a))}
function deleteBill(i){modal('Excluir fatura?',msg('As compras importadas e as previsões geradas por esta fatura serão removidas. As compras manuais conciliadas e parcelas de outras faturas ficarão no histórico.')+wide('Mover para lixeira','discardBill('+i+')'))}
function discardBill(i){
 let b=state.bills[i];binSave('Fatura · '+b.card,()=>{state.bills.splice(i,1)
 state.items=state.items.filter(x=>{let m=meta(x);if(m.bill!==b.id)return true;delete m.bill;return m.manual})
 state.plans=state.plans.filter(d=>{if(d.bill!==b.id)return true;for(let x of state.items)if(x[6]?.startsWith(d.id+'-'))x[6]=null;return false})})}
