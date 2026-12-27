// Os valores da conferência são comparados em centavos.
const centsPay = n => Math.round(Number(n)*100)
const payMethod = 'Desconto em folha'
const payNorm = s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
const payRules=[
 [/\bi\.?\s*n\.?\s*s\.?\s*s\b|previdencia social/,'INSS','Previdência social'],
 [/\bi\.?\s*r\.?\s*r\.?\s*f\b|imposto (?:de )?renda|\birrf?\b/,'IRRF','Impostos'],
 [/consignad|emprestimo|financiamento/,'Empréstimo consignado','Dívidas'],
 [/odont|dent[ae]l/,'Plano odontológico','Saúde'],
 [/coparticip|co-particip/,'Coparticipação','Saúde'],
 [/saude|assist\w* med|plano med|convenio med|unimed|hospitalar/,'Plano de saúde','Saúde'],
 [/vale[ -]?transp|\bvt\b/,'Vale-transporte','Transporte'],
 [/refeic|aliment|refeitor|\bvr\b|\bva\b/,'Alimentação','Alimentação'],
 [/previdencia privada|previdencia complementar|pgbl|vgbl/,'Previdência privada','Previdência privada'],
 [/pensao/,'Pensão','Pensão'],
 [/seguro/,'Seguro','Seguros'],
 [/sindica|assistencial/,'Contribuição sindical','Contribuições'],
 [/falta|atraso/,'Faltas ou atrasos','Outros']
]
function payReview(data={date:today,gross:'',net:'',category:incomeTypes[0],rows:[]}){
 const choices=[...new Set([...state.labels[6],...payRules.map(r=>r[2]),'Outros'].map(s=>categoryDestination(6,s)||s))]
 const incomeCat=categoryDestination(5,data.category)||state.labels[5][0]
 modal('Registrar salário com descontos','<form id="payForm">'+sel('Categoria da receita','payCat',opts(state.labels[5],incomeCat))+
 '<label>Data do pagamento<input required type="date" max="'+today+'" id="payDate" value="'+esc(data.date)+'"></label><div class="payPair">'+
 input('Bruto (R$)','grossPay',data.gross,.01)+input('Líquido (R$)','netPay',data.net)+'</div>'+
 '<p>Adicione cada desconto separadamente. A soma deve corresponder à diferença entre o bruto e o líquido.</p><div id="deductions"></div>'+
 '<button type="button" class="wide" id="morePay">+ Adicionar desconto</button><div id="payBalance" aria-live="polite"></div><div id="reconcilePay"></div><p id="payError" role="alert"></p>'+gold('Confirmar e salvar','')+'</form>')
 const form=$('#payForm'),box=$('#deductions'),review=$('#reconcilePay'),error=$('#payError')
 const readRows=()=>[...box.children].map(line=>({name:line.querySelector('input').value.trim(),category:line.querySelectorAll('select')[1].value,value:+line.querySelector('input[type=number]').value}))
 function addRow(r={name:'',value:'',category:'Outros'}){
   const line=document.createElement('div')
   line.className='payLine'
   line.innerHTML='<div class="payPair"><label>Desconto<input required maxlength="36" value="'+esc(r.name)+'"></label><label>Valor (R$)<input required type="number" min="0.01" max="9999999" step="0.01" value="'+esc(r.value)+'"></label></div><div class="payPair"><label>Categoria<select>'+opts(choices.filter(s=>!s.includes(sep)),rootOf(categoryDestination(6,r.category)||r.category))+'</select></label><label>Subcategoria<select></select></label></div><div class="payChoice"><span></span><button type="button" class="link" aria-label="Remover desconto">Remover</button></div>'
   line.querySelector('button').onclick=()=>{line.remove();update()}
   pairCategory(...line.querySelectorAll('select'),categoryDestination(6,r.category)||r.category,choices)
   box.append(line)
 }
 data.rows.forEach(addRow)
 $('#morePay').onclick=()=>{addRow();update();box.lastChild.querySelector('input').focus()}
 const difference=()=>centsPay(val('grossPay'))-readRows().reduce((s,r)=>s+centsPay(r.value),0)-centsPay(val('netPay'))
 function update(){
   review.innerHTML='';error.textContent=''
   const gap=difference()
   $('#payBalance').innerHTML=row('Descontos',money(readRows().reduce((s,r)=>s+centsPay(r.value),0)/100))+
    (str('grossPay')&&str('netPay')?(gap?'<p>Diferença de '+money(Math.abs(gap)/100)+'. Confira os valores antes de salvar.</p>':'<p>✓ O valor líquido confere.</p>'):'')
 }
 form.oninput=e=>{if(!review.contains(e.target))update()}
 update()
 let pending=null
 form.onsubmit=e=>{
   e.preventDefault()
   const date=str('payDate'),gross=val('grossPay'),net=val('netPay'),rows=readRows(),cat=str('payCat')
   const warn=s=>{error.textContent=s;error.scrollIntoView?.({block:'nearest'})}
   if(rows.some(r=>!r.name))return warn('Dê um nome a cada desconto.')
   if(difference())return warn('O bruto menos os descontos precisa ser igual ao líquido.')
   const batch=JSON.stringify([date,centsPay(gross),centsPay(net)])
   if(state.items.some(x=>x[2]===5&&meta(x).payBatch===batch))return warn('Este holerite já foi registrado. Confira o histórico de receitas.')
   if(!review.children.length){
     pending=payMatches(date,gross,net,rows)
     if(pending.html){
       review.innerHTML='<p><b>Confira os vínculos</b></p>'+pending.html
       review.scrollIntoView?.({block:'nearest'});return
     }
   }
   const incomeIndex=$('#payExisting')?str('payExisting'):'new'
   if(!incomeIndex)return warn('Escolha como registrar o salário.')
   const used=new Set(),keys=new Set()
   for(let [i,r] of rows.entries()){
     const action=$('#payLink'+i)?str('payLink'+i):'new'
     if(!action)return warn('Confira o vínculo de cada desconto.')
     const match=pending.links[i].get(action)
     if(!match)return warn('Confira os descontos novamente.')
     if((match.index!=null&&used.has(match.index))||(match.key&&keys.has(match.key)))return warn('Um lançamento ou parcela não pode pagar dois descontos.')
     if(match.index!=null)used.add(match.index)
     if(match.key)keys.add(match.key)
     r.match=match
     if($('#payCount'+i)&&str('payCount'+i)!=='')r.remaining=val('payCount'+i)
   }
   const group=unique()
   const income=[cat,gross,5,date,cat,null,null,null,{id:unique(),payBatch:batch,payGroup:group}]
   if(incomeIndex==='new')state.items.push(income)
   else{
     const old=state.items[+incomeIndex]
     income[8]={...meta(old),payBatch:batch,payGroup:group}
     if(old[0]!==old[4])income[8].originalDescription=old[0]
     state.items[+incomeIndex]=income
   }
   for(const r of rows){
     let {index,key}=r.match
     if(r.remaining!=null){
       const id=++state.counter
       state.plans.push({id,n:r.name,date,p:r.value,count:r.remaining+1,cat:r.category})
       state.has=1;key=id+'-0'
     }
     if(!state.labels[6].includes(r.category))state.labels[6].push(r.category)
     if(index!=null){
       const x=state.items[index]
       if(meta(x).auto){x[3]=date;delete x[8].auto}
       x[4]=r.category;x[5]=payMethod;meta(x).payGroup=group
       if(key&&!x[6])linkPayment(index,key)
     }else state.items.push([r.name,r.value,6,date,r.category,payMethod,key||null,null,{id:unique(),payGroup:group,linked:!!key}])
   }
   revealIncome(date,cat)
   go(5)
 }
}

function payMatches(date,gross,net,rows){
 const m=date.slice(0,7),activeGroups=new Set(state.items.filter(x=>x[2]===5&&meta(x).payGroup).map(x=>meta(x).payGroup))
 const list=state.items.map((x,index)=>({x,index})).filter(({x})=>x[3].startsWith(m)&&!activeGroups.has(meta(x).payGroup))
 const income=list.filter(({x})=>x[2]===5&&[gross,net].includes(x[1]))
 let html=income.length?sel('Receita do mesmo valor','payExisting',opt('','Escolha uma opção','')+income.map(({x,index})=>opt(String(index),'Substituir '+x[0]+' · '+isoDay(x[3])+' · '+money(x[1]),'')).join('')+opt('new','É outra receita','')):''
 const due=schedule().filter(t=>[m,monthShift(m,1)].includes(t.date.slice(0,7))&&!t.d.card)
 const links=rows.map((r,i)=>{
   const map=new Map([['new',{}]])
   let options=''
   function choice(title,match){let k='p'+map.size;map.set(k,match);options+=opt(k,title,'')}
   const debt=r.category==='Dívidas'||/consignad|emprestimo|financiamento/.test(payNorm(r.name))
   const plans=debt?due.filter(t=>t.d.p===r.value&&t.paid==null):[]
   for(const t of plans)choice('Quitar parcela · '+t.d.n+' · '+(t.j+1)+'/'+t.d.count,{key:t.key})
   // a parcela que já entrou sozinha no vencimento do mês seguinte também serve, para o desconto não repetir o gasto
   const posted=debt?due.filter(t=>t.paid!=null&&state.items[t.paid][8]?.auto&&!list.some(l=>l.index===t.paid)).map(t=>({x:state.items[t.paid],index:t.paid})):[]
   for(const {x,index} of [...list,...posted]){
     if(x[2]!==6||x[1]!==r.value||x[5]===cc||meta(x).bill||meta(x).parts)continue
     const desc=x[0]+' · '+isoDay(x[3])
     choice('Usar '+desc+(x[6]?' (parcela paga)':''),{index})
     if(!x[6])for(const t of plans)choice('Usar '+desc+' e quitar '+t.d.n+' · '+(t.j+1)+'/'+t.d.count,{index,key:t.key})
   }
   if(debt&&!options){
     html+='<details><summary>'+esc(r.name)+' · vincular nova dívida</summary><label>Parcelas restantes após este desconto<input type="number" id="payCount'+i+'" min="0" max="1199" step="1" placeholder="Opcional"></label><small>Deixe em branco para lançar só a despesa. Se preencher, a parcela atual ficará paga e as próximas terão o mesmo valor a cada mês.</small></details>'
   }
   if(options)html+=sel(esc(r.name)+' · '+money(r.value),'payLink'+i,opt('','Escolha uma opção','')+options+opt('new','É uma nova despesa',''))
   return map
 })
 return {html,links}
}
