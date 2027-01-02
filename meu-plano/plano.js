/* TESTE do Meu plano. Entra por último, por cima de uma cópia do app, e troca só as telas que mudam.
   Não é o código final: serve para ver e usar. As contas vêm de regra.mjs, a mesma que as provas conferem. */
const Plano=(()=>{
 const R=regra,cent=n=>Math.round(n*100),M=c=>money(c/100).replace(/\s/g,'\u00a0'),num=c=>(c/100).toFixed(2),S=a=>a.reduce((s,x)=>s+x,0)
 const P=()=>state.plan?.caixas?state.plan:null,rasc=()=>P()||(state.plan=state.plan?.v&&!state.plan.nao?state.plan:{v:1,moves:state.plan?.moves||[]})
 const mesCurto=m=>monthName(m).split(' ')[0],mes=m=>m.slice(0,4)===month.slice(0,4)?mesCurto(m):monthName(m),desteMes=x=>x.d.startsWith(month),ddmm=d=>d.slice(8)+'/'+d.slice(5,7)
 const lista=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a.at(-1):a.join(''),min1=s=>s[0].toLocaleLowerCase()+s.slice(1),mai1=s=>s[0].toLocaleUpperCase()+s.slice(1)
 const dura=n=>n==null?'':state.hide?'••':n>=36000?'mais de 100 anos':R.emPalavras(n),nMeses=n=>n+(n===1?' mês':' meses')
 // peças
 const bar=(v,m)=>state.hide||!(m>0)?'':'<progress value="'+Math.max(0,Math.min(v,m))+'" max="'+m+'"></progress>'
 const deg=(n,c,t,s,x='')=>'<div class="deg '+c+'"><i>'+(c==='ok'?'✓':n)+'</i><div><b>'+t+'</b><small>'+s+'</small>'+x+'</div></div>'
 const marca=(id,t,v,on)=>'<label class="marca"><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'><span>'+esc(t)+'</span><strong>'+(v==null?'':M(v))+'</strong></label>'
 const escolha=(nome,a,i)=>'<div class="escolha" id="'+nome+'">'+a.map((t,j)=>'<button type="button" aria-pressed="'+(i===j)+'" onclick="Plano.marcar(this)">'+t+'</button>').join('')+'</div>'
 const marcar=b=>{for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);b.parentNode.dispatchEvent(new Event('change',{bubbles:true}))}
 const marcado=id=>[...$('#'+id).children].findIndex(x=>x.getAttribute('aria-pressed')==='true')
 const valor=(t,id,v,must=true,min=0)=>'<label>'+t+'<input '+(must?'required ':'')+'type="number" inputmode="decimal" step=".01" min="'+min+'" max="9999999" id="'+id+'" value="'+v+'"></label>'
 const texto=(t,id,v='',dica='',must=false)=>'<label>'+t+'<input '+(must?'required pattern=".*\\S.*" ':'')+'maxlength="36" id="'+id+'" value="'+esc(v)+'" placeholder="'+dica+'"></label>'
 const dia=(t,id)=>'<label>'+t+'<input type="date" required id="'+id+'" min="'+month+'-01" max="'+today+'" value="'+today+'"></label>',erro='<p id="erroPlano" role="alert"></p>',dizer=t=>{$('#erroPlano').textContent=t}
 const linha=(t,v,a)=>'<button type="button" class="course" onclick="'+a+'"><span>'+t+'</span><b>'+v+' ›</b></button>'
 const janela=(t,corpo,fim)=>{modal(t,'<form novalidate>'+corpo+'</form>');const f=$('dialog form');f.onsubmit=e=>{e.preventDefault();if(f.reportValidity())fim()};return f}
 const novo=(t,f)=>btn(t,f,'gold wide'),envia=t=>'<button class="gold wide">'+t+'</button>'
 const catReserva=(rot,v='')=>'<label>'+rot+'<select required id="onde"><option value="">Escolha uma opção</option>'+opts(state.reserves.groups.map(g=>g.name),v)+createCat()+'</select></label>'
 const catGasto=(v='')=>'<label>Categoria da despesa<select required id="catGasto"><option value="">Escolha uma opção</option>'+opts(roots().filter(c=>!isOpeningBalance(c)),v)+'</select></label>'
 // dinheiro: o saldo de cada caixinha é o do começo mais os registros
 const caixa=id=>P().caixas.find(c=>c.id===id),saldo=(id,ate='9')=>caixa(id).ini+S(P().moves.filter(x=>x.d<ate).map(x=>x.p?.[id]||0))
 // o saldo de onde a conta do mês parte: sem o que foi guardado neste mês (isso é o "já fiz"); mudar de caixinha e usar a reserva valem na hora
 const comeco=(id,pagos)=>caixa(id).ini+S(P().moves.filter(x=>!desteMes(x)||x.v<=0&&(pagos||x.de?.[0]!==id)).map(x=>x.p?.[id]||0)),vivas=()=>P().caixas.filter(c=>!c.fim)
 const deAno=()=>P().caixas.filter(c=>c.k==='ano'&&!c.fim),livres=()=>P().caixas.filter(c=>c.k==='livre'),total=()=>state.reserves.pending+S(state.reserves.groups.map(g=>g.cents)),fora=()=>total()-S(vivas().map(c=>saldo(c.id)))
 const atrasoFalta=()=>P().atraso?Math.max(0,P().atraso.v-S(P().moves.filter(x=>x.q===P().atraso.id).map(x=>x.a))):0
 const ultimo=()=>P().moves.filter(x=>x.g).at(-1)?.g||''
 function mexer(nome,delta){let g=state.reserves.groups.find(x=>x.name===nome);if(!g)state.reserves.groups.push(g={name:nome,cents:0,custom:true});g.cents+=delta;updateReserveTotal()}
 const escolhida=()=>{const s=$('#onde');return s.value==='+'?s.closest('form').querySelector('#onde').closest('label').nextElementSibling.querySelector('input').value.replace(/\s+/g,' ').trim():s.value}
 // dívida cara, vista no começo do mês: quanto faltava, as parcelas e o que já foi pago antes da hora neste mês
 function cara(id){
  const ini=month+'-01',o=owedOf(id)
  if(o){const pagas=o.log.filter(l=>l.date>=ini&&l.paid),pago=S(pagas.map(l=>cent(l.paid)-cent(owedSkip(l)))),v=pagas.length?cent(o.log[o.log.indexOf(pagas[0])-1]?.v||0):cent(owedNow(o)),vence=(pagas[0]?.was?.date||o.date||'').slice(0,7),p=vence>=month?{[vence]:v}:{}
   return v?{id,n:o.n,v,p,feito:Math.max(0,pago-(p[month]||0)),agora:cent(owedNow(o))}:null}
  const d=state.plans.find(x=>x.id===id);if(!d)return null
  const tem=schedule().filter(t=>t.d.id===id),quando=t=>t.paid==null?'9':state.items[t.paid][3],p={};let v=0,feito=0,agora=0
  for(const t of tem){if(quando(t)<ini)continue;const m=t.date.slice(0,7),x=cent(t.d.p);v+=x;p[m<month?month:m]=(p[m<month?month:m]||0)+x;if(t.paid==null)agora+=x;else if(m>month)feito+=cent(state.items[t.paid][1])}
  const q=d.quit&&state.items.find(x=>x[6]===d.quit)
  if(q&&q[3]>=ini){const ja=new Set(tem.map(t=>t.j));for(let j=0;j<d.count;j++)if(!ja.has(j)){const m=plusMonths(d.date,j).slice(0,7),x=cent(d.p);v+=x;p[m]=(p[m]||0)+x};const t=tem.find(t=>t.key===d.quit);if(t&&t.date.slice(0,7)===month)feito+=Math.max(0,cent(q[1])-cent(d.p))}
  return v?{id,n:d.n,v,p,feito,agora}:null
 }
 const dividas=()=>[...owedList().filter(o=>owedCounts(o)&&owedNow(o)).map(o=>({id:o.id,n:o.n,v:cent(owedNow(o))})),...state.plans.map(d=>({id:d.id,n:d.n,v:cent(totalDue(unpaid().filter(t=>t.d.id===d.id)))})).filter(d=>d.v)]
 const costume=()=>{if(state.plan?.fatura!=null)return state.plan.fatura;const a=[1,2,3,4,5,6].map(i=>cent(cardSingles(monthShift(month,-i)))).filter(Boolean).slice(0,3);return a.length?Math.round(S(a)/a.length):cent(cardSingles(month))}
 const previstos=()=>{const m=new Map();for(const f of state.forecast)if(f.k===6)m.set(rootOf(f.cat),(m.get(rootOf(f.cat))||0)+cent(f.v));return [...m]}
 const poe=id=>S(P().moves.filter(x=>x.v>0&&desteMes(x)).map(x=>x.p?.[id]||0))
 function anoDoMes(x){
  const pg=P().moves.find(y=>desteMes(y)&&y.de?.[0]===x.id),direto=pg?.a||0
  // excluída: conta no máximo o que o mês pedia dela, para o número nunca subir
  if(x.saiu!=null){const v=Math.min(poe(x.id)+direto,x.saiu),posto=Math.min(poe(x.id),v);return v?[{...x,v,tem:0,vence:month,todo:false,direto:v-posto,posto}]:[]}
  if(x.fim&&!pg)return []
  const v=pg?.de[2]??x.v;return [{...x,v,tem:comeco(x.id)+(pg?v-Math.min(v,direto-pg.v):0),vence:pg?pg.de[1]:x.vence,direto}]
 }
 const pagoAtraso=()=>S(P().moves.filter(x=>x.q&&desteMes(x)).map(x=>x.a))
 const essencial=(e=state.plan?.essencial)=>e?S(previstos().filter(([c])=>e.cats.includes(c)).map(x=>x[1]))+e.cartao:0
 function conta(){
  const pl=P(),parcelas={},mais=(m,v)=>{parcelas[m]=(parcelas[m]||0)+v},cartao={}
  for(const t of schedule()){const m=t.date.slice(0,7);if(!pl.caras.includes(t.d.id)&&(m===month||m>month&&t.paid==null))mais(m,cent(t.d.p))}
  for(const o of owedList())if(!pl.caras.includes(o.id)){if(owedCounts(o)&&o.date?.slice(0,7)>=month)mais(o.date.slice(0,7),cent(owedNow(o)));for(const l of o.log)if(l.paid&&l.date.startsWith(month)&&l.was?.date?.startsWith(month))mais(month,cent(l.paid)-cent(owedSkip(l)))}
  for(let i=0;i<24;i++){const m=monthShift(month,i),v=cent(cardSingles(m));if(v)cartao[m]=v}
  return {renda:cent(state.income),gastos:cent(state.out),faturaCostume:costume(),cartao,parcelas,essencial:essencial(),meses:pl.meses,parte:pl.parte,inicial:pl.inicial.v,
   atraso:atrasoFalta()+pagoAtraso(),caras:pl.caras.map(cara).filter(Boolean),reserva:comeco('emergencia'),
   ano:pl.caixas.filter(x=>x.k==='ano').flatMap(anoDoMes)}
 }
 function estado(){
  const c=conta(),n=R.numeroDoMes(c,month),pl=P(),guardei=pl.moves.filter(x=>x.v>0&&desteMes(x)),virado=R.virar(c.ano,month),anoIds=new Set(c.ano.map(x=>x.id)),vai=n.vai||{}
  const emerg=poe('emergencia'),anoFeito=S(c.ano.map(x=>x.posto??poe(x.id))),guardado=S(guardei.map(x=>x.v))
  const pedido=n.ano?R.repartir(virado,n.ano,month).ano.map(x=>({id:x.id,v:x.tem-virado.find(y=>y.id===x.id).tem})):[]
  const direto=id=>{const x=c.ano.find(y=>y.id===id);return virado.find(y=>y.id===id).vence===x.vence?Math.min(x.direto,pedido.find(y=>y.id===id).v):0}
  const alvo=pedido.map(x=>({id:x.id,falta:Math.max(0,x.v-(c.ano.find(y=>y.id===x.id).posto??poe(x.id))-direto(x.id)),v:x.v})),pagou=S(pedido.map(x=>direto(x.id))),antecipou=S(c.caras.map(x=>x.feito))
  // cada destino tem o seu alvo e o seu feito: dinheiro a mais em um não dá o outro por pronto
  const d={atraso:[vai[1],pagoAtraso()],ano:[n.ano,anoFeito+pagou],caras:[vai[3],antecipou],reserva:[(vai[2]||0)+(vai[4]||0),emerg],planos:[vai[5],guardado-emerg-anoFeito]}
  for(const k in d){const [v=0,f]=d[k];d[k]={v,feito:Math.max(0,Math.min(v,f)),falta:Math.max(0,v-Math.max(0,f)),extra:Math.max(0,f-v)}}
  // até 1 real de diferença entre o que foi guardado é arredondamento, não falta
  for(const x of [d.ano,d.reserva,d.planos])for(const y of [d.ano,d.reserva,d.planos])if(x.falta&&x.falta<=100&&y.extra>=x.falta){y.extra-=x.falta;x.feito=x.v;x.falta=0}
  const dd=Object.values(d),feito=pagoAtraso()+pagou+antecipou+guardado,contado=S(dd.map(x=>x.feito)),falta=S(dd.map(x=>x.falta)),guardavel=d.ano.falta+d.reserva.falta+d.planos.falta
  // o que já saiu da sobra do mês, no plano ou fora dele, e o que ainda resta dela
  const usado=pagoAtraso()+guardado+S(pl.moves.filter(x=>x.de&&desteMes(x)).map(x=>x.a||0))+S([...state.plans,...owedList().filter(o=>!o.guar)].map(x=>cara(x.id)?.feito||0)),resta=(n.sobra||0)-usado
  const agora=saldo('emergencia'),hoje={...c,reserva:agora,atraso:atrasoFalta(),caras:c.caras.map(x=>({...x,v:x.v-x.feito}))}
  // para simular daqui para a frente: o começo do mês mais o que passou do plano
  const daqui={...c,reserva:agora-d.reserva.feito,atraso:c.atraso-d.atraso.extra,caras:R.pagarAntes(c.caras,d.caras.extra,month),ano:R.repartir(virado,Math.max(0,anoFeito-n.ano||0),month).ano}
  return {c,n,d,alvo,feito,contado,falta,guardavel,resta,hoje,daqui,guardei,pagou,virou:virado.length&&virado.every((x,i)=>x.vence!==c.ano[i].vence),virado,meta:R.metaCompleta(c,month),temCara:R.faltaDasCaras(hoje,month)>0}
 }
 const fica=e=>R.pronta(e.daqui,month)
 // telas
 let aba=0
 const abas=()=>'<div class="studyTabs">'+['Meu plano','Mês a mês'].map((t,i)=>btn(t,'Plano.aba('+i+')',aba===i?'gold':'')).join('')+'</div>'
 const convite=()=>{const passo=state.plan?.passo;return card(tag('Meu plano')+head(passo>1?'Falta pouco para o seu plano':'Quanto guardar neste mês?')+(passo>1?'<p>Você parou na pergunta '+passo+' de 4. O que já respondeu está guardado.</p>'+novo('Continuar','Plano.pergunta('+passo+')'):'<p>Responda a 4 perguntas. O aplicativo usa o que você já anotou e mostra quanto guardar, para quê e quando fica pronto.</p>'+novo('Montar meu plano','Plano.pergunta(1)'))+btn('Agora não','Plano.agoraNao()','link wide'))}
 const nomeCaras=e=>{const a=e.c.caras.filter(x=>x.v-R.agenda(x,month,1)[0]>0);return a.length===1?esc(a[0].n):'Dívidas caras'}
 function destinos(e){const {d}=e,r=['Reserva de emergência',d.reserva],c=[nomeCaras(e),d.caras];return [['Contas atrasadas',d.atraso],[e.virou?'Contas do próximo ano':'Contas do ano',d.ano],...(e.n.vai[2]?[r,c]:[c,r]),['Seus planos',d.planos]].filter(x=>x[1].v)}
 const soGuardar=e=>!e.d.atraso.v&&!e.d.caras.v
 const aMais=e=>{const a=destinos(e).filter(x=>x[1].extra).map(([t,x])=>M(x.extra)+' a mais em '+t),f=e.d.planos.v?0:e.d.planos.extra;if(!e.d.reserva.v&&e.d.reserva.extra)a.push(M(e.d.reserva.extra)+' na reserva de emergência');if(f)a.push(M(f)+' fora do plano');return a.length?' Além disso, '+lista(a)+'.':''}
 const livre=e=>{const l=e.resta-e.falta,antes=[...state.plans.map(x=>[x.id,x.n||x.name]),...owedList().filter(o=>!o.guar).map(x=>[x.id,x.n])].filter(([id])=>!P().caras.includes(id)).map(([id,n])=>[cara(id)?.feito||0,cara(id)?.n||n]).filter(x=>x[0]);return antes.map(([v,n])=>'Você pagou '+M(v)+' antes em '+esc(n)+'. ').join('')+(l>0?'Ainda sobram '+M(l)+' livres no mês.':l===0?'Tudo o que sobra no mês já tem destino.':e.resta>0?'Da sobra do mês, restam '+M(e.resta)+'. O que não couber não acumula: só a data muda.':'A sobra deste mês já foi usada.'+(e.falta?' O que falta não acumula: só a data muda.':''))}
 const andou=e=>!e.feito?'':!e.falta?(soGuardar(e)&&!e.pagou?'Você guardou <b>':'Você já fez <b>')+M(e.feito)+'</b>. '+(e.feito>e.n.guardar?'São '+M(e.feito-e.n.guardar)+' a mais do que o plano pedia.':'Pronto por este mês!'):!e.contado?'O que você guardou ficou fora do plano deste mês. Faltam '+M(e.falta)+'.':(soGuardar(e)&&!e.pagou&&e.contado===e.feito?'Você guardou <b>':'Do plano, já foram <b>')+M(e.contado)+'</b>. Faltam '+M(e.falta)+'.'+aMais(e)
 function heroi(e){
  const n=e.n,d=e.d,so=soGuardar(e),caraAntes=!n.vai[2]||!d.reserva.falta,a=d.atraso.falta?['Já paguei uma parte','Plano.pagarAtraso()']:d.caras.falta&&caraAntes?['Pagar antes','Plano.pagarAntes()']:['Já guardei','Plano.guardar()']
  return card((so?'Para guardar em ':'Seu plano para ')+mesCurto(month)+'<div class="big">'+M(n.guardar)+'</div>'+(e.feito?bar(e.contado,n.guardar)+'<small>'+andou(e)+'</small><p></p>':'')+'<div class="two line">'+destinos(e).map(([t,x])=>'<div><small>'+t+'</small><br><strong>'+M(x.v)+'</strong>'+(x.falta?x.feito?'<br><small>faltam '+M(x.falta)+'</small>':'':'<br><small>✓ pronto</small>')+'</div>').join('')+'</div>'+(n.anoNaoCabe?'<small>Não coube tudo: faltam '+M(n.anoNaoCabe)+' neste mês para as contas do ano.</small><br>':'')+'<small>'+livre(e)+'</small><p></p>'+btn(a[0],a[1],'gold wide',a[0]==='Já guardei'?6:undefined)+(a[0]!=='Já guardei'&&e.guardavel?btn('Já guardei','Plano.guardar()','link'):'')+btn('De onde vem este número','Plano.deOndeVem()','link'),'hero')
 }
 // o que vence neste mês, conta por conta: soma igual às parcelas do número
 const venceAgora=()=>[...schedule().filter(t=>t.date.startsWith(month)).map(t=>({n:t.d.n,v:cent(t.d.p),d:t.date,pago:t.paid!=null})),...owedList().flatMap(o=>[...(owedCounts(o)&&o.date?.startsWith(month)?[{n:o.n,v:cent(owedNow(o)),d:o.date}]:[]),...o.log.filter(l=>l.paid&&l.date.startsWith(month)&&l.was?.date?.startsWith(month)).map(l=>({n:o.n,v:cent(l.paid)-cent(owedSkip(l)),d:l.date,pago:true}))])].filter(x=>x.v)
 function semSobra(e){
  const c=e.c,falta=e.n.falta,entra=c.renda,cartao=Math.max(c.cartao[month]||0,c.faturaCostume),parcelas=R.parcelasDoMes(c,month),sai=c.gastos+cartao+parcelas,ess=previstos().filter(([n])=>P().essencial.cats.includes(n)),dar=n=>/generosidade|d[íi]zimo|oferta/i.test(n),resto=previstos().filter(([n])=>!P().essencial.cats.includes(n))
  const hero=card(falta?'Para as contas de '+mesCurto(month)+', faltam<div class="big">'+M(falta)+'</div><small>Entram '+M(entra)+' e saem '+M(sai)+'. Guardar fica para depois. Vamos organizar primeiro.</small>'+btn('De onde vem este número','Plano.deOndeVem()','link'):'Neste mês não sobra<div class="big" style="font-size:28px">Tudo tem destino</div><small>O que entra cobre o que sai, sem folga. Guardar fica para depois.</small>'+btn('De onde vem este número','Plano.deOndeVem()','link'),'hero')
  const tudo=venceAgora(),abertas=tudo.filter(x=>!x.pago),pagas=tudo.filter(x=>x.pago),foraDoMes=e.hoje.caras.map(x=>({n:x.n,v:x.v-R.agenda(x,month,1)[0]})).filter(x=>x.v>0)
  const t2=[...resto.filter(([n])=>!dar(n)).map(([n,v])=>esc(n)+': '+M(v)+'.'),'Compras novas no cartão.',...resto.filter(([n])=>dar(n)).map(([n,v])=>esc(n)+': '+M(v)+'. Aqui, quem decide é você.')].join(' ')
  const t3=[...(atrasoFalta()?['Contas atrasadas: '+M(atrasoFalta())+', fora da conta deste mês.']:[]),...foraDoMes.map(x=>esc(x.n)+', com juro alto: '+M(x.v)+', fora da conta deste mês.'),...abertas.map(x=>esc(x.n)+': '+M(x.v)+' em '+ddmm(x.d)+'.'),...(pagas.length?['Já pagas neste mês: '+pagas.map(x=>esc(x.n)+', '+M(x.v)).join('; ')+'.']:[])].join(' ')||'Nenhuma parcela neste mês.'
  return hero+card(head('Confira antes')+'<small>Falta anotar alguma entrada? Algum gasto entrou duas vezes?</small><p></p>'+btn('Conferir o mês','Plano.aba(1)','dark wide'))+card(head('Por onde começar')+deg(1,'now','O que não pode atrasar',(ess.length?mai1(lista(ess.map(([n])=>min1(esc(n)))))+': '+M(S(ess.map(x=>x[1])))+'. ':'')+(cartao?'Fatura do cartão: '+M(cartao)+'. Tente pagar inteira.':''))+deg(2,'','O que dá para adiar',t2)+deg(3,'','O que dá para negociar',t3,small('Como negociar',"Plano.aula('negociar',0)"))+(atrasoFalta()?actions(btn('Já paguei uma parte','Plano.pagarAtraso()')):''))
 }
 const faltaCaras=e=>R.faltaDasCaras(e.hoje,month)
 function degrauAgora(e){
  const d=R.degrau(e.hoje,month),b=small('Ver os cinco degraus','Plano.degraus()'),pl=P(),r=e.hoje.reserva,quando=!e.temCara&&d.n>1&&d.n<5?fica(e):null
  if(d.n===1)return card(head('Meu degrau')+deg(1,'now','Contas em dia',atrasoFalta()?'Faltam '+M(atrasoFalta())+' para ficar em dia':'O dinheiro do mês ainda não dá',bar(e.c.atraso-atrasoFalta(),e.c.atraso))+(atrasoFalta()?'<p class="info">Comece pela conta que pode cortar um serviço da casa ou tirar um bem, como luz, água e aluguel.</p>'+(e.d.atraso.falta||e.n.estado!=='ok'?'':actions(btn('Já paguei uma parte','Plano.pagarAtraso()','dark'))):'')+b)
  const demora='<p class="info">Com este valor, demora muito. Veja se dá para mudar alguma resposta.</p>'+small('Mudar minhas respostas','Plano.respostas()')
  if(d.n===2)return card(head('Meu degrau')+deg(2,'now','Reserva inicial',M(r)+' de '+M(pl.inicial.v)+(pl.inicial.n?' · '+esc(pl.inicial.n):''),bar(r,pl.inicial.v))+(e.n.estado==='ok'&&!R.inicialPronta(e.daqui,month)?demora:'')+b)
  if(d.n===3){const q=R.quitada(e.daqui,month);return card(head('Meu degrau')+deg(3,'now','Dívidas caras','Faltam '+M(faltaCaras(e))+(R.parcelasDoMes({parcelas:{},caras:e.hoje.caras},month)?', além da parcela de '+mesCurto(month):'')+(q?' · acaba por volta de '+mes(q)+', sem contar os juros':''),bar(S(e.c.caras.map(x=>x.feito)),R.faltaDasCaras(e.c,month)))+'<p class="info">'+(q?'Ao pagar antes, peça o desconto dos juros. Quando a dívida acabar, o mesmo dinheiro passa a encher a sua reserva.':'Neste ritmo, leva mais de um ano, e os juros mudam a conta. Vale negociar.')+'</p>'+(q?'':small('Como negociar',"Plano.aula('negociar',0)"))+b)}
  if(d.n===4)return card(head('Meu degrau')+deg(4,'now','Reserva completa',M(r)+' de '+M(e.meta)+(quando?' · pronta em '+monthName(quando):''),bar(r,e.meta))+(quando||e.n.estado!=='ok'?'':demora)+b)
  return card(head('Meu degrau')+deg(5,'now','Planos',livres().length?'O dinheiro enche as suas caixinhas, na ordem em que você criou.':'Sua reserva está completa. Para que você quer juntar agora?')+actions(btn('Criar caixinha','Plano.caixinha()','',6))+b)
 }
 function parar(e){
  const n=R.dias(e.hoje,month);if(n==null)return card(tag('Se a renda parar hoje')+'<p class="muted">Aparece quando você marcar o que é essencial na casa.</p>')
  const antes=R.dias({...e.hoje,reserva:saldo('emergencia',month+'-01')},month),q=!e.temCara&&e.n.estado==='ok'&&R.degrau(e.hoje,month).n<5?fica(e):null,parcela=Object.keys(e.c.parcelas).length||e.c.caras.length
  return card(tag('Se a renda parar hoje')+'<div class="summary">'+dura(n)+'</div><p class="muted">É o tempo que a sua reserva paga o essencial da casa'+(parcela?' e as parcelas':'')+'.'+(e.guardei.length&&antes!==n&&!state.hide?' Eram '+dura(antes)+' no começo do mês.':q&&!state.hide?' Seguindo o plano, em '+mes(q)+(P().meses>1?' serão ':' será ')+nMeses(P().meses)+'.':'')+'</p>'+(e.hoje.reserva>0?small('Precisei usar a reserva','Plano.usar()'):''))
 }
 const porMes=()=>R.contasDoAno({ano:deAno().map(x=>um(x.id,comeco(x.id,1)))},month)
 function doAno(e){const a=deAno();return card(head('Contas do ano')+(a.length?row(a.length+(a.length>1?' contas, ':' conta, ')+M(S(a.map(x=>x.v)))+' em um ano',M(porMes())+' por mês')+small('Ver e incluir','Plano.contas()'):'<small>IPVA, matrícula, Natal: guarde um pouco por mês e não leve susto.</small>'+small('Incluir','Plano.incluir()')))}
 function chegou(){
  const a=deAno().filter(x=>x.vence<=month);if(!a.length)return ''
  return card(tag('Contas do ano · '+mesCurto(month))+head(a.every(x=>saldo(x.id)>=x.v)?'O dinheiro está separado':'Chegou a conta do ano')+a.map(x=>'<div class="receipt"><div class="row"><span><b>'+esc(x.n)+'</b><small>'+(saldo(x.id)>=x.v?M(x.v)+' guardados':M(saldo(x.id))+' de '+M(x.v)+' guardados')+'</small></span>'+btn('Já paguei',"Plano.pagarConta('"+x.id+"')",'dark')+'</div></div>').join('')+'<small>O pagamento entra em Minhas despesas e sai das suas reservas.</small>')
 }
 const nomeCaixa=i=>{const c=P().caixas.find(c=>c.id===i);return !c?'':i==='emergencia'?'Reserva':esc(c.n)}
 function recibo(x){
  const k=Object.entries(x.p||{}).filter(([,v])=>v),ehAno=i=>P().caixas.find(c=>c.id===i)?.k==='ano',tit=x.q?'Conta atrasada':x.de||x.v<0?x.n||'Usei a reserva':x.v>0?x.g:'Mudou de caixinha';let t
  if(x.v>0){const an=S(k.filter(([i])=>ehAno(i)).map(y=>y[1])),f=x.v-S(k.map(y=>y[1]));t=[...(an?['Contas do ano '+M(an)]:[]),...k.filter(([i])=>!ehAno(i)&&nomeCaixa(i)).map(([i,v])=>nomeCaixa(i)+' '+M(v)),...(f>0?['Fora das caixinhas '+M(f)]:[])].join(' · ')}
  else if(x.q)t='Pago';else if(x.de)t=[...(x.v?[M(-x.v)+' de '+esc(x.g)]:[]),...(x.a?[M(x.a)+' do saldo da conta']:[])].join(' · ');else if(x.v)t='Saiu de '+esc(x.g);else t=k.map(([i,v])=>v>0?'De "Fora das caixinhas" para '+nomeCaixa(i):'De '+nomeCaixa(i)+' para "Fora das caixinhas"').join(' · ')
  const v=x.q?x.a:x.de?(x.a||0)-x.v:x.v||S(k.map(y=>Math.abs(y[1])))
  return '<div class="receipt"><div class="row"><span><b>'+ddmm(x.d)+' · '+esc(tit)+'</b><small>'+t+'</small></span><strong>'+(x.v<0&&!x.de?'− ':'')+M(Math.abs(v))+'</strong></div><div class="quick">'+small('Desfazer',"Plano.desfazer('"+x.id+"')")+'</div></div>'
 }
 const temNome=x=>x.v||x.a||x.de||Object.values(x.p||{}).some(Boolean)
 function registros(){const a=P().moves.filter(x=>desteMes(x)&&temNome(x)).reverse();return a.length?card(head((a.every(x=>x.v>0)?'Guardado em ':'Movimentos do plano em ')+mesCurto(month))+a.map(recibo).join('')):''}
 function movimentos(){const a=P().moves.filter(temNome).sort((x,y)=>y.d.localeCompare(x.d));let m='';modal('Movimentos do plano',a.map(x=>{const q=x.d.slice(0,7),t=q===m?'':'<h3 style="margin-top:18px">'+mai1(monthName(q))+'</h3>';m=q;return t+recibo(x)}).join('')||'<p class="muted">Nada guardado ou usado ainda.</p>')}
 function tela(){
  const e=estado(),fim='<div class="studyTabs">'+btn('Mudar minhas respostas','Plano.respostas()')+'</div>',falta=[!e.c.renda&&0,!e.c.gastos&&1].filter(x=>x!==false)
  if(e.n.estado==='falta informação')return card('Falta pouco para o seu número<div class="big" style="font-size:28px">'+(falta.length>1?'2 informações':'1 informação')+'</div><small>Com '+(falta.length>1?'elas':'ela')+', o aplicativo diz quanto guardar.</small>','hero')+card([['Renda prevista',e.c.renda,'O que você espera receber todo mês.','Incluir renda prevista',5],['Gastos previstos',e.c.gastos,'O que você gasta todo mês fora do cartão e das dívidas.','Incluir gastos previstos',6]].map(([t,v,s,b,k],i)=>v?deg(i+1,'ok',t,M(v)+' por mês'):deg(i+1,'now',t,s,'<p></p>'+btn(b,'forecastForm('+k+')','dark wide'))).join(''))+card(tag('Se a renda parar hoje')+'<p class="muted">Aparece quando você incluir os gastos da casa.</p>')+fim
  const sobrou=fora()<0?card(head('As caixinhas passaram do total')+'<p>Suas reservas somam '+M(total())+' e as caixinhas, '+M(total()-fora())+'. De onde saiu a diferença?</p>'+vivas().filter(c=>saldo(c.id)>0).map(c=>linha(esc(c.n),M(saldo(c.id)),"Plano.ajustar('"+c.id+"')")).join('')):''
  return chegou()+sobrou+(e.n.estado==='ok'?heroi(e)+registros()+(R.degrau(e.hoje,month).n<4?degrauAgora(e)+parar(e):parar(e)+degrauAgora(e)):semSobra(e)+registros()+parar(e))+doAno(e)+fim
 }
 // as quatro perguntas
 const guardarPrevisto=()=>{const a=previstos().filter(([c])=>/poupan|reserva|investi|guardar/i.test(c));return a.length?'<p class="info">'+lista(a.map(([c])=>esc(c)))+' está em gastos previstos. O plano já separa o que guardar: tire de lá para não contar duas vezes.</p>':''}
 const casa=['Moradia','Mercado','Contas da casa','Água, energia e internet','Saúde','Transporte']
 let solta=false
 const passo=(n,p,h,b,fim)=>{const pl=rasc();if(!P()){pl.passo=n;save()}return janela('Meu plano','<div class="eyebrow passo">Pergunta '+n+' de 4</div><h3>'+p+'</h3>'+h+erro+envia(solta?'Salvar':b)+(solta?'':n>1?'<button type="button" class="link wide" onclick="Plano.pergunta('+(n-1)+')">Voltar</button>':''),()=>{if(fim()===false)return;if(solta||n===4){solta=false;aba=0;return go(8)}pergunta(n+1)})}
 function pergunta(n,so){
  solta=!!so;if(page!==8)go(8);const pl=rasc()
  if(n===1){
   const a=previstos(),on=c=>pl.essencial?pl.essencial.cats.includes(c):casa.includes(c),fat=Math.max(cent(cardSingles(month)),costume())
   if(!a.length)return modal('Meu plano','<h3>Antes, os gastos do mês</h3><p>O plano parte do que você gasta todo mês fora do cartão e das dívidas: moradia, mercado, luz.</p>'+novo('Incluir gastos previstos','forecastForm(6)'))
   const f=passo(1,'Se a renda parasse, o que continuaria vencendo?','<small>Marque só o essencial da casa. Os valores vêm dos seus gastos previstos.</small>'+guardarPrevisto()+a.map(([c,v],i)=>marca('ess'+i,c,v,on(c))).join('')+valor('No cartão, quanto é essencial por mês? (R$)','essCartao',pl.essencial?num(pl.essencial.cartao):'',false)+(fat?'<small>A fatura de '+mesCurto(month)+' é '+M(fat)+'. Deixe de fora as compras parceladas.</small>':'')+'<div id="somaEss"></div>','Continuar',()=>{if(!S(a.filter((_,i)=>$('#ess'+i).checked).map(x=>x[1]))){dizer('Marque pelo menos um gasto essencial.');return false}pl.essencial=ler()})
   const ler=()=>({cats:a.filter((_,i)=>$('#ess'+i).checked).map(x=>x[0]),cartao:cent(val('essCartao')||0)}),ver=()=>{$('#somaEss').innerHTML=row('Mês essencial da casa',M(essencial(ler())))};f.addEventListener('input',ver);ver()
  }
  if(n===2){
   let q=pl.meses||3;const f=passo(2,'Sua renda é igual todo mês?',escolha('renda',['Igual ou quase igual','Muda de um mês para outro'],pl.renda==='igual'?0:pl.renda==='muda'?1:-1)+'<h3>Quantos meses a reserva deve cobrir?</h3><div class="conta"><button type="button" id="menos" aria-label="Menos um mês">−</button><b id="qtos" aria-live="polite"></b><button type="button" id="mais" aria-label="Mais um mês">+</button></div><small>Para começar, 3 se a renda é igual ou 6 se ela muda. Mais meses protegem mais: o guia da CVM, que fiscaliza os investimentos, fala em 6 a 12.</small><p></p><div id="somaMeses"></div>','Continuar',()=>{const i=marcado('renda');if(i<0){dizer('Escolha uma das duas respostas.');return false}pl.renda=i?'muda':'igual';pl.meses=q})
   const ver=()=>{$('#qtos').textContent=nMeses(q);$('#somaMeses').innerHTML=row(nMeses(q)+' do essencial',M(q*essencial(pl.essencial)))};$('#menos').onclick=()=>{q=Math.max(1,q-1);ver()};$('#mais').onclick=()=>{q=Math.min(12,q+1);ver()};$('#renda').addEventListener('change',()=>{q=marcado('renda')?6:3;ver()});ver()
  }
  if(n===3){
   const tem=total(),meta=state.reserves.goal
   passo(3,'Quanto você quer ter na reserva inicial?','<small>É o valor do primeiro degrau. Escolha de acordo com as suas metas e os seus sonhos.</small>'+valor('Valor que eu escolho (R$)','inicial',pl.inicial?num(pl.inicial.v):'',true,.01)+(meta>0?'<p class="info">Sua meta em Minhas reservas é '+M(meta)+'. Quanto dela você quer juntar primeiro? Com dívida cara, um valor menor ajuda a pagar a dívida mais cedo.</p>':'')+texto('Para que seria? (se quiser)','paraQue',pl.inicial?.n)+(!P()&&tem?'<p class="info">Você já tem '+M(tem)+' em Minhas reservas.</p>'+valor('Quanto desse dinheiro é para emergência? (R$)','jaTem',pl.jaTem!=null?num(pl.jaTem):''):'')+small('Como escolher este valor',"Plano.aula('reserva',0)"),'Continuar',()=>{const j=$('#jaTem')?cent(val('jaTem')):0;if(j>tem){dizer('Suas reservas somam '+M(tem)+'.');return false}pl.inicial={v:cent(val('inicial')),n:str('paraQue')};if(!P())pl.jaTem=j})
  }
  if(n===4){
   const a=dividas(),tinha=pl.atraso?(P()?atrasoFalta():pl.atraso.v):0
   const f=passo(4,'Tem alguma conta atrasada?',escolha('atrasada',['Não','Sim'],pl.atraso&&tinha?1:P()||pl.caras?0:-1)+'<div id="quantoAtraso"></div><h3>Alguma dívida cobra juro alto?</h3><small>Cheque especial, fatura que não foi paga inteira e empréstimo pessoal costumam ser as mais caras.</small>'+(a.length?a.map((d,i)=>marca('cara'+i,d.n,d.v,pl.caras?.includes(d.id))).join(''):'<p class="muted">Você não tem dívida anotada.</p>')+'<div id="maiorJuro"></div><p class="info" id="cuidado" hidden></p>'+small('Registrar outra dívida','Plano.outraDivida()')+'<p></p>','Ver meu plano',()=>{
    const i=marcado('atrasada');if(i<0){dizer('Diga se tem conta atrasada.');return false}
    const v=i?cent(val('atraso')):0;if(!v)delete pl.atraso;else if(!(tinha&&v===tinha))pl.atraso={id:unique(),v}
    const ids=quais().map(d=>d.id),pri=$('#primeira')?a[+$('#primeira').value]?.id:ids[0];pl.caras=ids.sort((x,y)=>(y===pri)-(x===pri))
    if(!P()){pl.parte=80;pl.moves??=[];pl.caixas=[{id:'emergencia',k:'emergencia',n:'Reserva de emergência',v:0,ini:pl.jaTem||0}];delete pl.passo;delete pl.jaTem}})
   const quais=()=>a.filter((_,i)=>$('#cara'+i).checked)
   const ver=()=>{const on=marcado('atrasada')===1,q=quais(),falta=pl.inicial.v-(P()?saldo('emergencia'):pl.jaTem||0);if(on!==!!$('#atraso'))$('#quantoAtraso').innerHTML=on?valor('Quanto está atrasado, somando tudo? (R$)','atraso',tinha?num(tinha):'',true,.01)+'<small>O plano cuida disso antes de qualquer outra coisa.</small><p></p>':''
    if(q.length<2)$('#maiorJuro').innerHTML='';else if($('#maiorJuro').dataset.q!==q.map(d=>d.id).join()||!$('#primeira'))$('#maiorJuro').innerHTML=sel('Qual delas cobra o maior juro?','primeira',q.map(d=>'<option value="'+a.indexOf(d)+'" '+(d.id===pl.caras?.[0]?'selected':'')+'>'+esc(d.n)+'</option>').join(''));$('#maiorJuro').dataset.q=q.map(d=>d.id).join()
    $('#cuidado').hidden=!(q.length&&falta>essencial(pl.essencial));$('#cuidado').textContent='A dívida cara só começa a ser paga antes da hora depois da reserva inicial, e ainda faltam '+M(falta)+'. Se quiser, volte e escolha um valor menor.'}
   f.addEventListener('change',ver);ver()
  }
 }
 function respostas(){
  const pl=P();modal('Minhas respostas',linha('Essencial da casa, por mês',M(essencial()),'Plano.pergunta(1,1)')+linha('Meses de proteção',nMeses(pl.meses),'Plano.pergunta(2,1)')+linha('Reserva inicial',M(pl.inicial.v),'Plano.pergunta(3,1)')+linha('Atraso e dívidas caras',(atrasoFalta()?M(atrasoFalta()):pl.caras.length?pl.caras.length+(pl.caras.length>1?' dívidas':' dívida'):'nenhuma'),'Plano.pergunta(4,1)')+linha('Parte da sobra para guardar',pl.parte+'%','Plano.parte()')+linha('Movimentos do plano',pl.moves.filter(temNome).length,'Plano.movimentos()')+'<p></p>'+btn('Desligar o plano','Plano.desligar()','link wide'))
 }
 function desligar(ok){
  if(!ok)return modal('Desligar o plano?','<p>Suas respostas e caixinhas saem da tela. Suas reservas, despesas e o saldo da conta ficam como estão.</p>'+actions(btn('Cancelar','dialog.close()'),btn('Desligar o plano','Plano.desligar(1)','dark')))
  state.plan={v:1,moves:P().moves.map(({id,d,v,g})=>({id,d,v,g})).filter(x=>x.v)};go(8)
 }
 // janelas
 function deOndeVem(){
  const e=estado(),c=e.c,cartao=Math.max(c.cartao[month]||0,c.faturaCostume),s=R.sobra(c,month),antes=monthShift(month,-1),ligadas=new Set(P().moves.map(x=>x.i).filter(Boolean)),de=x=>x[8]||{}
  const gastou=S(state.items.filter(x=>x[2]===6&&x[3].startsWith(antes)&&x[5]!==cc&&!x[6]&&!isOpeningBalance(x[4])&&!['settled','from','bill','buy'].some(k=>de(x)[k])&&!ligadas.has(de(x).id)).map(x=>cent(x[1]))),av=R.aviso(c,month,gastou)
  modal('De onde vem este número',guardarPrevisto()+linha('Renda prevista',M(c.renda),'forecastList(5)')+linha('Gastos previstos','− '+M(c.gastos),'forecastList(6)')+linha('Cartão de '+mesCurto(month),'− '+M(cartao),'Plano.fatura()')+row('Parcelas de '+mesCurto(month),'− '+M(R.parcelasDoMes(c,month)))+row('<b>Sobra do mês</b>',(s<0?'− ':'')+M(Math.abs(s)))+(e.n.estado==='ok'?linha('Guardar '+P().parte+'% da sobra',M(Math.floor(s*P().parte/10000)*100),'Plano.parte()')+(e.n.guardar>Math.floor(s*P().parte/10000)*100?'<small>As contas do ano têm data e pediram mais: o número subiu para '+M(e.n.guardar)+'.</small>':'<small>Os outros '+M(e.n.livre)+' ficam livres, para o mês não apertar.</small>'):'')+'<p></p>'+(av?'<p class="info">Em '+mesCurto(antes)+' você gastou '+M(gastou-c.gastos)+' a mais do que o previsto. Se '+mesCurto(month)+' for igual, '+(av.estado==='ok'?'daria para guardar '+M(av.guardar)+'.':'não vai sobrar para guardar.')+'</p>':'')+btn('Rever meus gastos previstos','forecastList(6)','dark wide')+btn('Ver as fontes','Plano.fontes()','link wide'))
 }
 const fontes=()=>modal('De onde vêm as sugestões',row('80% da sobra','escolha deste aplicativo')+'<small>Nenhum guia oficial que lemos dá uma porcentagem. Você pode mudar.</small>'+row('3 ou 6 meses','curso deste aplicativo')+'<small>Curso Reserva de emergência, em Aprender.</small>'+row('6 a 12 meses','guia da CVM')+'<small>Guia de Planejamento Financeiro, da Comissão de Valores Mobiliários, que fiscaliza os investimentos no Brasil (2014).</small>')
 function parte(){const s=Math.max(0,R.sobra(conta(),month));modal('Quanto da sobra guardar?','<small>O que não for guardado fica livre no mês.</small><div class="escolha">'+[10,20,30,40,50,60,70,80,90,100].map(p=>'<button type="button" aria-pressed="'+(p===P().parte)+'" onclick="state.plan.parte='+p+';go(8)">'+p+'% · '+M(Math.floor(s*p/10000)*100)+(p===80?' · sugestão':'')+'</button>').join('')+'</div>')}
 function fatura(){janela('Cartão de crédito','<p>Quanto costuma vir na fatura, fora as compras parceladas?</p>'+valor('Valor por mês (R$)','fat',num(costume()))+'<small>O plano usa o maior entre este valor e o que você já anotou no cartão. Anotar uma compra nunca faz o número subir.</small>'+erro+envia('Salvar'),()=>{state.plan.fatura=cent(val('fat'));go(8)})}
 function degraus(){
  const e=estado(),d=R.degrau(e.hoje,month).n,pl=P(),c=n=>n<d?'ok':n===d?'now':'',aqui=n=>n===d?'Você está aqui · ':'',aulas={1:['custo-dividas',2],2:['qual-pagar',1],3:['qual-pagar',2],4:['reserva',1],5:['investir',0]},x=n=>n===d?small('Entender este degrau',"Plano.aula('"+aulas[n][0]+"',"+aulas[n][1]+")"):'',r=e.hoje.reserva,q=!e.temCara&&d<5&&e.n.estado==='ok'?fica(e):null,dv=faltaCaras(e)
  modal('Os cinco degraus',deg(1,c(1),'Contas em dia',atrasoFalta()?aqui(1)+'Faltam '+M(atrasoFalta()):d===1?aqui(1)+'O dinheiro do mês ainda não dá.':'Nada atrasado, e o dinheiro do mês dá.',x(1))+deg(2,c(2),'Reserva inicial',(d===2?aqui(2)+M(r)+' de '+M(pl.inicial.v):'Você escolheu '+M(pl.inicial.v))+(pl.inicial.n?': '+min1(esc(pl.inicial.n)):'')+'.',(d===2?bar(r,pl.inicial.v):'')+x(2))+deg(3,c(3),'Dívidas caras',dv?aqui(3)+'Faltam '+M(dv)+'.':'Nenhuma dívida marcada com juro alto.',x(3))+deg(4,c(4),'Reserva completa',(d===4?aqui(4):'')+(d>4?M(e.meta)+' guardados.':M(r)+' de '+M(e.meta)+'.'),(d===4?bar(r,e.meta)+small('Ver a conta','Plano.completa()'):'')+x(4))+deg(5,c(5),'Planos',d===5?'Você está aqui. O dinheiro vai para o que você escolher.':q?'Começam em '+mes(monthShift(q,1))+', quando a reserva fica pronta.':'Começam quando a reserva ficar pronta.',x(5))+'<p class="info">Você guarda para as contas do ano em qualquer degrau, porque elas têm data.</p>')
 }
 function completa(){
  const e=estado(),q=e.temCara?null:fica(e),parc=e.meta-P().meses*essencial(),fim=Object.keys(e.c.parcelas).sort().filter(m=>m<monthShift(month,P().meses)).at(-1),depois=fim&&monthShift(fim,1),r=e.hoje.reserva
  modal('Reserva completa','<div class="summary">'+M(e.meta)+'</div>'+bar(r,e.meta)+row('Já tenho',M(r))+row('Falta',M(Math.max(0,e.meta-r)))+(q?row('Fica pronta em',monthName(q)):'')+'<h3 style="margin-top:18px">A conta</h3>'+linha(nMeses(P().meses)+' do essencial',M(P().meses*essencial()),'Plano.pergunta(2,1)')+(parc?row('Parcelas'+(fim?' até '+mes(fim):''),M(parc)):'')+row('<b>Meta de hoje</b>',M(e.meta))+(parc&&depois?'<p class="info">A meta diminui a cada mês de parcela que passa. Em '+mes(depois)+' ela será '+M(R.metaCompleta(e.c,depois))+'.</p>':''))
 }
 // para onde vai cada real guardado: contas do ano, reserva de emergência, caixinhas livres; o resto fica fora
 function dividir(v,e){
  const p={},por=(id,q)=>{q=Math.min(v,Math.max(0,q));if(q){p[id]=(p[id]||0)+q;v-=q}};for(const x of e.alvo)por(x.id,x.falta)
  por('emergencia',Math.max(e.meta,P().inicial.v)-e.hoje.reserva);for(const c of livres())por(c.id,c.v-saldo(c.id));return p
 }
 function guardar(){
  const e=estado(),sugere=Math.min(e.guardavel,Math.max(0,e.resta)),caixas=[{id:'ano',n:'Contas do ano'},...P().caixas.filter(c=>c.k==='emergencia'||c.k==='livre')],temAno=deAno().length;let manual=false
  const junta=p=>({ano:S(deAno().map(x=>p[x.id]||0)),...Object.fromEntries(caixas.slice(1).map(c=>[c.id,p[c.id]||0]))})
  const f=janela('Já guardei',valor('Quanto você guardou? (R$)','guardei',sugere?num(sugere):'',true,.01)+dia('Em que dia?','quando')+catReserva('Onde o dinheiro ficou?',ultimo())+'<h3 style="margin-top:18px">Para quais caixinhas</h3><div id="divisao"></div><button type="button" class="link" id="mudar">Mudar a divisão</button><p class="info">O valor sai do saldo da conta e entra nas suas reservas. Não conta como gasto.</p>'+erro+envia('Confirmar'),()=>{
   const v=cent(val('guardei')),nome=escolhida(),conta=accountMonths().at(-1)?.closing||0;let p=dividir(v,e)
   if(v>(e.n.guardar||0)&&v>conta&&f.dataset.ok!==String(v)){f.dataset.ok=v;return dizer('Pelo que está anotado, o saldo da conta é '+M(conta)+'. Se o valor é esse mesmo, toque em Confirmar de novo.')}
   if(!state.reserves.groups.some(g=>g.name===nome)&&reserveTaken(nome))return dizer('Escolha outro nome para a categoria.')
   if(manual){const q=Object.fromEntries(caixas.filter(c=>$('#d-'+c.id)).map(c=>[c.id,cent(val('d-'+c.id)||0)]));if(S(Object.values(q))>v)return dizer('A divisão passa do valor guardado.');p={};for(const c of caixas.slice(1))if(q[c.id])p[c.id]=q[c.id]
    if(q.ano){const a=deAno().map(x=>({...x,tem:saldo(x.id)})),rep=R.repartir(R.virar(a,month),q.ano,month);for(const x of rep.ano){const d=x.tem-R.virar(a,month).find(y=>y.id===x.id).tem;if(d)p[x.id]=d}}}
   mexer(nome,v);P().moves.push({id:unique(),d:str('quando'),v,g:nome,p});go(8)})
  nameField($('#onde'),'Nova categoria')
  const ver=()=>{if(manual)return;const v=cent(val('guardei')||0),p=junta(dividir(v,e)),f2=v-S(Object.values(p));$('#divisao').innerHTML=caixas.filter(c=>p[c.id]).map(c=>row(esc(c.n),M(p[c.id]))).join('')+(f2?row('Fora das caixinhas',M(f2)):'')||'<p class="muted">Digite o valor para ver a divisão.</p>'}
  $('#guardei').addEventListener('input',ver);ver()
  $('#mudar').onclick=()=>{const p=junta(dividir(cent(val('guardei')||0),e));manual=true;$('#mudar').hidden=true;$('#divisao').innerHTML=caixas.filter(c=>c.id!=='ano'||temAno).map(c=>valor(esc(c.n)+' (R$)','d-'+c.id,num(p[c.id]||0),false)).join('')+'<small>O que você não puser em nenhuma fica em "Fora das caixinhas".</small>'}
 }
 function desfazer(id){
  const x=P().moves.find(y=>y.id===id),g=state.reserves.groups.find(y=>y.name===x.g)
  if(x.de&&P().moves.some(y=>y!==x&&y.de?.[0]===x.de[0]&&y.de[1]>x.de[1]))return modal('Desfaça antes o mais novo','<p>Esta conta do ano já foi paga outra vez depois. Desfaça primeiro o pagamento mais novo.</p>'+wide('Entendi','dialog.close()'))
  const volta=x.de&&P().caixas.find(y=>y.id===x.de[0]&&y.fim&&y.saiu==null),depois=fora()-x.v+S(vivas().map(y=>x.p?.[y.id]||0))-(volta?saldo(volta.id)-(x.p?.[volta.id]||0):0)
  if(fora()>=0&&depois<0)return modal('Não dá para desfazer','<p>Parte deste dinheiro já foi para outra caixinha. Desfaça isso primeiro.</p>'+wide('Entendi','dialog.close()'))
  if(x.v>=0&&((g?.cents||0)<x.v||Object.entries(x.p||{}).some(([k,v])=>P().caixas.some(c=>c.id===k)&&saldo(k)<v)))return modal('Não dá para desfazer','<p>Este dinheiro já foi usado.</p>'+wide('Entendi','dialog.close()'))
  if(x.v)mexer(x.g,-x.v);if(x.i)state.items=state.items.filter(y=>y[8]?.id!==x.i);if(x.de){const c=P().caixas.find(y=>y.id===x.de[0]);if(c&&c.saiu==null){c.vence=x.de[1];delete c.fim}}
  P().moves=P().moves.filter(y=>y!==x);go(8)
 }
 const gasto=(nome,v,d,cat)=>{const id=unique();state.items.push([nome,v/100,6,d,cat,'Pix',null,null,{id}]);return id}
 const comGasto=f=>{const c=$('#reg'),ver=()=>{$('#catGasto').closest('label').hidden=!c.checked;$('#catGasto').required=c.checked};c.addEventListener('change',ver);ver();return f}
 function usar(){
  const e=estado(),tem=e.hoje.reserva,cats=state.reserves.groups.filter(g=>g.cents>0)
  if(!cats.length)return modal('Precisei usar a reserva','<p>Suas reservas não têm saldo anotado.</p>'+wide('Ver Minhas reservas','go(9)'))
  const f=janela('Precisei usar a reserva','<p>Foi para isso que você guardou.</p>'+valor('Quanto você usou? (R$)','usei','',true,.01)+texto('Para quê?','motivo','','Ex.: conserto da geladeira',true)+dia('Em que dia?','quando')+'<label>De onde saiu?<select required id="onde">'+opts(cats.map(g=>g.name),ultimo())+'</select></label><label class="marca"><input type="checkbox" id="reg" checked><span>Registrar também em Minhas despesas</span></label>'+catGasto()+'<p class="info" id="efeito">Sua reserva de emergência tem '+M(tem)+'.</p>'+erro+envia('Confirmar'),()=>{
   const v=cent(val('usei')),g=str('onde'),lim=state.reserves.groups.find(x=>x.name===g).cents;if(v>tem)return dizer('Sua reserva de emergência tem '+M(tem)+'.');if(v>lim)return dizer(g+' tem '+M(lim)+'. Escolha outro lugar ou um valor menor.')
   const i=$('#reg').checked?gasto(str('motivo'),v,str('quando'),str('catGasto')):undefined;mexer(g,-v);P().moves.push({id:unique(),d:str('quando'),v:-v,g,p:{emergencia:-v},n:str('motivo'),i});go(8)})
  comGasto(f);const q0=e.temCara||e.n.estado!=='ok'?null:fica(e)
  $('#usei').addEventListener('input',()=>{const v=cent(val('usei')||0);if(!v||v>tem)return $('#efeito').textContent='Sua reserva de emergência tem '+M(tem)+'.';const q1=q0&&R.pronta({...e.daqui,reserva:e.daqui.reserva-v},month);$('#efeito').textContent='A reserva passa de '+M(tem)+' para '+M(tem-v)+'.'+(q1?' Seguindo o plano, ela fica completa em '+mes(q1)+(q1===q0?', como antes.':', e não em '+mes(q0)+'.'):'')})
 }
 function pagarAtraso(){
  const tem=atrasoFalta();comGasto(janela('Já paguei uma parte',row('Está atrasado',M(tem))+valor('Quanto você pagou? (R$)','paguei',num(Math.min(tem,estado().d.atraso.falta||tem)),true,.01)+dia('Em que dia?','quando')+'<label class="marca"><input type="checkbox" id="reg" checked><span>Registrar também em Minhas despesas</span></label>'+catGasto('Contas da casa')+'<small>Se você já anotou este pagamento, desmarque para não contar duas vezes.</small><p></p>'+erro+envia('Confirmar'),()=>{
   const a=cent(val('paguei'));if(a>tem)return dizer('O que está atrasado soma '+M(tem)+'.');const i=$('#reg').checked?gasto('Conta atrasada',a,str('quando'),str('catGasto')):undefined;P().moves.push({id:unique(),d:str('quando'),v:0,a,q:P().atraso.id,i});go(8)}))
 }
 const pagarAntes=()=>{go(7);scrollTo(0,0)}
 // contas do ano e caixinhas
 const um=(id,tem)=>{const x=R.virar([{...caixa(id),tem}],month)[0];return x}
 function contas(){
  const a=deAno();modal('Contas do ano','<small>O que vence uma vez por ano e costuma apertar o mês.</small>'+a.map(c=>{const x=um(c.id,saldo(c.id)),ini=um(c.id,comeco(c.id,1));return '<div class="receipt"><div class="row"><span><b>'+esc(c.n)+'</b><small>Vence em '+monthName(x.vence)+' · '+M(Math.round(R.contaDoAno(ini,month)))+' por mês</small></span><strong>'+M(c.v)+'</strong></div>'+bar(x.tem,x.v)+'<small>'+M(x.tem)+' guardados</small><div class="quick">'+small('Editar',"Plano.incluir('"+c.id+"')")+'</div></div>'}).join('')+(a.length?row('Para guardar por mês',M(porMes())):'')+btn('Incluir conta do ano','Plano.incluir()','gold wide',6))
 }
 function incluir(id){
  const c=id&&caixa(id),ms=Array.from({length:13},(_,i)=>monthShift(month,i)),vence=c?.vence||''
  const f=janela(c?'Editar conta do ano':'Incluir conta do ano',texto('Nome','nome',c?.n,'Ex.: seguro do carro',true)+(c?'':'<div class="quick">'+['IPVA','IPTU','Material escolar','Seguro','Natal'].map(t=>'<button type="button" onclick="$(\'#nome\').value=this.textContent">'+t+'</button>').join('')+'</div>')+valor('Valor (R$)','quanto',c?num(c.v):'',true,.01)+'<label>Mês em que vence<select required id="vence">'+(c?'':'<option value="">Escolha o mês</option>')+(c&&!ms.includes(vence)?[vence,...ms]:ms).map(m=>opt(m,mai1(monthName(m)),vence)).join('')+'</select></label>'+'<label class="marca"><input type="checkbox" id="todo" '+(c&&!c.todo?'':'checked')+'><span>Vence todo ano</span></label><small>Não inclua aqui o que já está em gastos previstos, para não contar duas vezes.</small><p></p>'+erro+envia('Salvar')+(c?'<button type="button" class="link wide" onclick="Plano.excluir(\''+id+'\')">Excluir</button>':''),()=>{
   const n=str('nome'),dados={n,v:cent(val('quanto')),vence:str('vence'),todo:$('#todo').checked};if(P().caixas.some(x=>x.id!==id&&!x.fim&&x.n.toLocaleLowerCase()===n.toLocaleLowerCase()))return dizer('Você já tem uma caixinha com esse nome.')
   if(f.dataset.ok!==n&&state.forecast.some(x=>x.k===6&&[x.cat,rootOf(x.cat)].some(y=>y.toLocaleLowerCase()===n.toLocaleLowerCase()))){f.dataset.ok=n;return dizer(n+' já está em gastos previstos. Para não contar duas vezes, tire de um dos dois. Se são contas diferentes, toque em Salvar de novo.')}
   if(c)Object.assign(c,dados);else P().caixas.push({id:unique(),k:'ano',ini:0,...dados});save();render();contas()})
 }
 function pagarConta(id){
  const c=caixa(id),tem=saldo(id),cats=state.reserves.groups.filter(g=>g.cents>0);janela('Já paguei: '+esc(c.n),valor('Quanto você pagou? (R$)','paguei',num(c.v),true,.01)+dia('Em que dia?','quando')+catGasto()+(tem&&cats.length?'<label>De qual reserva saiu?<select required id="onde">'+opts(cats.map(g=>g.name),ultimo())+'</select></label>':'')+'<p class="info">'+(tem?'Da caixinha saem até '+M(Math.min(tem,c.v))+'. Se você pagou mais, a diferença sai do saldo da conta. Se pagou menos, o resto fica para a próxima.':'Esta caixinha está vazia. O pagamento sai todo do saldo da conta.')+'</p>'+erro+envia('Confirmar'),()=>{
   const v=cent(val('paguei')),g=$('#onde')?.value,usa=g?Math.min(v,tem,c.v):0;if(usa>(state.reserves.groups.find(x=>x.name===g)?.cents||0))return dizer(g+' não tem esse saldo. Escolha outra reserva.')
   const i=gasto(c.n,v,str('quando'),str('catGasto'));if(usa)mexer(g,-usa);P().moves.push({id:unique(),d:str('quando'),v:-usa,g:usa?g:'',p:usa?{[id]:-usa}:{},n:c.n,i,a:v-usa||undefined,de:[id,c.vence,c.v]});if(c.todo)c.vence=monthShift(c.vence,12);else c.fim=true;go(8)})
 }
 function caixinha(id){
  const c=id&&caixa(id);janela(c?'Editar caixinha':'Criar caixinha',texto('Nome','nome',c?.n,'Ex.: viagem, curso, entrada da casa',true)+valor('Quanto você quer juntar? (R$)','quanto',c?num(c.v):'',true,.01)+(c?'':'<small>Ela nasce vazia. Enche quando a sua reserva estiver completa, ou quando você puser dinheiro nela.</small><p></p>')+erro+envia('Salvar')+(c?'<button type="button" class="link wide" onclick="Plano.excluir(\''+id+'\')">Excluir</button>':''),()=>{const n=str('nome');if(P().caixas.some(x=>x.id!==id&&!x.fim&&x.n.toLocaleLowerCase()===n.toLocaleLowerCase()))return dizer('Você já tem uma caixinha com esse nome.');const d={n,v:cent(val('quanto'))};if(c)Object.assign(c,d);else P().caixas.push({id:unique(),k:'livre',ini:0,...d});go(page)})
 }
 function excluir(id,ok){
  const c=caixa(id);if(!ok)return modal('Excluir '+esc(c.n)+'?','<p>'+(saldo(id)?M(saldo(id))+' vão para "Fora das caixinhas". O total das suas reservas continua igual.':'Esta caixinha está vazia.')+'</p>'+actions(btn('Cancelar','dialog.close()'),btn('Excluir',"Plano.excluir('"+id+"',1)",'dark')))
  if(c.k==='ano'&&P().moves.some(x=>desteMes(x)&&(x.p?.[id]||x.de?.[0]===id))){const q=estado().alvo.find(x=>x.id===id)?.v||0;c.fim=true;c.saiu=Math.floor(q/100)*100}
  else{P().caixas=P().caixas.filter(x=>x!==c);for(const x of P().moves)if(x.p)delete x.p[id]}
  go(page)
 }
 function distribuir(){const a=P().caixas.filter(c=>!c.fim),f=fora();janela('Para qual caixinha?',row('Fora das caixinhas',M(f))+sel('Caixinha','qual',a.map(c=>opt(c.id,esc(c.n),'')).join(''))+valor('Quanto? (R$)','quanto',num(f),true,.01)+erro+envia('Confirmar'),()=>{const v=cent(val('quanto'));if(v>f)return dizer('Fora das caixinhas há '+M(f)+'.');const c=caixa(str('qual')),cabe=Math.max(0,c.v-saldo(c.id));if(c.k==='ano'&&v>cabe)return dizer(cabe?'Para '+c.n+', faltam '+M(cabe)+'.':c.n+' já tem o que precisa.');P().moves.push({id:unique(),d:today,v:0,g:'',p:{[str('qual')]:v}});go(page)})}
 function ajustar(id){const falta=-fora(),v=Math.min(falta,saldo(id));P().moves.push({id:unique(),d:today,v:0,g:'',p:{[id]:-v}});go(page)}
 const aula=(k,l)=>{const c=freeCourses.findIndex(t=>t.id===k||t.key===k||t.slug===k);if(c<0)return go(3);openLesson(c,l)}
 function caixinhas(){
  const e=estado(),a=deAno(),f=fora(),anoTem=S(a.map(x=>saldo(x.id))),anoV=S(a.map(x=>x.v))
  return card(head('Minhas caixinhas')+'<small>Para que serve cada parte do que você guardou.</small>'+row('Reserva de emergência',M(saldo('emergencia')))+bar(saldo('emergencia'),Math.max(e.meta,P().inicial.v))+(a.length?linha('Contas do ano',M(anoTem),'Plano.contas()')+bar(anoTem,anoV):'')+livres().map(c=>linha(esc(c.n)+'<small> · de '+M(c.v)+'</small>',M(saldo(c.id)),"Plano.caixinha('"+c.id+"')")+bar(saldo(c.id),c.v)).join('')+(f>0?linha('Fora das caixinhas',M(f),'Plano.distribuir()'):row('Fora das caixinhas',M(f)))+actions(btn('Criar caixinha','Plano.caixinha()','dark',6),small('Ver no Meu plano','go(8)')))
 }
 function noInicio(){
  if(!P())return '';const e=estado(),n=e.n,b=small('Ver meu plano ›','go(8)'),so=soGuardar(e)
  if(n.estado!=='ok')return '<section class="card goal"><div class="row"><div><small>Meu plano</small><h2 style="font-size:17px">'+(n.estado==='sem sobra'?'Neste mês, organizar primeiro':'Falta pouco para o seu número')+'</h2></div>'+b+'</div></section>'
  return '<section class="card goal"><div class="row"><div><small>'+(so?'Para guardar em ':'Seu plano para ')+mesCurto(month)+'</small><h2>'+M(n.guardar)+'</h2></div>'+b+'</div>'+(e.feito?bar(e.contado,n.guardar)+'<small>'+andou(e)+'</small>':'')+'</section>'
 }
 const guardadoEm=m=>S((state.plan?.moves||[]).filter(x=>x.d.startsWith(m)).map(x=>x.v||0))
 return {P,abas,convite,tela,pergunta,respostas,desligar,deOndeVem,fontes,parte,fatura,degraus,completa,guardar,desfazer,usar,pagarAtraso,pagarAntes,contas,incluir,pagarConta,caixinha,excluir,distribuir,ajustar,aula,caixinhas,movimentos,venceAgora,noInicio,guardadoEm,estado,marcar,
  aba:i=>{aba=i;go(8)},qual:()=>aba,por:i=>{aba=i},agoraNao:()=>{state.plan={...state.plan,v:1,nao:true};go(8)},outraDivida:()=>{go(7);newDebt()}}
})()
// as telas do app que mudam, uma a uma
const antes={planPage,reservesPage,content,go,accountMonths,balanceView,forecastSave}
planPage=()=>Plano.P()?Plano.abas()+(Plano.qual()?antes.planPage():Plano.tela()):state.plan?.nao?antes.planPage():antes.planPage().replace('<div class="grid"><div>',()=>'<div class="grid"><div>'+Plano.convite())
go=(n,back)=>{if((n===8||n===10)&&page!==8)Plano.por(page===2||page===3?1:0);return antes.go(n,back)}
forecastSave=k=>{antes.forecastSave(k);if(!Plano.P()&&state.plan?.passo===1&&k===6&&state.out)Plano.pergunta(1)}
content=()=>{const h=antes.content();return page?h:h.replace('<h2>Minha vida financeira</h2>',x=>Plano.noInicio()+x)}
reservesPage=()=>{
 const t=document.createElement('template');t.innerHTML=antes.reservesPage();const meta=[...t.content.querySelectorAll('section')].find(s=>s.querySelector('h2')?.textContent==='Meta de reserva'),monta=btn('Montar meu plano',"state.plan?.nao&&delete state.plan.nao;Plano.pergunta(state.plan?.passo||1)",'gold wide')
 if(Plano.P())meta.outerHTML=Plano.caixinhas()
 else if(state.reserves.goal==null||!state.reserves.goal)meta.outerHTML=card(head('Quanto ter guardado?')+'<small>Monte o seu plano e veja quanto guardar por mês, ou escolha só uma meta.</small><p></p>'+monta+btn('Incluir meta','editReserveGoal()','link wide'))
 else meta.insertAdjacentHTML('beforeend','<p></p>'+monta)
 return t.innerHTML
}
editReserveGoal=()=>{
 modal('Meta de reserva','<form>'+input('Quanto você quer ter guardado? (R$)','reserveGoal',state.reserves.goal>0?state.reserves.goal/100:'',.01)+gold('Salvar meta','')+'</form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();state.reserves.goal=Math.round(val('reserveGoal')*100);saveReserves()}
}
// guardar sai do saldo da conta, sem virar despesa
accountMonths=()=>{let carry=0;const a=antes.accountMonths(),tem=new Set(a.map(b=>b.key));for(const m of new Set((state.plan?.moves||[]).map(x=>x.d.slice(0,7))))if(!tem.has(m)&&m<=month)a.push({key:m,opening:0,manual:false,income:0,expenses:0,items:[],net:0});a.sort((x,y)=>x.key.localeCompare(y.key));for(const b of a){b.saved=Plano.guardadoEm(b.key);carry=b.closing=(b.manual?b.net:carry+b.net)-b.saved}return a}
balanceView=r=>{const h=antes.balanceView(r),s=h.match(/Resultado do mês · ([^<]*)</)?.[1],b=r.find(x=>monthName(x.key)===s);return b?.saved?h.replace('<details>',row(b.saved>0?'Guardado nas reservas':'Tirado das reservas',money(Math.abs(b.saved)/100))+'<details>'):h}
document.head.insertAdjacentHTML('beforeend','<style>'+`.deg{display:grid;grid-template-columns:34px 1fr;gap:12px;padding:13px 0;border-top:1px solid #d9cdb9}.deg:first-of-type{border-top:0}.deg>i{font:700 15px system-ui;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#ede5d6;color:#12253c}.deg.ok>i{background:#d3eadc;color:#174d3e}.deg.now>i{background:#12253c;color:#e6bc67}.deg b{display:block}.deg progress{margin:8px 0 2px}.deg .link{display:flex;padding:6px 0 0;justify-content:start}
.conta{display:grid;grid-template-columns:52px 1fr 52px;gap:10px;align-items:center;text-align:center;margin:10px 0}.conta button{min-height:48px;font-size:22px;background:#ede5d6}.conta b{font:700 24px Georgia}
.escolha{display:grid;gap:8px;margin:10px 0 18px}.escolha button{background:#ede5d6!important;justify-content:start;text-align:left;min-height:48px}.escolha button[aria-pressed=true]{background:#12253c!important;color:#f9f3e6}
.marca{display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid #d9cdb9;margin:0;font-weight:500}.marca input{width:22px;height:22px;margin:0;accent-color:#b27d28;flex:none}.marca span{flex:1}.marca strong{font-size:15px}label[hidden]{display:none!important}
.receipt .row>button.dark{padding:11px 14px;font-size:13px}.hero .link{color:#f6e6c6!important;padding:12px 0 0;width:100%}.hero progress{margin:4px 0 8px}.hero .line small{line-height:1.3}dialog h3{font:700 19px/1.3 Georgia;margin:2px 0 8px}dialog .passo{margin-bottom:6px}#erroPlano:empty{display:none}#erroPlano{color:#9b2c1f;font-weight:600}`+'</style>')
