const isoDay=s=>s.split('-').reverse().join('/'),round=n=>Math.round(n*100)/100
let planMonth=month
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
 const imported=new Set(state.items.filter(x=>x[8]?.part&&x[8].bill).map(x=>x[8].bill))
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
     if(index==null&&d.card&&origin){
       if(/^antecipad[ao]\b/i.test(d.n))continue
       if(cutoff&&confirmed<cutoff&&date.slice(0,7)>=cutoff)continue
     }
     result.push({d:index==null?latest:d,j,key,date,paid:index})
   }
 }
 return result.sort((a,b)=>a.date.localeCompare(b.date))
}
const unpaid=()=>schedule().filter(x=>x.paid==null),totalDue=a=>round(a.reduce((s,x)=>s+x.d.p,0)),openTotal=()=>totalDue(unpaid())+rollTotal(),portion=v=>state.income?(100*v/state.income).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'Informe a renda em Planejamento'
function projected(m){return totalDue(unpaid().filter(x=>x.date.startsWith(m)))+sum(state.items.filter(x=>x[6]&&cashDate(x).startsWith(m)))}
const forecastResult=m=>round(state.income-state.out-projected(m))
function lineDue(x){
 let paid=x.paid!=null,status=paid?'Paga':x.date<today?'Vencida':'Prevista'
 return '<div class="receipt"><div class="row"><span><b>'+esc(x.d.n)+'</b><small>'+isoDay(x.date)+' · '+(x.j+1)+' de '+x.d.count+'</small></span><strong>'+money(x.d.p)+'</strong></div><div class="row"><span class="chip '+status+'">'+status+'</span>'+(paid?btn('Desfazer','undo('+x.paid+')','link'):btn('Confirmar pagamento','confirmDue('+x.d.id+','+x.j+')','dark'))+'</div></div>'}
function dueBox(per,c,p,skipCredit=false){
 let a=schedule().filter(x=>(!skipCredit||!x.d.card)&&inRange(x.date,per)&&inCategory(x.d.cat,c)&&(!p||(x.paid!=null?state.items[x.paid][5]:x.d.card?cc:'Não informado')===p))
 return a.length?card(tag('Por vencimento')+head('Parcelas do período')+row('Ainda a pagar',money(totalDue(a.filter(x=>x.paid==null))))+'<div class="dueList">'+a.map(lineDue).join('')+'</div><small>Só as confirmadas entram nos gastos, na data do pagamento.</small>'):''}
function confirmDue(id,j){
 let x=unpaid().find(t=>t.d.id===id&&t.j===j);if(!x)return go(page)
 let matches=state.items.map((a,i)=>[a,i]).filter(([a])=>a[2]===6&&!a[6]&&a[1]===x.d.p&&[x.date.slice(0,7),month].includes(a[3].slice(0,7)))
 modal('Confirmar pagamento',row(esc(x.d.n),money(x.d.p))+'<form>'+(matches.length?'<p class="info">Já existe uma despesa desse valor. Vincule o pagamento para evitar duplicidade.</p>'+sel('Lançamento','existing',matches.map(([a,i])=>opt(String(i),a[0]+' · '+isoDay(a[3]),'')).join('')+opt('','Criar nova despesa','-'),'toggleFields()'):'')+'<div id="newPay"><label>Pago em<input type="date" id="when" max="'+today+'" value="'+(x.date>today?today:x.date)+'" required></label>'+sel('Forma de pagamento','method',opts(methods,x.d.card?cc:'Pix'))+'</div>'+btn('Confirmar pagamento','','gold wide')+'</form>')
 toggleFields()
 $('dialog form').onsubmit=e=>{e.preventDefault();if(!unpaid().some(y=>y.key===x.key))return go(page)
 if($('#existing')&&str('existing')!=='')linkPayment(val('existing'),x.key)
 else state.items.push([x.d.n+' · '+(j+1)+'/'+x.d.count,x.d.p,6,str('when'),x.d.cat,str('method'),x.key,x.d.card])
 go(page)}}
function toggleFields(){$('#newPay').hidden=!!$('#existing')&&str('existing')!==''}
function debt(){
 let a=unpaid(),m=projected(month)
 return '<div class="grid"><div>'+card('Total em aberto<div class="summary">'+money(openTotal())+'</div>'+row('Compromisso do mês',money(m))+row('Da renda prevista',portion(m))+row('Último vencimento',a.length?isoDay(a.at(-1).date):'—')+btn('Cadastrar dívida','newDebt()','gold wide',6)+'<p></p>'+btn('Abrir planejamento','go(8)','wide'))+revolvingBox()+state.legacy.map((d,i)=>card(head(esc(d.n))+'<p>Registro anterior de '+money(d.v)+'. Complete a quantidade e o vencimento para incluir no planejamento.</p>'+btn('Completar cadastro','newDebt('+i+')','dark'))).join('')+state.plans.filter(d=>!d.card||!d.bill||a.some(t=>t.d.id===d.id)).map(d=>{
 let left=a.filter(x=>x.d.id===d.id)
 return card(tag(d.card?esc(d.card):left.length?'Em andamento':'Quitada')+head(esc(d.n))+'<div class="row"><span>'+left.length+' × '+money(d.p)+'</span><b>'+money(totalDue(left))+'</b></div><progress value="'+(d.count-left.length)+'" max="'+d.count+'"></progress>'+(left.length?row('Última parcela',isoDay(left.at(-1).date))+row('Parcela / renda',portion(d.p)):'<p>Parabéns, '+esc(state.name)+'! Dívida quitada.</p>')+'<details><summary>Ver todas as parcelas</summary><div class="dueList">'+schedule().filter(x=>x.d.id===d.id).map(lineDue).join('')+'</div></details>'+btn('Editar','editPlan('+d.id+')','link')+btn('Remover compromisso','dropPlan('+d.id+')','link'))}).join('')+'</div><div>'+card(head('Próximos pagamentos')+'<div class="dueList bigList">'+(a.map(lineDue).join('')||'Nenhuma parcela em aberto.')+'</div>')+'</div></div>'}
function newDebt(i=-1){
 let old=state.legacy[i]
 modal('Cadastrar dívida','<form>'+field('Categoria da dívida','dname',old?.n||'')+'<datalist id="types">'+['Financiamento de veículo','Financiamento de imóvel','Empréstimo','Curso','Carnê','Acordo'].map(t=>'<option>'+t+'</option>').join('')+'</datalist>'+input('Valor da parcela (R$)','part',old?.p||'',.01)+'<label>Quantas parcelas faltam?<input inputmode="numeric" type="number" id="count" min="1" max="1200" required></label><label>Próximo vencimento<input type="date" id="dueDate" required min="1900-01-01" max="2200-12-31"></label><div id="calc"></div>'+btn('Salvar dívida','','gold wide')+'</form>')
 $('#dname').setAttribute('list','types');$('#dname').placeholder='Ex.: Financiamento de veículo'
 let f=$('dialog form');f.oninput=()=>{$('#calc').innerHTML=f.checkValidity()?row('Total a pagar',money(val('part')*val('count')))+row('Última parcela',isoDay(plusMonths(str('dueDate'),val('count')-1)))+row('Parcela / renda',portion(val('part'))):''}
 f.onsubmit=e=>{e.preventDefault();let d={n:str('dname'),p:val('part'),count:val('count'),date:str('dueDate'),cat:categoryDestination(6,'Dívidas')||allCats()[0],id:++state.counter}
 state.plans.push(d);state.has=1;if(i>=0)state.legacy.splice(i,1);planMonth=period=d.date.slice(0,7);category=payment='';go(7)}}
function planPage(){
 let m=planMonth,a=schedule().filter(x=>x.date.startsWith(m)),future=totalDue(a.filter(x=>x.paid==null)),paid=sum(state.items.filter(x=>x[6]&&cashDate(x).startsWith(m)))
 return '<div class="grid"><div>'+revolvingBox()+card(head('Meu orçamento mensal')+'<label>Mês<input type="month" value="'+m+'" onchange="if(this.value){planMonth=this.value;go(8)}"></label>'+row('Renda prevista',money(state.income))+row('Demais gastos previstos',money(state.out))+row('Parcelas pagas',money(paid))+row('Parcelas pendentes',money(future))+row('Resultado previsto',money(forecastResult(m)))+row('Parcelas / renda',portion(paid+future))+row('Resultado já registrado',money(sum(state.items.filter(x=>x[2]===5&&cashDate(x).startsWith(m)))-sum(state.items.filter(x=>x[2]===6&&cashDate(x).startsWith(m)))))+'<small>Deixe as parcelas cadastradas fora dos demais gastos previstos.</small>'+btn('Editar estimativas','editBudget()','wide'))+shiftWidget()+'</div><div>'+(dueBox(m,'','')||card('Nenhuma parcela para este mês.'))+card(head('Parcelas por mês')+Array.from({length:6},(_,i)=>{let dt=plusMonths(m+'-01',i).slice(0,7);return row(monthName(dt),money(projected(dt)))}).join(''))+'</div></div>'}
