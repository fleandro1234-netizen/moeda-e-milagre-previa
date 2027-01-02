const cc='Cartão de crédito',cats=['Roupa','Sapato','Mercado','Moradia','Transporte','Saúde','Contas da casa','Educação','Lazer','Restaurantes','Beleza','Generosidade','Dívidas'],methods=[cc,'Pix','Débito','Dinheiro','Boleto','Transferência','Outro','Desconto em folha','Não informado'],yr=month.slice(0,4)
let period='last3',category='',payment=''
function classify(name){
return [/roupa|vestido|calça|blusa|camisa|moda/i,/sapato|tênis|calçado|sandália/i,/mercado|supermerc|hortifruti|atacad/i,/moradia|aluguel/i,/transporte|uber|gasolina/i,/saúde|farm[aá]cia/i,/água|internet|energia/i,/curso|escola/i,/lazer|cinema/i,/restaurante|lanchonete/i,/beleza|salão/i,/generosidade/i,/empréstimo/i].map((r,i)=>r.test(name)?cats[i]:'').find(Boolean)||'Outros'}
function migrate(){
if(!state.schema){
for(let x of state.items)if(x[2]===6){x[4]=classify(x[0]);x[5]='Não informado'}
if(JSON.stringify(state.items.map(x=>x.slice(0,3)))===JSON.stringify(demo().items.map(x=>x.slice(0,3)))){
for(let x of state.items)if(x[2]===6)x[5]=['Mercado','Lazer','Saúde'].includes(x[0])?cc:'Pix'
let prev=new Date(today+'T12:00');prev.setDate(1);prev.setMonth(prev.getMonth()-1)
let date=prev.toISOString().slice(0,7)+'-06'
state.items.push(['Renda do mês anterior',1560,5,date],['Vestido',320,6,date,'Roupa',cc],['Tênis',240,6,date,'Sapato','Pix'],['Aluguel',1000,6,date,'Moradia','Pix'],['Camisa',145,6,today,'Roupa',cc],['Sandália',115,6,today,'Sapato',cc],['Blusa',85,6,today,'Roupa','Pix'])}
state.schema=1;save()}}
const allCats=()=>state.labels[6],opt=(v,t,s)=>'<option value="'+esc(v)+'" '+(s===v?'selected':'')+'>'+esc(t)+'</option>',opts=(a,v)=>a.map(x=>opt(x,x,v)).join(''),sel=(l,id,o,fn='')=>'<label>'+l+'<select id="'+id+'" onchange="'+fn+'">'+o+'</select></label>',monthName=m=>new Date(m+'-01T12:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'})
function expenses(){let dates=state.items.filter(x=>x[2]===6).map(x=>cashDate(x).slice(0,7)).concat(schedule().map(x=>x.date.slice(0,7))),years=[...new Set([yr,...dates.map(x=>x.slice(0,4))])].sort().reverse()
 const filters='<div class="filters">'+sel('Período','period',[3,6,12].map(n=>opt('last'+n,'Últimos '+n+' meses',period)).join('')+years.map(y=>opt(y,y+' inteiro',period)).join('')+[...new Set([month,...dates])].sort().reverse().map(m=>opt(m,monthName(m),period)).join('')+opt('','Todo o histórico',period),'report()')+sel('Pagamento','payment',opt('','Todas as formas',payment)+opts(methods,payment),'report()')+expenseFilters()+'</div>'
 const history='<div id="totals"></div>'
 const note=expectedCardItems().some(x=>x[3].startsWith(month))?'<small>Inclui parcelas previstas do cartão.</small>':''
 return ledgerLayout(6,note+toolsBar(6),filters,history+'<div id="due"></div>')
}
function inRange(date,p){return p.startsWith('last')?date.slice(0,7)>=monthShift(month,1-Number(p.slice(4)))&&date.slice(0,7)<=month:date.startsWith(p)}
function chartMonths(p){
 if(p.startsWith('last')){let n=Number(p.slice(4));return Array.from({length:n},(_,i)=>monthShift(month,1+i-n))}
 return /^\d{4}$/.test(p)?Array.from({length:12},(_,i)=>p+'-'+String(i+1).padStart(2,'0')):[]
}
// Em todo o histórico, fatura de mês que ainda não chegou fica fora: ela aparece em Minhas dívidas.
const shownOn=date=>inRange(date,period)&&(period||date.slice(0,7)<=month)
function filterCat(i){category=allCats()[i]||'';refreshFilters();report()}
// O mesmo detalhamento em Despesas e em Meus cartões. A setinha abre as subcategorias; o que foi lançado direto na categoria aparece como "Sem subcategoria".
// pick: em Despesas, tocar no nome filtra o histórico. Em Meus cartões a linha só informa.
function breakdown(a,pick){
 const total=sum(a),by=(list,fits)=>list.map(c=>[c,sum(a.filter(x=>fits(x[4],c)))]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1])
 const line=(name,v,c)=>{
  const body='<span class="row"><span>'+esc(name)+'</span><strong>'+money(v)+'</strong></span>'+(state.hide?'':'<div class="bar" style="width:'+v/total*100+'%"></div>')
  return pick&&c?'<button class="group" onclick="filterCat('+allCats().indexOf(c)+')">'+body+'</button>':'<div class="group">'+body+'</div>'
 }
 return '<div class="groups">'+by(roots(),inCategory).map(([c,v])=>{
  const subs=childrenOf(c),key='s'+c,open=!!openLists[key]
  return !subs.length?line(c,v,c):'<div class="groupLine">'+line(c,v,c)+'<button class="groupArrow" data-fold="'+esc(key)+'" aria-expanded="'+open+'" aria-label="Subcategorias de '+esc(c)+'" onclick="toggleSubs(this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>'+
   '<div class="groupSubs"'+(open?'':' hidden')+'>'+by([c,...subs],(x,s)=>x===s).map(([s,w])=>line(s===c?'Sem subcategoria':s.split(sep).at(-1),w,s===c?'':s)).join('')+'</div>'
 }).join('')+'</div>'
}
function toggleSubs(b){
 const box=b.parentElement.nextElementSibling,open=box?.hidden
 if(!box)return
 box.hidden=!open;openLists[b.dataset.fold]=open;b.setAttribute('aria-expanded',open)
}
function report(){
period=str('period');payment=str('payment');category=str('subFilter')||str('catFilter')
let base=expanded().concat(expectedCardItems()).filter(x=>x[2]===6&&shownOn(cashDate(x))&&inCategory(x[4],category)),a=base.filter(x=>!payment||x[5]===payment),total=sum(a),by=(category?allCats():roots()).map(c=>[c,sum(a.filter(x=>category?x[4]===c:inCategory(x[4],c))),allCats().indexOf(c)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
let chart=monthlyTrend(period,a)
$('#totals').innerHTML='<p></p>'+tag(esc(category)||'Total selecionado')+'<div class="summary">'+money(total)+'</div>'+(a.some(x=>x[8]?.forecast)?'<small>Inclui '+money(sum(a.filter(x=>x[8]?.forecast)))+' em parcelas previstas.</small>':'')+chart+head('Detalhamento')+(!category?breakdown(a,true):by.map(([c,v,i])=>'<button class="group" onclick="filterCat('+i+')"><span class="row"><span>'+esc(category&&category===c&&childrenOf(c).length?'Sem subcategoria':c)+'</span><strong>'+money(v)+'</strong></span>'+(state.hide?'':'<div class="bar" style="width:'+v/total*100+'%"></div>')+'</button>').join(''))+(category?btn('Todas as categorias','filterCat(-1)','link'):'')+'<p class="muted">No crédito, vale o mês de vencimento da fatura. O pagamento não gera outra despesa.</p>'
const due=dueBox(period,category,payment,true);$('#due').innerHTML=due?'<details><summary>Parcelas do período</summary>'+due+'</details>':'';historyRows(a)
}
function clearExpenseFilters(){
 $('#period').value='';$('#payment').value='';category='';refreshFilters();report()
}
function add(){
 dialog.innerHTML=windowHeader('Registrar movimentação')+'<section class="movementGroup">'+btn('Registrar despesa','entry(6)','wide movementChoice')+btn('Registrar receita','entry(5)','wide movementChoice')+'</section>'
 dialog.showModal()
 $('#movementTitle').focus({preventScroll:true})
 dialog.scrollTop=0
}

function monthlyTrend(range,items){
 const ms=chartMonths(range)
 if(!ms.length||state.hide)return ''
 const data=ms.map(m=>sum(items.filter(x=>cashDate(x).startsWith(m)))),max=Math.max(...data,1)
 const selected=ms.includes(month)?ms.indexOf(month):ms.length-1
 return '<section class="trend">'+head('Mês a mês')+'<small>'+monthName(ms[0])+' a '+monthName(ms.at(-1))+'</small><div class="bars">'+ms.map((m,i)=>'<button aria-label="'+monthName(m)+' · '+money(data[i])+'" onclick="showMonth('+i+')" aria-pressed="'+(i===selected)+'"><i style="height:'+(data[i]&&Math.max(2,100*data[i]/max))+'%"></i><span>'+monthName(m).slice(0,3)+'</span></button>').join('')+'</div><div id="monthValue" aria-live="polite">'+monthName(ms[selected])+' · '+money(data[selected])+'</div></section>'
}
