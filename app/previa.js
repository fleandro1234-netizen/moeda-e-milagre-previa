/* Prévia sem servidor: entra no lugar do sync.js. Cada usuário de exemplo tem o próprio documento,
   guardado neste navegador; nada sai do aparelho. As telas chamam remote.* do mesmo jeito que no
   aplicativo com servidor. Quem não passou pela tela de entrada volta para ela. */
const remote=(()=>{
 const who=(()=>{try{return sessionStorage.getItem('mm-previa-quem')}catch{return null}})()
 const KEY='mm-previa-729:'+who
 let initial=null, blocked=false
 const status=()=>document.getElementById('syncState')
 const stored=()=>{try{return localStorage.getItem(KEY)}catch{return null}}
 const keep=raw=>{try{localStorage.setItem(KEY,raw);return true}catch{return false}}
 async function boot(){
   try{
     if(who!=='ana'&&who!=='marcos'){location.replace('login.html');return}
     let raw=stored()
     if(raw===null&&who==='ana'){
       const res=await fetch('exemplo.json',{cache:'no-store'})
       if(!res.ok)throw Error()
       raw=await res.text()
       keep(raw)
     }
     try{initial=JSON.parse(raw)}catch{initial=null}
     if(!initial||typeof initial!=='object'||Array.isArray(initial))initial=null
     for(const file of ['app','fin','parcelas','cartoes','money','bill','principios','path','updates','folha','saldos','juntar','leitor','ajuda','medalhas','certificado','start']){
       await new Promise((ok,fail)=>{
         const script=document.createElement('script')
         script.src=file+'.js';script.onload=ok;script.onerror=fail
         document.body.append(script)
       })
     }
   }catch{status().textContent='Falha ao abrir a prévia. Recarregue a página.'}
 }
 function save(data){
   if(blocked)return
   if(keep(JSON.stringify(data))){status().textContent='Salvo';status().className='saved';return}
   blocked=true
   document.getElementById('saveWarning').hidden=false
   status().textContent='Pendente';status().className=''
   document.getElementById('saveReason').textContent='Não foi possível confirmar o salvamento.'
   document.getElementById('retrySave').hidden=false
 }
 function retry(){
   blocked=false;document.getElementById('saveWarning').hidden=true;save(state)
 }
 function download(){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
   a.download='minha-conta.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function logout(){
   if(blocked&&!confirm('Há alterações pendentes. Sair e descartar essas alterações?'))return
   try{sessionStorage.removeItem('mm-previa-quem')}catch{}
   location.replace('login.html')
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 // Na prévia a conta mora num aparelho só: nunca há aviso de mudança em dois.
 const notes=()=>[]
 // Na prévia não há entrada que vença: a pergunta que as telas fazem antes de concluir uma missão responde sempre que sim.
 return {boot,notes,save,download,logout,retry,entered:async()=>true,initial:()=>initial}
})()
remote.boot()
