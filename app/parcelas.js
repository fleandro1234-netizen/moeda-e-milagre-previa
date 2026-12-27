const isoDay=s=>s.split('-').reverse().join('/'),round=n=>Math.round(n*100)/100
let planMonth=month
// Pagamento de parcela, mesmo que o cadastro dela já tenha saído da lista.
const settled=x=>x[6]||x[8]?.settled||x[8]?.buy&&counts(x)&&!stillOwed(x)
// Parcela de compra no cartão conta como paga quando a fatura é paga ou vence.
const partPaid=x=>!x[8]?.buy||x[8].bill||cashDate(x)<today
const cashOut=x=>x[8]?.cash??x[1]
function plusMonths(s,i){
 const [y,m,d]=s.split('-').map(Number),last=new Date(Date.UTC(y,m+i,0))
 last.setUTCDate(Math.min(d,last.getUTCDate()))
 return last.toISOString().slice(0,10)}
function setupPlans(){
 if(state.plans)return
 state.plans=[];state.counter=0;state.rules={};state.legacy=[]
 for(let [n,v,,p] of state.debts){
 let sample=n==='Curso'&&v===900&&p===180||n==='Empréstimo'&&v===3200&&p===420
 if(!sample){state.legacy.push({n,v,p});continue}
 let date=month+(p===420?'-14':'-15'),id=++state.counter
 let item=state.items.find(x=>x[2]===6&&x[1]===p&&x[3].startsWith(month)&&x[0]===(p===420?'Parcela do empréstimo':'Curso'))
 state.plans.push({id,n,p,count:(p===420?8:5)+(item?1:0),date:item?date:plusMonths(date,1),cat:p===420?'Dívidas':'Educação'})
 if(item)item[6]=id+'-0'
 }
 if(state.out===5200&&state.plans.length===2)state.out=4600
 save()}
// Uma fatura fechada substitui as projeções anteriores do mesmo cartão.
// Recalcular a partir das referências salvas também corrige importações antigas.
function schedule(matching=false){
 const paid=new Map(state.items.map((x,i)=>[x[6],i]))
 const byId=new Map(state.bills.map(b=>[b.id,b]))
 const imported=new Set(state.items.filter(x=>x[8]?.part&&x[8].bill&&!x[8].buy).map(x=>x[8].bill))
 const last=new Map()
 for(const b of state.bills){
   if(!b.fromPDF&&!imported.has(b.id))continue
   const m=b.date.slice(0,7)
   if(m>(last.get(b.card)||''))last.set(b.card,m)
 }
 const result=[]
 for(const d of state.plans){
   const origin=byId.get(d.bill)
   let latest=d,base=d.anchor,offset=-1,confirmed=origin?.date.slice(0,7)||''
   const cutoff=d.card&&origin&&!matching?last.get(d.card):null
   for(let j=0;j<d.count;j++){
     const key=d.id+'-'+j,index=paid.get(key),item=state.items[index]
     const linked=item&&byId.get(item[8]?.bill)
     if(linked&&d.card){
       confirmed=linked.date.slice(0,7);base=linked.date;offset=j
       if(item[1]!==d.p&&Math.abs(item[1]-d.p)<.011)latest={...d,p:item[1]}
     }
     const date=base?plusMonths(base,j-offset):plusMonths(d.date,j)
     if(index==null&&d.quit&&paid.has(d.quit))continue
     // já passou por Despesas no vencimento: excluída de lá, não volta para as dívidas
     if(index==null&&date<(d.auto||''))continue
     if(index==null&&d.card&&origin){
       if(/^antecipad[ao]\b/i.test(d.n))continue
       if(cutoff&&confirmed<cutoff&&date.slice(0,7)>=cutoff)continue
     }
     result.push({d:index==null?latest:d,j,key,date,paid:index})
   }
 }
 return result.sort((a,b)=>a.date.localeCompare(b.date))
}
const unpaid=()=>schedule().filter(x=>x.paid==null),totalDue=a=>round(a.reduce((s,x)=>s+x.d.p,0)),openTotal=()=>round(totalDue(unpaid())+rollTotal()+owedTotal()+invoiceTotal()),portion=v=>state.income?(100*v/state.income).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'Informe a renda em Planejamento'
function projected(m){return totalDue(unpaid().filter(x=>x.date.startsWith(m)))+state.items.filter(x=>settled(x)&&cashDate(x).startsWith(m)).reduce((s,x)=>round(s+cashOut(x)),0)+owedMonth(m)}
const forecastResult=m=>round(state.income-state.out-projected(m))
// Pagamento que, desfeito, volta a ser parcela por vencer. O que já venceu só sai de Despesas por Excluir.
const comesBack=t=>t.paid!=null&&(t.date>today||t.d.quit===t.key)
function lineDue(x,buttons=true){
 let paid=x.paid!=null,status=paid?'Paga':'Prevista'
 return '<div class="receipt"><div class="row"><span><b>'+esc(x.d.n)+'</b><small>'+isoDay(x.date)+' · '+(x.j+1)+' de '+x.d.count+'</small></span><strong>'+money(paid?cashOut(state.items[x.paid])||x.d.p:x.d.p)+'</strong></div><div class="row"><span class="chip '+status+'">'+status+'</span>'+(!buttons?'':paid?(comesBack(x)?btn('Desfazer','undo('+x.paid+')','link'):''):btn('Já paguei','confirmDue('+x.d.id+','+x.j+')','dark'))+'</div></div>'}
function dueBox(per,c,p,skipCredit=false){
 let a=schedule().filter(x=>(!skipCredit||!x.d.card)&&inRange(x.date,per)&&inCategory(x.d.cat,c)&&(!p||(x.paid!=null?state.items[x.paid][5]:x.d.card?cc:'Não informado')===p))
 return a.length?card(tag('Por vencimento')+head('Parcelas do período')+row('Ainda a pagar',money(totalDue(a.filter(x=>x.paid==null))))+'<div class="dueList">'+a.map(x=>lineDue(x,!skipCredit)).join('')+'</div><small>Cada parcela entra sozinha nos gastos, no dia do vencimento.</small>'):''}
function confirmDue(id,j){
 let x=unpaid().find(t=>t.d.id===id&&t.j===j);if(!x)return go(page)
 let matches=state.items.map((a,i)=>[a,i]).filter(([a])=>a[2]===6&&!a[6]&&a[1]===x.d.p&&!['settled','from','buy'].some(k=>meta(a)[k])&&[x.date.slice(0,7),month].includes(a[3].slice(0,7)))
 modal('Já paguei esta parcela',row(esc(x.d.n),money(x.d.p))+'<form>'+(matches.length?'<p class="info">Já existe uma despesa desse valor. Vincule o pagamento para evitar duplicidade.</p>'+sel('Lançamento','existing',opt('?','Escolha uma opção','?')+matches.map(([a,i])=>opt(String(i),a[0]+' · '+isoDay(a[3]),'')).join('')+opt('','Criar nova despesa','-'),'toggleFields()'):'')+'<div id="newPay"><label>Pago em<input type="date" id="when" max="'+today+'" value="'+today+'" required></label>'+input('Quanto você pagou? (R$)','paidNow',x.d.p,.01)+'<small>Mude se pagou com multa ou com desconto.</small>'+sel('Forma de pagamento','method',opts(x.d.card?methods:methods.filter(m=>m!==cc),x.d.card?cc:'Pix'))+'</div>'+'<p id="oerr" role="alert"></p>'+btn('Salvar pagamento','','gold wide')+'</form>')
 toggleFields()
 $('dialog form').onsubmit=e=>{e.preventDefault();if(!unpaid().some(y=>y.key===x.key))return go(page)
 if($('#existing')&&str('existing')==='?')return owedSay('Escolha uma opção da lista.')
 if($('#existing')&&str('existing')!=='')linkPayment(val('existing'),x.key)
 else{const cash=val('paidNow');state.items.push(partPayment(x,cash,str('when'),str('method')))}
 go(page)}}
// O lançamento que paga a parcela `x`.
const partPayment=(x,cash,date,method,more)=>spread([(x.d.base?'Juros · ':'')+x.d.n+' · '+(x.j+1)+'/'+x.d.count,partCost(x.d,cash),6,date,x.d.cat,method,x.key,x.d.card,{id:unique(),...(x.d.base?{cash}:{}),...more}],['p'+x.d.id],round(x.d.p*x.d.count))
// Dívida cujas compras já estão em Despesas: da parcela, só o que passa do valor original é gasto novo.
const partCost=(d,cash)=>d.base?round(cash*Math.max(0,1-d.base/(d.p*d.count))):cash
function toggleFields(){$('#newPay').hidden=!!$('#existing')&&str('existing')!==''}
function debt(){
 let a=unpaid(),m=round(projected(month)+cardSingles(month)),last=[a.at(-1)?.date,openInvoices().at(-1)?.date,...owedList().filter(o=>owedCounts(o)&&owedNow(o)).map(o=>o.date)].filter(Boolean).sort().at(-1)
 return '<div class="grid"><div>'+card('Total em aberto<div class="summary">'+money(openTotal())+'</div>'+row('Compromisso do mês',money(m))+row('Da renda prevista',portion(m))+row('Último vencimento',last?isoDay(last):'—')+(owedList().some(o=>o.unknown)?'<small>Há dívida sem valor informado. Ela ainda não entra no total.</small>':'')+btn('Cadastrar dívida','newDebt()','gold wide',6)+'<p></p>'+btn('Abrir planejamento','go(8)','wide')+'<p></p>'+btn('Categorias','labelKind=7;go(13)','wide'))+invoiceCards()+revolvingBox()+owedCards()+state.legacy.map((d,i)=>card(head(esc(d.n))+'<p>Registro anterior de '+money(d.v)+'. Complete a quantidade e o vencimento para incluir no planejamento.</p>'+btn('Completar cadastro','newDebt('+i+')','dark'))).join('')+state.plans.filter(d=>!d.card||!d.bill||a.some(t=>t.d.id===d.id)).map(d=>{
 let left=a.filter(x=>x.d.id===d.id)
 return card(tag(d.card?esc(d.card):debtTag(d)+(left.length?'Em andamento':d.quit||schedule().filter(t=>t.d.id===d.id).length===d.count?'Quitada':'Saiu das dívidas'))+head(esc(d.n))+(left.length?'<div class="row"><span>'+left.length+' × '+money(d.p)+'</span><b>'+money(totalDue(left))+'</b></div>':'')+'<progress value="'+(d.count-left.length)+'" max="'+d.count+'"></progress>'+(left.length?row('Última parcela',isoDay(left.at(-1).date))+row('Parcela / renda',portion(d.p)):'<p>Parabéns, '+esc(state.name)+'! Dívida quitada.</p>')+'<details><summary>Ver todas as parcelas</summary><div class="dueList">'+schedule().filter(x=>x.d.id===d.id).map(x=>lineDue(x)).join('')+'</div></details>'+btn('Editar','editPlan('+d.id+')','link')+(left.length&&!d.card?btn('Quitar o que falta','quitPlan('+d.id+')','link'):'')+btn('Remover compromisso','dropPlan('+d.id+')','link'))}).join('')+'</div><div>'+card(head('Próximos pagamentos')+'<div class="dueList bigList">'+(a.map(x=>lineDue(x)).join('')||'Nenhuma parcela em aberto.')+'</div>')+'</div></div>'}
function partsDebt(i=-1,given='',then=null){
 let old=state.legacy[i]
 modal('Cadastrar dívida','<form>'+field('Nome da dívida','dname',old?.n||given)+'<datalist id="types">'+['Financiamento de veículo','Financiamento de imóvel','Empréstimo','Curso','Carnê','Acordo'].map(t=>'<option>'+t+'</option>').join('')+'</datalist>'+input('Valor da parcela (R$)','part',old?.p||'',.01)+'<label>Quantas parcelas faltam?<input inputmode="numeric" type="number" id="count" min="1" max="1200" required></label><label>Próximo vencimento<input type="date" id="dueDate" required min="'+today+'" max="2200-12-31"></label><small>Conte só as que ainda vão vencer. O que está atrasado você lança direto em Minhas despesas. Se o valor muda, ponha o de hoje e edite quando mudar.</small><p id="oerr" role="alert"></p><div id="calc"></div>'+btn('Salvar dívida','','gold wide')+'</form>')
 $('#dname').setAttribute('list','types');$('#dname').placeholder='Ex.: Financiamento de veículo'
 let f=$('dialog form'),allow='';f.oninput=()=>{$('#calc').innerHTML=f.checkValidity()?row('Total a pagar',money(val('part')*val('count')))+row('Última parcela',isoDay(plusMonths(str('dueDate'),val('count')-1)))+row('Parcela / renda',portion(val('part'))):''}
 f.onsubmit=e=>{e.preventDefault();let d={n:str('dname'),kind:categoryDestination(7,'Acordo')||undefined,p:val('part'),count:val('count'),date:str('dueDate'),cat:categoryDestination(6,'Dívidas')||allCats()[0],id:++state.counter}
 const same=JSON.stringify([merchant(d.n),d.p,d.count])
 if(allow!==same&&unpaid().some(t=>merchant(t.d.n)===merchant(d.n)&&t.d.p===d.p)){allow=same;return owedSay('Você já cadastrou uma dívida com esse nome e esse valor. Salve de novo só se for outra.')}
 then?.(d);state.plans.push(d);state.has=1;if(i>=0)state.legacy.splice(i,1);planMonth=period=d.date.slice(0,7);category=payment='';go(7)}}
function planPage(){
 let m=planMonth,a=schedule().filter(x=>x.date.startsWith(m)),done=state.items.filter(x=>settled(x)&&cashDate(x).startsWith(m)),add=l=>l.reduce((s,x)=>round(s+cashOut(x)),0),future=round(totalDue(a.filter(x=>x.paid==null))+add(done.filter(x=>!partPaid(x)))),paid=add(done.filter(partPaid)),bought=done.filter(x=>x[8]?.buy)
 return '<div class="grid"><div>'+revolvingBox()+card(head('Meu orçamento mensal')+'<label>Mês<input type="month" value="'+m+'" onchange="if(this.value){planMonth=this.value;go(8)}"></label>'+row('Renda prevista',money(state.income))+row('Demais gastos previstos',money(state.out))+row('Parcelas pagas',money(paid))+row('Parcelas pendentes',money(future))+(owedMonth(m)?row('Outras dívidas do mês',money(owedMonth(m))):'')+row('Resultado previsto',money(forecastResult(m)))+row('Parcelas / renda',portion(round(paid+future+owedMonth(m))))+row('Resultado já registrado',money(sum(state.items.filter(x=>x[2]===5&&cashDate(x).startsWith(m)))-sum(state.items.filter(x=>x[2]===6&&counts(x)&&cashDate(x).startsWith(m)))))+'<small>Deixe as parcelas cadastradas fora dos demais gastos previstos. As compras à vista no cartão contam nos demais gastos previstos.</small>'+btn('Editar estimativas','editBudget()','wide'))+shiftWidget()+'</div><div>'+(dueBox(m,'','')||(bought.length?'':card('Nenhuma parcela para este mês.')))+(bought.length?card(head('Parcelas no cartão')+bought.map(x=>row(esc(partName(x)),money(x[1]))).join('')):'')+card(head('Parcelas por mês')+Array.from({length:6},(_,i)=>{let dt=plusMonths(m+'-01',i).slice(0,7);return row(monthName(dt),money(projected(dt)))}).join(''))+'</div></div>'}
