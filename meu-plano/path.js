// Os textos ficam em principios.js. Aqui cada etapa vira [nome, missões, passagem, abertura, tela, , pergunta, certa, errada].
const levels=principles.map(p=>p[0])
const courses=stages.map(([name,verse,opening,screen,question,right,wrong,lines])=>{
 const missions=lines.trim().split('\n').map(l=>{const [,title,text,other]=l.match(/^(.+?): (.+?)(?: @(\d+))?$/);return {title,text,screen:+(other??screen)}})
 return Object.assign([name,missions.length,verse,opening,screen,,question,right,wrong],{missions})
})
// Neemias: a etapa que levanta o muro, uma pedra por missão
const WALL=3
let start=0
courses.forEach((c,i)=>{c.start=start;c.level=Math.floor(i/3);start+=c[1]})
// A Jornada mudou em 30/12/2026 para seguir o livro: as missões são outras. Quem já tinha começado recomeça, e o que escreveu fica guardado em "before".
function renewJourney(j){
 if(!j||j.book)return j
 const notes={...j.notes,...j.drafts}
 return {book:1,course:0,done:[],awards:[],notes:{},...(j.done?.length||j.awards?.length||Object.keys(notes).length?{before:{done:j.done||[],awards:j.awards||[],notes}}:{})}
}
const progressFor=c=>state.journey.done.filter(n=>n>=c.start&&n<c.start+c[1]).length,lessonOf=c=>Array.from({length:c[1]},(_,i)=>i).find(i=>!state.journey.done.includes(c.start+i))??c[1]
// Etapa já premiada continua valendo, mesmo repetida.
const passed=i=>progressFor(courses[i])===courses[i][1]||state.journey.awards.some(a=>a.course===i)
// Os seis princípios ficam abertos: cada pessoa começa por onde precisa.
const stage=()=>courses[state.journey.course]
// missão já concluída que está aberta para rever; null mostra a missão da vez
let seen=null
function journey(){let c=stage(),n=lessonOf(c)
 return card(art+tag('Jornada 365 · '+levels[c.level])+head(esc(c[0]))+'<div class="row">Missões concluídas<b>'+progressFor(c)+' / '+c[1]+'</b></div><progress value="'+progressFor(c)+'" max="'+c[1]+'"></progress><p>'+(n===c[1]?'Etapa concluída!':c.missions[n].title)+'</p>'+wide('Continuar jornada →','go(2)'))}
function chooseCourse(i){seen=null;state.journey.course=i;go(2)}
function seeMission(n){seen=n;go(2)}
function saveAnswer(n){
 const text=$('#reflection').value.trim()
 if(!hasActivity(text))return $('#missionHint').textContent='Escreva a sua atividade antes de salvar.'
 state.journey.notes[n]=text;save()
 $('#missionHint').textContent='Resposta salva.'
}
function challenge(){
 let c=stage(),j=state.journey,d=lessonOf(c),n=c.start+d,done=d===c[1]
 const free=x=>progressFor(x)<x[1]
 let next=courses.findIndex((x,i)=>i>j.course&&free(x));if(next<0)next=courses.findIndex(free)
 const answered=j.done.filter(m=>m>=c.start&&m<c.start+c[1]).sort((a,b)=>a-b),review=answered.includes(seen),at=review?seen:done?c.start+c[1]:n
 const before=answered.filter(m=>m<at).at(-1),after=review?answered.find(m=>m>at)??(done?null:n):null
 const steps=before==null&&!review?'':'<div class="quick">'+(before==null?'':small('← Missão anterior','seeMission('+before+')'))+(!review?'':small(after==null?'Voltar ao fim da etapa':'Próxima missão →','seeMission('+(after===n||after==null?null:after)+')'))+'</div>'
 const m=c.missions[d]
 let task=done?medal(j.course)+head(courses.slice(c.level*3,c.level*3+3).every(t=>progressFor(t)===t[1])?levels[c.level]+': princípio concluído!':'Etapa concluída!')+actions(next>=0?btn('Continuar jornada','chooseCourse('+next+')','gold'):btn('Certificado','award()','gold'),btn('Repetir','repeatCourse()')):tag('Missão '+(d+1)+' de '+c[1])+head(m.title)+'<p>'+m.text+'</p>'+(m.screen===2?'':small('Abrir '+esc(names[m.screen])+' →','go('+m.screen+')'))+missionActivity(n,d===c[1]-1)+(d===c[1]-1?'<p><b>Quiz final · Acerte para concluir esta etapa.</b></p><b>'+esc(c[6])+'</b>'+actions(...(j.course%2?[7,8]:[8,7]).map(k=>btn(esc(c[k]),'courseQuiz('+k+')')))+'<p id="quizResult"></p>':'')+missionButton(n,d===c[1]-1)
 if(review){
   const i=seen-c.start,m=c.missions[i]
   task=tag('Missão '+(i+1)+' de '+c[1]+' · Concluída')+head(m.title)+'<p>'+m.text+'</p>'+
    '<label for="reflection">Minha atividade</label><textarea id="reflection" maxlength="500" aria-describedby="missionHint">'+esc(j.notes[seen]||'')+'</textarea><small id="missionHint" aria-live="polite">Você pode reler ou mudar a sua resposta.</small>'+
    (i===c[1]-1?'<p><b>'+esc(c[6])+'</b><br>✓ '+esc(c[7])+'</p>':'')+wide('Salvar resposta','saveAnswer('+seen+')')
 }
 task+=steps
 let list=levels.map((l,k)=>{let group=courses.slice(k*3,k*3+3),done=group.reduce((s,t)=>s+progressFor(t),0),count=group.reduce((s,t)=>s+t[1],0)
 return '<details '+(k===c.level?'open':'')+'><summary><span class="principle">'+(k+1)+'. '+l+(done===count?' ✓ Concluído':' · '+done+'/'+count)+'<small>'+principles[k][1]+'</small></span></summary>'+group.map((t,h)=>btn('<span>'+esc(t[0])+'</span><b>'+progressFor(t)+'/'+t[1]+'</b>','chooseCourse('+(k*3+h)+')','course '+(t===c?'dark':''))).join('')+'</details>'}).join('')
 return '<div class="grid"><div>'+card(art+tag('Princípio '+(c.level+1)+' · '+levels[c.level])+head(esc(c[0]))+'<small>Etapa '+(j.course%3+1)+' de 3 · '+c[2]+'</small><p>'+c[3]+'</p>'+(j.course===WALL?'<div class="wall">'+c.missions.map((_,i)=>'<i class="'+(i>=c[1]-d?'done':'')+'"></i>').join('')+'</div>':'<progress value="'+d+'" max="'+c[1]+'"></progress>')+task)+'</div><div>'+card(head('Meu caminho')+'<p>São os seis princípios do livro Moeda e Milagre, com três etapas cada. Para concluir um princípio, registre cada atividade no app, conclua as missões das três etapas e acerte o quiz no fim de cada uma. Os seis estão abertos: comece por onde você mais precisa.</p>'+row('Progresso geral',j.done.length+' / 365')+'<progress max="365" value="'+j.done.length+'"></progress>'+actions(btn('Conquistas','award()'))+list)+'</div></div>'}
function missionActivity(n,last){
 const draft=state.journey.drafts?.[n]||''
 return '<label for="reflection">Minha atividade</label><textarea id="reflection" required maxlength="500" aria-describedby="missionHint" placeholder="Registre aqui o que você fez ou descobriu." oninput="recordActivity('+n+')">'+esc(draft)+'</textarea>'+
 '<small id="missionHint" aria-live="polite">'+missionHint(draft,last)+'</small>'
}
function hasActivity(text){return /[\p{L}\p{N}]/u.test(text||'')}
function missionHint(text,quizPending){
 if(!hasActivity(text))return 'Registre sua atividade para concluir a missão.'
 if(quizPending)return 'Agora acerte o quiz para concluir a etapa.'
 return 'Você já pode concluir a missão.'
}
function missionButton(n,last){
 return '<button class="wide gold" id="finishMissionButton" onclick="finishMission('+n+')" '+(last||!hasActivity(state.journey.drafts?.[n])?'disabled':'')+'>Concluir missão ✓</button>'
}
function updateMissionButton(){
 const text=$('#reflection').value,quiz=$('#quizResult'),pending=quiz&&quiz.dataset.pass!=='yes'
 $('#finishMissionButton').disabled=!hasActivity(text)||!!pending
 $('#missionHint').textContent=missionHint(text,pending)
}
function recordActivity(n){
 const j=state.journey
 j.drafts??={}
 j.drafts[n]=$('#reflection').value
 updateMissionButton()
 save()
}
function courseQuiz(k){
 const quiz=$('#quizResult')
 quiz.textContent=k===7?'Resposta correta!':'Reveja o princípio e tente novamente.'
 quiz.dataset.pass=k===7?'yes':'no'
 updateMissionButton()
}
async function finishMission(n){
 if(!await remote.entered())return
 const j=state.journey,c=courses[j.course],d=lessonOf(c)
 if(d>=c[1]||n!==c.start+d||j.done.includes(n))return
 const answer=$('#reflection')?.value.trim()
 if(!hasActivity(answer))return
 if(d===c[1]-1&&$('#quizResult')?.dataset.pass!=='yes')return
 const whole=certified()
 j.notes[n]=answer
 if(j.drafts)delete j.drafts[n]
 j.done.push(n)
 if(j.course===WALL)state.day=progressFor(c)
 if(progressFor(c)===c[1])j.awards.push({course:j.course,date:today})
 go(2)
 // a Jornada acabou de se completar pela primeira vez: o certificado abre sozinho
 if(!whole&&certified())medals('Você concluiu a Jornada!')
}
function repeatCourse(){modal('Repetir jornada?',msg('O progresso desta etapa reinicia. Medalhas e anotações continuam no perfil.')+wide('Recomeçar etapa','restartStep()'))}
function restartStep(){let j=state.journey,c=courses[j.course];j.done=j.done.filter(n=>n<c.start||n>=c.start+c[1]);go(2)}
function award(){medals()}
