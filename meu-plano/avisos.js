// Aviso de conta a vencer e entrada por digital ou rosto. Só existem no app de celular e tablet; no navegador nada disto aparece.
// A página calcula as contas e escreve os avisos; o aparelho agenda, mostra e pede a digital. A escolha é de cada aparelho:
// nada daqui vai para a conta nem para o servidor.
// Pedidos (campo `do`): estado, avisar, convidado, trava, ajustes e sair. Toda resposta é o estado do aparelho:
// {days:0|1|3, permission:'sim'|'nao'|'perguntar', invited, list, lock, secure, method, tapped}
const device=(()=>{
 const apple=window.webkit?.messageHandlers?.aparelho,android=window.MMApp?.ask&&window.MMApp
 if(apple)return (what,more)=>apple.postMessage({do:what,...more})
 if(!android)return null
 const waiting=new Map();let n=0
 window.aparelhoRespondeu=(id,state)=>{waiting.get(id)?.(state);waiting.delete(id)}
 return (what,more)=>new Promise(ok=>{waiting.set(++n,ok);android.ask(n,JSON.stringify({do:what,...more}))})
})()
let phone=null
const tell=async(what,more)=>{const s=await device(what,more);phone={...s,list:JSON.parse(s.list||'[]')}}

// O que vence de `date` em diante, na ordem. A fatura junta as compras do mesmo cartão no mesmo dia.
// No próprio dia a conta já entrou em Despesas (postDue), e é de lá que ela vem.
function dueList(){
 const bills=new Map(),cardName=x=>state.bills.find(b=>b.id===meta(x).bill)?.card||x[7]
 const put=(card,date,v)=>{const key=card+'|'+date,b=bills.get(key)||{n:'Fatura do '+card,card,date,v:0};b.v=round(b.v+v);bills.set(key,b)}
 const now=state.items.filter(x=>x[2]===6&&cashDate(x)===today),debts=[]
 for(const x of now){if(x[5]===cc){if(cardAt(cardName(x)))put(cardName(x),today,x[1])}else if(x[6]||meta(x).from)debts.push({n:x[0].replace(/^Pagamento · /,''),date:today,v:x[1]})}
 for(const o of openCardItems(''))put(o.card,o.date,o.x[1])
 for(const o of openDebtItems(''))debts.push({n:o.n+(o.part?' · '+o.part:''),date:o.date,v:o.v})
 return [...bills.values(),...debts].filter(o=>o.v>0).sort((a,b)=>a.date.localeCompare(b.date))
}
const daysTo=(date,from)=>{const n=distance(date,from);return n===0?'hoje':n===1?'amanhã':'em '+n+' dias'}

// Um aviso por dia de vencimento, de manhã, `days` dias antes; conta que já está mais perto avisa na manhã seguinte.
// Sem nome nem valor: a tela bloqueada qualquer pessoa vê, e a Apple não aceita dado financeiro em aviso.
// O iPhone guarda até 64 avisos por app; a agenda se refaz a cada mudança, então os 60 primeiros bastam.
// A manhã é a do lugar em que o aparelho está: é ele que mostra o aviso às 9 horas.
const nextMorning=()=>{const d=new Date(nowMs());return plusDays(d.toLocaleDateString('sv-SE'),d.getHours()<9?0:1)}
function notices(days){
 const first=nextMorning(),count=new Map(),list=[]
 for(const o of dueList())if(o.date>today)count.set(o.date,(count.get(o.date)||0)+1)
 for(const [due,n] of count){
  // este vencimento já foi avisado: fica como está, para não avisar de novo
  const told=phone.list.find(a=>a.due===due&&a.n>=n&&a.at<first)
  if(told){list.push(told);continue}
  const wanted=plusDays(due,-days),at=wanted<first?first:wanted
  if(at>=due)continue
  list.push({due,at,n,title:(n>1?n+' contas a pagar vencem ':'Uma conta a pagar vence ')+daysTo(due,at),text:n>1?'Toque para ver quais são.':'Toque para ver qual é.'})
 }
 return list.sort((a,b)=>a.at.localeCompare(b.at)).slice(0,60)
}
const noticesSend=(days,more)=>tell('avisar',{days,list:JSON.stringify(days?notices(days):[]),...more})

// Chamada sempre que a tela se redesenha: refaz a agenda se algo mudou e, uma vez em cada aparelho, faz o convite.
// Vale também na tela que pergunta o nome: conta nova num aparelho que tinha avisos de outra não herda a agenda.
let deviceStarted=false,deviceClock,dueKnown=null
function deviceCheck(){
 if(!device)return
 if(!deviceStarted){deviceStarted=true;deviceBack();return}
 clearTimeout(deviceClock);deviceClock=setTimeout(async()=>{
  if(!phone)return
  const n=dueList().filter(o=>o.date>today).length,grew=dueKnown!==null&&n>dueKnown
  dueKnown=n
  if(phone.days){if(!same(notices(phone.days),phone.list))await noticesSend(phone.days)}
  else if(n&&(grew||page===1)&&!phone.invited&&phone.permission!=='nao'&&!dialog.open){invite();await tell('convidado')}
 },400)
}
// O aparelho chama ao voltar para o app e quando a pessoa toca num aviso.
async function deviceBack(){
 await tell('estado')
 const date=phone.tapped,wait=$('#deviceWait')
 if(wait&&dialog.open)wait.dataset.wait==='lock'?openLock():openNotices()
 if(date){if(dialog.open)dialog.addEventListener('close',()=>showDue(date),{once:true});else showDue(date)}
 deviceCheck()
}
window.aparelhoVoltou=()=>{if(deviceStarted)deviceBack()}

function showDue(date){
 if(!state.name)return
 newDay()
 const list=dueList().filter(o=>o.date===date);if(!list.length)return
 const m=date.slice(0,7),card=list.some(o=>o.card),debt=list.some(o=>!o.card)
 modal((list.length>1?'Vencem ':'Vence ')+daysTo(date,today),
  list.map(o=>row(esc(o.n)+'<small> · vence em '+isoDay(o.date)+'</small>',money(o.v))).join('')+'<p>Se você já pagou no banco, é só fechar esta janela.</p>'+
  '<div class="stack">'+(card?wide('Ver em Meus cartões',"selectedCard='';cardMonth('"+m+"')"):'')+(debt?date>today?wide('Ver em Minhas dívidas','go(7)'):wide('Ver em Minhas despesas','go(6)'):'')+'</div>')
}

const deviceOn=t=>'<p style="padding:12px 14px;margin:0 0 14px;background:#e0ecdf;color:#21462d;border-radius:12px;font-weight:600">'+t+'</p>'
const deviceNote=t=>'<small style="display:block;margin:6px 0 4px">'+t+'</small>'
// Mudança nos ajustes do aparelho: ao voltar, a janela se refaz.
const toSettings=(where,text)=>'<div id="deviceWait" data-wait="'+(where==='bloqueio'?'lock':'notices')+'">'+text.map(t=>'<p>'+t+'</p>').join('')+gold('Abrir os ajustes',"device('ajustes',{where:'"+where+"'})")+'</div>'
const deviceButtons=()=>device?wide('Avisos de vencimento','openNotices()')+wide(lockTitle(),'openLock()'):''

async function openNotices(){
 await tell('estado')
 const title='Avisos de vencimento',on=phone.days>0
 if(phone.permission==='nao')return modal(title,toSettings('avisos',['Os avisos do Moeda e Milagre estão desligados nos ajustes deste aparelho.','Toque no botão, ligue as notificações e volte para cá.']))
 const next=on&&notices(phone.days).find(a=>a.at>=nextMorning())
 const when=sel('Quando avisar','when',opt('1','1 dia antes',String(phone.days||1))+opt('3','3 dias antes',String(phone.days)))+deviceNote('O aviso costuma chegar de manhã, perto das 9 horas. Ele não mostra nome nem valor.')+'<p></p>'
 modal(title,on
  ?deviceOn('Avisos ligados neste aparelho')+row('Próximo aviso',next?new Date(next.at+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}).replace('-feira','')+', '+isoDay(next.at).slice(0,5):'nenhum por enquanto')+when+gold('Salvar','noticesSave()')+'<p></p>'+btn('Desligar avisos','noticesOff()','wide link')
  :'<p>O app avisa antes do vencimento de cada conta a pagar que você anotou com data: fatura do cartão, parcela ou dívida.</p>'+when+gold('Ligar avisos','noticesOn()'))
}
async function noticesOn(invited){
 await noticesSend(invited?1:val('when'),{ask:true})
 if(invited&&phone.permission!=='sim')dialog.close();else openNotices()
}
async function noticesSave(){await noticesSend(val('when'));dialog.close()}
async function noticesOff(){await noticesSend(0);dialog.close()}
function invite(){
 modal('Quer receber avisos?','<p>O app pode avisar um dia antes do vencimento das contas a pagar que você anotar. O aviso não mostra nome nem valor.</p>'+gold('Ligar avisos','noticesOn(true)')+'<p></p>'+btn('Agora não','dialog.close()','wide link')+deviceNote('Para mudar depois: Perfil, Avisos de vencimento.'))
}

// O iPhone diz o nome do método que ele tem (a Apple pede o nome certo); no Android vale a frase geral.
const lockTitle=()=>'Abrir com '+(phone?.method||'digital ou rosto')
async function openLock(){
 await tell('estado')
 const title=lockTitle(),name=phone.method,what=name?'o '+name:'a sua digital ou o seu rosto'
 if(phone.lock)return modal(title,deviceOn('Ligado neste aparelho')+'<p>O app pede '+what+' toda vez que for aberto.</p>'+wide('Desligar','lockSet(false)'))
 if(!phone.secure)return modal(title,toSettings('bloqueio',['Este aparelho ainda não tem bloqueio de tela.','Crie um nos ajustes do aparelho e volte para cá.']))
 const stays={'Face ID':'O seu rosto fica','Touch ID':'A sua digital fica'}[name]||'A sua digital e o seu rosto ficam'
 modal(title,'<p>O app passa a pedir '+what+(name?'':', o que o seu aparelho aceitar,')+' toda vez que for aberto.</p><p>Se não reconhecer, use o mesmo código '+(name?'':'ou desenho ')+'que desbloqueia o aparelho.</p>'+deviceNote(stays+' só no aparelho. Para desligar, volte aqui quando quiser.')+'<p></p>'+gold('Ligar','lockSet(true)'))
}
async function lockSet(on){
 await tell('trava',{on})
 if(!on)dialog.close();else if(phone.lock)openLock()
}
