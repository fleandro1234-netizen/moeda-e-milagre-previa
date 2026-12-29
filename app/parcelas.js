const isoDay=s=>s.split('-').reverse().join('/'),round=n=>Math.round(n*100)/100
let planMonth=month
// Pagamento de parcela, mesmo que o cadastro dela já tenha saído da lista.
const settled=x=>x[6]||x[8]?.settled||x[8]?.buy
// Parcela de compra no cartão conta como paga quando a fatura vence.
const partPaid=x=>!x[8]?.buy||cashDate(x)<=today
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
const unpaid=()=>schedule().filter(x=>x.paid==null),totalDue=a=>round(a.reduce((s,x)=>s+x.d.p,0)),openTotal=()=>round(totalDue(unpaid())+owedTotal()+invoiceTotal()),portion=v=>state.income?(100*v/state.income).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'Informe a renda em Planejamento'
function projected(m){return totalDue(unpaid().filter(x=>x.date.startsWith(m)))+state.items.filter(x=>settled(x)&&cashDate(x).startsWith(m)).reduce((s,x)=>round(s+x[1]),0)+owedMonth(m)}
// Planejamento: só conta o que ainda não foi pago. A fatura sai da conta no vencimento, com todas as compras dela.
function openCardItems(m){
 const of=x=>state.bills.find(b=>b.id===meta(x).bill)
 return state.items.filter(x=>x[2]===6&&x[5]===cc&&(of(x)||!isOpeningBalance(x[4]))).concat(expectedCardItems())
  .map(x=>({card:of(x)?.card||x[7],date:x[8]?.forecast?x[3]:cashDate(x),x})).filter(o=>o.date>today&&o.date.startsWith(m))
}
function openDebtItems(m){
 return unpaid().filter(t=>!t.d.card&&t.date.startsWith(m)).map(t=>({n:t.d.n,date:t.date,v:t.d.p,part:t.d.count>1?(t.j+1)+'/'+t.d.count:''}))
  .concat(owedList().filter(o=>owedCounts(o)&&owedNow(o)&&o.date?.startsWith(m)).map(o=>({n:o.n,date:o.date,v:owedNow(o),part:''})))
  .sort((a,b)=>a.date.localeCompare(b.date))
}
const openCard=m=>round(openCardItems(m).reduce((s,o)=>s+o.x[1],0)),openDebt=m=>round(openDebtItems(m).reduce((s,o)=>s+o.v,0))
const forecastResult=m=>round(state.income-state.out-openCard(m)-openDebt(m))
// Pagamento que, desfeito, volta a ser parcela por vencer. O que já venceu só sai de Despesas por Excluir.
const comesBack=t=>t.paid!=null&&(t.date>today||t.d.quit===t.key)
function lineDue(x,buttons=true){
 let paid=x.paid!=null,status=paid?'Paga':'Prevista'
 return '<div class="receipt"><div class="row"><span><b>'+esc(x.d.n)+'</b><small>'+isoDay(x.date)+' · '+(x.j+1)+' de '+x.d.count+'</small></span><strong>'+money(paid?state.items[x.paid][1]:x.d.p)+'</strong></div><div class="row"><span class="chip '+status+'">'+status+'</span>'+(!buttons?'':paid?(comesBack(x)?btn('Desfazer','undo('+x.paid+')','link'):''):x.d.card?'':btn('Já paguei','confirmDue('+x.d.id+','+x.j+')','dark'))+'</div></div>'}
function dueBox(per,c,p,skipCredit=false){
 let a=schedule().filter(x=>(!skipCredit||!x.d.card)&&inRange(x.date,per)&&inCategory(x.d.cat,c)&&(!p||(x.paid!=null?state.items[x.paid][5]:x.d.card?cc:'Não informado')===p))
 return a.length?card(tag('Por vencimento')+head('Parcelas do período')+row('Ainda a pagar',money(totalDue(a.filter(x=>x.paid==null))))+'<div class="dueList">'+a.map(x=>lineDue(x,!skipCredit)).join('')+'</div><small>Cada parcela entra sozinha nos gastos, no dia do vencimento.</small>'):''}
function confirmDue(id,j){
 let x=unpaid().find(t=>t.d.id===id&&t.j===j);if(!x)return go(page)
 let matches=state.items.map((a,i)=>[a,i]).filter(([a])=>a[2]===6&&!a[6]&&a[1]===x.d.p&&!['settled','from','buy'].some(k=>meta(a)[k])&&[x.date.slice(0,7),month].includes(a[3].slice(0,7)))
 modal('Já paguei esta parcela',row(esc(x.d.n),money(x.d.p))+'<form>'+(matches.length?'<p class="info">Já existe uma despesa desse valor. Vincule o pagamento para evitar duplicidade.</p>'+sel('Lançamento','existing',opt('?','Escolha uma opção','?')+matches.map(([a,i])=>opt(String(i),a[0]+' · '+isoDay(a[3]),'')).join('')+opt('','Criar nova despesa','-'),'toggleFields()'):'')+'<div id="newPay"><label>Pago em<input type="date" id="when" max="'+today+'" value="'+today+'" required></label>'+input('Quanto você pagou? (R$)','paidNow',x.d.p,.01)+'<small>Mude se pagou com multa ou com desconto.</small>'+sel('Forma de pagamento','method',opts(methods.filter(m=>m!==cc),'Pix'))+'</div>'+'<p id="oerr" role="alert"></p>'+btn('Salvar pagamento','','gold wide')+'</form>')
 toggleFields()
 $('dialog form').onsubmit=e=>{e.preventDefault();if(!unpaid().some(y=>y.key===x.key))return go(page)
 if($('#existing')&&str('existing')==='?')return owedSay('Escolha uma opção da lista.')
 if($('#existing')&&str('existing')!=='')linkPayment(val('existing'),x.key)
 else state.items.push(partPayment(x,val('paidNow'),str('when'),str('method')))
 go(page)}}
// O lançamento que paga a parcela `x`.
const partPayment=(x,v,date,method,more)=>[x.d.n+' · '+(x.j+1)+'/'+x.d.count,v,6,date,x.d.cat,method,x.key,x.d.card,{id:unique(),...more}]
function toggleFields(){$('#newPay').hidden=!!$('#existing')&&str('existing')!==''}
// Os mesmos botões de cada lançamento em Despesas.
const debtTools=(...a)=>'<div class="receipt">'+actions(...a)+'</div>'
function debt(){
 let a=unpaid(),m=round(projected(month)+cardSingles(month)),last=[a.at(-1)?.date,openInvoices().at(-1)?.date,...owedList().filter(o=>owedCounts(o)&&owedNow(o)).map(o=>o.date)].filter(Boolean).sort().at(-1)
 return '<div class="grid"><div>'+card('Total em aberto<div class="summary">'+money(openTotal())+'</div>'+row('Compromisso do mês',money(m))+row('Da renda prevista',portion(m))+row('Último vencimento',last?isoDay(last):'—')+(owedList().some(o=>o.unknown)?'<small>Há dívida sem valor informado. Ela ainda não entra no total.</small>':'')+actions(btn('Registrar dívida','newDebt()','dark',6),small('Categorias','labelKind=7;go(13)')))+'</div><div>'+invoiceCards()+owedCards()+state.legacy.map((d,i)=>card(head(esc(d.n))+'<p>Registro anterior de '+money(d.v)+'. Complete a quantidade e o vencimento para incluir no planejamento.</p>'+btn('Completar cadastro','newDebt('+i+')','dark'))).join('')+state.plans.filter(d=>!d.card||!d.bill||a.some(t=>t.d.id===d.id)).map(d=>{
 let left=a.filter(x=>x.d.id===d.id)
 return card(tag(d.card?esc(d.card):debtTag(d)+(left.length?'Em andamento':d.quit||schedule().filter(t=>t.d.id===d.id).length===d.count?'Quitada':'Saiu das dívidas'))+head(esc(d.n))+(left.length?'<div class="row"><span>'+left.length+' × '+money(d.p)+'</span><b>'+money(totalDue(left))+'</b></div>':'')+'<progress value="'+(d.count-left.length)+'" max="'+d.count+'"></progress>'+(left.length?row('Última parcela',isoDay(left.at(-1).date))+row('Parcela / renda',portion(d.p)):'<p>Parabéns, '+esc(state.name)+'! Dívida quitada.</p>')+fold('p'+d.id,'Ver todas as parcelas','<div class="dueList">'+schedule().filter(x=>x.d.id===d.id).map(x=>lineDue(x)).join('')+'</div>')+debtTools(small('Editar','editPlan('+d.id+')'),left.length&&!d.card?small('Quitar o que falta','quitPlan('+d.id+')'):'',small('Excluir','dropPlan('+d.id+')')))}).join('')+'</div></div>'}
function partsDebt(i=-1,given='',then=null){
 let old=state.legacy[i]
 modal('Registrar dívida','<form>'+field('Nome da dívida','dname',old?.n||given)+'<datalist id="types">'+['Financiamento de veículo','Financiamento de imóvel','Empréstimo','Curso','Carnê','Acordo'].map(t=>'<option>'+t+'</option>').join('')+'</datalist>'+input('Valor da parcela (R$)','part',old?.p||'',.01)+'<label>Quantas parcelas faltam?<input inputmode="numeric" type="number" id="count" min="1" max="1200" required></label><label>Próximo vencimento<input type="date" id="dueDate" required min="'+today+'" max="2200-12-31"></label><small>Conte só as que ainda vão vencer. O que está atrasado você lança direto em Minhas despesas. Se o valor muda, ponha o de hoje e edite quando mudar.</small><p id="oerr" role="alert"></p><div id="calc"></div>'+btn('Salvar dívida','','gold wide')+'</form>')
 $('#dname').setAttribute('list','types');$('#dname').placeholder='Ex.: Financiamento de veículo'
 let f=$('dialog form'),allow='';f.oninput=()=>{$('#calc').innerHTML=f.checkValidity()?row('Total a pagar',money(val('part')*val('count')))+row('Última parcela',isoDay(plusMonths(str('dueDate'),val('count')-1)))+row('Parcela / renda',portion(val('part'))):''}
 f.onsubmit=e=>{e.preventDefault();let d={n:str('dname'),kind:categoryDestination(7,'Acordo')||undefined,p:val('part'),count:val('count'),date:str('dueDate'),cat:categoryDestination(6,'Dívidas')||allCats()[0],id:++state.counter}
 const same=JSON.stringify([merchant(d.n),d.p,d.count])
 if(allow!==same&&unpaid().some(t=>merchant(t.d.n)===merchant(d.n)&&t.d.p===d.p)){allow=same;return owedSay('Você já cadastrou uma dívida com esse nome e esse valor. Salve de novo só se for outra.')}
 then?.(d);state.plans.push(d);state.has=1;if(i>=0)state.legacy.splice(i,1);planMonth=period=d.date.slice(0,7);category=payment='';go(7)}}
// Renda prevista (5) e demais gastos previstos (6): um valor por mês, com a categoria de Receitas ou de Despesas.
const forecastName={5:'Renda prevista',6:'Demais gastos previstos'}
const forecastCats=k=>state.labels[k].filter(s=>!isOpeningBalance(s))
function sumForecast(){for(const [k,f] of [[5,'income'],[6,'out']])state[f]=round(state.forecast.filter(x=>x.k===k).reduce((s,x)=>s+x.v,0))}
// conta de antes tinha só o total: ele vira uma linha, que a pessoa pode editar
function initForecast(){
 if(state.forecast)return
 state.forecast=[]
 for(const [k,f,n] of [[5,'income','Outras receitas'],[6,'out','Outros']])if(state[f]>0)state.forecast.push({k,cat:categoryDestination(k,n)||forecastCats(k).at(-1)||n,v:state[f]})
}
function forecastList(k){
 const list=state.forecast.map((f,i)=>[f,i]).filter(([f])=>f.k===k)
 if(!list.length)return forecastForm(k)
 modal(forecastName[k],'<p>'+(k===5?'O que você espera receber todo mês.':'O que você gasta todo mês fora do cartão de crédito e das dívidas, como condomínio e faxineira.')+'</p>'+
  list.map(([f,i])=>'<div>'+row(esc(f.cat),money(f.v))+actions(small('Editar','forecastForm('+k+','+i+')'),small('Excluir','forecastDelete('+i+')'))+'</div>').join('')+
  row('Total por mês',money(state[k===5?'income':'out']))+gold(k===5?'Incluir renda prevista':'Incluir gasto previsto','forecastForm('+k+')'))
}
function forecastSave(k){sumForecast();go(8);if(state.forecast.some(f=>f.k===k))forecastList(k)}
function forecastForm(k,i=-1){
 const old=state.forecast[i],list=forecastCats(k),c=old?.cat||''
 modal(old?'Editar '+forecastName[k].toLowerCase():k===5?'Incluir renda prevista':'Incluir gasto previsto','<form>'+
  '<label>Categoria<select required id="cat" onchange="showCustom()">'+opt('','Escolha uma opção',c)+opts(k===6?list.filter(s=>!s.includes(sep)):list,k===6?rootOf(c):c)+opt('+','Criar categoria…','')+'</select></label>'+
  (k===6?sel('Subcategoria','sub',''):'')+'<div id="otherCat" hidden><label>Nova categoria<input id="custom" maxlength="36" pattern=".*\\S.*"></label></div>'+
  input('Valor por mês (R$)','v',old?old.v:'',.01)+'<small>'+(k===5?'O mesmo valor vale para todos os meses.':'O mesmo valor vale para todos os meses. Deixe de fora o que está no cartão de crédito e nas dívidas.')+'</small><p id="notice"></p>'+gold('Confirmar e salvar','')+'</form>')
 if(k===6){pairCategory($('#cat'),$('#sub'),c,list);$('#cat').addEventListener('change',()=>{$('#sub').closest('label').hidden=str('cat')==='+'})}
 $('dialog form').onsubmit=e=>{
  e.preventDefault()
  let t=str('cat')==='+'?str('custom').replace(/\s+/g,' ').trim():str(k===6?'sub':'cat')
  if(str('cat')==='+'){
   if(!t||t==='+'||t.includes('›')||isOpeningBalance(t)){$('#notice').textContent='Escolha outro nome para a categoria, sem usar › ou +.';return}
   t=state.labels[k].find(n=>n.toLocaleLowerCase()===t.toLocaleLowerCase())||t
   if(!state.labels[k].includes(t))state.labels[k].push(t)
  }
  const f={k,cat:t,v:val('v')}
  if(old)state.forecast[i]=f;else state.forecast.push(f)
  forecastSave(k)
 }
}
function forecastDelete(i,confirmed=false){
 const f=state.forecast[i]
 if(!f)return
 if(!confirmed)return modal(f.k===5?'Excluir renda prevista?':'Excluir gasto previsto?',row(esc(f.cat),money(f.v))+msg('Este valor sai do planejamento de todos os meses e não vai para a Lixeira.')+actions(btn('Cancelar','forecastList('+f.k+')'),btn('Excluir','forecastDelete('+i+',true)','dark')))
 state.forecast.splice(i,1);forecastSave(f.k)
}
// Saldo da conta nos próximos 12 meses. O primeiro parte do saldo de hoje, menos o que ainda vence neste mês.
let forecastPick=''
function forecastMonths(){
 const last=accountMonths().at(-1),ahead=last?last.items.filter(x=>x[2]===6&&cashDate(x)>today).reduce((s,x)=>s+x[1],0):0
 const now=round((last?.closing||0)/100+ahead),due=round(openCard(month)+openDebt(month))
 let balance=round(now-due)
 return Array.from({length:12},(_,i)=>{
  const key=monthShift(month,i+1),before=balance
  balance=round(balance+forecastResult(key))
  return {key,first:!i,now,due,before,card:openCard(key),debt:openDebt(key),balance}
 })
}
function forecastChart(){
 const list=forecastMonths(),pick=list.find(b=>b.key===forecastPick)||list[0],below=list.some(b=>b.balance<0)
 const scale=Math.max(1,...list.map(b=>Math.abs(b.balance))),less=v=>money(v?-v:0)
 const bars=list.map(b=>'<button aria-pressed="'+(b===pick)+'" aria-label="'+monthName(b.key)+' · '+money(b.balance)+'" onclick="pickForecast(&quot;'+b.key+'&quot;)"><span class="balancePlot">'+(b.balance?'<i class="'+(b.balance<0?'negative':'positive')+'" style="height:'+Math.abs(b.balance)*(below?46:92)/scale+'%"></i>':'')+'</span><span class="balanceLabel">'+monthName(b.key).slice(0,3)+'</span></button>').join('')
 return tag('Saldo previsto · '+monthName(pick.key))+'<div class="summary" aria-live="polite">'+money(pick.balance)+'</div>'+
  (state.hide?'':'<div class="accountBars'+(below?'':' allUp')+'">'+bars+'</div>')+
  (pick.first?row('Saldo atual da conta',money(pick.now))+(pick.due?row('Ainda vence em '+monthName(month).split(' ')[0],less(pick.due)):''):row('Saldo previsto do mês anterior',money(pick.before)))+
  row('Renda prevista',money(state.income))+row('Demais gastos previstos',less(state.out))+row('Cartão de crédito',less(pick.card))+row('Dívidas',less(pick.debt))+
  '<p class="muted">O gráfico parte do saldo atual da conta, menos o que ainda vence neste mês. Se esse saldo for diferente do seu banco, lance “Saldo mês anterior” no mês atual, em Receitas se for positivo ou em Despesas se for negativo.</p>'
}
function pickForecast(key){
 forecastPick=key;$('#forecastView').innerHTML=forecastChart()
 document.querySelector('#forecastView [aria-pressed=true]')?.focus({preventScroll:true})
}
// No teclado, o ano chega algarismo por algarismo (0002, 0020…): só o ano inteiro muda a tela.
const wholeMonth=v=>v>='1900'&&v<'2201'
function planPage(){
 const m=planMonth,cards=openCardItems(m),debts=openDebtItems(m),shut=(key,title,body)=>card(fold(key,'<h2 style="display:inline">'+title+'</h2>',body,'style="border:0;padding:0"'))
 const line=k=>'<button class="course" onclick="forecastList('+k+')"><span>'+forecastName[k]+'</span><b>'+money(state[k===5?'income':'out'])+' ›</b></button>'
 const groups=[...new Set(cards.map(o=>o.card))].map(n=>{
  const mine=cards.filter(o=>o.card===n)
  return '<div>'+row('<b>'+esc(n||'Sem cartão cadastrado')+'</b><small> · vence em '+[...new Set(mine.map(o=>o.date))].sort().map(isoDay).join(' e ')+'</small>',money(round(mine.reduce((s,o)=>s+o.x[1],0))))+
   mine.map(({x})=>row(esc(x[0])+(x[8]?.count>1?' · '+x[8].part+'/'+x[8].count:''),money(x[1]))).join('')+'</div>'}).join('')
 return '<div class="grid"><div>'+card(head('Meu orçamento mensal')+'<label>Mês<input type="month" value="'+m+'" onchange="if(wholeMonth(this.value)){planMonth=this.value;go(8)}"></label>'+line(5)+line(6)+
   row('Cartão de crédito',money(openCard(m)))+row('Dívidas',money(openDebt(m)))+row('Resultado previsto',money(forecastResult(m)))+'<small>Cartão de crédito e dívidas mostram só o que ainda não foi pago.</small>')+
  shut('pm','Total de parcelas por mês',Array.from({length:12},(_,i)=>{const d=monthShift(m,i);return row(monthName(d),money(round(openCard(d)+openDebt(d))))}).join(''))+
  shut('pc','Parcelas do cartão de crédito do mês',groups||'<p>Nada em aberto no cartão neste mês.</p>')+
  shut('pd','Parcelas de dívidas do mês',debts.map(o=>row(esc(o.n)+(o.part?' · '+o.part:'')+'<small> · vence em '+isoDay(o.date)+'</small>',money(o.v))).join('')||'<p>Nenhuma dívida em aberto neste mês.</p>')+
  '</div><div>'+card(head('Saldo da conta nos próximos 12 meses')+'<div id="forecastView">'+forecastChart()+'</div>')+'</div></div>'}
