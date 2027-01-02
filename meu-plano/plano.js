/* TESTE do planejamento simples. Entra por último, por cima de uma cópia do app, e troca só a tela Planejamento.
   Valores em centavos. Uma coisa de cada vez: motivo, quanto e até quando, guardar no mês, pronto. */
const Plano=(()=>{
 const M=c=>money(c/100).replace(/\s/g,'\u00a0'),soma=a=>a.reduce((s,x)=>s+x,0),curto=m=>monthName(m).split(' ')[0]
 const mais=(m,n)=>{const [a,b]=m.split('-').map(Number),t=a*12+b-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')}
 const conta=(a,b)=>{const n=x=>x.slice(0,4)*12+ +x.slice(5,7);return Math.max(1,n(b)-n(a)+1)}
 const MOTIVOS=[['Para um imprevisto','Remédio, conserto, uma surpresa.'],['Uma viagem','Passagem, hotel, passeio.'],['IPVA, IPTU ou escola','As contas que chegam uma vez por ano.'],['Outro motivo','']]
 const P=()=>state.plan?.v===2?state.plan:(state.plan={v:2,metas:[]}),metas=()=>P().metas
 let tela='',qual=null,novo=null
 const voltar=a=>btn('‹ Voltar',a,'link'),verMes=()=>btn('Ver o que entra e sai em cada mês',"Plano.ir('mes')",'dark wide'),vao='<div style="height:10px"></div>'
 const bar=(v,t)=>state.hide?'':'<progress value="'+Math.min(v,t)+'" max="'+t+'"></progress>'
 const opcao=(t,b,a)=>'<button type="button" class="course" onclick="'+a+'"><span>'+t+'</span><b>'+(b?b+' ':'')+'›</b></button>'
 const ir=(t,q)=>{tela=t;if(q!==undefined)qual=q;go(8);scrollTo(0,0)}
 // a conta: o que falta, dividido pelos meses que restam, contando este
 const juntou=g=>soma(g.moves.map(x=>x.v)),noMes=g=>soma(g.moves.filter(x=>x.d.startsWith(month)).map(x=>x.v))
 const doMes=g=>Math.max(0,Math.ceil((g.total-juntou(g)+noMes(g))/conta(month,g.ate))),falta=g=>Math.max(0,Math.min(doMes(g)-noMes(g),g.total-juntou(g)))
 const anotou=()=>state.income>0&&state.out>0,sobra=()=>Math.round(forecastResult(month)*100)
 const livre=fora=>sobra()-soma(metas().filter(g=>g.id!==fora).map(doMes))
 const redondo=c=>{const p=c>=100000?50000:c>=10000?5000:1000;return Math.floor(c/p)*p}

 function escolher(){return card((metas().length?voltar("Plano.ir('')"):'')+head('Para que você quer guardar dinheiro?')+'<p>Escolha uma coisa para começar.</p>'+MOTIVOS.map(([t],i)=>opcao(t,'','Plano.motivo('+i+')')).join(''))+(metas().length?'':verMes())}
 function motivo(i){novo={i,n:MOTIVOS[i][0],total:0,ate:''};ir(metas().length||P().semDivida?'quanto':'divida')}
 function divida(){return card(voltar("Plano.ir('')")+head('Antes de guardar')+'<p>Você está devendo no cartão ou no cheque especial?</p><p>Parcela em dia não conta. Se estiver, é melhor pagar essa dívida antes, porque os juros são altos.</p>'+btn('Estou devendo',"Plano.ir('devo')",'gold wide')+vao+btn('Não devo','Plano.naoDevo()','dark wide'))}
 function devo(){return card(voltar("Plano.ir('divida')")+head('Pague a dívida primeiro')+'<p>O dinheiro que você ia guardar vai para ela. Quando terminar de pagar, volte aqui e comece a guardar.</p>'+btn('Ver minhas dívidas','Plano.zera();go(7)','gold wide')+vao+btn('Quero guardar mesmo assim',"Plano.ir('quanto')",'dark wide'))}
 function quanto(){
  const g=novo,sub=MOTIVOS[g.i][1],meses=Array.from({length:60},(_,i)=>mais(month,i))
  return card(voltar(g.id||metas().length?"Plano.ir('"+(g.id?'':'escolher')+"')":"Plano.ir('')")+head(esc(g.i===3&&!g.id?'Outro motivo':g.n))+(sub?'<p>'+sub+'</p>':'')+'<form id="fQuanto" novalidate oninput="Plano.ver()" onsubmit="event.preventDefault();Plano.comecar()">'
   +(g.i===3?'<label>Para quê?<input id="pq" maxlength="36" value="'+esc(g.n==='Outro motivo'?'':g.n)+'"></label>':'')
   +'<label>Quanto você quer juntar? (R$)<input id="qt" type="number" inputmode="decimal" step=".01" min="1" max="9999999" value="'+(g.total?(g.total/100).toFixed(2):'')+'"></label>'
   +'<label>Até quando?<select id="aq"><option value="">Escolha o mês</option>'+meses.map(m=>'<option value="'+m+'"'+(m===g.ate?' selected':'')+'>'+monthName(m)[0].toUpperCase()+monthName(m).slice(1)+'</option>').join('')+'</select></label>'
   +'<div id="da">'+da(g)+'</div><p>O dinheiro continua com você. Aqui você só anota.</p><p id="erroPlano" role="alert"></p><button class="gold wide">'+(g.id?'Salvar':'Começar')+'</button></form>'+(g.id?btn('Apagar','Plano.apagar()','link wide'):''))
 }
 const rasc=g=>({...g,moves:metas().find(x=>x.id===g.id)?.moves||[]})
 const da=g=>g.total>0&&g.ate?'<p class="info">Dá <b>'+M(doMes(rasc(g)))+' por mês</b>.</p>':''
 function ler(){novo.total=Math.round((parseFloat($('#qt').value)||0)*100);novo.ate=$('#aq').value;if($('#pq'))novo.n=$('#pq').value.trim()||'Outro motivo'}
 function ver(){ler();$('#da').innerHTML=da(novo);$('#erroPlano').textContent=''}
 function comecar(){
  ler();const g=rasc(novo),e=!(g.total>=100&&g.total<=999999900)?'Escreva quanto você quer juntar.':!g.ate?'Escolha até quando.':g.id&&g.total<juntou(g)?'Você já juntou '+M(juntou(g))+'. Escreva um valor maior.':''
  if(e)return $('#erroPlano').textContent=e
  if(anotou()&&doMes(g)>livre(g.id))return ir('naocabe')
  salvar()
 }
 function saidas(){
  const g=rasc(novo),l=livre(g.id),folga=Math.floor(l*.8),j=juntou(g)-noMes(g),r=[];if(folga<=0)return r
  const n=Math.ceil((g.total-j)/folga);if(n<=60&&n>conta(month,g.ate)){const ate=mais(month,n-1);r.push(['Ter mais tempo: até '+monthName(ate),{total:g.total,ate}])}
  const t=redondo(folga*conta(month,g.ate)+j);if(t>juntou(g)&&t<g.total)r.push(['Juntar menos: '+M(t)+' até '+monthName(g.ate),{total:t,ate:g.ate}])
  return r.map(([t,x])=>[t,x,doMes({...g,...x})])
 }
 function naocabe(){
  const g=rasc(novo),l=livre(g.id),s=saidas(),outros=metas().some(x=>x.id!==g.id)
  return card(head('Este valor não cabe no seu mês')+'<p>Para juntar '+M(g.total)+' até '+monthName(g.ate)+', seriam '+M(doMes(g))+' por mês. '+(l>0?'Pelo que você anotou, '+(outros?'e tirando o que você já guarda, ':'')+'devem sobrar '+M(l)+'.':'Pelo que você anotou, não deve sobrar dinheiro em '+curto(month)+'.')+'</p>'+(s.length?'<p><b>O que você prefere?</b></p>'+s.map(([t,,v],i)=>opcao(t,M(v)+' por mês','Plano.aceitar('+i+')')).join(''):'')+btn('Mudar os valores',"Plano.ir('quanto')",'link wide')+(s.length?'':btn('Guardar mesmo assim','Plano.salvar()','link wide')))
 }
 function aceitar(i){Object.assign(novo,saidas()[i][1]);salvar()}
 function salvar(){const {i,n,total,ate}=novo,g=metas().find(x=>x.id===novo.id);if(g)Object.assign(g,{n,total,ate});else metas().push({id:unique(),i,n,total,ate,moves:[]});const id=g?.id||metas().at(-1).id;novo=null;ir('',id)}
 const atual=()=>metas().find(g=>g.id===qual)||metas().find(g=>falta(g)>0)||metas()[0]
 function principal(){
  const g=atual(),j=juntou(g),f=falta(g),fim=j>=g.total,feito=noMes(g),outras=metas().filter(x=>x!==g)
  const topo=fim?card(esc(g.n)+'<div class="big">Você conseguiu!</div><p>Você juntou '+M(j)+'.</p>'+(feito?btn('Anotei errado','Plano.errei()','link'):''),'hero')
   :f?card('Guarde em '+curto(month)+'<div class="big">'+M(f)+'</div><p>'+esc(g.n)+(feito?'. Você já guardou '+M(feito)+' neste mês.':'')+'</p>'+btn('Já guardei',"Plano.ir('guardei')",'gold wide',6)+(feito?btn('Anotei errado','Plano.errei()','link'):''),'hero')
   :card(curto(month)[0].toUpperCase()+curto(month).slice(1)+'<div class="big">Pronto!</div><p>Você guardou '+M(feito)+'. Agora é só voltar em '+curto(mais(month,1))+'.</p>'+btn('Anotei errado','Plano.errei()','link'),'hero')
  const s=sobra(),guardo=soma(metas().map(doMes)),cabe=!f?'':!anotou()?card('<p><b>Cabe no seu mês?</b> Para saber, anote quanto você ganha e quanto gasta.</p>'):s>=guardo?card('<p><b>Cabe no seu mês.</b> Pelos ganhos e gastos que você anotou, devem sobrar '+M(s)+' em '+curto(month)+'. Guardando '+M(guardo)+', ficam '+M(s-guardo)+'.</p>'):card('<p><b>Este mês está apertado.</b> Pelos ganhos e gastos que você anotou, '+(s>0?'devem sobrar só '+M(s):'não deve sobrar dinheiro')+' em '+curto(month)+'. Guarde o que der. O valor dos próximos meses se ajusta sozinho.</p>')
  const atrasou=g.ate<month
  return topo+card('<div class="row"><span><b>Você já juntou</b></span><strong>'+M(j)+' de '+M(g.total)+'</strong></div>'+bar(j,g.total)+(fim?'':'<p>'+(j?'Faltam '+M(g.total-j)+'. ':'')+(atrasou?'A data que você escolheu já passou. Toque em Mudar para escolher outra.':'Guardando todo mês, você completa em '+monthName(g.ate)+'.')+'</p>')+btn('Mudar','Plano.mudar()','link'))+cabe
   +(outras.length?card('<p><b>Você também guarda para</b></p>'+outras.map(x=>opcao(esc(x.n),falta(x)?M(falta(x)):'Pronto',"Plano.ir('','"+x.id+"')")).join('')):'')
   +(f&&!fim?'':btn('Guardar para mais uma coisa',"Plano.ir('escolher')",'dark wide')+vao)+verMes()
 }
 function guardei(){const g=atual();return card(voltar("Plano.ir('')")+head('Quanto você guardou?')+'<form novalidate onsubmit="event.preventDefault();Plano.anotar()"><label>Valor (R$)<input id="gv" type="number" inputmode="decimal" step=".01" min=".01" value="'+(falta(g)/100).toFixed(2)+'"></label><p class="info">O dinheiro continua com você. Aqui você só anota.</p><p id="erroPlano" role="alert"></p><button class="gold wide">Anotar</button></form>')}
 function anotar(){const g=atual(),v=Math.round((parseFloat($('#gv').value)||0)*100);if(!(v>0&&v<=999999900))return $('#erroPlano').textContent='Escreva quanto você guardou.';g.moves.push({id:unique(),d:today,v});ir('',g.id)}
 function errei(){const g=atual(),i=g.moves.findLastIndex(x=>x.d.startsWith(month));if(i>=0)g.moves.splice(i,1);ir('',g.id)}
 function mudar(){const g=atual();novo={id:g.id,i:g.i,n:g.n,total:g.total,ate:g.ate<month?'':g.ate};qual=g.id;ir('quanto')}
 function apagar(){const g=atual();modal('Apagar?','<p>'+esc(g.n)+' sai da sua lista, com tudo o que você anotou. O dinheiro continua com você.</p>'+btn('Apagar','Plano.apagou()','gold wide')+vao+btn('Não apagar','dialog.close()','dark wide'))}
 function apagou(){const g=atual();P().metas=metas().filter(x=>x!==g);dialog.close();novo=null;ir('',null)}
 const T={divida,devo,quanto,naocabe,guardei,escolher}
 const mostra=antes=>tela==='mes'?btn('‹ Voltar',"Plano.ir('')",'dark wide')+vao+antes():(['divida','devo','quanto','naocabe'].includes(tela)&&!novo)||(tela==='guardei'&&!metas().length)||!T[tela]?metas().length?principal():escolher():T[tela]()
 return {mostra,ir,motivo,naoDevo(){P().semDivida=true;ir('quanto')},ver,comecar,aceitar,salvar,anotar,errei,mudar,apagar,apagou,zera(){tela='';novo=null}}
})()
const antesPlano={planPage,go}
planPage=()=>Plano.mostra(antesPlano.planPage)
go=(n,back)=>{if(n===8&&page!==8)Plano.zera();return antesPlano.go(n,back)}
document.head.insertAdjacentHTML('beforeend','<style>.hero .link{color:#f6e6c6!important;padding:12px 0 0;width:100%}#erroPlano:empty{display:none}#erroPlano{color:#9b2c1f;font-weight:600}</style>')
