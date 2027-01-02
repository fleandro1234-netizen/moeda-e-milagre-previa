// Aprender: cursos gratuitos, com uma aula por vez. Os textos ficam em cursos.js.
// state.lessons guarda as aulas concluídas, como 'cartao:0'; quem nunca abriu um curso não tem a lista.
const lessonKey=(c,l)=>freeCourses[c].id+':'+l
const lessonsDone=()=>Array.isArray(state.lessons)?state.lessons:[]
const lessonDone=(c,l)=>lessonsDone().includes(lessonKey(c,l))
const doneIn=c=>freeCourses[c].lessons.filter((_,l)=>lessonDone(c,l)).length
const courseDone=c=>doneIn(c)===freeCourses[c].lessons.length
// a primeira aula por fazer; com todas feitas, a primeira
const lessonToDo=c=>Math.max(0,freeCourses[c].lessons.findIndex((_,l)=>!lessonDone(c,l)))
// o próximo curso: o que já foi começado; sem nenhum, o primeiro por fazer depois deste
function courseToDo(after=-1){
 const all=freeCourses.map((_,c)=>c),open=[...all.slice(after+1),...all.slice(0,after+1)].filter(c=>!courseDone(c))
 return open.find(c=>doneIn(c))??open[0]??-1
}
// valor em reais não se parte no fim da linha
const say=t=>esc(t).replace(/R\$ /g,'R$\u00a0')
function openLesson(c,l=lessonToDo(c)){
 if(!courseAt||courseAt[0]!==c||courseAt[1]!==l)history.pushState({p:3,c,l},'')
 go(3,{c,l})
 // quem usa teclado ou leitor de tela continua no título da aula nova
 const title=$('main h2');title.tabIndex=-1;title.focus({preventScroll:true})
}
function finishLesson(c,l){
 if(!lessonDone(c,l))state.lessons=[...lessonsDone(),lessonKey(c,l)]
 openLesson(c,l+1)
}
function learn(){
 if(courseAt&&freeCourses[courseAt[0]])return coursePage(...courseAt)
 const tabs='<div class="studyTabs">'+['Cursos gratuitos','Aulas rápidas'].map((s,i)=>btn(s,'learnTab='+i+';go(3)',learnTab===i?'gold':'')).join('')+'</div>'
 return tabs+(learnTab?freeLessons():courseList())
}
function courseList(){
 const c=courseToDo(),t=freeCourses[c],begun=t&&doneIn(c),count=freeCourses.reduce((s,t)=>s+t.lessons.length,0),done=freeCourses.reduce((s,_,c)=>s+doneIn(c),0)
 const first=t?tag(begun?'Continue de onde parou':'Comece por aqui')+head(esc(t.title))+'<p>'+esc(t.about)+'</p>'+btn(begun?'Continuar · aula '+(lessonToDo(c)+1)+' de '+t.lessons.length:'Começar o curso','openLesson('+c+')','gold wide'):
  tag('Cursos gratuitos')+head('Você concluiu todos os cursos!')+'<p>Volte a qualquer aula quando precisar.</p>'
 return '<div class="grid"><div>'+card(art+first)+'</div><div>'+card(head('Cursos gratuitos')+'<p>Aulas curtas, para ler no seu tempo e na ordem que você quiser.</p>'+row('Aulas concluídas',done+' / '+count)+'<progress aria-label="Aulas concluídas" max="'+count+'" value="'+done+'"></progress>'+
  freeCourses.map((t,c)=>btn('<span>'+(c+1)+'. '+esc(t.title)+'<small>'+esc(t.about)+'</small></span><b>'+(courseDone(c)?'<span aria-label="Concluído">✓</span>':doneIn(c)+'/'+t.lessons.length)+'</b>','openLesson('+c+')','course lesson')).join(''))+paidCourses()+'</div></div>'
}
function coursePage(c,l){
 const t=freeCourses[c],n=t.lessons.length,a=t.lessons[l],back=small('← Todos os cursos','learnTab=0;go(3)')
 const list=card(head('Aulas deste curso')+t.lessons.map((a,i)=>btn('<span>'+(i+1)+'. '+esc(a.title)+'</span><b>'+(lessonDone(c,i)?'<span aria-label="Concluída">✓</span>':'')+'</b>','openLesson('+c+','+i+')','course lesson'+(i===l?' dark':'')).replace('<button',i===l?'<button aria-current="step"':'<button')).join(''))
 const top='<div class="quick">'+back+'</div>'+tag(esc(t.title))
 if(!a){
  const next=courseToDo(c),left=n-doneIn(c)
  return '<div class="grid">'+card(top+(left?head(left===1?'Falta 1 aula':'Faltam '+left+' aulas')+'<p>Você chegou ao fim, mas pulou uma parte do curso.</p>'+btn('Ir para a aula '+(lessonToDo(c)+1),'openLesson('+c+')','gold wide'):
   head('Curso concluído!')+'<p>Escolha uma coisa que você leu aqui e faça ainda nesta semana.</p>'+(next<0?'<p>Você concluiu todos os cursos.</p>':'<p>Próximo curso: <b>'+esc(freeCourses[next].title)+'</b></p>'+btn('Ir para o próximo curso','openLesson('+next+')','gold wide'))+'<p></p>'+btn('Rever este curso','openLesson('+c+',0)','wide')))+list+'</div>'
 }
 return '<div class="grid">'+card(top+head(esc(a.title))+'<small>Aula '+(l+1)+' de '+n+'</small><progress aria-hidden="true" max="'+n+'" value="'+(l+1)+'"></progress><div class="lessonText">'+a.text.map(p=>'<p>'+say(p)+'</p>').join('')+(a.list?(a.steps?'<ol>':'<ul>')+a.list.map(p=>'<li>'+say(p)+'</li>').join('')+(a.steps?'</ol>':'</ul>'):'')+
  (a.example?'<div class="lessonBox"><b>Exemplo</b><p>'+say(a.example)+'</p></div>':'')+'<div class="lessonBox todo"><b>Para fazer agora</b><p>'+say(a.action)+'</p>'+(a.page==null?'':small('Abrir '+names[a.page]+' →',a.page===12?'openCards()':'go('+a.page+')'))+'</div></div>'+
  btn(l===n-1?'Concluir curso ✓':'Concluir e ir para a próxima →','finishLesson('+c+','+l+')','gold wide')+(l?'<div class="quick">'+small('← Aula anterior','openLesson('+c+','+(l-1)+')')+'</div>':''))+list+'</div>'
}
// Curso pago cadastrado na conta (ainda não há nenhum): só aparece quando existir.
function paidCourses(){
 return catalog().map(t=>card(tag(t.url?'Inscrições abertas':'Em breve')+head(esc(t.title))+'<p>'+esc(t.description)+'</p><details><summary>Ver programa</summary><ol>'+t.program.split('\n').filter(v=>v.trim()).map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol></details><div class="saleRow"><b>'+t.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+'</b>'+(t.url&&safeSale(t.url)?'<a rel="noopener noreferrer" target="_blank" class="saleLink" href="'+esc(t.url)+'">Comprar curso ↗</a>':'')+'</div>')).join('')
}
