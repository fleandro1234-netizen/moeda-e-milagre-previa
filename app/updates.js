function pageControls(){
 const close=page===13?'<button class="backX" aria-label="Voltar à página anterior" onclick="closeTools()">×</button>':''
 const visible=[0,1,5,6,7,8,9,10,11,12,15].includes(page)
 return '<div class="pageTools">'+(visible?btn(state.hide?'Mostrar':'Ocultar','state.hide=!state.hide;save();render()','',5):'')+close+'</div>'
}
function closeTools(){const [from,y]=previousView||[1,0];go(from);scrollTo(0,y)}
const reserveKinds=['Tesouro Direto','CDB','Poupança','Ações','Criptomoedas']
function initReserves(){
 state.reserves??={pending:Math.round((state.res||0)*100),groups:reserveKinds.map(name=>({name,cents:0})),sorted:true}
 // conta de antes: as sugestões entram na ordem de hoje, e LCI sai se nunca foi usada
 if(!state.reserves.sorted){
   const place=g=>(reserveKinds.indexOf(g.name)+1)||99
   state.reserves.groups=state.reserves.groups.filter(g=>g.name!=='LCI'||g.cents||g.custom).sort((a,b)=>place(a)-place(b))
   state.reserves.sorted=true
 }
 updateReserveTotal()
}
function updateReserveTotal(){
 const {pending,groups}=state.reserves
 state.res=(pending+groups.reduce((total,g)=>total+g.cents,0))/100
}
function saveReserves(){updateReserveTotal();go(9)}
// As categorias de reserva são os próprios grupos com saldo; as outras ficam em state.labels.
const labelNames=k=>k===9?state.reserves.groups.map(g=>g.name):state.labels[k]
function reserveTaken(name,i=-1){
 const key=n=>merchant(n).replace(/\s/g,'')
 return !name||name==='+'||name.includes('›')||key(name)===key('A classificar')||state.reserves.groups.some((g,j)=>j!==i&&key(g.name)===key(name))
}
function reservesPage(){
 const {groups,pending}=state.reserves
 const own=state.reserves.goal!=null,target=own?state.reserves.goal/100:round(3*state.out)
 const pendingBox=pending?'<div class="info">'+row('A classificar',money(pending/100))+
 '<p>Este valor já faz parte do total. Distribua o saldo entre as categorias.</p>'+(groups.length?btn('Distribuir saldo','allocateReserve()','wide dark'):'')+small('Corrigir saldo a classificar','editReserve(-1)')+'</div>':''
 const overview=card(tag('Total em reservas')+'<p class="summary">'+money(state.res)+'</p>'+
 actions(btn('Registrar reserva','editReserve()','dark',6),small('Categorias','labelKind=9;go(13)'))+pendingBox)
 const reference=target?card(head('Meta de reserva')+'<small>'+(own?'Meta definida por você.':'Referência de três meses das despesas previstas.')+'</small>'+row('Objetivo',money(target))+
 (state.hide?'':'<progress value="'+Math.min(target,state.res)+'" max="'+target+'"></progress>')+row('Falta',money(Math.max(0,target-state.res)))+actions(btn('Editar meta','editReserveGoal()','dark'),btn('Excluir meta','deleteReserveGoal()','link'))):
 card(head('Meta de reserva')+'<small>Defina quanto você quer ter guardado.</small>'+btn('Incluir meta','editReserveGoal()','wide dark',6))
 const lines=groups.map((g,i)=>{
   if(!g.cents)return ''
   const pct=state.res?100*g.cents/(state.res*100):0
   return '<div class="reserveItem"><button class="reserveLine" onclick="editReserve('+i+')"><span class="row"><span>'+esc(g.name)+'</span><strong>'+money(g.cents/100)+' ›</strong></span>'+
    (state.hide?'':'<span class="reserveTrack"><span style="width:'+pct+'%"></span></span>')+'</button><button class="link reserveDelete" aria-label="Excluir reserva '+esc(g.name)+'" onclick="clearReserve('+i+')">Excluir</button></div>'
 }).join('')
 return '<div class="grid"><div>'+overview+reference+'</div>'+card(head('Detalhamento de reservas')+'<small>'+(lines?'Toque em uma categoria para atualizar o saldo.':'Quando você registrar uma reserva, ela aparece aqui.')+'</small>'+lines)+'</div>'
}
function editReserveGoal(){
 const months=round(3*state.out),now=state.reserves.goal>0?state.reserves.goal/100:months||''
 modal('Meta de reserva','<form>'+input('Quanto você quer ter guardado? (R$)','reserveGoal',now,.01)+
 (months?'<small>Três meses das suas despesas previstas somam '+money(months)+'.</small>':'')+gold('Salvar meta','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();state.reserves.goal=Math.round(val('reserveGoal')*100);saveReserves()}
}
function deleteReserveGoal(){modal('Excluir meta?',msg('Suas reservas não serão alteradas. Só a meta sai da tela.')+wide('Excluir meta','state.reserves.goal=0;saveReserves()'))}
function editReserve(index=0){
 const {groups,pending}=state.reserves,prior=index===-1
 const categoryField=prior?'':sel('Categoria','reserveCategory',opts(groups.map(g=>g.name),groups[index]?.name)+createCat(!groups[index]))+'<div id="otherReserve" hidden><label>Nova categoria<input id="reserveName" maxlength="36" pattern=".*\\S.*"></label></div>'
 modal(prior?'Corrigir saldo a classificar':'Registrar reserva','<form>'+categoryField+
 input('Saldo atual (R$)','reserveNow',(prior?pending:groups[index]?.cents||0)/100)+
 '<small>Informe o saldo total '+(prior?'que ainda falta classificar':'desta categoria')+'. O novo valor substitui o anterior.</small><p id="reserveError" role="alert"></p>'+gold('Salvar saldo','')+'</form><div id="customReserve"></div>')
 const select=$('#reserveCategory')
 function change(){
   index=select.selectedIndex
   const g=groups[index]
   $('#otherReserve').hidden=!!g
   $('#reserveName').required=!g
   $('#reserveNow').value=(g?.cents||0)/100
   $('#customReserve').innerHTML=g?.cents?small('Excluir reserva','clearReserve('+index+')'):''
 }
 if(select){select.onchange=change;change()}
 $('dialog form').onsubmit=e=>{
   e.preventDefault()
   const cents=Math.round(val('reserveNow')*100)
   // zero serve para zerar um saldo que existe; numa categoria sem saldo, não registra nada
   if(!prior&&!cents&&!groups[index]?.cents)return $('#reserveError').textContent='Digite um valor maior que zero.'
   if(prior)state.reserves.pending=cents
   else if(groups[index])groups[index].cents=cents
   else{
     const name=str('reserveName').replace(/\s+/g,' ')
     if(reserveTaken(name))return $('#reserveError').textContent='Escolha outro nome para a categoria.'
     groups.push({name,cents,custom:true})
   }
   saveReserves()
 }
}
// Excluir a reserva apaga o valor; a categoria continua na lista de Categorias.
function clearReserve(i,confirmed=false){
 const g=state.reserves.groups[i]
 if(!g)return
 if(!confirmed)return modal('Excluir reserva?',row(esc(g.name),money(g.cents/100))+msg('Este valor sai do total das suas reservas e não vai para a Lixeira. A categoria continua em Categorias.')+actions(btn('Cancelar','dialog.close()'),btn('Excluir reserva','clearReserve('+i+',true)','dark')))
 g.cents=0
 saveReserves()
}
function removeReserveCategory(i,confirmed=false){
 const {groups}=state.reserves,g=groups[i]
 if(!g)return
 if(!confirmed){
   const note=g.cents?'<p>O saldo de <b>'+money(g.cents/100)+'</b> vai para <b>A classificar</b>. O total das suas reservas continua igual.</p>':'<p>Esta categoria está sem saldo.</p>'
   return modal('Excluir categoria?',head(esc(g.name))+note+actions(btn('Cancelar','dialog.close()'),btn('Excluir categoria','removeReserveCategory('+i+',true)','dark')))
 }
 const listing=page===13
 state.reserves.pending+=g.cents
 groups.splice(i,1)
 updateReserveTotal()
 go(listing?13:9)
 if(listing){
   $('#labelStatus').hidden=false
   $('#labelStatus').textContent='Categoria excluída'+(temporary?' só nesta sessão.':'.')+(g.cents?' O saldo foi para A classificar.':'')
 }
}
function allocateReserve(){
 const {groups,pending}=state.reserves
 if(!groups.length)return editReserve()
 modal('Distribuir saldo',row('A classificar',money(pending/100))+'<form>'+sel('Categoria','reserveDest',opts(groups.map(g=>g.name)))+
 input('Valor a distribuir (R$)','reservePart',pending/100,.01)+'<p id="reserveError" role="alert"></p>'+gold('Transferir para a categoria','')+'</form>')
 $('dialog form').onsubmit=e=>{
   e.preventDefault()
   const cents=Math.round(val('reservePart')*100)
   if(cents>pending)return $('#reserveError').textContent='O valor ultrapassa o saldo a classificar.'
   groups[$('#reserveDest').selectedIndex].cents+=cents
   state.reserves.pending-=cents
   saveReserves()
 }
}
const sep=' › ',rootOf=s=>s.split(sep)[0],roots=()=>allCats().filter(s=>!s.includes(sep)),childrenOf=p=>allCats().filter(s=>s.startsWith(p+sep))
// categoria e subcategoria ficam em campos separados; o valor da subcategoria já é o nome completo da escolha
const subOptions=(parent,v,list=allCats())=>opt(parent,'Sem subcategoria',v)+list.filter(s=>s.startsWith(parent+sep)).map(s=>opt(s,s.split(sep).at(-1),v)).join('')
// A última opção de toda lista cria uma categoria ou subcategoria ali mesmo, e o campo do nome abre logo abaixo dela.
const createCat=on=>opt('+','Criar uma categoria',on?'+':''),createSub=()=>opt('+','Criar uma subcategoria','')
const cleanName=s=>{const n=s.replace(/\s+/g,' ').trim();return !n||n==='+'||n.includes('›')||isOpeningBalance(n)?null:n}
const sameName=(list,n)=>list.find(s=>s.toLocaleLowerCase()===n.toLocaleLowerCase())
function nameField(select,title){
 const label=document.createElement('label'),field=document.createElement('input')
 label.append(title,field);field.maxLength=36;field.pattern='.*\\S.*'
 select.closest('label').after(label)
 const show=()=>{const on=select.value==='+';label.hidden=!on;field.required=on;if(!on)field.value=''}
 select.addEventListener('change',show);show()
 return {field,show}
}
function pairCategory(cat,sub,v,list){
 const made=nameField(sub,'Nova subcategoria')
 const paint=v=>{sub.innerHTML=(cat.value==='+'?opt('','Sem subcategoria',''):subOptions(cat.value,v,list))+createSub();made.show()}
 sub.newName=made.field
 cat.addEventListener('change',()=>paint(''));paint(v)
}
// Nome completo da escolha, já com o que a pessoa criou; nome que não serve devolve null. Nome repetido vale como o que já existe.
function pickCategory(cat,sub,custom,list=allCats()){
 let root=cat.value
 if(root==='+'){root=cleanName(custom.value);if(!root)return null;root=sameName(list.filter(s=>!s.includes(sep)),root)||root}
 if(sub.value!=='+')return cat.value==='+'?root:sub.value
 const name=cleanName(sub.newName.value)
 return name&&(sameName(list,root+sep+name)||root+sep+name)
}
function addCategory(n,list=allCats()){for(const s of [rootOf(n),n])if(!list.includes(s))list.push(s)}
// Janela que já lê a escolha da lista: o nome criado vira uma opção escolhida antes de salvar.
function createKind(id){
 const select=$('#'+id),{field}=nameField(select,'Nova categoria'),list=state.labels[7]
 createBefore(select,()=>{if(select.value!=='+')return select.value;const n=cleanName(field.value);return n&&(sameName(list,n)||n)},n=>{if(n&&!list.includes(n))list.push(n)},field)
}
function createBefore(select,pick,add,field){
 const f=$('dialog form'),save=f.onsubmit
 field.oninput=()=>field.setCustomValidity('')
 f.onsubmit=e=>{
   e.preventDefault()
   const n=pick()
   if(n==null){const bad=select.newName&&!select.newName.closest('label').hidden&&cleanName(select.newName.value)==null?select.newName:field;bad.oninput=()=>bad.setCustomValidity('');bad.setCustomValidity('Escolha outro nome, sem usar › ou +.');bad.reportValidity();return}
   add(n)
   if(![...select.options].some(o=>o.value===n))select.add(new Option(n,n))
   select.value=n;save(e)
 }
}
function inCategory(value,filter){return !filter||value===filter||value?.startsWith(filter+sep)}
function upgradeLabels(){
 if(state.labels75)return
 for(let [i,s] of state.labels[5].entries()){
   if(!s.includes(sep))continue
   let n=s.replaceAll(sep,' – ')
   while(state.labels[5].includes(n))n+=' (receita)'
   renameLabel(5,s,n);state.labels[5][i]=n
 }
 for(let s of [...allCats()])if(!allCats().includes(rootOf(s)))allCats().push(rootOf(s))
 if(!personal&&roots().includes('Mercado')){
   let example=state.items.find(x=>x[0]==='Mercado'&&x[1]===860&&x[4]==='Mercado'&&!meta(x).parts)
   if(example){
     let sub='Mercado › Sabão em pó'
     if(!allCats().includes(sub))allCats().push(sub)
     meta(example).parts=[[sub,32.90],['Mercado',827.10]]
   }
 }
 state.labels75=true
}
function manage(){
 const k=labelKind,list=labelNames(k)
 const tabs='<div class="quick" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr))">'+[6,5,7,9].map(n=>btn({6:'Despesas',5:'Receitas',7:'Dívidas',9:'Reservas'}[n],'labelKind='+n+';go(13)',k===n?'dark':'')).join('')+'</div>'
 function line(s,child=false){
   let i=list.indexOf(s)
   return '<div class="row line '+(child?'childLabel':'')+'"><span>'+esc(child?s.split(sep).at(-1):s)+'</span>'+actions(small('Editar','labelEdit('+i+')'),small('Excluir','labelDelete('+i+')'))+'</div>'
 }
 return card(tabs+'<p id="labelStatus" role="status" hidden></p><div class="categoryActions">'+btn('Nova categoria','labelEdit(-1)','dark',6)+(k===6?btn('Nova subcategoria','labelEdit(-1,true)','dark',6):'')+'</div>'+
 (k===6?'<p>Use subcategorias para detalhar os gastos de uma mesma categoria.</p>'+roots().map(s=>line(s)+childrenOf(s).map(t=>line(t,true)).join('')).join(''):list.map(s=>line(s)).join('')))
}
function labelEdit(i,sub=false){
 const k=labelKind,list=labelNames(k),old=list[i],child=k===6&&(sub||old?.includes(sep))
 const type=child?'subcategoria':'categoria'
 const p=child?sel('Categoria principal','parent',opts(roots(),old?rootOf(old):roots().includes('Mercado')?'Mercado':roots()[0])+createCat()):''
 modal((i<0?'Nova ':'Editar ')+type,'<form>'+p+field('Nome da '+type,'lab',old?.split(sep).at(-1)||'')+'<p id="labelError" role="alert"></p>'+btn('Salvar','','dark wide')+'</form>')
 const made=child?nameField($('#parent'),'Nova categoria'):null
 $('dialog form').onsubmit=e=>{
   e.preventDefault()
   let parent=child?str('parent'):''
   if(parent==='+'){
     parent=cleanName(made.field.value)
     if(!parent)return $('#labelError').textContent='Escolha outro nome para a categoria, sem usar › ou +.'
     parent=sameName(roots(),parent)||parent
   }
   const raw=str('lab'),n=(child?parent+sep:'')+raw
   if(k===9){
     if(reserveTaken(raw,i))return $('#labelError').textContent='Escolha outro nome para a categoria.'
     if(i<0)state.reserves.groups.push({name:raw,cents:0,custom:true})
     else state.reserves.groups[i].name=raw
     return go(13)
   }
   if(!raw||raw.includes('›')||raw==='+'||list.some((s,j)=>j!==i&&s.toLocaleLowerCase()===n.toLocaleLowerCase())){$('#labelError').textContent='Escolha outro nome, sem duplicar categorias nem usar › ou +.';return}
   if(child&&!list.includes(parent))list.push(parent)
   if(i<0)list.push(n)
   else if(old!==n)list.forEach((s,j)=>{if(s===old||s.startsWith(old+sep)){list[j]=n+s.slice(old.length);renameLabel(k,s,list[j])}})
   go(13)
 }
}
function expenseFilters(){
 const parent=rootOf(category)
 const subs=parent?childrenOf(parent):allCats().filter(x=>x.includes(sep))
 return sel('Categoria','catFilter',opt('','Todas',parent)+opts(roots(),parent),'changeParent()')+
 sel('Subcategoria','subFilter',opt('','Todas','')+subs.map(s=>opt(s,parent?s.split(sep).at(-1):s,category)).join(''),'changeChild()')
}
function refreshFilters(){$('#catFilter').parentElement.remove();$('#subFilter').parentElement.remove();$('#period').closest('.filters').insertAdjacentHTML('beforeend',expenseFilters())}
function changeParent(){category=str('catFilter');refreshFilters();report()}
function changeChild(){category=str('subFilter')||str('catFilter');refreshFilters();report()}

let learnTab=0
const catalog=()=>state.catalog??=[]
const courseExample={title:'Finanças à luz da Bíblia',description:'Organize as contas, entenda suas dívidas e monte seu primeiro plano financeiro com exemplos do cotidiano.',price:97,program:'O que você tem em casa?\nPara onde vai cada real?\nQuando o salário já chega comprometido\nSeu primeiro plano financeiro',url:''}
function learn(){
 const tabs='<div class="studyTabs">'+['Cursos','Aulas gratuitas'].map((s,i)=>btn(s,'learnTab='+i+';go(3)',learnTab===i?'gold':'')).join('')+'</div>'
 if(learnTab)return tabs+freeLessons()
 const list=catalog()
 if(!list.length)return tabs+'<div class="grid">'+card(art+head('Cursos')+'<p>Ainda não há curso disponível. Enquanto isso, veja as aulas gratuitas.</p>'+btn('Ver aula gratuita','learnTab=1;go(3)','dark wide'))+'</div>'
 return tabs+'<div class="grid">'+list.map((t,i)=>card((i===0?art:'')+tag(t.url?'Inscrições abertas':'Em breve')+head(esc(t.title))+'<p>'+esc(t.description)+'</p><details><summary>Ver programa</summary><ol>'+t.program.split('\n').filter(v=>v.trim()).map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol></details><div class="saleRow"><b>'+t.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+'</b>'+(t.url&&safeSale(t.url)?'<a rel="noopener noreferrer" target="_blank" class="saleLink" href="'+esc(t.url)+'">Comprar curso ↗</a>':btn('Ver aula gratuita','learnTab=1;go(3)','dark'))+'</div>')).join('')+'</div>'
}
function safeSale(url){try{let u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
function courseAdmin(){
 modal('Gerenciar cursos','<p>Monte a prévia de Aprender nesta conta. Para vender, informe o link da plataforma que recebe o pagamento e entrega as aulas.</p>'+wide('Cadastrar curso','courseForm()')+
 catalog().map((t,i)=>'<div class="line"><b>'+esc(t.title)+'</b>'+actions(small('Editar','courseForm('+i+')'),small('Excluir','removeCourse('+i+')'))+'</div>').join('')+
 '<details><summary>Importar ou exportar catálogo</summary><p>Use o modelo JSON. A importação adiciona os cursos à lista atual.</p>'+btn(catalog().length?'Exportar catálogo':'Baixar modelo','exportCatalog()','wide')+'<label>Carregar catálogo (.json)<input type="file" accept=".json" onchange="importCatalog(this.files[0])"></label><p id="importError" role="alert"></p></details>'+small('Ver prévia em Aprender','learnTab=0;go(3)'))
}
function courseForm(i=-1){
 const t=catalog()[i]||{title:'',description:'',price:'',program:'',url:''}
 modal(i<0?'Novo curso':'Editar curso','<form>'+field('Título','titleCourse',t.title)+
 '<label>Descrição<textarea id="descriptionCourse" required maxlength="600">'+esc(t.description)+'</textarea></label>'+
 '<label>Programa · uma aula por linha<textarea id="programCourse" required maxlength="3000">'+esc(t.program)+'</textarea></label>'+input('Preço em reais','priceCourse',t.price,.01)+
 '<label>Link de venda (opcional)<input type="url" id="saleUrl" maxlength="1000" placeholder="https://" value="'+esc(t.url)+'"></label><p id="saleError" role="alert"></p>'+wide('Salvar curso','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault()
 const data={title:str('titleCourse'),description:str('descriptionCourse'),program:str('programCourse'),price:val('priceCourse'),url:str('saleUrl')}
 if(!validCourse(data)){$('#saleError').textContent='Preencha os campos e use um link HTTPS ou deixe o link vazio.';return}
 if(i<0)catalog().push(data);else catalog()[i]=data
 save();courseAdmin()}
}
function removeCourse(i){if(confirm('Excluir este curso da prévia?')){catalog().splice(i,1);save();courseAdmin()}}
function validCourse(t){return t&&['title','description','program'].every((k,i)=>typeof t[k]==='string'&&t[k].trim()&&t[k].length<=[36,600,3000][i])&&Number.isFinite(t.price)&&t.price>0&&t.price<=9999999&&typeof t.url==='string'&&t.url.length<=1000&&(!t.url||safeSale(t.url))}
function exportCatalog(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(catalog().length?catalog():[courseExample],null,2)],{type:'application/json'}));a.download='cursos.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function importCatalog(file){
 if(!file)return
 try{
 if(file.size>300000)throw Error()
 const list=JSON.parse(await file.text())
 if(!Array.isArray(list)||!list.length||!list.every(validCourse))throw Error()
 catalog().push(...list);save();courseAdmin()
 }catch{if($('#importError'))$('#importError').textContent='Confira o modelo e o limite de 300 KB.'}
}
