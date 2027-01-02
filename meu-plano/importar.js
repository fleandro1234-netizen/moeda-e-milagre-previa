// Importar a fatura do cartão em PDF. O arquivo é aberto e lido no aparelho (fatura.js): nem o PDF nem a senha dele saem daqui.
// A pessoa confere a lista e só então as compras entram, todas presas à fatura (state.bills) no dia do vencimento.
// Excluir a fatura, em Detalhes da fatura, desfaz a importação inteira.
// A conferência ocupa a tela toda (theme.css). Fechada no meio, ela espera na memória até a pessoa continuar ou escolher outro arquivo.
const pdfFolder='/pdfjs-5.4.530/',pdfLimit={size:20e6,pages:80,buys:600,wait:45e3}
let pdfLib,pdfTry=0,invoice=null,invoiceRun=0
// A biblioteca é grande e só é buscada quando a pessoa escolhe um arquivo.
// Falhou por falta de internet: o iPhone guarda a falha do endereço até a página reabrir, então a nova tentativa usa outro.
const pdfAgain=()=>{pdfLib=null;pdfTry++}
function loadPdf(){
 const at=pdfTry?'?'+pdfTry:''
 return pdfLib??=import(pdfFolder+'pdf.min.mjs'+at).then(lib=>{lib.GlobalWorkerOptions.workerSrc=pdfFolder+'pdf.worker.min.mjs'+at;return lib}).catch(e=>{pdfAgain();throw e})
}
const invoiceSay=t=>{const e=$('#notice');if(e&&e.textContent!==t)e.textContent=t}
function importInvoice(){
 const kept=invoice;invoiceRun++
 let bytes=null
 modal('Importar fatura',(kept?'<div class="info">Você começou a conferir uma fatura e ainda não registrou. As suas escolhas continuam aqui.'+btn('Continuar a conferência','checkInvoice(true)','dark wide')+'</div>':'')+'<p>Escolha a fatura do cartão em PDF. O aplicativo lê no seu aparelho, mostra a lista para você conferir e só depois registra.</p><p class="muted">Para ter o PDF, abra a fatura no aplicativo ou no site do banco e escolha baixar, salvar ou compartilhar.</p><form><label class="filePick"><span>Escolher a fatura em PDF</span><input id="invoiceFile" type="file" accept="application/pdf"></label><small id="invoiceGiven"></small>'+
  '<div id="invoiceLock" hidden><label>Senha do PDF<input id="invoiceKey" type="password" autocomplete="off" maxlength="60"></label><small>Muitos bancos usam os primeiros números do CPF. A senha não é guardada nem enviada.</small>'+gold('Abrir fatura','')+'</div><p id="notice" role="status"></p></form>')
 const open=async()=>{const r=await readInvoice(bytes,$('#invoiceKey').value);if(r)checkInvoice()}
 // o mesmo arquivo pode ser escolhido de novo, depois de um aviso de internet, por exemplo
 $('#invoiceFile').onclick=e=>{e.target.value=''}
 $('#invoiceFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  $('.filePick').classList.add('chosen');$('.filePick span').textContent='Escolher outro arquivo';$('#invoiceGiven').textContent='Arquivo: '+f.name
  bytes=null;$('#invoiceLock').hidden=true;$('#invoiceKey').value=''
  if(f.size>pdfLimit.size)return invoiceSay('Este arquivo é grande demais para uma fatura. Confira se é o PDF certo.')
  let all;try{all=new Uint8Array(await f.arrayBuffer())}catch{return invoiceSay('Não consegui abrir este arquivo. Escolha de novo.')}
  // a janela pode ter sido fechada, ou outro arquivo escolhido, enquanto este era aberto
  if(!dialog.open||!e.target.isConnected||e.target.files[0]!==f)return
  bytes=all;open()
 }
 $('dialog form').onsubmit=e=>{e.preventDefault();if(bytes)open()}
}
const invoiceErrors={image:'Esta fatura é uma imagem e não tem texto para ler. Baixe o PDF original no aplicativo ou no site do banco.',empty:'Não encontrei compras neste arquivo. Confira se é a fatura do cartão.',long:'Este arquivo tem páginas demais para uma fatura. Confira se é o PDF certo.',many:'Esta fatura tem mais de '+pdfLimit.buys+' compras, e o aplicativo não consegue importar tantas de uma vez.'}
async function readInvoice(bytes,key){
 // se a pessoa fechar a janela ou escolher outro arquivo, esta leitura não vale mais
 const run=++invoiceRun,stale=()=>run!==invoiceRun||!dialog.open||!$('#invoiceFile')
 invoiceSay('Lendo a fatura…')
 let task,timer
 try{
  const lib=await loadPdf();if(stale())return
  // só o texto interessa: nada de formulário, programa ou letra que venha dentro do arquivo
  task=lib.getDocument({data:bytes.slice(),password:key||undefined,isEvalSupported:false,enableXfa:false,disableFontFace:true,useSystemFonts:false,verbosity:0})
  const pages=await Promise.race([invoicePages(task),new Promise((_,no)=>{timer=setTimeout(()=>no(Error('tempo')),pdfLimit.wait)})])
  if(stale())return
  const r=pages.error?pages:readStatement(pages,'',today)
  const wrong=r.error||r.buys.length>pdfLimit.buys&&'many'
  if(wrong){invoiceSay(invoiceErrors[wrong]);return}
  return invoice={...r,pages}
 }catch(e){
  if(/worker/i.test(e?.message))pdfAgain()
  if(stale())return
  if(e?.name==='PasswordException'){$('#invoiceLock').hidden=false;$('#invoiceKey').value='';$('#invoiceKey').focus();invoiceSay(key?'Senha incorreta. Confira e tente de novo.':'Esta fatura pede senha.')}
  else if(e?.message==='tempo')invoiceSay('A leitura demorou demais neste aparelho. Feche outros aplicativos e tente de novo.')
  else invoiceSay(pdfLib?'Não consegui abrir este arquivo. Confira se é um PDF.':e instanceof SyntaxError?'Este aparelho é antigo demais para ler PDF. Atualize o sistema dele ou importe a fatura em outro aparelho, na mesma conta.':'Não consegui carregar o leitor de PDF. Confira a internet e tente de novo.')
 }finally{clearTimeout(timer);task?.destroy().catch(()=>{})}
}
async function invoicePages(task){
 const doc=await task.promise,pages=[];if(doc.numPages>pdfLimit.pages)return {error:'long'}
 for(let i=1;i<=doc.numPages;i++){
  const text=await(await doc.getPage(i)).getTextContent()
  pages.push(statementItems(text.items))}
 return pages
}
// Lojas que aparecem em fatura e o palpite de Registrar despesa não conhece. Sem palpite, a pessoa escolhe: nada cai em Outros sem querer.
const invoiceKinds=[[/posto|shell|ipiranga|petrobras|\bale\b|estacion|pedagio|concession|nutag|sem parar|veloe|conectcar|\b99 ?(app|pop|taxi)?\b|metro\b|bilhete|oficina|pneu/,'Transporte'],[/drogasil|raia|pacheco|pague menos|farma|medic|clinica|odonto|dentista|laborator|hospital|otica/,'Saúde'],[/padaria|panificadora|pizza|lanche|esfiha|pastel|temaki|hamburg|burgu?er|mc ?donald|frango ?assado|\brest\b|\bbk\b|outback|sushi|churrasc|cantina|cafe\b|cafeteria|sorvet|gelat|bacio di latte|acai|rappi|restaur/,'Restaurantes'],[/super ?merc|\bsuperm|hortifruti|sacolao|emporio|mercearia|minuto pa\b|acougue|extra\b|atacadao|pao de acucar|sonda|dia\b.*merc|hiper/,'Mercado'],[/apple\.com|icloud|google ?\*? ?one|openai|chatgpt|anthropic|microsoft|adobe|canva\b|dropbox/,'Assinaturas'],[/netflix|spotify|disney|prime ?video|amazon ?prime|hbo|globoplay|youtube|deezer|ingresso|teatro|hotel|pousada|airbnb|decolar|steam|playstation/,'Lazer'],[/starlink|enel|sabesp|comgas|cpfl|light\b|vivo\b|claro\b|\btim\b|\boi\b|net servicos|telefon/,'Contas da casa'],[/condominio|leroy|telhanorte|construc|\bmoveis|tok ?stok|madeira/,'Moradia'],[/faculdade|universidade|colegio|livraria|kalunga|udemy|hotmart|alura|papelaria/,'Educação'],[/boticario|natura\b|sephora|barbear|cabele|cosmetic|perfum|manicure/,'Beleza'],[/igreja|dizimo|oferta|doacao/,'Generosidade'],[/calcad|tenis\b|netshoes/,'Sapato'],[/vestuario|hering|marisa|pernambucanas|shein/,'Roupa'],[/^iof\b|juros|multa|encargo|rotativo/,'Dívidas']]
function invoiceGuess(name){
 const known=c=>c&&c!=='Outros'&&categoryDestination(6,c)||'',own=state.rules['@'+merchant(name)]
 // Mercado Livre e Mercado Pago vendem de tudo e não são supermercado: vale só o que vier escrito além deles
 const shop=merchant(name).replace(/mercado ?(livre|pago)|mercadol\w*|^mercado ?\*/g,' ').trim()
 return own&&categoryDestination(6,own)||known(guess(shop))||known(invoiceKinds.find(([r])=>r.test(shop))?.[1])
}
// Fatura do mesmo cartão com vencimento igual ou quase: o banco empurra o dia quando cai em feriado ou fim de semana.
const invoiceNear=(b,card,due)=>b.card===card&&distance(b.date,due)<=7
const invoiceBill=(card,due)=>state.bills.find(b=>b.card===card&&b.date===due)||state.bills.find(b=>invoiceNear(b,card,due))
// A divisão em parcelas deixa centavos de diferença entre a primeira e as outras.
const invoiceClose=(a,x)=>Math.abs(Math.round(a[1]*100)-x.v)<=(x.count?Math.max(5,x.count):0)
const invoiceCalled=(a,x)=>merchant(a[0])===merchant(x.name)
// O que a pessoa já anotou neste cartão. Cada lançamento vale por uma compra só: duas compras iguais no mesmo dia continuam duas.
function invoiceTwins(buys,card,due){
 const billOf=a=>state.bills.find(b=>b.id===meta(a).bill),found=new Map(),used=new Set()
 const free=state.items.filter(a=>a[2]===6&&a[5]===cc&&!a[6]&&!isOpeningBalance(a[4])&&(!a[7]||a[7]===card)&&(!billOf(a)||invoiceNear(billOf(a),card,due)))
 const part=(a,x)=>x.count?a[8].part===x.part&&a[8].count===x.count:!a[8].buy
 const tests=[
  (a,x)=>part(a,x)&&invoiceClose(a,x)&&invoiceCalled(a,x)&&(x.count||distance(a[3],x.day)<=3),
  (a,x)=>part(a,x)&&invoiceClose(a,x)&&(x.count||distance(a[3],x.day)<=3),
  // já entrou por esta fatura e mudou de valor: devolução descontada ou acerto da pessoa
  (a,x)=>(x.count||a[3]===x.day)&&!!billOf(a)&&part(a,x)&&invoiceCalled(a,x)]
 for(const ok of tests)buys.forEach((x,i)=>{
  if(found.has(i))return
  const a=free.filter(a=>!used.has(a)&&ok(a,x)).sort((a,b)=>distance(a[3],x.day)-distance(b[3],x.day))[0]
  if(a){found.set(i,a);used.add(a)}})
 return found
}
// Cartão em que esta mesma fatura já entrou: duas compras ou mais, e pelo menos metade delas, na fatura do mesmo vencimento.
function invoiceHome(buys,due){
 for(const c of state.cards){
  const n=[...invoiceTwins(buys,c.n,due)].filter(([i,a])=>a[7]===c.n&&meta(a).bill&&invoiceCalled(a,buys[i])).length
  if(n>1&&n*2>=buys.length)return c.n}
 return ''
}
// A data da compra parcelada: a parcela desta fatura cai no mês do vencimento e as seguintes nos meses seguintes.
function invoiceDay(x,card,due){
 const at=d=>dueFor(d,card,x.part).slice(0,7),months=(a,b)=>(+a.slice(0,4)-b.slice(0,4))*12+(+a.slice(5,7)-b.slice(5,7)),gap=months(due,at(x.day))
 for(const k of [gap,gap-1,gap+1]){const d=plusMonths(x.day,k);if(at(d)===due.slice(0,7))return d}
 return monthShift(due.slice(0,7),1-x.part-(card.due<=card.close?1:0))+'-01'
}
// A mesma compra parcelada já veio pela fatura de outro mês: as parcelas dela, para entrarem só as que faltam.
function invoiceSeries(x,card,due){
 const groups=new Map()
 for(const a of state.items)if(a[2]===6&&a[5]===cc&&a[7]===card&&a[8]?.buy&&a[8].count===x.count&&invoiceCalled(a,x)&&invoiceClose(a,x)&&cashDate(a).startsWith(monthShift(due.slice(0,7),a[8].part-x.part)))groups.set(a[8].buy,[...groups.get(a[8].buy)||[],a])
 return [...groups.values()].find(g=>!g.some(a=>a[8].part===x.part))
}
// A devolução desconta da compra da mesma loja, até o valor dela acabar; sem uma, a pessoa escolhe de qual descontar.
function invoiceReturn(back,buys,left){
 const word=s=>merchant(s).replace(/\b(estorno|devolucao|reembolso|cancelamento|volta|de|compra|parcela|credito)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim(),name=word(back.name)
 const fits=buys.map((x,i)=>[x,i]).filter(([x,i])=>left[i]>=back.v&&name.length>2&&(word(x.name).startsWith(name)||name.startsWith(word(x.name))&&word(x.name).length>2))
 const at=(fits.find(([x,i])=>left[i]===back.v)||fits[0])?.[1]??-1;if(at>=0)left[at]-=back.v
 return at
}
// Cartão escolhido. Apelido de um cartão excluído é o mesmo cartão, com as compras dele.
const invoiceCard=()=>$('#invoiceCard')?str('invoiceCard'):'+'
const invoiceOld=()=>invoiceCard()==='+'&&str('invoiceNick')&&state.cards.find(c=>c.archived&&merchant(c.n)===merchant(str('invoiceNick')))||null
const invoiceName=()=>invoiceCard()==='+'?invoiceOld()?.n||'':invoiceCard()
const invoiceOn=i=>invoice.on[i]??!invoice.twins.has(i)
// O que vai acontecer ao registrar: compras novas, as que já estavam anotadas e como a fatura fica. Valores em centavos.
function invoicePlan(){
 const r=invoice,net=r.buys.map(x=>x.v),hit=new Set(),taken=[],kept=[];let over=false
 r.back.forEach((b,j)=>{const i=r.cut[j];if(i<0)return;if(net[i]<b.v)over=true;net[i]=Math.max(0,net[i]-b.v);hit.add(i)})
 const name=invoiceName(),b=name&&str('invoiceDate')&&invoiceBill(name,str('invoiceDate'))||null
 r.buys.forEach((x,i)=>{
  const a=r.twins.get(i)
  if(invoiceOn(i)){if(net[i])taken.push(i);return}
  if(!a)return
  // a compra que a pessoa dividiu em categorias fica com o valor dela
  const now=Math.round(a[1]*100),v=!meta(a).parts&&(hit.has(i)||a[8].buy)?net[i]:now
  kept.push({a,v,changed:v!==now||!b||a[8].bill!==b.id||b.date!==str('invoiceDate')})})
 const own=new Set(kept.map(k=>k.a)),rest=b?billItems(b).filter(a=>!own.has(a)):[],other=Math.round(sum(rest)*100),total=other+kept.reduce((s,k)=>s+k.v,0)+taken.reduce((s,i)=>s+net[i],0)
 return {net,over,taken,kept,other,total,bill:b,changed:kept.filter(k=>k.changed)}
}
function checkInvoice(again=false){
 const r=invoice,names=cardList()
 if(!again){
  const day=+r.due.slice(-2),same=state.cards.filter(c=>!c.archived&&c.due===day),home=r.due?invoiceHome(r.buys,r.due):''
  const left=r.buys.map(x=>x.v)
  Object.assign(r,{on:[],made:[],extra:[],open:{},cats:r.buys.map(x=>invoiceGuess(x.name)),cut:r.back.map(b=>invoiceReturn(b,r.buys,left)),twins:new Map(),
   form:{invoiceCard:names.includes(home)?home:home||!names.length?'+':same.length===1?same[0].n:'',invoiceNick:home||(r.bank&&!state.cards.some(c=>!c.archived&&merchant(c.n)===merchant(r.bank))?r.bank:''),invoiceShut:r.close||'',invoiceDue:day||'',invoiceDate:r.due}})
 }
 // devolução sem compra certa vem antes da lista, porque espera uma escolha; a que já achou a compra vem depois
 const early=r.cut.some(i=>i<0),backs='<div id="invoiceReturns"></div>',f=r.form;if(f.invoiceCard!=='+'&&!names.includes(f.invoiceCard))f.invoiceCard=names.length?'':'+'
 modal('Confira a fatura','<form novalidate class="invoicePage"><section class="card invoiceTop"><p class="info" id="invoiceSaid"></p>'+
  (names.length?sel('Cartão','invoiceCard',opt('','Escolha o cartão',f.invoiceCard)+opts(names,f.invoiceCard)+opt('+','Cadastrar outro cartão',f.invoiceCard)):'')+
  '<div id="invoiceNew"><label>Apelido do cartão<input id="invoiceNick" maxlength="36" placeholder="Ex.: Cartão azul" value="'+esc(f.invoiceNick)+'"></label><div class="two">'+[['invoiceShut','Dia em que fecha'],['invoiceDue','Dia em que vence']].map(([id,t])=>'<label>'+t+'<input id="'+id+'" type="number" inputmode="numeric" min="1" max="31" value="'+esc(f[id])+'"></label>').join('')+'</div>'+(looseItems().length?'<small>As compras no crédito que você já anotou sem cartão passam para este.</small>':'')+'</div>'+
  '<p class="info" id="invoiceWarn" hidden></p><label>Vencimento desta fatura<input id="invoiceDate" type="date" min="2000-01-01" max="2200-12-31" value="'+esc(f.invoiceDate)+'"></label></section>'+
  (early?backs:'')+'<div id="invoiceBody"></div>'+(early?'':backs)+'<div id="invoiceSide"></div><div class="invoiceFoot"><p id="notice" role="alert"></p><small id="invoiceSum"></small>'+gold('Registrar','')+'</div></form>')
 drawInvoice();$('#movementTitle').focus()
 // o botão voltar do aparelho fecha só a conferência, sem sair de Meus cartões
 if(!history.state?.sheet)history.pushState({p:page,sheet:true},'')
 const form=$('dialog form');form.addEventListener('change',e=>changeInvoice(e.target))
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('#invoiceMore')&&e.target.tagName==='INPUT'){e.preventDefault();moreInvoice()}})
 form.onsubmit=e=>{e.preventDefault();saveInvoice()}
}
// As escolhas da pessoa moram em invoice, e não nos campos: a lista se refaz quando muda o cartão ou a data, e nada do que ela marcou se perde.
function changeInvoice(e){
 const r=invoice,d=e.dataset||{}
 // os campos da compra que faltou só valem no botão Acrescentar
 if(e.closest('#invoiceMore'))return
 if(e.id in r.form)r.form[e.id]=e.value
 if(e.id==='invoiceCard'||e.id==='invoiceNick')return drawInvoice()
 if(e.id==='invoiceDate'){
  if(!e.value||!e.checkValidity())return
  // sem o ano na fatura, a data de cada compra depende do vencimento
  const again=readStatement(r.pages,e.value,today);if(again.buys?.length===r.buys.length-r.extra.length)Object.assign(r,{buys:[...again.buys,...r.extra],back:again.back,out:again.out,due:again.due})
  return drawInvoice()
 }
 if(d.row)r.on[+d.row]=e.checked
 if(d.back){r.cut[+d.back]=Number(e.value);drawInvoice();return $('#invoiceBack'+d.back).focus()}
 if(d.cat&&e.value==='+')return makeInvoiceCategory(e)
 if(d.cat)sortInvoice(+d.cat,e.value)
 if(e.id==='invoiceAll'&&e.value)r.buys.forEach((x,i)=>{if(invoiceOn(i)&&!r.cats[i])putInvoice(i,e.value)})
 countInvoice()
}
const putInvoice=(i,v)=>{invoice.cats[i]=v;const e=$('#invoiceCat'+i);if(e)e.value=v}
// a mesma loja duas vezes na fatura: escolher uma vez basta
function sortInvoice(i,v){
 const r=invoice;putInvoice(i,v)
 if(v)r.buys.forEach((x,j)=>{if(!r.cats[j]&&merchant(x.name)===merchant(r.buys[i].name))putInvoice(j,v)})
}
// Categoria nova ali mesmo: o nome entra em todas as listas desta conferência e só é gravado ao registrar.
function makeInvoiceCategory(select){
 const i=+select.dataset.cat,make=document.createElement('div');select.value=invoice.cats[i];make.className='invoiceMake'
 make.innerHTML='<input maxlength="36" enterkeyhint="done" placeholder="Nome da nova categoria" aria-label="Nome da nova categoria"><button type="button" class="dark">Criar</button>'
 const box=make.firstChild;let over=false
 // ao tocar em Criar o campo também avisa a mudança: vale a primeira
 const done=()=>{
  if(over)return;const n=cleanName(box.value)
  if(!n){if(box.value.trim())invoiceSay('Escolha outro nome, sem usar › ou +.');box.focus();return}
  over=true;const name=sameName(invoiceCats(),n)||n;if(!invoiceCats().includes(name))invoice.made.push(name)
  sortInvoice(i,name);drawInvoice();const e=$('#invoiceCat'+i);e.closest('details')?.setAttribute('open','');e.focus()}
 box.addEventListener('change',e=>{e.stopPropagation();if(box.value.trim())done()})
 box.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();done()}})
 make.lastChild.onclick=done
 select.closest('.invoiceLine').querySelector('.invoiceMake')?.remove();select.parentNode.after(make);box.focus()
}
// Compra que a leitura não pegou: entra na lista como as outras, e a soma é refeita.
function moreInvoice(){
 const r=invoice,name=str('invoiceMoreName').slice(0,60),v=Math.round(val('invoiceMoreValue')*100),day=str('invoiceMoreDay'),stop=(t,id)=>{invoiceSay(t);$('#'+id).focus()}
 if(!name)return stop('Escreva o nome da compra que faltou.','invoiceMoreName')
 if(!(v>0&&v<1e9))return stop('Informe o valor da compra que faltou.','invoiceMoreValue')
 if(!day||!$('#invoiceMoreDay').checkValidity())return stop('Informe o dia da compra que faltou.','invoiceMoreDay')
 const x={day,name,v};r.extra.push(x);r.buys.push(x);r.cats.push(invoiceGuess(name));r.sum+=v;r.match=r.sum===r.total;r.open.more=false;$('#invoiceMore').remove()
 drawInvoice();const e=$('#invoiceCat'+(r.buys.length-1));e.closest('details')?.setAttribute('open','');e.focus()
}
const invoiceCats=()=>roots().filter(c=>!isOpeningBalance(c)).flatMap(c=>[c,...childrenOf(c)]).concat(invoice.made)
const invoiceWhy={payment:'pagamento ou saldo da fatura anterior',next:'parcela de outro mês, o aplicativo já calcula',label:'linha de resumo da fatura'}
function drawInvoice(){
 const r=invoice,due=str('invoiceDate'),before=r.twins;
 // o que está aberto e o que foi digitado em Acrescentar continuam como estão
 for(const d of document.querySelectorAll('#invoiceBody [data-open]'))r.open[d.dataset.open]=d.open
 const typed=[...document.querySelectorAll('#invoiceMore input')].map(e=>[e.id,e.value]);$('#invoiceNew').hidden=invoiceCard()!=='+'
 r.twins=due?invoiceTwins(r.buys,invoiceName(),due):new Map();r.home=due?invoiceHome(r.buys,due):''
 // compra que só agora se mostrou já registrada volta a ficar desmarcada, para não entrar em dobro
 for(const i of r.twins.keys())if(!before.has(i))r.on[i]=undefined
 $('#invoiceSaid').innerHTML=r.match?'<b>A leitura bate com a fatura: '+money(r.total/100)+'.</b>':r.total==null?'<b>Não achei o total nesta fatura.</b> Confira a lista com atenção.':'<b>A fatura diz '+money(r.total/100)+' e a leitura deu '+money(r.sum/100)+'.</b> '+(r.sum<r.total?'Falta '+money((r.total-r.sum)/100)+': no fim da lista dá para acrescentar o que faltou.':'Sobra '+money((r.sum-r.total)/100)+': desmarque o que não é desta fatura.')
 const list=invoiceCats(),pick=v=>opt('','Categoria',v)+opts([...new Set([...list,...(v?[v]:[])])],v)+createCat(),net=invoicePlan().net
 const line=i=>{const x=r.buys[i]
  return '<div class="invoiceLine"><label><input type="checkbox" id="invoiceRow'+i+'" data-row="'+i+'"'+(invoiceOn(i)?' checked':'')+'><span><b>'+esc(x.name)+'</b><small>'+isoDay(x.day)+(x.count?' · parcela '+x.part+' de '+x.count:'')+'</small></span></label><div><strong>'+money(x.v/100)+'</strong>'+
   '<select id="invoiceCat'+i+'" data-cat="'+i+'" aria-label="Categoria de '+esc(x.name)+'">'+pick(r.cats[i])+'</select></div></div>'}
 const all=r.buys.map((x,i)=>i),known=all.filter(i=>r.twins.has(i)),fresh=all.filter(i=>!r.twins.has(i)&&net[i]),gone=all.filter(i=>!r.twins.has(i)&&!net[i]),blank=fresh.filter(i=>!r.cats[i]),ready=fresh.filter(i=>r.cats[i])
 // lista comprida que já está resolvida fica recolhida: a pessoa vai direto ao que falta
 const group=(key,title,a,more='')=>{if(!a.length)return '';const t=title+' ('+a.length+')',body=more+a.map(line).join('')
  return key&&a.length>15?'<details class="card" data-open="'+key+'"'+(r.open[key]?' open':'')+'><summary>'+t+'<small>'+money(a.reduce((s,i)=>s+r.buys[i].v,0)/100)+' · toque para ver uma a uma</small></summary>'+body+'</details>':card(head(t)+body)},n=r.buys.length
 $('#invoiceReturns').innerHTML=r.back.length?card(head('Dinheiro devolvido')+'<p class="muted">O banco já tirou este valor da fatura. Escolha de qual compra descontar; sem descontar, o total no aplicativo fica maior que o da fatura.</p>'+r.back.map((b,j)=>row('<b>'+esc(b.name)+'</b><small>'+isoDay(b.day)+'</small>',money(b.v/100))+'<label>Descontar de<select id="invoiceBack'+j+'" data-back="'+j+'">'+opt('-1','Não descontar',String(r.cut[j]))+r.buys.map((x,i)=>opt(String(i),money(x.v/100)+' · '+x.name,String(r.cut[j]))).join('')+'</select></label>').join('')+gone.map(i=>row('<b>'+esc(r.buys[i].name)+'</b><small>devolvida por inteiro, não entra nas despesas</small>',money(r.buys[i].v/100))).join('')):''
 $('#invoiceBody').innerHTML=tag(n>1?n+' compras encontradas':'1 compra encontrada')+
  group('','Falta escolher a categoria',blank,'<div id="invoiceMissing" hidden>'+sel('Usar a mesma categoria para todas','invoiceAll',opt('','Escolha a categoria','')+opts(list,''))+'</div>')+
  group('ready','Prontas para registrar',ready)+group('known','Já registradas',known,'<p class="muted">Estas já estão nas suas despesas e não entram de novo.</p>')+
  (r.match||r.total!=null&&r.sum>r.total?'':'<details class="card" id="invoiceMore" data-open="more"'+(r.open.more?' open':'')+'><summary>Acrescentar compra que faltou</summary><label>Nome da loja<input id="invoiceMoreName" maxlength="60"></label><div class="two"><label>Valor (R$)<input id="invoiceMoreValue" type="number" inputmode="decimal" min="0" max="9999999" step=".01"></label><label>Dia da compra<input id="invoiceMoreDay" type="date" min="2000-01-01" max="'+esc(due||'2200-12-31')+'"></label></div>'+btn('Acrescentar','moreInvoice()','dark wide').replace('<button','<button type="button"')+'</details>')
 $('#invoiceSide').innerHTML=r.out.length?'<details class="card"><summary>Ficaram de fora ('+r.out.length+')</summary>'+r.out.map(x=>row(esc(x.name)+'<small>'+invoiceWhy[x.why]+'</small>',money(x.v/100))).join('')+'</details>':''
 for(const [id,v] of typed){const e=$('#'+id);if(e)e.value=v}
 countInvoice()
}
function countInvoice(){
 const r=invoice,p=invoicePlan(),b=$('.invoiceFoot button'),n=p.taken.length,box=$('#invoiceMissing'),printed=r.total??null,loose=r.back.reduce((s,b,j)=>s+(r.cut[j]<0?b.v:0),0)
 b.textContent=n?'Registrar '+n+(n>1?' despesas':' despesa')+' · '+money(p.taken.reduce((s,i)=>s+p.net[i],0)/100):p.changed.length?'Atualizar a fatura':'Nada novo para registrar';b.disabled=!n&&!p.changed.length
 $('#invoiceSum').textContent='No aplicativo, esta fatura fica com '+money(p.total/100)+(printed==null?'.':printed===p.total?', igual ao total impresso.':loose&&p.total-loose===printed?'. Descontando '+money(loose/100)+' de dinheiro devolvido, bate com o total impresso: '+money(printed/100)+'.':'. O total impresso é '+money(printed/100)+'.')
 // dois cartões trocados misturam as faturas: o aviso fica junto do cartão, onde se conserta
 const lost=r.home&&r.home!==invoiceName(),mixed=!lost&&printed!=null&&p.other>0&&p.total-loose>printed,w=$('#invoiceWarn');w.hidden=!lost&&!mixed
 if(!w.hidden)w.innerHTML=lost?'Esta fatura já entrou no cartão <b>'+esc(r.home)+'</b>. Escolha esse cartão para nada entrar em dobro.':'Este cartão já tem <b>'+money(p.other/100)+'</b> em outras compras com este vencimento, e a soma passa do total impresso. Confira se o cartão é mesmo este.'
 const empty=p.taken.filter(i=>!r.cats[i]).length;if(box){const had=box.contains(document.activeElement);box.hidden=empty<2;if(had&&box.hidden)b.focus()}
 invoiceSay('')
 // com a letra do aparelho bem ampliada, a frase sai do rodapé fixo e fica logo acima dele
 const f=$('.invoiceFoot'),s=$('#invoiceSum');b.before(s);if(f.offsetHeight>innerHeight*.4)f.before(s)
}
function saveInvoice(){
 const r=invoice,due=str('invoiceDate'),{net,over,taken,kept,changed,total}=invoicePlan(),gap=r.total==null?0:r.total-total,stop=(t,id)=>{invoiceSay(t);const e=id&&$('#'+id);e?.closest('details')?.setAttribute('open','');e?.focus();e?.scrollIntoView({block:'center'})}
 if(!taken.length&&!changed.length)return
 if(!due||!$('#invoiceDate').checkValidity())return stop('Informe o dia em que esta fatura vence.','invoiceDate')
 if(!invoiceCard())return stop('Escolha o cartão desta fatura.','invoiceCard')
 if(r.home&&r.home!==invoiceName())return stop('Esta fatura já entrou no cartão '+r.home+'. Escolha esse cartão. Se ela entrou lá por engano, exclua a fatura de lá primeiro.',$('#invoiceCard')?'invoiceCard':'invoiceNick')
 if(over)return stop('A devolução é maior que a compra escolhida. Escolha outra compra ou Não descontar.','invoiceBack'+r.back.findIndex((b,j)=>r.cut[j]>=0&&!net[r.cut[j]]))
 const blank=taken.filter(i=>!r.cats[i]).sort((a,b)=>$('#invoiceCat'+a).compareDocumentPosition($('#invoiceCat'+b))&4?-1:1);if(blank.length)return stop(blank.length>1?'Escolha a categoria de '+blank.length+' compras.':'Escolha a categoria desta compra.','invoiceCat'+blank[0])
 let c=cardAt(invoiceName())
 if(invoiceCard()==='+'){
  const n=str('invoiceNick').replace(/\s+/g,' '),close=val('invoiceShut'),day=val('invoiceDue'),right=v=>Number.isInteger(v)&&v>=1&&v<=31,old=invoiceOld()
  if(!n)return stop('Dê um apelido ao cartão.','invoiceNick')
  if(n==='+'||!old&&state.cards.some(k=>merchant(k.n)===merchant(n)))return stop('Já existe um cartão com esse apelido. Escolha outro apelido ou o cartão da lista.','invoiceNick')
  if(!right(close))return stop('Informe o dia em que a fatura fecha. Ele está na fatura ou no aplicativo do banco.','invoiceShut')
  if(!right(day))return stop('Informe o dia em que a fatura vence.','invoiceDue')
  const loose=looseItems()
  // mudou o dia de um cartão que volta: o que já venceu fica onde estava, como em Editar cartão
  if(old&&(old.close!==close||old.due!==day))for(const v of cardInvoices().filter(v=>v.card===old.n&&v.date<=today))settleInvoice(v)
  if(old)c=old;else state.cards.push(c={id:unique(),n,sample:false})
  Object.assign(c,{close,due:day,archived:false});for(const x of loose)x[7]=c.n
 }
 let b=invoiceBill(c.n,due)
 if(!b)state.bills.push(b={id:unique(),card:c.n,date:due,total:0,paid:0,mode:paidBill})
 delete b.auto;if(b.date!==due){for(const d of state.plans.filter(d=>d.bill===b.id)){d.anchor=due;d.date=plusMonths(due,1)}b.date=due}
 // o que já estava anotado passa a fazer parte da fatura, com o valor que o banco cobrou; excluir a fatura não apaga essas
 const zero=[]
 for(const {a,v} of kept){if(meta(a).bill!==b.id)Object.assign(a[8],{bill:b.id,manual:true});a[7]=c.n;if(v)a[1]=v/100;else zero.push(a)}
 for(const i of taken){
  const x=r.buys[i],cat=r.cats[i],line=(day,v,m)=>[x.name,v/100,6,day,cat,cc,null,c.n,{id:unique(),...m}]
  addCategory(cat);if(invoiceGuess(x.name)!==cat)remember(x.name,cat)
  if(!x.count){state.items.push(line(x.day,net[i],{bill:b.id}));continue}
  const old=r.twins.has(i)?null:invoiceSeries(x,c.n,due),buy=old?old[0][8].buy:unique(),day=invoiceDay(x,c,due)
  for(let p=x.part;p<=x.count;p++)if(!old?.some(a=>a[8].part===p))state.items.push(line(day,p===x.part?net[i]:x.v,{buy,part:p,count:x.count,...(p===x.part?{bill:b.id}:{})}))
 }
 rebill()
 // compra já anotada que o banco devolveu inteira: sai da fatura e fica na Lixeira
 if(zero.length)binSave('Devolvida · '+zero[0][0],()=>{state.items=state.items.filter(a=>!zero.includes(a));rebill()})
 invoice=null;selectedCard='';invoicePeriod=period=due.slice(0,7);category=payment=''
 nextNote='<b>'+(taken.length>1?taken.length+' despesas registradas':taken.length?'1 despesa registrada':'Fatura atualizada')+'</b>'+(taken.length?' na fatura de '+isoDay(due)+'. Para desfazer tudo de uma vez, abra Detalhes da fatura e escolha Excluir fatura.':': vencimento em '+isoDay(due)+'.')+(gap?' O total impresso é '+money(r.total/100)+': '+(gap>0?'faltam ':'sobram ')+money(Math.abs(gap)/100)+' aqui.':'');go(12)
}
