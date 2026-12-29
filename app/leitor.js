// Leitor de QR code e de código de barras em Registrar despesa.
// Tudo acontece no aparelho: a imagem não é gravada nem enviada, e o leitor não paga nada.
const plusDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)
const mod10=s=>{let t=0,w=2;for(const c of [...s].reverse()){const p=c*w;t+=p>9?p-9:p;w=3-w}return (10-t%10)%10}
const mod11=s=>{let t=0,w=2;for(const c of [...s].reverse()){t+=c*w;w=w===9?2:w+1}return 11-t%11}
const billKinds={1:'Prefeitura',2:'Conta de água',3:'Conta de luz ou gás',4:'Telefone ou internet',5:'Taxa ou imposto',7:'Multa de trânsito'}
// Campos do Pix: dois algarismos de nome, dois de tamanho e o conteúdo.
function pixFields(t){const f={};while(t.length>=4){const n=Number(t.slice(2,4));if(!Number.isInteger(n)||t.length<4+n)break;f[t.slice(0,2)]=t.slice(4,4+n);t=t.slice(4+n)}return f}
// Cupom fiscal: a chave tem 44 algarismos e o último confere os outros.
// Emitido sem internet, o código traz depois da chave: versão, ambiente, dia e valor.
function receipt(key,rest=[]){
 const d=mod11(key.slice(0,43));if(Number(key[43])!==(d>9?0:d))return null
 const when='20'+key.slice(2,4)+'-'+key.slice(4,6),offline=key[34]==='9'&&/^\d\d$/.test(rest[3])&&Number(rest[4])>0
 if(!/-(0[1-9]|1[0-2])$/.test(when))return null
 return {kind:'cupom',month:when,...(offline?{date:when+'-'+rest[3],v:Number(rest[4])}:{})}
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
const readerSay=t=>{const e=$('#readerNote');if(e)e.textContent=t}
let readerStream=null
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
async function decode(image){return (await ZXingWASM.readBarcodes(image,{formats:['QRCode','ITF','Code128','EAN13','EAN8','UPCA'],tryHarder:true,maxNumberOfSymbols:4})).map(r=>readCode(r.text,r.format)||r.format.startsWith('QR')&&{kind:'outro'}).filter(Boolean)}
// A imagem vira pontos na tela de desenho: assim vale qualquer formato de foto que o aparelho abra.
const readerPen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
function pixels(source,w,h){
 const cut=Math.min(1,2600/Math.max(w,h)),c=readerPen.canvas;c.width=Math.round(w*cut);c.height=Math.round(h*cut)
 readerPen.drawImage(source,0,0,c.width,c.height)
 return readerPen.getImageData(0,0,c.width,c.height)
}
const readerBox=()=>btn('Ler QR code ou código de barras','openReader()','wide scan')+'<div id="reader" hidden><video id="readerVideo" playsinline muted aria-label="Imagem da câmera"></video><p id="readerNote" role="status"></p><label class="photo">Usar uma foto<input type="file" id="readerPhoto" accept="image/*"></label>'+btn('Cancelar','closeReader()','link wide')+'</div>'
function closeReader(){
 stopReader()
 if(!$('#reader'))return
 $('#reader').hidden=true;$('.scan').hidden=false;$('dialog form').hidden=false
}
// O código de produto e o QR code de outro assunto só avisam; os demais preenchem e fecham a câmera.
function useCodes(found){
 const hit=found.find(c=>c.kind!=='produto'&&c.kind!=='outro')
 if(hit){closeReader();fillCode(hit);return true}
 if(found.length)readerSay(found[0].kind==='produto'?'Código de produto não traz o preço. Use o boleto, o Pix ou o cupom fiscal.':'Este QR code não é de Pix nem de cupom fiscal.')
 return false
}
async function openReader(){
 const box=$('#reader'),video=$('#readerVideo');if(!box||!box.hidden)return
 box.hidden=false;$('.scan').hidden=true;$('dialog form').hidden=true;$('#codeNote').textContent=''
 video.hidden=true;readerSay('Abrindo a câmera…');dialog.scrollTop=0
 const open=()=>video.isConnected&&dialog.open&&!box.hidden
 $('#readerPhoto').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return
  readerSay('Lendo a foto…')
  let photo;try{photo=await createImageBitmap(file)}catch{return readerSay('Este arquivo não abriu como foto. Escolha outra.')}
  try{await loadReader();const found=await decode(pixels(photo,photo.width,photo.height));if(open()&&!useCodes(found)&&!found.length)readerSay('Não encontrei o código nesta foto. Tente outra, mais perto e com boa luz.')}
  catch{if(open())readerSay('Não foi possível ler agora. Confira a internet e tente de novo.')}
 }
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}})
  // a janela foi fechada enquanto a pessoa respondia ao pedido da câmera
  if(!open()||readerStream)return stream.getTracks().forEach(t=>t.stop())
  readerStream=stream;video.srcObject=stream;video.hidden=false;await video.play()
 }catch{if(open()){stopReader();video.hidden=true;readerSay('A câmera não abriu. Permita o uso da câmera nos ajustes do aparelho ou use uma foto do código.')}return}
 const mine=readerStream
 try{await loadReader()}catch{if(open())readerSay('Não foi possível abrir o leitor. Confira a internet e tente de novo.');stopReader();video.hidden=true;return}
 readerSay('Aponte para o código. No boleto, deite o celular e encaixe as barras inteiras.')
 // Duas leituras iguais seguidas: a conferência do boleto deixa passar alguns erros quando o algarismo dela é 1.
 let before=''
 while(open()&&readerStream===mine){
  if(video.videoWidth){
   const found=await decode(pixels(video,video.videoWidth,video.videoHeight)).catch(()=>[])
   if(!open()||readerStream!==mine)return
   const now=JSON.stringify(found),same=now===before;before=now
   if(same&&useCodes(found))return
  }
  await new Promise(ok=>setTimeout(ok,120))
 }
}
function fillCode(c){
 const put=(id,v)=>{const e=$('#'+id);if(e&&v){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}},note=[]
 put('v',c.v?c.v.toFixed(2):'');put('desc',c.name);if(c.date&&c.date<=today)put('date',c.date)
 // em Meus cartões a despesa é sempre no cartão, e a forma de pagamento nem aparece
 if(!$('#payType').closest('div').hidden)put('payType',{pix:'Pix',boleto:'Boleto',conta:'Boleto'}[c.kind])
 // quem já usou este nome vê a mesma categoria; conta de água, luz ou telefone sugere Contas da casa
 const cat=categoryDestination(6,c.name&&state.rules['@'+merchant(c.name)]||(c.home?'Contas da casa':''))
 if(cat&&!str('cat')){put('cat',rootOf(cat));if(cat!==rootOf(cat))put('sub',cat)}
 note.push({pix:'Pix lido.',boleto:'Boleto lido.',conta:'Conta lida.',cupom:'Cupom de '+(c.month?monthName(c.month):'')+' lido.'}[c.kind])
 if(c.due)note.push('Vence em '+isoDay(c.due)+'.')
 note.push(c.v?'Confira o valor antes de salvar.':'Este código não traz o valor. Digite o total.')
 if(c.kind==='boleto'||c.kind==='conta')note.push('Ainda não pagou? Registre em Minhas dívidas.')
 $('#codeNote').textContent=note.join(' ')
 if(!c.v)$('#v').focus()
}
