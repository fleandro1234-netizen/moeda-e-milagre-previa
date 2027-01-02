// Fale com o Moeda e Milagre: dúvida, sugestão ou erro, com a resposta no e-mail da conta. Abre pelo Perfil e pelo "?".
const talkKinds={duvida:'Tenho uma dúvida',sugestao:'Tenho uma sugestão',erro:'Algo não funcionou'}
// o que vai ao servidor e, ao lado, o que aparece na tela quando é diferente
const talkParts={'Receitas e despesas':'','Cartões e dívidas':'','Planejamento e reservas':'','Jornada':'','Minha conta':'','Outro assunto':'Outra parte'}
const partOf={1:0,2:3,5:0,6:0,7:1,8:2,9:2,11:2,12:1,13:0}
// O que a pessoa escreveu e não enviou volta quando ela abre a janela de novo; some ao recarregar ou sair.
let talkDraft=null,talkMail,talkBusy=false
// Tamanho da tela, modelo e sistema. O app da loja diz os dois no fim da identificação; no navegador vale o que ele informar. Só vai junto quando algo não funcionou.
const talkPhone=()=>{const who=navigator.userAgent;return (screen.width+'x'+screen.height+' '+((/MoedaEMilagreApp\/\d+ \w+ \(([^)]*)\)/.exec(who)||/\(([^)]*)\)/.exec(who))?.[1]||'')).trim().slice(0,80)}
// conta de teste entra por chave e não tem e-mail
const talkReply=()=>talkMail===''?'A sua conta não tem e-mail: para receber resposta, escreva um contato na mensagem.':'A resposta vai para o '+(talkMail?'seu e-mail: '+esc(talkMail):'e-mail da sua conta')+'.'
async function talkAddress(){
 if(talkMail!==undefined)return
 try{const r=await fetch('/api/account',{cache:'no-store'});if(r.ok)talkMail=(await r.json()).email||''}catch{}
 const note=$('#talkReply');if(note)note.innerHTML=talkReply()
}
function talk(){
 const from=page===4?lastPage:page,names=Object.keys(talkParts),d=talkDraft||{kind:'duvida',topic:names[partOf[from]??5],screen:from,text:''}
 const list=(label,id,options,chosen)=>'<label>'+label+'<select id="'+id+'">'+options.map(([v,t])=>'<option value="'+v+'"'+(v===chosen?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 modal('Fale com o Moeda e Milagre','<form class="talk">'+list('O que você quer contar?','talkKind',Object.entries(talkKinds),d.kind)+
  list('Parte do aplicativo','talkTopic',names.map(n=>[n,talkParts[n]||n]),d.topic)+
  '<label><span id="talkAsk"></span><textarea id="talkText" rows="4" maxlength="1000" required>'+esc(d.text)+'</textarea></label>'+
  '<small id="talkDevice" hidden>Vão junto a tela em que você estava e os dados do aparelho (modelo, sistema e tamanho da tela), para acharmos o erro. Os valores que você anotou não vão.</small>'+
  '<small>Não escreva senha nem número de cartão. <span id="talkReply">'+talkReply()+'</span></small><p id="talkError" role="alert"></p>'+gold('Enviar','')+'</form>')
 const f=$('dialog form'),shape=()=>{const wrong=str('talkKind')==='erro';$('#talkAsk').textContent=wrong?'O que aconteceu?':'Sua mensagem';$('#talkDevice').hidden=!wrong}
 f.oninput=()=>{shape();const text=$('#talkText').value;talkDraft=text.trim()?{kind:str('talkKind'),topic:str('talkTopic'),screen:d.screen,text}:null}
 f.onsubmit=e=>{e.preventDefault();sendTalk(f,d.screen)}
 shape();talkLock(talkBusy);talkAddress()
}
// Enquanto envia, nada muda na janela, nem na que a pessoa fechou e abriu de novo: a mensagem vai uma vez só, inteira.
const talkLock=on=>document.querySelectorAll('.talk button,.talk select,.talk textarea').forEach(x=>{x.disabled=on})
async function sendTalk(f,screen){
 const area=$('#talkText'),kind=str('talkKind'),text=area.value.trim()
 if(talkBusy)return
 if(!text){area.value='';f.reportValidity();return}
 const body=JSON.stringify({kind,topic:str('talkTopic'),screen,text:text.toWellFormed?.()??text,...(kind==='erro'?{device:talkPhone()}:{})})
 $('#talkError').textContent='';talkBusy=true;talkLock(true)
 const keeps=' O que você escreveu continua aqui.',stop=new AbortController(),clock=setTimeout(()=>stop.abort(),20000)
 let why='A mensagem não foi enviada. Confira a internet e toque em Enviar de novo.'+keeps
 try{
  const r=await fetch('/api/duvida',{method:'POST',headers:remote.headers(),signal:stop.signal,body})
  why=r.ok?'':{429:'Você já enviou cinco mensagens em 24 horas. Tente de novo amanhã.'+keeps,
   401:'Você precisa entrar na conta de novo. Copie o que você escreveu, entre e envie.',
   409:'A conta aberta neste aparelho mudou. Copie o que você escreveu, feche o aplicativo e abra de novo.'}[r.status]||'Não conseguimos enviar agora. Tente de novo mais tarde.'+keeps
 }catch{}finally{clearTimeout(clock);talkBusy=false;talkLock(false)}
 if(!why)talkDraft=null
 // fechou a janela enquanto enviava: a mensagem foi, e a tela em que a pessoa está não muda
 if(!dialog.open||!$('dialog .talk'))return
 if(!why)return modal('Fale com o Moeda e Milagre','<p class="talkSent" role="status">Recebemos a sua mensagem</p><p>'+talkReply()+'</p>'+wide('Fechar','dialog.close()'))
 $('#talkError').textContent=why;$('dialog .talk button').scrollIntoView?.({block:'nearest'})
}
