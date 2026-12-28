const $=q=>document.querySelector(q),paths=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M3 6H20V20H3ZM3 6L17 2V6M21 11H15V15H21Z','M5 22V3M5 4Q9 1 14 4T22 4V14Q18 17 14 14T5 14','M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21','M12 3A4 4 0 1 0 12.01 3M4 21Q4 14 12 14T20 21','M2 12Q12 -2 22 12Q12 26 2 12M12 9A3 3 0 1 0 12.01 9','M12 4V20M4 12H20','M4 19L19 4M6 4H19V17','M19 4L4 19M17 19H4V6','M2 5H22V19H2ZM2 10H22M6 15H10','M4 20V12M11 20V5M18 20V9','M12 22C12 13 4 16 3 8Q12 7 12 17Q11 4 21 3Q22 13 12 14','M12 2A10 10 0 1 0 12.01 2M12 7A5 5 0 1 0 12.01 7','M4 20L20 4M4 4L20 20','M5 3H19V21L16 19L12 21L8 19L5 21ZM9 8H15M9 12H15']
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
$('#brand').innerHTML='<i aria-hidden="true"></i><div>Moeda e Milagre</div>'
const art='<div class="art"><svg class="scene" viewBox="0 0 480 166"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8db4bb"/><stop offset=".7" stop-color="#ffd68e"/></linearGradient></defs><rect width="480" height="166" fill="url(#sky)"/><circle cx="320" cy="76" r="43" fill="#fff1bf"/><path fill="#d69962" d="M0 54L80 82 190 54 330 104 410 61 480 37V166H0"/><path fill="#997a62" d="M0 66L110 100 210 86 295 109 480 57V166H0"/><path fill="#466571" d="M0 107L95 78 210 111 380 135 480 92V166H0"/><g fill="#163c50">'+[35,59,89,390,420,439].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(108-i%3*8)+'" rx="7" ry="'+(30+i%3*7)+'"/>').join('')+'</g><g fill="#e5b471">'+Array.from({length:22},(_,i)=>'<path transform="translate('+(96+i*13)+' '+(96-Math.round(Math.sin(i/7)*36)+i%4*5)+')" d="M0 0h7v5h6V0h7v75H0z"/><path fill="#ae7046" d="M'+(100+i*13)+' 88h4v9h-4z"/>').join('')+'</g><path fill="#b87d4e" d="M101 97L361 87V151H101Z"/><path fill="#efbf79" d="M186 122V53h10v8h10v-8h10v8h10v-8h10v69Z"/><path fill="#304b54" d="M199 122V99Q211 74 223 99V122Z"/><path fill="#244b55" d="M0 112Q70 83 194 122Q350 135 480 96V166H0"/><path fill="#dba767" d="M209 117Q300 129 220 143T238 166H308Q203 155 260 145T209 117"/><path fill="#102f43" d="M0 128Q101 119 205 166H0M480 115Q365 131 308 166H480"/><path fill="none" stroke="#355368" stroke-width="2" d="M75 35q6 0 10 6 3-6 10-6M108 22q5 0 8 5 3-5 8-5M362 28q5 0 8 5 3-5 8-5"/></svg></div>'
const tasks=('Liste suas fontes de renda|Separe renda fixa e eventual|Confira seu saldo inicial|Anote suas contas fixas|Marque seus vencimentos|Confira os dias de pagamento|Confira o saldo da primeira semana|Registre as compras de hoje|Some os gastos de alimentação|Confira as assinaturas|Revise os gastos com transporte|Separe necessidades e escolhas|Escolha um gasto para rever|Compare gastos e receitas|Liste os credores|Anote os saldos devedores|Confirme as parcelas|Confira a próxima parcela|Confira os atrasos|Identifique a maior parcela|Some o valor das dívidas|Calcule quanto cabe no mês|Confira os vencimentos do mês|Identifique a primeira dívida a terminar|Compare valores e prazos|Prepare perguntas para o credor|Revise uma proposta de acordo|Escolha um plano viável|Identifique uma compra por impulso|Faça uma lista antes de comprar|Simule uma compra parcelada|Compare o preço à vista|Planeje o lazer da semana|Revise gastos recorrentes|Escolha um hábito para manter|Liste possíveis imprevistos|Calcule o custo de um mês essencial|Confira o que já está guardado|Defina uma primeira meta|Escolha uma data para revisar a reserva|Simule um mês com renda menor|Revise seu plano de emergência|Escreva um sonho|Pesquise o custo do sonho|Defina um prazo|Calcule o valor mensal|Confira se a meta cabe no orçamento|Inclua a generosidade no plano|Compartilhe sua meta com alguém de confiança|Liste despesas anuais|Marque revisões mensais|Escreva seu plano para os próximos 12 meses').split('|')
const save=()=>persist(),money=n=>state.hide?'••••':n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),btn=(t,a,c='',i)=>'<button class="'+c+'" onclick="'+a+'">'+(i==null?'':icon(i))+t+'</button>',row=(a,b)=>'<div class="row line"><span>'+a+'</span><strong>'+b+'</strong></div>',card=(s,c='')=>'<section class="card '+c+'">'+s+'</section>',head=t=>'<h2>'+t+'</h2>',tag=t=>'<div class="eyebrow">'+t+'</div>',input=(t,id,v,min=0)=>'<label>'+t+'<input required type="number" step=".01" min="'+min+'" max="9999999" id="'+id+'" value="'+v+'"></label>',sum=a=>a.reduce((s,x)=>s+x[1],0)
function windowHeader(title){return '<div class="movementHeader"><h2 tabindex="-1" id="movementTitle">'+title+'</h2><button type="button" class="link" aria-label="Fechar" onclick="this.closest(&quot;dialog&quot;).close()">'+icon(13)+'</button></div>'}
function modal(title,body){dialog.innerHTML=windowHeader(title)+body;dialog.showModal();dialog.scrollTop=0}
function form(title,body,fn){modal(title,'<form>'+body+btn('Salvar','','dark wide')+'</form>');$('form').onsubmit=e=>{e.preventDefault();fn();go(page)}}
function quiz(i){$('#answer').textContent=i===1?'Isso! A parcela é um compromisso de crédito.':'Pense em qual grupo reúne as dívidas e tente novamente.'}
const dialog=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),val=id=>Number($('#'+id).value),str=id=>$('#'+id).value.trim(),nowMs=()=>remote.now?remote.now():Date.now(),dayNow=()=>new Date(nowMs()).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})
let today=dayNow(),month=today.slice(0,7)
// A página aberta vira o dia sem recarregar: o dia é conferido antes de cada toque ou tecla.
function newDay(){const d=dayNow();if(d===today)return false;const m=d.slice(0,7);if(planMonth===month)planMonth=m;if(invoicePeriod===month)invoicePeriod=m;today=d;month=m;postDue();return true}
for(const kind of ['pointerdown','keydown','click'])document.addEventListener(kind,()=>{newDay()},true)
// Ao voltar à tela ela também se redesenha, a não ser com janela aberta ou campo em uso.
const turnDay=()=>{if(!document.hidden&&newDay()&&!dialog.open&&!document.activeElement?.matches('input,textarea,select'))render()}
document.addEventListener('visibilitychange',turnDay);addEventListener('focus',turnDay)
function demo(){
let list=[['Salário',6500,5],['Renda extra',350,5],['Moradia',1800,6],['Mercado',860,6],['Transporte',460,6],['Saúde',380,6],['Água, energia e internet',350,6],['Parcela do empréstimo',420,6],['Curso',180,6],['Lazer',310,6],['Generosidade',250,6]]
return {name:'Exemplo',items:list.map((x,i)=>[...x,month+'-'+String(Math.min(+today.slice(-2),[5,20,6,9,10,11,12,14,15,18,22][i])).padStart(2,'0')]),debts:[['Empréstimo',3200,.032,420],['Curso',900,.01,180]],goal:8000,saved:3200,res:5400,income:6850,out:5200,day:17,focus:4,extra:250,paid:0,has:1}}
function blankState(){return {...demo(),name:'',items:[],debts:[],income:0,out:0,day:0,goal:0,res:0,saved:0,extra:0,focus:0,has:0}}
const personal=true
let temporary=false,bootWarning=''
function loadState(){return remote.initial()||blankState()}
let state=loadState(),page=0,inc,exp,result,monthEntries=[]
function bootMessage(){
 let box=document.getElementById('storageNotice')
 if(box&&temporary){box.hidden=false;box.textContent=bootWarning+' Modo temporário. As alterações não serão salvas no servidor.'}
}


const names=['Início','Finanças','Jornada','Aprender','Perfil','Minhas receitas','Minhas despesas','Minhas dívidas','Planejamento','Minhas reservas','Meus sonhos','Posso comprar?','Meus cartões']
const field=(t,id,v='')=>'<label>'+t+'<input required maxlength="36" pattern=".*\\S.*" title="Escreva pelo menos uma letra." id="'+id+'" value="'+esc(v)+'"></label>',note='<p class="muted">'+(personal?'Uso pessoal':'Demonstração com valores fictícios')+' · Salvamento no servidor.</p>',tiles=()=>'<div class="two financeTiles">'+[[5,inc,8],[6,exp,7],[7,openTotal(),14],[12,cardMonthTotal(cardStart(),true),9],[8,forecastResult(month),10],[9,state.res,11]].map(([p,v,i])=>btn('<span>'+names[p]+'<em>'+money(v)+'</em></span>',p===12?'openCards()':'go('+p+')','tile',i)).join('')+'</div>'
let previousView=null
// Uma frase no alto das duas telas que mais se confundem, e o aviso de para onde foi a compra no cartão.
const pageHint={6:'O dinheiro que sai do seu bolso, mês a mês.',7:'Tudo o que você ainda precisa pagar.'}
let savedNote='',nextNote=''
function go(n,back){savedNote=nextNote;nextNote='';if(n===13&&page!==13&&!back)previousView=[page,window.scrollY];if(n!==page&&!back)history.pushState({p:n},'');if(n!==page)openLists={};dialog.close();document.body.classList.toggle("learning",n===2);page=n;postDue();save();render();scrollTo(0,0)}
// O voltar do celular ou do navegador leva à tela anterior do aplicativo. Ao abrir ou recarregar, a primeira é o Início.
history.replaceState({p:0},'')
addEventListener('popstate',e=>{if(e.state)go(e.state.p,true)})
function welcome(){
$('main').innerHTML='<div class="welcome">'+card(art+'<h1>Que bom ter você aqui!</h1><p>Um passo de cada vez para organizar suas finanças à luz da Bíblia.</p><form>'+field('Como você gostaria de ser chamado?','person')+btn('Continuar →','','gold wide')+'</form>','hero')+note+'</div>'
$('form').onsubmit=e=>{e.preventDefault();state.name=str('person');go(0)}}
function render(){
bootMessage()
if(!state.name)return welcome()
monthEntries=state.items.filter(x=>cashDate(x).startsWith(month)).concat(expectedCardItems().filter(x=>x[3].startsWith(month)));inc=sum(monthEntries.filter(x=>x[2]===5));exp=sum(monthEntries.filter(x=>x[2]===6));result=round(inc-exp)
$('nav').innerHTML=names.slice(0,5).map((n,i)=>btn(n,'go('+i+')',i===(page>4?1:page)?'active':'',i)).join('')
$('main').innerHTML='<div class="row intro"><div>'+tag((personal?'Pessoal · ':'Exemplo · ')+new Date(today+'T12:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))+'<h1>'+(page?names[page]:'Olá, '+esc(state.name)+'!')+'</h1></div>'+pageControls()+'</div>'+(pageHint[page]?'<p class="muted">'+pageHint[page]+'</p>':'')+(savedNote?card('<p>'+savedNote+'</p>'):'')+content()+note
if(page===5)refreshIncome();if(page===6)report();if(page===15&&!/(R\$|••••)/.test($("main").textContent))$(".pageTools button:not(.backX)")?.remove()}

function content(){
let summary=card('Saldo do mês<div class="big">'+money(result)+'</div><div class="two line"><div><small>↙ Receitas do mês</small><br><strong>'+money(inc)+'</strong></div><div><small>↗ Despesas do mês</small><br><strong>'+money(exp)+(expectedCardItems().some(x=>x[3].startsWith(month))?'<small> · inclui previsões</small>':'')+'</strong></div></div>'+btn('Registrar movimentação','add()','gold wide',6),'hero')
if(!page)return '<div class="grid"><div>'+summary+head('Minha vida financeira')+tiles()+'</div><div>'+journey()+card(tag('Bíblia e dinheiro')+'<p class="verse">O que havia na casa da viúva quando Eliseu perguntou o que ela possuía?</p>'+btn('Descobrir · 2 Reis 4 →','learnTab=1;go(3)','link'))+'</div></div>'
if(page===1)return '<div class="grid"><div>'+summary+tiles()+'</div>'+card(balanceHistory())+'</div>'
if(page===2)return challenge()
if(page===3)return learn()
if(page===4)return profile();if(page===13)return manage();if(page===15)return recycle()
if(page===5)return incomePage()
if(page===6)return expenses()
if(page===7)return debt()
if(page===12)return cardsPage();if(page===8)return planPage();return otherPages()
}
function shiftWidget(){return card(head('E se eu mudar um vencimento?')+'<p>Simule uma conta que vence antes de receber. Informe o saldo previsto antes da conta, já considerando os demais gastos.</p>'+input('Saldo antes da conta','before',(accountMonths().at(-1)?.closing||0)/100,-9999999)+input('Valor da conta','bill',0)+input('Próximo recebimento','pay',0)+btn('Comparar datas','shiftBill()','dark')+'<div id="shift"></div>')}
function otherPages(){
if(page===11)return purchase()
if(page===9)return reservesPage()
let g=state.goal,s=state.saved
return card(head(esc(state.goalName||'Meu próximo sonho'))+'<p>Acompanhe seu objetivo separadamente do saldo.</p>'+row('Guardado',money(s))+row('Objetivo',money(g))+(g?'<progress value="'+s+'" max="'+g+'"></progress>'+row('Falta',money(Math.max(0,g-s)))+(s>=g?'Parabéns, '+esc(state.name)+'! Meta alcançada.':''):'')+btn('Editar meta','editGoal()','dark')+(g?btn('Excluir meta','deleteGoal()','link'):''))}
function shiftBill(){let a=val('before'),b=val('bill'),p=val('pay');$('#shift').innerHTML=row('Pagando antes de receber',money(a-b))+row('Pagando após receber',money(a+p-b))+'<p>O saldo final é igual. A troca muda o saldo no intervalo e depende de acordo com o credor.</p>'}
let balancePeriod='last3',balanceSelection=''
function accountMonths(){
 const data=new Map()
 for(const x of state.items){
   const key=cashDate(x).slice(0,7)
   if(key>month||![5,6].includes(x[2]))continue
   if(!data.has(key))data.set(key,{key,opening:0,manual:false,income:0,expenses:0,items:[]})
   const b=data.get(key),cents=Math.round(x[1]*100)
   b.items.push(x)
   if(isOpeningBalance(x[4])){
     b.manual=true;b.opening+=x[2]===5?cents:-cents
   }else if(x[2]===5)b.income+=cents
   else b.expenses+=cents
 }
 let carry=0
 const sorted=[...data.values()].sort((a,b)=>a.key.localeCompare(b.key))
 for(const b of sorted){
   b.net=b.opening+b.income-b.expenses
   carry=b.closing=b.manual?b.net:carry+b.net
 }
 return sorted
}
function balanceHistory(){
 const records=accountMonths()
 const dates=[...new Set([month,...records.map(b=>b.key)])].sort().reverse()
 const years=[...new Set(dates.map(d=>d.slice(0,4)))]
 const options=[3,6,12].map(n=>opt('last'+n,'Últimos '+n+' meses',balancePeriod)).join('')+
 years.map(y=>opt(y,y+' inteiro',balancePeriod)).join('')+dates.map(m=>opt(m,monthName(m),balancePeriod)).join('')+opt('','Todo o histórico',balancePeriod)
 return head('Histórico do saldo da conta')+sel('Período','balancePeriod',options,'changeBalancePeriod(this.value)')+
 '<div id="balanceView">'+balanceView(records)+'</div>'
}
function changeBalancePeriod(value){
 balancePeriod=value;balanceSelection=''
 $('#balanceView').innerHTML=balanceView(accountMonths())
}
function pickBalance(key){
 balanceSelection=key
 $('#balanceView').innerHTML=balanceView(accountMonths())
 document.querySelector('#balanceView [aria-pressed=true]')?.focus({preventScroll:true})
}
function balanceView(records){
 if(!records.length)return '<p>Sem lançamentos até este mês.</p>'
 let months=chartMonths(balancePeriod).filter(m=>m<=month)
 if(!months.length)months=balancePeriod?[balancePeriod]:[...new Set([...records.map(b=>b.key),month])]
 const lookup=new Map(records.map(b=>[b.key,b]))
 const points=months.map(key=>lookup.get(key)||{key,items:[],unknown:true})
 const selected=points.find(b=>b.key===balanceSelection)||points.at(-1)
 const fmt=n=>money(n/100)
 const signed=n=>(n>0&&!state.hide?'+':'')+fmt(n)
 const scale=Math.max(1,...points.map(b=>Math.abs(b.net||0)))
 const bars=points.map(b=>{
   const v=b.net||0
   const value=b.unknown?'Sem registros':signed(v)
   const label=monthName(b.key).slice(0,3)+(!balancePeriod?'/'+b.key.slice(2,4):'')
   const bar=v?'<i class="'+(v<0?'negative':'positive')+'" style="height:'+Math.abs(v)*46/scale+'%"></i>':''
   return '<button aria-pressed="'+(selected===b)+'" aria-label="'+monthName(b.key)+' · '+value+'" onclick="pickBalance(&quot;'+b.key+'&quot;)"><span class="balancePlot">'+bar+'</span><span class="balanceLabel">'+label+'</span></button>'
 }).join('')
 const chart=state.hide?'':'<div class="accountBars'+(!balancePeriod?' allBalances':'')+'">'+bars+'</div>'
 const title=tag('Resultado do mês · '+monthName(selected.key))+'<div class="summary" aria-live="polite">'+(selected.unknown?'—':signed(selected.net))+'</div>'
 const detail=selected.unknown?'<p>Sem registros neste mês.</p>':(selected.manual?row('Saldo mês anterior',signed(selected.opening)):'')+row('Receitas do mês',fmt(selected.income))+row('Despesas do mês',fmt(selected.expenses))+
 '<details><summary>Ver lançamentos do mês</summary>'+rows(selected.items)+'</details>'
 return title+chart+detail+'<p class="muted">Para incluir o saldo anterior, lance “Saldo mês anterior” no mês atual em Receitas se for positivo ou em Despesas se for negativo. Sem esse lançamento, a barra mostra apenas as receitas menos as despesas do mês. Parcelas previstas ficam de fora.</p>'
}
function rename(){form('Meu nome',field('Nome','person',state.name),()=>state.name=str('person'))}
function freeLessons(){return '<div class="grid">'+card(tag('Bíblia e dinheiro · 2 Reis 4:1–7')+head('O que você tem em casa?')+'<p class="verse">A viúva tinha uma vasilha de azeite. Foi com o que ela já possuía que a história começou a mudar.</p><p>Antes de decidir como lidar com uma dívida, faça um inventário do que você tem, do que precisa e do que deve.</p>'+btn('Listar minhas dívidas','go(7)','dark'))+card(tag('Aula prática')+head('Para onde vai cada real?')+''+'<p>Viver reúne o essencial. Dever inclui compromissos de crédito. Escolher reúne gastos que podem esperar. Guardar prepara o futuro.</p><b>Onde entra a parcela do empréstimo?</b><p></p><div class="two">'+['Viver','Dever','Escolher','Guardar'].map((t,i)=>btn(t,'quiz('+i+')')).join('')+'</div><p id="answer"></p>'+btn('Agora é a minha vez →','go(6)','link'))+'</div>'+card(tag('Curiosidade · Lucas 2:22–24 e Levítico 12:8')+head('Jesus nasceu rico ou pobre?')+'<details><summary>O que a oferta revela?</summary><p>Lucas menciona duas aves. Levítico previa essa alternativa para quem não podia oferecer um cordeiro. É uma pista sobre os recursos da família naquele momento, sem revelar todo o seu patrimônio.</p></details>')}









function purchase(){return card(head('Como fica meu orçamento?')+input('Preço total em reais','price','',.01)+'<label>Parcelas sem juros<input type="number" id="months" min="1" max="60" value="1"></label>'+btn('Simular compra','buy()','dark')+'<div id="buy"></div>')}
function buy(){let m=val('months'),p=val('price');$('#buy').innerHTML=m>=1&&m<=60&&Number.isInteger(m)&&p>0?row('Cada parcela',money(p/m))+row('Resultado mensal após a parcela',money(forecastResult(month)-p/m))+'<p>Usa os valores de Planejamento. A simulação não altera seu saldo.</p>'+btn('Editar estimativas','editBudget()'):'Confira o valor e use de 1 a 60 parcelas inteiras.'}
// Valor em reais digitado com ponto de milhar: 1.500 vale mil e quinhentos, não um e cinquenta.
// O ponto sai do campo quando o terceiro algarismo entra; o envio do formulário confere de novo.
// O campo entrega o mesmo texto para vírgula e para ponto: vale a última tecla de separação, e vírgula é centavo.
// O ponto que já estava no campo antes de a pessoa mexer também é de centavos, e fica.
const moneyField='input[type=number][step$=".01"]',centsDot=new WeakMap(),lastShown=new WeakMap(),appZero=new WeakSet()
function plainMoney(el){
 if(!el.matches(moneyField)||!/^-?0*[1-9]\d*\.\d{3}$/.test(el.value))return false
 if(centsDot.get(el))return false
 el.value=el.value.replace('.','');return true}
// Antes de cada tecla: o campo que não está como a última tecla deixou foi preenchido pelo aplicativo.
document.addEventListener('beforeinput',e=>{const el=e.target
 if(el.matches(moneyField)&&lastShown.get(el)!==el.value){centsDot.set(el,el.value.includes('.'));lastShown.set(el,el.value);if(el.value==='0')appZero.add(el)}},true)
document.addEventListener('input',e=>{const el=e.target,sep=(e.data||'').replace(/[^.,]/g,'').slice(-1)
 if(!el.matches(moneyField))return
 if(sep)centsDot.set(el,sep===',')
 // Campo que o aplicativo abriu só com 0 e o cursor antes do zero: a primeira tecla fica no lugar do zero.
 // O zero que sobra de um valor que a pessoa apagou é dela, e fica.
 if(appZero.has(el)&&!e.isComposing&&/^[1-9]/.test(e.data)&&el.value===e.data+'0')el.value=e.data
 appZero.delete(el);plainMoney(el);lastShown.set(el,el.value)},true)
document.addEventListener('submit',e=>{if([...e.target.elements].filter(plainMoney).length&&!e.target.reportValidity()){e.preventDefault();e.stopImmediatePropagation()}},true)
