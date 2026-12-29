const incomeTypes=['Salário CLT','Pró-labore','Distribuição de lucros','Prestação de serviços','Comissões','Vendas','Aluguéis','Investimentos','Aposentadoria e benefícios','Renda extra']
const unique=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10),meta=x=>x[8]??={id:unique()},copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),msg=t=>'<p class="info">'+esc(t)+'</p>',actions=(...a)=>'<div class="quick">'+a.join('')+'</div>',small=(t,a)=>btn(t,a,'link'),wide=(t,a)=>btn(t,a,'wide dark'),gold=(t,a)=>btn(t,a,'wide gold'),incCat=n=>/sal[aá]rio/i.test(n)?incomeTypes[0]:/pr[oó].?labore/i.test(n)?incomeTypes[1]:incomeTypes[9]

function persist(){if(!temporary)remote.save(state)}
function init7(){
 initReserves()
 state.items.forEach(x=>{meta(x);if(x[2]===5)x[4]??=incCat(x[0]);if(x[5]===cc)x[7]||='Cartão principal'})
 state.labels??={5:[...incomeTypes],6:[...new Set([...cats,'Assinaturas','Encargos do cartão',...state.items.filter(x=>x[2]===6).map(x=>x[4])])]}
 state.labels[7]??=[...debtKinds]
 // juros do cheque especial, de atraso ou de empréstimo são gasto: categoria de Despesas
 if(!state.interestLabel){const list=state.labels[6];if(!list.some(n=>merchant(n)==='juros'))list.splice(list.indexOf('Dívidas')+1||list.length,0,'Juros');state.interestLabel=true}
 for(const o of owedList())if(o.k==='limite')o.k='aberta'
 upgradeLabels()
 if(!state.previousMonthLabels){
   const label='Saldo mês anterior'
   for(const k of [5,6]){
     const list=state.labels[k]
     const existing=list.find(n=>merchant(n)===merchant(label))
     state.labels[k]=[existing||label,...list.filter(n=>n!==existing)]
   }
   state.previousMonthLabels=true
 }
 initForecast()
 delete state.mode;state.sources??=[];state.bin=(state.bin||[]).filter(t=>nowMs()-t.at<2592000000)
 state.bills??=[];state.ignored??=[];state.cards??=[...new Set([...(state.cardNames||[]),...state.items.filter(x=>x[5]===cc).map(x=>x[7]),...state.plans.map(x=>x.card).filter(Boolean)])].map(n=>({n,close:18,due:25,sample:true,id:unique()}))
 oneCardRule()
 dropOther()
 state.journey??={course:personal?0:1,done:tasks.slice(0,state.day).map((_,i)=>7+i),awards:[],notes:{}}
}
// As cinco seções em destaque; o que faz parte de Finanças fica recuado abaixo dela.
function menu(){
 if(!state.name)return
 const line=(i,c,pic)=>'<button class="link '+c+'"'+(i===page?' aria-current="page"':'')+' onclick="go('+i+')">'+(pic==null?'':icon(pic))+'<span>'+names[i]+'</span></button>'
 modal('Menu','<div class="menuList">'+[0,1,2,3,4].map(i=>line(i,'menuMain',i)+(i===1?'<div class="menuSub">'+[5,6,7,8,10,13,15].map(n=>line(n,'')).join('')+'</div>':'')).join('')+'</div>')
}
function leave(){modal('Sair da sua conta?','<p>Para entrar de novo, use o seu <span class="whole">e-mail</span> e a sua senha.</p><div class="quick">'+btn('Cancelar','dialog.close()')+btn('Sair','remote.logout()','dark')+'</div>')}
function profile(){return '<div class="grid">'+card(head(esc(state.name))+tag(personal?'Área pessoal':'Demonstração')+actions(btn('Editar nome','rename()'))+'<div class="stack">'+wide('Baixar meus dados','remote.download()')+(remote.account?wide('Minha conta','remote.account()'):'')+btn('Sair','leave()','wide')+'</div>')+card(head('Organização')+[13,15,2].map(i=>btn(names[i]+' →','go('+i+')','wide link')).join('') )+'</div>'}
const keyFor=(k,x)=>k==='items'?meta(x).id:x.id
function binSave(title,fn){
 state.items.forEach(meta);owedList()
 const keys=['items','plans','cards','bills','owed'],before=keys.map(k=>copy(state[k])),changes=[]
 fn()
 keys.forEach((k,j)=>{let after=new Map(state[k].map(y=>[keyFor(k,y),y]));for(let a of before[j]){let b=after.get(keyFor(k,a))||null;if(!same(a,b))changes.push({k,a,b:copy(b)})}})
 if(changes.length)state.bin.unshift({at:nowMs(),title,changes})
 go(page)}
function recycle(){return card(head('Recuperar exclusões')+'<p>Exclusões de lançamentos, cartões, dívidas e faturas ficam aqui por 30 dias.</p>'+(state.bin.map((t,i)=>row(esc(t.title)+'<small> · '+new Date(t.at).toLocaleDateString('pt-BR')+'</small>',small('Restaurar','restore('+i+')'))).join('')||'Lixeira vazia.'))}
function restore(i){let t=state.bin[i]
 // a fatura que mudou se refaz com as compras: só a que foi excluída volta
 const changes=t.changes.filter(({k,a,b})=>!(k==='bills'&&b&&state.bills.some(q=>q.id===a.id||q.card===a.card&&q.date===a.date)))
 for(let {k,a,b} of changes){let current=state[k].find(y=>keyFor(k,y)===keyFor(k,a))||null
 if(k!=='bills'&&!same(current,b)||k==='bills'&&current||k==='bills'&&state.bills.some(q=>q.id!==a.id&&q.card===a.card&&q.date===a.date)||k==='cards'&&state.cards.some(c=>c.n===a.n&&c.id!==a.id)||k==='items'&&a[6]&&state.items.some(x=>x[6]===a[6]&&meta(x).id!==meta(a).id))return modal('Verifique o histórico','Os registros relacionados mudaram. Restaure primeiro as exclusões mais recentes para evitar sobreposição.')}
 for(let {k,a,b} of changes){if(k==='items'){for(let label of [a[4],...(meta(a).parts||[]).map(p=>p[0])])if(label&&!state.labels[a[2]].includes(label))state.labels[a[2]].push(label)}if(b&&k!=='bills')state[k][state[k].findIndex(y=>keyFor(k,y)===keyFor(k,a))]=a;else state[k].push(a)}
 rebill();state.bin.splice(i,1);go(15)}
function linkPayment(i,key){meta(state.items[i]).linked=true;state.items[i][6]=key}
function undo(i){let x=state.items[i];modal('Desfazer pagamento?',msg(meta(x).linked?'A parcela volta a ficar pendente. O lançamento original permanece no histórico.':'A parcela volta a ficar pendente. O lançamento sairá das despesas pagas.')+wide('Desfazer pagamento','undoPay('+i+')'))}
// Sem o pagamento que quitou tudo, a dívida deixa de estar quitada.
const reopenPlan=x=>{const d=x[6]&&state.plans.find(d=>d.quit===x[6]);if(d)delete d.quit}
function undoPay(i){let x=state.items[i];binSave(x[0],()=>{reopenPlan(x);if(meta(x).linked){x[6]=null;delete meta(x).linked}else state.items.splice(i,1)})}
// Despesa criada por uma anotação de Minhas dívidas some junto com ela, para o saldo e o gasto contarem a mesma história.
function removeItem(i){let x=state.items[i]
 const o=meta(x).from&&owedList().find(o=>o.log.findIndex(l=>l.id===x[8].from&&!l.auto)>0)
 if(o)return owedLast(o).id===x[8].from?owedUndo(o.id):modal('Desfaça na ordem',msg('Há anotações mais novas nessa dívida. Desfaça primeiro a última, no histórico dela em Minhas dívidas.')+wide('Abrir Minhas dívidas','go(7)'))
 modal('Excluir lançamento?',row(esc(x[0]),money(sum(groupOf(x))))+msg((meta(x).buy?'A compra inteira sai, com as '+meta(x).count+' parcelas. ':'')+(meta(x).payGroup?'Só este lançamento será excluído. Os demais itens do holerite serão mantidos.':'O total será recalculado.')+(x[6]?schedule().some(t=>t.paid===i&&comesBack(t))?' A parcela volta para Minhas dívidas.':' A parcela não volta para Minhas dívidas. Quando você pagar, registre em Minhas despesas.':state.owed?.some(o=>o.log.some(l=>l.auto&&l.id===meta(x).from))?' A dívida não volta para Minhas dívidas. Quando você pagar, registre em Minhas despesas.':'')+(meta(x).bill?' O lançamento está vinculado a uma fatura. Confira o saldo depois.':''))+wide('Mover para lixeira','discard('+i+')'))}
function discard(i){const out=groupOf(state.items[i]);binSave(state.items[i][0],()=>{out.forEach(reopenPlan);state.items=state.items.filter(x=>!out.includes(x));rebill()})}
// Excluir uma dívida tira tudo dela: o cadastro, as parcelas do acordo e os pagamentos lançados em Despesas. Só pede a confirmação.
const askDrop=(name,action)=>modal('Excluir dívida?','<p><b>'+esc(name)+'</b></p>'+msg('A dívida e os pagamentos dela em Despesas serão excluídos. Eles ficam na Lixeira por 30 dias.')+wide('Excluir dívida',action))
function dropPlan(id){const d=state.plans.find(x=>x.id===id);if(d)askDrop(d.n,'removePlan('+id+')')}
function removePlan(id){const d=state.plans.find(x=>x.id===id);if(!d)return go(7);dropDebt(d.n,d,owedList().find(o=>o.closed===id))}
function dropDebt(title,d,o){binSave(title,()=>{
 const lines=new Set(o?.log.map(l=>l.id))
 // acordo quebrado antes de o pagamento guardar de qual dívida é: só o nome diz
 const old=o?.log.some(l=>l.deal)&&!owedList().some(x=>x!==o&&x.n===o.n)?o.n.slice(0,27)+' · acordo':null
 const ofPlan=x=>x[6]?.startsWith(d.id+'-')||meta(x).planId===d.id
 const ofDebt=x=>lines.has(meta(x).from)||meta(x).debt===o.id||!!old&&!!meta(x).settled&&!meta(x).debt&&x[0].replace(/^Quitação · /,'').startsWith(old)
 state.plans=state.plans.filter(x=>x!==d);state.owed=owedList().filter(x=>x!==o)
 state.items=state.items.filter(x=>!(d&&ofPlan(x))&&!(o&&ofDebt(x)))
 rebill()})}
function editPlan(id){let d=state.plans.find(x=>x.id===id),paid=schedule().filter(t=>t.d===d&&t.paid!=null),gone=d.card?0:Array.from({length:d.count},(_,j)=>plusMonths(d.date,j)).filter(s=>s<(d.auto||'')).length,min=Math.max(1,gone,...paid.map(t=>t.j+1))
 form('Editar dívida',kindPick('pkind',d.kind)+field('Nome da dívida','pn',d.n)+input('Valor das parcelas em aberto','pv',d.p,.01)+'<label>Quantidade total cadastrada<input id="pc" required type="number" min="'+min+'" max="1200" value="'+d.count+'"></label><label>Primeiro vencimento do cadastro<input required id="pd" type="date" min="'+(gone||paid.length?'1900-01-01':today)+'" max="2200-12-31" value="'+d.date+'" '+(gone||paid.length?'disabled':'')+'></label><p>As parcelas que já entraram em Despesas não mudam.</p>',()=>{if(d.date!==str('pd'))delete d.anchor;if(str('pkind'))d.kind=str('pkind');Object.assign(d,{n:str('pn'),p:val('pv'),date:str('pd'),count:val('pc')})})
 createKind('pkind')}
function editGoal(){form('Meu sonho',field('Nome da meta','goalName',state.goalName||'Meu próximo sonho')+input('Meta em reais','g',state.goal,1)+input('Valor já guardado','s',state.saved),()=>{state.goalName=str('goalName');state.goal=val('g');state.saved=val('s')})}
function deleteGoal(){modal('Excluir meta?',msg('Os lançamentos não serão alterados. A meta será apagada definitivamente.')+wide('Excluir meta','state.goal=state.saved=0;state.goalName=\'\';go(10)'))}
let labelKind=6
function toolsBar(k){
 const labels=small('Categorias','labelKind='+k+';go(13)')
 if(k===5)return actions(btn('Registrar receita','entry(5)','dark',6),labels)
 return actions(btn('Registrar despesa','entry(6)','dark',6),labels)
}
// "Outros" deixou de ser categoria pronta. Na conta de antes ela sai se nada a usa; em uso fica, para nenhum registro ficar sem categoria.
function dropOther(){
 if(state.noOther)return
 const text=JSON.stringify([state.items,state.forecast,state.plans,owedList(),state.bin||[],state.rules||{}])
 for(const [k,n] of [[5,'Outras receitas'],[6,'Outros'],[7,'Outra']]){
   const list=state.labels[k],rest=list.filter(s=>s!==n)
   if(rest.length&&!list.some(s=>s.startsWith(n+sep))&&!text.includes(JSON.stringify(n)))state.labels[k]=rest
 }
 state.noOther=true
}
// Ordem alfabética em toda lista de categorias; "Saldo mês anterior" é sempre a primeira de Receitas e de Despesas.
function sortLabels(){
 const first=s=>isOpeningBalance(rootOf(s))?0:1,az=(a,b)=>a.localeCompare(b,'pt-BR')
 for(const k of [5,6,7])state.labels[k].sort((a,b)=>first(a)-first(b)||az(rootOf(a),rootOf(b))||az(a,b))
 state.reserves.groups.sort((a,b)=>az(a.name,b.name))
}
// Pagamento de dívida entra em Dívidas; se a pessoa excluiu essa categoria, ela volta à lista.
function debtCategory(){
 const c=categoryDestination(6,'Dívidas')
 if(!c)addCategory('Dívidas')
 return c||'Dívidas'
}
function categoryDestination(k,name){
 const list=state.labels[k]
 if(list.includes(name))return name
 const target=state.categoryMoves?.[k]?.['@'+name]
 return list.includes(target)?target:null
}
function moveLabel(k,old,n){
 function reclassify(x){
   if(x[2]!==k)return
   if(x[4]===old){
     if(x[0]===old&&!x[8]?.parts)x[0]=n
     x[4]=n
   }
   for(const part of x[8]?.parts||[])if(part[0]===old)part[0]=n
 }
 function replan(d){if(k===6&&d.cat===old)d.cat=n;if(k===7&&d.kind===old)d.kind=n}
 state.items.forEach(reclassify)
 for(const f of state.forecast||[])if(f.k===k&&f.cat===old)f.cat=n
 state.plans.forEach(replan);owedList().forEach(replan)
 for(const bin of state.bin||[])for(const ch of bin.changes||[]){
   for(const obj of [ch.a,ch.b])if(obj){
     if(ch.k==='items')reclassify(obj)
     if(ch.k==='plans'||ch.k==='owed')replan(obj)
   }
 }
 if(k===6){
   for(const key in state.rules)if(state.rules[key]===old)state.rules[key]=n
   if(category===old)category=''
 }else if(k===5&&incomeFilter===old)incomeFilter=''
 state.categoryMoves??={}
 const moves=state.categoryMoves[k]??={}
 for(const key in moves)if(moves[key]===old)moves[key]=n
 moves['@'+old]=n
}
function renameLabel(k,old,n){moveLabel(k,old,n)}
function labelDelete(i){
 if(labelKind===9)return removeReserveCategory(i)
 const k=labelKind,list=state.labels[k],old=list[i]
 if(old==null)return
 const type=old.includes(sep)?'subcategoria':'categoria'
 const removed=list.filter(s=>s===old||s.startsWith(old+sep))
 const others=list.filter(s=>!removed.includes(s))
 if(!others.length)return modal('Última categoria','<p>Crie outra categoria antes de excluir esta. Os lançamentos precisam de uma categoria.</p>'+wide('Nova categoria','labelEdit(-1)'))
 const used=x=>x[2]===k&&(removed.includes(x[4])||x[8]?.parts?.some(p=>removed.includes(p[0])))
 const planned=d=>k===6&&removed.includes(d.cat)||k===7&&d.kind===old
 const hasEntries=state.items.some(used)||state.forecast.some(f=>f.k===k&&removed.includes(f.cat))||state.plans.some(planned)||owedList().some(planned)||
   state.bin.some(b=>b.changes.some(ch=>[ch.a,ch.b].some(x=>x&&(ch.k==='items'?used(x):(ch.k==='plans'||ch.k==='owed')&&planned(x)))))
 const fallback=others.includes(rootOf(old))?rootOf(old):''
 const children=removed.length>1?'<p>Também serão excluídas as subcategorias de '+esc(old)+'.</p>':''
 const transfer=hasEntries?'<p>'+(k===7?'As dívidas serão mantidas. Escolha a categoria que vai recebê-las.':'Os lançamentos serão mantidos. Escolha a categoria que vai recebê-los.')+'</p>'+sel('Transferir para','labelTarget',(fallback?'':opt('','Escolha a categoria',''))+opts(others.filter(s=>!s.includes(sep)),rootOf(fallback))+createCat())+(k===6?sel('Subcategoria','labelTargetSub',''):''):''
 modal('Excluir '+type+'?', '<p><b>'+esc(old)+'</b></p>'+children+transfer+
   '<p id="labelError" role="alert"></p><form id="deleteLabelForm"><button class="wide deleteCategory" type="submit">'+(hasEntries?'Transferir e excluir':'Excluir '+type)+'</button><button class="wide link" type="button" onclick="this.closest(&quot;dialog&quot;).close()">Cancelar</button></form>')
 const made=hasEntries?nameField($('#labelTarget'),'Nova categoria'):null
 if($('#labelTargetSub'))pairCategory($('#labelTarget'),$('#labelTargetSub'),fallback,others)
 $('#deleteLabelForm').onsubmit=e=>{
   e.preventDefault()
   let target=fallback
   if(hasEntries&&!str('labelTarget'))return $('#labelError').textContent='Escolha a categoria em Transferir para.'
   if(hasEntries&&k===6)target=pickCategory($('#labelTarget'),$('#labelTargetSub'),made.field,others)
   else if(hasEntries){target=str('labelTarget');if(target==='+'){target=cleanName(made.field.value);target=target&&(sameName(others,target)||target)}}
   if(hasEntries&&(!target||sameName(removed,target)||sameName(removed,rootOf(target))))return $('#labelError').textContent='Escolha outro nome para a categoria ou subcategoria, sem usar › ou +.'
   if(state.labels[k]!==list)return
   if(!target)for(const key in state.rules)if(k===6&&removed.includes(state.rules[key]))delete state.rules[key]
   if(!target);else if(k===6)addCategory(target,others);else if(!others.includes(target))others.push(target)
   // a categoria que recebe não herda o jeito da excluída (cartão, cheque especial, fiador)
   const moves=(state.categoryMoves??={})[k]??={}
   if(k===7)for(const key in moves)if(moves[key]===old)delete moves[key]
   if(target)for(const s of removed)moveLabel(k,s,target)
   if(k===7)delete moves['@'+old]
   if(k===6&&removed.includes(category))category=''
   if(k===5&&incomeFilter===old)incomeFilter=''
   state.labels[k]=others
   go(13)
   const box=$('#labelStatus')
   box.hidden=false
   box.textContent=(type==='categoria'?'Categoria':'Subcategoria')+' excluída'+(temporary?' só nesta sessão.':'.')+(hasEntries?(k===7?' Dívidas transferidas para ':' Lançamentos transferidos para ')+target+'.':'')
 }
}
function bulk(k){if(k!==6)return;let items=state.items.map((x,i)=>[x,i]).filter(([x])=>x[2]===k&&!meta(x).parts&&(shownOn(cashDate(x))&&inCategory(x[4],category)&&(!payment||x[5]===payment)))
 form('Reclassificar em grupo',sel('Nova categoria','bc',opts(roots().filter(c=>!isOpeningBalance(c)||!items.some(([x])=>x[5]===cc)))+createCat())+sel('Subcategoria','bcSub','')+'<p>As compras divididas são editadas individualmente.</p><div class="invoiceList">'+items.map(([x,i])=>'<label class="check"><input id="change'+i+'" type="checkbox">'+esc(x[0])+' · '+money(x[1])+'</label>').join('')+'</div>',()=>{for(let [z,i] of items)if($('#change'+i).checked)for(const x of groupOf(z)){x[4]=str('bcSub');if(x[5]===cc)remember(x[0],x[4])}category=''})
 const made=nameField($('#bc'),'Nome da categoria')
 pairCategory($('#bc'),$('#bcSub'),'')
 createBefore($('#bcSub'),()=>pickCategory($('#bc'),$('#bcSub'),made.field),n=>addCategory(n),made.field)}
function expanded(){return state.items.flatMap(x=>meta(x).parts?.map(([n,v])=>{let y=x.slice();y[4]=n;y[1]=v;y.original=x;return y})||[x])}
function showMonth(i){
 const bars=document.querySelectorAll('.bars button')
 if(!bars[i])return
 bars.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('#monthValue').textContent=bars[i].getAttribute('aria-label')
}
function split(i){
 const x=state.items[i],parent=rootOf(x[4]),saved=meta(x).parts||[]
 const labels=childrenOf(parent),newLabels=[]
 const existing=new Map()
 for(const [name,value] of saved){
   if(name===parent)continue
   if(!labels.includes(name))labels.push(name)
   existing.set(name,round((existing.get(name)||0)+value))
 }
 modal('Dividir despesa',row(esc(parent),money(x[1]))+
 '<form id="splitForm"><div id="parts"></div><small id="emptyParts">Cadastre uma subcategoria para dividir esta despesa.</small>'+
 '<button type="button" class="link" id="newPart">+ Nova subcategoria</button>'+
 '<div id="partEditor" hidden><label>Nome da subcategoria<input id="partName" maxlength="36"></label><div class="quick"><button type="button" class="link" id="createPart">Adicionar</button><button type="button" class="link" id="cancelPart">Cancelar</button></div><p id="partError" role="alert"></p></div>'+
 '<p id="difference" aria-live="polite"></p>'+gold('Salvar divisão','')+'</form>'+
 (saved.length?small('Desfazer divisão','delete state.items['+i+'][8].parts;category=\'\';go(page)'):''))
 const f=$('#splitForm'),box=$('#parts'),editor=$('#partEditor'),name=$('#partName')
 function line(label){
   const title=rootOf(label)===parent?label.slice(parent.length+sep.length):label+' (divisão anterior)'
   box.insertAdjacentHTML('beforeend','<label class="splitLine"><span>'+esc(title)+'</span><input type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00" value="'+(existing.get(label)||'')+'"></label>')
 }
 labels.forEach(line)
 function update(){
   const parts=Array.from(box.querySelectorAll('input'),(el,j)=>[labels[j],Number(el.value)]).filter(p=>p[1]>0)
   const left=Math.round(x[1]*100)-parts.reduce((s,p)=>s+Math.round(p[1]*100),0)
   $('#emptyParts').hidden=labels.length>0
   $('#difference').textContent=left<0?'Acima do total em '+money(-left/100):left?'Sem subcategoria em '+parent+' · '+money(left/100):'Total distribuído · '+money(x[1])
   f.querySelector('.gold').disabled=!editor.hidden||left<0||!parts.length
   if(left>0)parts.push([parent,left/100])
   return parts
 }
 function edit(show){
   editor.hidden=!show;$('#newPart').hidden=show;name.value='';$('#partError').textContent='';update()
   if(show)name.focus()
 }
 $('#newPart').onclick=()=>edit(true)
 $('#cancelPart').onclick=()=>edit(false)
 $('#createPart').onclick=()=>{
   const raw=name.value.trim(),label=parent+sep+raw
   if(!raw||raw==='+'||raw.includes('›')||labels.some(t=>t.toLocaleLowerCase()===label.toLocaleLowerCase()))return $('#partError').textContent='Escolha um nome válido e diferente dos existentes.'
   labels.push(label);newLabels.push(label);line(label);edit(false);box.lastElementChild.querySelector('input').focus()
 }
 name.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#createPart').click()}}
 f.oninput=update;update()
 f.onsubmit=e=>{
   e.preventDefault()
   const parts=update()
   if(f.querySelector('.gold').disabled)return
   state.labels[6].push(...newLabels)
   meta(x).parts=parts
   category='';go(page)
 }
}
// Despesa que o aplicativo criou a partir de uma dívida: em Despesas, a única escolha é excluir.
const fromDebt=x=>!!meta(x).from||!!meta(x).auto||!!x[6]&&!meta(x).linked&&!x[7]
function rows(a,all=false){let seen=new Set();return '<div class="history">'+(a.slice().reverse().sort((a,b)=>cashDate(b).localeCompare(cashDate(a))).map(y=>{if(y[8]?.forecast)return '<div class="receipt">'+row('<b>'+esc(y[0])+'</b><small>'+purchaseCaption(y)+' · '+esc(y[4])+'</small>',money(y[1]))+small('Ver dívida','go(7)')+'</div>'
 let x=y.original||y,i=state.items.indexOf(x);if(seen.has(x))return '';seen.add(x);let parts=meta(x).parts
 return '<div class="receipt"><div class="row"><span><b>'+esc(partName(x))+'</b><small>'+(x[5]===cc&&!isOpeningBalance(x[4])?'Fatura de '+monthName(cashDate(x).slice(0,7))+' · compra em '+isoDay(x[3]):isoDay(x[3]))+(!parts&&x[0]===x[4]?'':' · '+esc(parts?'Dividida':x[4]))+(x[5]&&!isOpeningBalance(x[4])?' · '+esc(x[7]||x[5]):'')+'</small></span><strong>'+money(y.original&&category&&page===6?sum(a.filter(b=>b.original===x)):x[1])+'</strong></div>'+actions(...!all&&fromDebt(x)?[small('Excluir','removeItem('+i+')')]:[x[2]===6?small('Detalhes','detailsItem('+i+')'):'',small('Editar','entry('+x[2]+','+i+')'),x[2]===6?small('Dividir','split('+i+')'):'',small('Excluir','removeItem('+i+')')])+'</div>'}).join('')||'<p>Sem lançamentos para esta seleção.</p>')+'</div>'}
function detailsItem(i){
 const x=state.items[i]
 if(!x||x[2]!==6)return
 const parts=x[8]?.parts
 const lines=parts?.length?parts:[[x[4],x[1]]]
 modal('Divisão da despesa',lines.map(([label,value])=>row(esc(label),money(value))).join('')+
   (lines.length>1?row('<b>Total</b>',money(x[1])):''))
}
let incomeRange='last3',incomeFilter=''
function ledgerLayout(k,tools,filters,history){
 const income=k===5,title=income?'Receitas':'Despesas',label=title.toLowerCase()
 const entries=monthEntries.filter(x=>x[2]===k)
 const detailId=income?'incomeDetails':'detail'
 const reset=income?'clearIncomeFilters()':'clearExpenseFilters()'
 return '<div class="grid ledger"><div>'+card(head(title+' do mês')+'<p class="summary">'+money(sum(entries))+'</p>'+tools)+
 card(fold('d'+k,'<h2 style="display:inline">Detalhamento de '+label+'</h2>','<div id="'+detailId+'">'+rows(entries)+'</div>','style="border:0;padding:0"'))+'</div><div>'+
 card(head('Histórico de '+label)+filters+small('Limpar filtros',reset)+history+'<div id="filteredRows"></div>')+'</div></div>'
}
function historyRows(entries){
 const count=new Set(entries.map(x=>x.original||x)).size
 $('#filteredRows').innerHTML=count?'<details><summary>Ver '+count+(count===1?' lançamento':' lançamentos')+'</summary>'+rows(entries)+'</details>':'<p>Sem lançamentos para esta seleção.</p>'
}
function incomePage(){
 const entries=state.items.filter(x=>x[2]===5)
 const dates=[...new Set([month,...entries.map(x=>x[3].slice(0,7))])].sort().reverse()
 const years=[...new Set(dates.map(d=>d.slice(0,4)))]
 const options=[3,6,12].map(n=>opt('last'+n,'Últimos '+n+' meses',incomeRange)).join('')+
 years.map(y=>opt(y,y+' inteiro',incomeRange)).join('')+dates.map(m=>opt(m,monthName(m),incomeRange)).join('')+opt('','Todo o histórico',incomeRange)
 const controls='<div class="filters incomeFilters">'+sel('Período','incomePeriod',options,'refreshIncome()')+
 sel('Categoria','incomeCategory',opt('','Todas',incomeFilter)+opts(state.labels[5],incomeFilter),'refreshIncome()')+'</div>'
 return ledgerLayout(5,toolsBar(5)+small('Registrar salário com descontos','payReview()'),controls,'<div id="incomeTotals"></div>')
}
function revealIncome(date,label){
 if(incomeFilter!==label)incomeFilter=''
 if(!inRange(date,incomeRange))incomeRange=inRange(date,'last3')?'last3':date.slice(0,4)
}
function refreshIncome(){
 incomeRange=str('incomePeriod')
 incomeFilter=str('incomeCategory')
 const selected=state.items.filter(x=>x[2]===5&&inRange(x[3],incomeRange)&&(!incomeFilter||x[4]===incomeFilter))
 const total=sum(selected),trend=monthlyTrend(incomeRange,selected)
 const months=chartMonths(incomeRange).filter(m=>m<=month).length
 const average=months?'<small>Média mensal · '+money(total/months)+'</small>':''
 const groups=state.labels[5].map((c,i)=>[c,sum(selected.filter(x=>x[4]===c)),i]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])
 const breakdown=incomeFilter||!groups.length?'':head('Por categoria')+groups.map(([c,v,i])=>'<button class="group" onclick="incomeByCategory('+i+')"><span class="row"><span>'+esc(c)+'</span><strong>'+money(v)+'</strong></span>'+(state.hide?'':'<div class="bar" style="width:'+v/total*100+'%"></div>')+'</button>').join('')
 $('#incomeTotals').innerHTML='<p></p>'+tag(esc(incomeFilter)||'Total selecionado')+'<div class="summary">'+money(total)+'</div>'+average+trend+breakdown
 historyRows(selected)

}
function incomeByCategory(i){$('#incomeCategory').value=state.labels[5][i];refreshIncome()}
function clearIncomeFilters(){$('#incomeCategory').value='';$('#incomePeriod').value='';refreshIncome()}
function toggleCard(){
 const off=str('payType')!==cc||$('#payType').closest('label').hidden,fresh=!off&&(!$('#cardName')||str('cardName')==='+')
 $('#billName').hidden=off
 if($('#cardName'))$('#cardName').disabled=off
 $('#newCard').hidden=!fresh
 for(const id of ['cnick','cclose','cdue'])$('#'+id).disabled=!($('#'+id).required=fresh)
 if($('#times'))$('#times').disabled=off
}
// Data em que a fatura vence para uma compra feita em `date`, na parcela de número `part`.
const dueFor=(date,c,part=1)=>dayIn(monthShift(date.slice(0,7),(date>dayIn(date.slice(0,7),c.close)?1:0)+(c.due<=c.close?1:0)+part-1),c.due)
const groupOf=x=>meta(x).buy?state.items.filter(y=>meta(y).buy===x[8].buy):[x]
const partName=x=>x[0]+(x[8]?.buy?' · '+x[8].part+'/'+x[8].count:'')
// Compras no crédito que ainda não têm um cartão com dias de fechar e vencer.
const looseItems=()=>state.items.filter(x=>x[2]===6&&x[5]===cc&&!x[6]&&!meta(x).bill&&!cardAt(x[7]))
function showCustom(){$('#otherCat').hidden=str('cat')!=='+';$('#custom').required=!$('#otherCat').hidden}
function entry(k,i=-1,x={},message=''){
 let old=state.items[i],n=old?.[0]||x.name||'',v=old?.[1]||x.value||'',date=old?.[3]||x.date||today,c=old?.[4]||x.cat||(k===5?(n?incCat(n):state.sources.includes('PJ ou MEI')?incomeTypes[3]:incomeTypes[0]):guess(n)),p=old?.[5]||x.pay||cc,group=old?groupOf(old):[],parts=group.find(x=>meta(x).parts)
 const held=meta(old||[]).buy&&group.some(x=>meta(x).bill||meta(x).parts)
 if(old&&meta(old).buy)v=round(sum(group))
 // despesa nova abre sem categoria: quem registra escolhe, e nada cai em Outros sem querer
 const ask=k===6&&!old&&(!n&&!x.cat||!categoryDestination(k,c))
 c=ask?'':categoryDestination(k,c)||state.labels[k].at(-1);let lock=old&&(old[6]||group.some(x=>meta(x).bill))
 const tied=old&&meta(old).from&&owedList().some(o=>o.log.some(l=>l.id===old[8].from))
 const many=k===6&&!tied&&(!old||meta(old).buy||!old[6]&&!meta(old).bill&&!meta(old).part&&!parts)
 const names=[...new Set([...cardList(),...(old?.[7]?[old[7]]:[])])]
 // em Meus cartões toda despesa nova é no cartão: não pergunta a forma de pagamento
 // a descrição é o nome do lançamento; sem ela, o nome é a própria categoria. A que o aplicativo escreveu não se edita
 const named=k===6&&!(old&&(lock||held||parts||meta(old).from))
 const cardOnly=k===6&&i<0&&page===12&&p===cc
 const categoryFields=sel('Categoria','cat',(ask?opt('','Escolha a categoria',c):'')+opts(k===6?roots().filter(c=>!cardOnly||!isOpeningBalance(c)):state.labels[k],k===6?rootOf(c):c)+createCat(c==='+'),'showCustom()')+'<div id="otherCat" hidden><label>Nova categoria<input id="custom" maxlength="36" pattern=".*\\S.*"></label></div>'+(k===6?sel('Subcategoria','sub',''):'')
 modal(i<0?(k===5?'Registrar receita':'Registrar despesa'):'Editar lançamento',(message?msg(message):'')+(k===6&&i<0?readerBox():'')+'<form>'+(k===6&&i<0?'<p id="codeNote" role="status"></p>':'')+categoryFields+(named?'<label>Descrição (opcional)<input id="desc" maxlength="60" autocomplete="off" placeholder="Ex.: Padaria" value="'+esc(old?old[0]===old[4]?'':old[0]:n)+'"></label>':'')+'<small id="openingHint" hidden></small>'+input(k===5?'Valor pessoal recebido (R$)':'Valor (R$)','v',v,.01)+'<label>Data<input required type="date" id="date" max="'+today+'" value="'+esc(date)+'"></label>'+(held?msg('Uma parcela desta compra já foi paga ou dividida. Só a categoria pode mudar.'):'')+(tied?msg('Este valor vem de Minhas dívidas. Para corrigir, desfaça a última anotação lá.'):'')+(parts?msg('Altere a distribuição em Dividir. O total fica preservado.'):'')+(k===6?'<div'+(cardOnly?' hidden':'')+'>'+sel('Forma de pagamento','payType',opts(methods,p),'toggleCard()')+'</div><div id="billName">'+(names.length?sel('Cartão','cardName',opts(names,old?.[7]||selectedCard)+opt('+','Cadastrar outro cartão…',''),'toggleCard()'):'')+
 '<div id="newCard"><p>Copie da fatura ou do aplicativo do banco. Você só faz isso uma vez.</p><label>Apelido do cartão<input id="cnick" maxlength="36" pattern=".*\\S.*" placeholder="Ex.: Cartão azul"></label>'+[['cclose','Dia em que a fatura fecha'],['cdue','Dia em que a fatura vence']].map(([id,t])=>'<label>'+t+'<input id="'+id+'" type="number" inputmode="numeric" min="1" max="31"></label>').join('')+'</div>'+
 (many?'<label>Em quantas vezes?<input id="times" type="number" inputmode="numeric" min="1" max="120" required value="'+(meta(old||[]).count||1)+'"></label>':'')+'<p id="timesHint" class="muted"></p><small>Registre a compra apenas uma vez.</small></div>':'')+'<p id="notice"></p>'+gold('Confirmar e salvar','')+'</form>')
 $('#cat').required=true
 if(k===6)pairCategory($('#cat'),$('#sub'),c)
 function updateOpening(){
   const opening=isOpeningBalance(str('cat'))
   $('#openingHint').hidden=!opening
   $('#openingHint').textContent=k===5?'Informe o saldo positivo e escolha uma data do mês que vai receber esse saldo.':'Digite o valor sem o sinal de menos. Ele será descontado no mês da data escolhida.'
   if(k===6){
     $('#payType').closest('label').hidden=opening
     $('#sub').closest('label').hidden=opening
     if(named)$('#desc').closest('label').hidden=opening
     toggleCard()
     if(opening)$('#billName').hidden=true
   }
 }
 $('#cat').addEventListener('change',updateOpening)
 updateOpening()
 if(k===6){if(lock){$('#payType').disabled=true;$('#cardName').disabled=true}}
 if(held)for(const id of ['v','date','times'])if($('#'+id))$('#'+id).readOnly=true
 if(tied)$('#v').readOnly=$('#date').readOnly=true
 if(parts){$('#cat').disabled=$('#sub').disabled=true;$('#v').readOnly=true}
 const fresh=()=>k===6&&!$('#newCard').hidden?{n:str('cnick'),close:val('cclose'),due:val('cdue')}:null
 function hint(){
  if(k!==6)return
  if($('#billName').hidden)return $('#timesHint').textContent=''
  const c=fresh()||cardAt(str('cardName')),n=$('#times')?val('times'):1
  if(!c||!c.close||!c.due||!str('date')||!val('v')||n<1)return $('#timesHint').textContent=''
  const due=state.bills.find(b=>b.id===group[0]?.[8]?.bill)?.date||dueFor(str('date'),c),all=Math.round(val('v')*100),rest=Math.floor(all/n)/100,first=(Math.floor(all/n)+all%n)/100
  $('#timesHint').textContent=(n>1?n+' parcelas'+(first===rest?' de '+money(rest):': a primeira de '+money(first)+' e as outras de '+money(rest))+'. A primeira entra':'Entra')+' em Despesas na fatura de '+isoDay(due)+(due>today?'. Até lá, fica em Minhas dívidas.':'.')
 }
 $('dialog form').oninput=$('dialog form').onchange=hint;hint()
 let allow='',longAgo=old?.[3]
 $('dialog form').onsubmit=e=>{e.preventDefault()
 if(str('cat')==='+'&&(!str('custom')||str('custom').includes('›')||str('custom')==='+')){$('#notice').textContent='Confira o nome da categoria.';return}
 let t=k===6?pickCategory($('#cat'),$('#sub'),$('#custom')):str('cat')==='+'?str('custom'):str('cat')
 if(!t){$('#notice').textContent='Confira o nome da categoria ou subcategoria.';return}
 const desc=named&&!isOpeningBalance(t)?str('desc').replace(/\s+/g,' '):''
 let item=[named?desc||t:k===6&&old&&old[0]!==old[4]?old[0]:t,val('v'),k,str('date'),t,k===6&&!isOpeningBalance(t)?str('payType'):null,old?.[6]||null,null,old?meta(old):{id:unique()}]
 const card=item[5]===cc&&fresh(),n=item[5]===cc&&$('#times')?val('times'):1,total=Math.round(item[1]*100)
 if(card&&(card.n==='+'||state.cards.some(c=>merchant(c.n)===merchant(card.n)))){$('#notice').textContent='Escolha outro apelido para o cartão.';return}
 if(total<n){$('#notice').textContent='O valor é pequeno demais para esse número de parcelas.';return}
 if(item[5]===cc)item[7]=card?card.n:str('cardName')
 if(n>1)item[1]=(Math.floor(total/n)+total%n)/100
 if(item[3]!==longAgo&&item[3].slice(0,7)<monthShift(month,-12)){longAgo=item[3];$('#notice').textContent='Esta data é de '+monthName(longAgo.slice(0,7))+'. Salve novamente só se estiver certa.';return}
 let key=JSON.stringify(item.slice(0,8))
 if(key!==allow&&state.items.some(a=>!group.includes(a)&&near(a,item))){allow=key;$('#notice').textContent='Já existe um lançamento parecido. Salve novamente só se forem compras ou recebimentos diferentes.';return}
 if(k===6)addCategory(t);else if(!state.labels[k].includes(t))state.labels[k].push(t)
 if(k===6&&!parts&&item[0]!==t)remember(item[0],t)
 if(k===5&&old&&old[0]!==old[4])meta(item).originalDescription??=old[0]
 if(card){const loose=looseItems();state.cards.push({id:unique(),...card,archived:false,sample:false});for(const x of loose)x[7]=card.n}
 if(held)for(const x of group){if(x[0]===x[4])x[0]=t;x[4]=t}
 else{
  // Uma compra parcelada é uma linha por parcela, todas com a data da compra; a fatura de cada uma vem do cartão.
  const buy=n>1?meta(old||[]).buy||unique():null
  const list=n>1?Array.from({length:n},(_,j)=>{const y=copy(item);y[1]=(Math.floor(total/n)+(j?0:total%n))/100;y[8]={...(j||!old?{id:unique()}:copy(meta(old))),buy,part:j+1,count:n};return y}):[item]
  if(n<2&&item[8].buy)for(const key of ['buy','part','count'])delete item[8][key]
  const at=old?state.items.indexOf(group[0]):state.items.length
  state.items=state.items.filter(x=>!group.includes(x));state.items.splice(at,0,...list)
  item=list[0];rebill()
 }
 if(k===6){syncPlanCategory(item);period=cashDate(item).slice(0,7);category=payment='';if(item[5]===cc&&cardAt(item[7])){if(!cardFilter(item[7]))selectedCard='';invoicePeriod=period;const due=cashDate(item);nextNote='<b>Compra salva.</b> '+(due>today?'Ela está em Minhas dívidas. '+(n>1?'A primeira parcela entra':'Ela entra')+' em Despesas na fatura de ':'Ela entrou em Despesas na fatura de ')+isoDay(due)+'.'}if(page===12)return go(12)}else revealIncome(item[3],t)
 go(k)}}
const distance=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/86400000
function near(a,b){return a[2]===b[2]&&a[1]===b[1]&&distance(a[3],b[3])<=3&&(!a[7]||!b[7]||a[7]===b[7])}
