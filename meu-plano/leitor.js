// Leitor de QR code e de código de barras em Registrar despesa.
// A leitura acontece no aparelho: a imagem não é gravada nem enviada, e o leitor não paga nada.
// Só o código do cupom fiscal emitido com internet vai ao servidor, que busca o total na Secretaria da Fazenda.
const plusDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)
const mod10=s=>{let t=0,w=2;for(const c of [...s].reverse()){const p=c*w;t+=p>9?p-9:p;w=3-w}return (10-t%10)%10}
const mod11=s=>{let t=0,w=2;for(const c of [...s].reverse()){t+=c*w;w=w===9?2:w+1}return 11-t%11}
const billKinds={1:'Prefeitura',2:'Conta de água',3:'Conta de luz ou gás',4:'Telefone ou internet',5:'Taxa ou imposto',7:'Multa de trânsito'}
// Campos do Pix: dois algarismos de nome, dois de tamanho e o conteúdo.
function pixFields(t){const f={};while(t.length>=4){const n=Number(t.slice(2,4));if(!Number.isInteger(n)||t.length<4+n)break;f[t.slice(0,2)]=t.slice(4,4+n);t=t.slice(4+n)}return f}
// Cupom fiscal: a chave tem 44 algarismos e o último confere os outros.
// Emitido sem internet, o código traz depois da chave: versão, ambiente, dia e valor.
// Emitido com internet, só a chave e a conferência: o código inteiro segue em `code`, para o servidor
// buscar o total, o dia e a loja na consulta pública da Secretaria da Fazenda.
function receipt(key,rest=[]){
 const d=mod11(key.slice(0,43));if(Number(key[43])!==(d>9?0:d))return null
 const when='20'+key.slice(2,4)+'-'+key.slice(4,6),offline=key[34]==='9'&&/^\d\d$/.test(rest[3])&&Number(rest[4])>0
 if(!/-(0[1-9]|1[0-2])$/.test(when))return null
 return {kind:'cupom',month:when,...(offline?{date:when+'-'+rest[3],v:Number(rest[4])}:rest.length>2?{code:[key,...rest.slice(1)].join('|')}:{})}
}
// O que cada código permite preencher. null: não é um código de despesa, ou foi lido pela metade.
function readCode(text,format=''){
 const t=text.trim()
 if(/^EAN|^UPC/.test(format))return {kind:'produto'}
 if(t.startsWith('000201')){const f=pixFields(t),v=Number(f[54]);return f[26]||f[59]?{kind:'pix',v:v>0?v:0,name:(f[59]||'').trim()}:null}
 const q=t.match(/[?&]p=(\d{44})((?:\||%7C).*)?$/i)||t.match(/[?&]chNFe=(\d{44})/i)
 if(q)return receipt(q[1],(q[2]||'').split(/\||%7C/i))
 if(!/^\d{44}$/.test(t))return null
 if(format!=='ITF')return receipt(t)
 if(t[0]==='8'){
  const rest=t.slice(0,3)+t.slice(4),d=mod11(rest)
  if(!'6789'.includes(t[2])||Number(t[3])!==('67'.includes(t[2])?mod10(rest):d>9?0:d))return null
  return {kind:'conta',v:'68'.includes(t[2])?Number(t.slice(4,15))/100:0,name:billKinds[t[1]]||'',home:'234'.includes(t[1])}
 }
 const d=mod11(t.slice(0,4)+t.slice(5));if(Number(t[4])!==(d>9?1:d))return null
 // O número de dias do vencimento recomeçou em 1000 no dia 22/02/2025: vale a data mais perto de hoje.
 const n=Number(t.slice(5,9)),far=x=>Math.abs(Date.parse(x)-Date.parse(today))
 const due=n>=1000?[plusDays('1997-10-07',n),plusDays('2025-02-22',n-1000)].sort((a,b)=>far(a)-far(b))[0]:''
 return {kind:'boleto',v:Number(t.slice(9,19))/100,due}
}
// só escreve quando o texto muda: o leitor de tela não repete o mesmo aviso a cada quadro
const readerSay=t=>{const e=$('#readerNote');if(e&&e.textContent!==t)e.textContent=t}
// `readerRun` conta as vezes em que o leitor abriu ou fechou: a foto e a câmera de uma vez anterior não valem mais
let readerStream=null,readerRun=0
function stopReader(){readerStream?.getTracks().forEach(t=>t.stop());readerStream=null}
dialog.addEventListener('close',stopReader)
addEventListener('pagehide',stopReader)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&readerStream)closeReader()})
let readerLib
function loadReader(){
 return readerLib??=new Promise((ok,fail)=>{
  const s=document.createElement('script');s.src='zxing.js';s.onload=ok;s.onerror=fail;document.body.append(s)
 }).then(()=>ZXingWASM.prepareZXingModule({overrides:{locateFile:()=>new URL('zxing.wasm',document.baseURI).href},fireImmediately:true})).catch(e=>{readerLib=null;throw e})
}
// O que foi lido e não é código de despesa vira aviso: QR code de outro assunto, barras de outro assunto (Code128)
// e barras do boleto lidas só em parte ou com algarismo trocado (ITF), o que acontece com o código torto ou cortado.
// `tilt`: a inclinação do QR code lido, que é a da folha, entre -45 e 45 graus (a biblioteca já lê as barras de pé).
const readerLines=['ITF','Code128']
async function decode(image,formats=['QRCode',...readerLines,'EAN13','EAN8','UPCA']){
 const read=await ZXingWASM.readBarcodes(image,{formats,tryHarder:true,maxNumberOfSymbols:4}),qr=read.find(r=>r.format.startsWith('QR'))
 const found=read.map(r=>readCode(r.text,r.format)||{kind:r.format.startsWith('QR')?'outro':r.format==='ITF'?'metade':'barras'})
 if(Number.isFinite(qr?.orientation))found.tilt=((qr.orientation+45)%90+90)%90-45
 return found
}
// A imagem vira pontos na tela de desenho: assim vale qualquer formato de foto que o aparelho abra.
// `turn`: graus de giro. Girado, o quadro pede uma tela maior para não perder os cantos; o que sobra fica branco.
const readerPen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
function pixels(source,w,h,turn=0){
 const cut=Math.min(1,2600/Math.max(w,h)),c=readerPen.canvas,a=turn*Math.PI/180,x=Math.abs(Math.cos(a)),y=Math.abs(Math.sin(a))
 w=Math.round(w*cut);h=Math.round(h*cut);c.width=Math.round(w*x+h*y);c.height=Math.round(w*y+h*x)
 if(turn){readerPen.fillStyle='#fff';readerPen.fillRect(0,0,c.width,c.height);readerPen.translate(c.width/2,c.height/2);readerPen.rotate(a);readerPen.translate(-w/2,-h/2)}
 readerPen.drawImage(source,0,0,w,h)
 return readerPen.getImageData(0,0,c.width,c.height)
}
// As barras do boleto só são lidas com até uns 7 graus de inclinação; o QR code, em qualquer posição.
// Medido em 30/12/2026: olhar o quadro girado de 10 em 10 graus, para os dois lados, lê qualquer inclinação
// das barras de altura inteira. Barras baixas (boleto cortado ou dobrado) só leem com até uns 3 graus: para
// elas a roda segue de 5 em 5. A quem passa de 45 graus a biblioteca já atende, porque lê as barras de pé.
const readerTurns=[10,-10,20,-20,30,-30,40,-40,5,-5,15,-15,25,-25,35,-35,45]
const readerHint='Aponte para o código. No boleto, deite o celular e encaixe as barras inteiras.'
const readerWarn={produto:'Código de produto não traz o preço. Use o boleto, o Pix ou o cupom fiscal.',outro:'Este QR code não é de Pix nem de cupom fiscal.',
 barras:'Este código de barras não é o de pagamento. No boleto e na conta, vale o de barras mais compridas; no cupom fiscal, o QR code.',metade:'Vi as barras, mas não inteiras. Alinhe o celular com o código e encaixe todas as barras.'}
const fills=c=>!readerWarn[c.kind],slip=c=>c.kind==='boleto'||c.kind==='conta'
// O quadro reto, com todos os códigos; e o girado, em que só as barras são procuradas e só vale o código inteiro.
const straight=async(source,w,h)=>decode(pixels(source,w,h))
const leaning=async(source,w,h,turn)=>(await decode(pixels(source,w,h,turn),readerLines)).filter(fills)
const readerBox=()=>btn('Ler QR code ou código de barras','openReader()','wide scan')+'<div id="reader" hidden><video id="readerVideo" playsinline muted aria-label="Imagem da câmera"></video><p id="readerNote" role="status"></p><label class="photo">Usar uma foto<input type="file" id="readerPhoto" accept="image/*"></label>'+btn('Cancelar','closeReader()','link wide')+'</div>'
function closeReader(){
 readerRun++;stopReader()
 if(!$('#reader'))return
 $('#reader').hidden=true;$('.scan').hidden=false;$('dialog form').hidden=false
}
// O código que não serve só avisa; os demais preenchem e fecham a câmera.
// Boleto ou conta com o QR code do Pix na mesma folha: vale o boleto. Se os valores não se contradizem, é uma
// cobrança só: o Pix dá o nome de quem recebe, e o valor quando o boleto não traz.
// `photo`: o aviso das barras lidas em parte muda, porque na foto não há celular para alinhar.
function useCodes(found,photo){
 const hits=found.filter(fills),bill=hits.find(slip),pix=hits.find(c=>c.kind==='pix'),one=bill&&pix&&(!bill.v||!pix.v||Math.abs(bill.v-pix.v)<.005)
 const hit=one?{...bill,v:bill.v||pix.v,name:bill.name||pix.name}:bill||hits[0]
 if(hit){globalThis.countUse?.('leitor:ok');closeReader();fillCode(hit);return true}
 if(found.length)readerSay(photo&&found[0].kind==='metade'?'Vi as barras, mas não inteiras. Tente outra foto, com o código inteiro e de frente.':readerWarn[found[0].kind])
 return false
}
async function openReader(){
 const box=$('#reader'),video=$('#readerVideo');if(!box||!box.hidden)return
 globalThis.countUse?.('leitor:aberto')
 box.hidden=false;$('.scan').hidden=true;$('dialog form').hidden=true;$('#codeNote').textContent=''
 video.hidden=true;readerSay('Abrindo a câmera…');dialog.scrollTop=0
 const run=++readerRun,open=()=>run===readerRun&&video.isConnected&&dialog.open&&!box.hidden
 // o aviso que a câmera pôs na tela, para ela mesma tirar quando o código sair do quadro; o da foto fica
 // `photos`: fotos em leitura. Enquanto houver, a câmera espera: não disputa o processador nem preenche por cima.
 let warned='',photos=0
 $('#readerPhoto').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return
  warned='';photos++;readerSay('Lendo a foto…')
  let photo;try{photo=await createImageBitmap(file)}catch{photos--;return readerSay('Este arquivo não abriu como foto. Escolha outra.')}
  try{
   await loadReader();const w=photo.width,h=photo.height;let found=await straight(photo,w,h)
   // A foto só tem uma leitura: o que vem de um giro precisa repetir igual dois graus para um lado ou para o outro.
   const twice=async turn=>{
    const one=await leaning(photo,w,h,turn),again=async step=>JSON.stringify(one)===JSON.stringify(await leaning(photo,w,h,turn+step))
    return one.length&&(await again(2*Math.sign(turn))||await again(-2*Math.sign(turn)))?one:[]
   }
   // Quando girar: com QR code torto na foto, direto na inclinação dele (e, se ele não é de despesa e o giro não achou
   // as barras, a roda toda); sem QR code e sem nada que preencha, a roda toda.
   const turns=found.some(c=>slip(c)||c.kind==='cupom'||c.kind==='produto')?[]:Math.abs(found.tilt)>=4?[-found.tilt,...found.some(fills)?[]:readerTurns]:found.tilt!==undefined||found.some(fills)?[]:readerTurns
   for(const turn of turns){
    // a tela respira entre um giro e outro, e o Cancelar vale
    await new Promise(ok=>setTimeout(ok));if(!open())return
    const more=await twice(turn);if(more.length){found=[...found.filter(fills),...more];break}
   }
   if(!open())return
   warned='';if(!useCodes(found,true)&&!found.length)readerSay('Não encontrei o código nesta foto. Tente outra, mais perto e com boa luz.')
  }
  catch{if(open())readerSay('Não foi possível ler agora. Confira a internet e tente de novo.')}
  finally{photos--;photo.close?.()}
 }
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}})
  // a janela foi fechada enquanto a pessoa respondia ao pedido da câmera
  if(!open()||readerStream)return stream.getTracks().forEach(t=>t.stop())
  readerStream=stream;video.srcObject=stream;video.hidden=false;await video.play()
 }catch{if(open()){stopReader();video.hidden=true;readerSay('A câmera não abriu. Permita o uso da câmera nos ajustes do aparelho ou use uma foto do código.')}return}
 const mine=readerStream
 try{await loadReader()}catch{if(open())readerSay('Não foi possível abrir o leitor. Confira a internet e tente de novo.');stopReader();video.hidden=true;return}
 readerSay(readerHint)
 // Duas leituras iguais seguidas: a conferência do boleto deixa passar alguns erros quando o algarismo dela é 1.
 // Sem boleto, conta nem cupom no quadro reto, a câmera é olhada de novo, girada. Com QR code torto no quadro,
 // o giro é a inclinação dele; sem QR code, um giro por quadro, em roda, e o giro que achou as barras fica para
 // o quadro seguinte, que é a leitura que confere. `miss`: o giro pelo QR code de outro assunto não achou as
 // barras, e o quadro seguinte tenta a roda. `hold`: quadros com o Pix desde que as barras foram vistas em parte.
 let before='',lean=0,next=0,miss=false,hold=0
 while(open()&&readerStream===mine){
  if(video.videoWidth&&!photos){
   const w=video.videoWidth,h=video.videoHeight,found=await straight(video,w,h).catch(()=>[])
   const direct=Math.abs(found.tilt)>=4&&!(miss&&!found.some(fills)),turn=lean||(direct?-found.tilt:readerTurns[next++%readerTurns.length])
   const more=found.some(c=>slip(c)||c.kind==='cupom')?[]:await leaning(video,w,h,turn).catch(()=>[])
   if(!open()||readerStream!==mine)return
   lean=more.length?turn:0;miss=direct&&!more.length
   // os avisos mudam de um quadro para outro; a leitura que precisa repetir igual é a do código que preenche
   const all=[...found,...more],seen=all.some(fills)?all.filter(fills):all.slice(0,1),part=all.some(c=>c.kind==='metade')
   // Pix lido com as barras vistas só em parte: é folha de boleto, e o Pix sozinho espera por elas até cinco quadros,
   // contados do primeiro em que elas apareceram: barras que vão e voltam não esticam a espera
   hold=seen.some(c=>c.kind==='pix')&&(hold||part)?hold+1:0
   const wait=part&&hold>0&&hold<=5&&!seen.some(slip)
   const now=wait?'':JSON.stringify(seen),same=!photos&&!wait&&now===before;before=now
   if(same){
    if(useCodes(seen))return
    // o aviso vale enquanto o código que não serve está no quadro; depois volta a orientação de apontar
    if(seen.length)warned=$('#readerNote').textContent
    else if(warned&&$('#readerNote').textContent===warned){readerSay(readerHint);warned=''}
   }
  }
  await new Promise(ok=>setTimeout(ok,120))
 }
}
// O que a última leitura preencheu: [campo, valor de antes, valor posto]. Outro código lido na mesma janela desfaz
// o que ninguém mexeu, para não sobrar valor nem loja de outra compra.
let readerPut=[],readerTurn=0
const readerSet=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}
function undoRead(){for(const [e,was,set] of readerPut.reverse())if(e.isConnected&&e.value===set)readerSet(e,was);readerPut=[]}
// `keep`: só na volta da consulta do cupom, os campos que a pessoa mexeu enquanto esperava.
function fillCode(c,keep){
 if(!keep){undoRead();readerTurn++}
 const put=(id,v)=>{const e=$('#'+id);if(e&&v&&!keep?.includes(id)){const was=e.value;readerSet(e,v);readerPut.push([e,was,e.value])}},note=[]
 put('v',c.v?c.v.toFixed(2):'');put('desc',c.name);if(c.date&&c.date<=today)put('date',c.date)
 // em Meus cartões a despesa é sempre no cartão, e a forma de pagamento nem aparece
 if(!$('#payType').closest('div').hidden)put('payType',{pix:'Pix',boleto:'Boleto',conta:'Boleto'}[c.kind]||{credito:cc,debito:'Débito',pix:'Pix',dinheiro:'Dinheiro'}[c.pay])
 // quem já usou este nome vê a mesma categoria; conta de água, luz ou telefone sugere Contas da casa
 const cat=categoryDestination(6,c.name&&state.rules['@'+merchant(c.name)]||(c.home?'Contas da casa':''))
 if(cat&&!str('cat')){put('cat',rootOf(cat));if(cat!==rootOf(cat))put('sub',cat)}
 // onde não há servidor, o cupom sem valor segue como sempre: a pessoa digita o total
 const ask=!keep&&!c.v&&c.code&&remote.receipt,typed=keep&&$('#v').value!==''
 note.push({pix:'Pix lido.',boleto:'Boleto lido.',conta:'Conta lida.',cupom:'Cupom de '+(c.month?monthName(c.month):'')+' lido.'}[c.kind])
 if(c.due)note.push('Vence em '+isoDay(c.due)+'.')
 note.push(c.v||typed?'Confira o valor antes de salvar.':ask?'Buscando o valor na Secretaria da Fazenda…':'Este código não traz o valor. Digite o total.')
 if(c.kind==='boleto'||c.kind==='conta')note.push('Ainda não pagou? Registre em Minhas dívidas.')
 $('#codeNote').textContent=note.join(' ')
 if(ask)return askReceipt(c)
 // na volta da consulta, o cursor só vai ao valor se a pessoa não estiver escrevendo em outro campo
 if(!c.v&&!typed&&!(keep&&$('dialog form').contains(document.activeElement)))$('#v').focus()
}
async function askReceipt(c){
 // quem escolhe cartão ou parcelas na espera já disse a forma de pagamento: vale como se tivesse mexido nela
 const note=$('#codeNote'),turn=readerTurn,ids=['v','date','desc','payType'],card=['cardName','times','cnick','cclose','cdue'],read=list=>list.map(id=>$('#'+id)?.value)
 const was=read(ids),chosen=read(card).join('\n')
 const got=await remote.receipt(c.code),found=typeof got?.v==='number'&&got.v>0
 // a janela fechou, ou outro código foi lido, enquanto a resposta vinha
 if(!note.isConnected||turn!==readerTurn)return
 fillCode({kind:'cupom',month:c.month,...(found?{v:got.v,date:/^\d{4}-\d\d-\d\d$/.test(got.date)?got.date:'',pay:got.pay,name:String(got.name||'').slice(0,60)}:{})},ids.filter((id,i)=>$('#'+id)?.value!==was[i]||id==='payType'&&read(card).join('\n')!==chosen))
}
