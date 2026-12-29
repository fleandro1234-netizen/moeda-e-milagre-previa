const levels=['Fundamentos financeiros','Organização e segurança','Construção de patrimônio','Estratégia e independência','Propósito e legado']
const courses=[
['O verdadeiro tesouro',7,'Mateus 6:19–24','Jesus ensina que o coração fica onde está o nosso tesouro. Observe quais prioridades aparecem nas suas escolhas.',6,'Anote três prioridades|Compare uma compra com suas prioridades|Identifique um impulso|Separe necessidade e desejo|Observe como a publicidade influencia você|Escreva uma regra para compras|Defina uma intenção para a semana','O que mostra como você usa seu dinheiro?','O histórico de gastos','O limite do cartão'],
['Neemias',52,'Neemias 2:11–18 e 6:15','Neemias examinou os muros antes de organizar a obra. Use a mesma ordem para observar, planejar e acompanhar suas finanças.',1,tasks.join('|'),'Qual é o primeiro passo para organizar o mês?','Levantar receitas e despesas','Assumir que o mês vai fechar'],
['A viúva e o azeite',21,'2 Reis 4:1–7','A viúva apresenta sua dívida e identifica o que tem em casa. Comece pelos recursos e compromissos reais.',7,'Liste tudo o que deve|Confira o próximo vencimento|Compare parcela e total restante|Entenda o pagamento parcial do cartão|Organize propostas de acordo|Prepare uma conversa com o credor|Escolha uma data para revisar o plano','Uma parcela menor garante custo total menor?','Não, é preciso comparar o total','Sim, sempre'],
['José do Egito',30,'Gênesis 41:33–36','José se preparou para a escassez durante a abundância. Reflita sobre uma despesa inesperada que afetaria sua casa.',9,'Calcule o custo de um mês essencial|Separe imprevistos de gastos anuais|Revise a liquidez da reserva|Estime o efeito de perder renda|Defina uma meta de proteção|Planeje como repor uma retirada','O que importa para uma emergência?','Acesso ao dinheiro no prazo necessário','Apenas o maior retorno anunciado'],
['A construção da torre',15,'Lucas 14:28–30','Na ilustração sobre o custo do discipulado, o construtor se senta para calcular. Faça uma estimativa para uma meta sua.',10,'Escolha uma meta com prazo|Pesquise o custo completo|Calcule quanto falta|Divida a diferença pelos meses disponíveis|Teste um prazo alternativo','Uma meta tem custo de R$ 900 e você já guardou R$ 300. Quanto falta?','R$ 600','R$ 900'],
['A formiga de Provérbios',15,'Provérbios 6:6–8','A formiga se prepara na estação adequada. Escolha um hábito que possa repetir sem depender de motivação diária.',6,'Revise assinaturas|Compare preço por unidade|Planeje uma compra de mercado|Registre pequenos gastos|Reserve um dia para revisar o orçamento','Qual medida permite comparar embalagens de tamanhos diferentes?','Preço por unidade de medida','Cor da embalagem'],
['A parábola dos talentos',30,'Mateus 25:14–30','A parábola trata da responsabilidade pelo que foi confiado. Na aplicação financeira, examine riscos antes de tomar decisões.',10,'Diferencie risco e retorno|Compare prazos de resgate|Distingua rendimento nominal e real|Liste custos de um produto|Explore como funciona a capitalização|Defina o objetivo de cada investimento','Para avaliar o poder de compra, qual retorno observar?','Retorno real','Somente o retorno nominal'],
['Os celeiros',21,'Lucas 12:16–21','A história dos celeiros questiona a segurança depositada na riqueza. Investigue os limites das promessas de segurança financeira.',9,'Identifique o emissor de um título|Pesquise o indexador|Compare vencimento e liquidez|Examine o risco de crédito|Leia as condições de um CDB|Compare LCI e LCA|Estude a venda antecipada de títulos públicos','Prazo de vencimento e liquidez são iguais?','Não, são características diferentes','Sempre'],
['Reparta entre sete ou oito',30,'Eclesiastes 11:1–6','O texto reconhece a incerteza. Use essa reflexão para investigar a concentração do seu patrimônio.',10,'Mapeie concentração por emissor|Compare setores econômicos|Estude o que representa uma ação|Investigue a carteira de um ETF|Leia o relatório de um fundo imobiliário|Considere cenários de queda','Ter ativos variados elimina todo risco?','Não','Sim'],
['A sabedoria de Salomão',31,'1 Reis 3:5–12','Salomão pediu discernimento. Decida quais evidências você quer consultar antes de assumir um compromisso.',8,'Calcule patrimônio líquido|Identifique ativos e passivos|Compare cenários de renda|Avalie concentração patrimonial|Documente critérios de decisão|Revise seu plano de longo prazo|Escolha uma frequência para revisão','Como calcular patrimônio líquido?','Ativos menos obrigações','Somente a renda mensal'],
['Calculando o custo',21,'Provérbios 21:5','O provérbio destaca o valor da diligência. Investigue as hipóteses de uma simulação antes de confiar no resultado.',8,'Compare taxas no mesmo período|Diferencie juros simples e compostos|Compare preço à vista e total a prazo|Verifique tarifas|Pesquise a incidência de impostos|Considere a inflação|Revise premissas de uma projeção','Qual comparação é válida?','Taxas equivalentes no mesmo período','Taxa mensal e anual sem conversão'],
['Preparando o futuro',30,'Provérbios 27:23–24','Conhecer o estado dos rebanhos exigia atenção contínua. Reavalie as premissas do seu planejamento de longo prazo.',8,'Estime despesas na aposentadoria|Separe renda recorrente e eventual|Levante fontes de renda futura|Teste um período maior sem salário|Compare custos de previdência|Planeje revisões anuais','O que merece revisão ao longo dos anos?','As premissas do plano','Apenas o título da meta'],
['O bom samaritano',7,'Lucas 10:30–37','O samaritano ofereceu tempo, cuidado e recursos ao próximo. Pense nas formas de ajuda ao seu alcance.',6,'Identifique uma necessidade|Liste formas de ajudar sem gastar|Revise seus compromissos|Escolha uma causa|Verifique transparência|Planeje uma ação concreta|Reflita sobre a experiência','Generosidade exige sempre dinheiro?','Não, pode envolver tempo e cuidado','Sim'],
['Uma herança para os filhos dos filhos',25,'Provérbios 13:22','O provérbio convida a pensar nas próximas gerações. Que informações sua família precisaria para se organizar?',4,'Organize documentos importantes|Revise coberturas e exclusões|Verifique beneficiários|Prepare uma conversa sobre sucessão|Liste dúvidas para orientação profissional','Qual informação ajuda a avaliar um seguro?','As exclusões e limites de cobertura','Apenas o preço'],
['O mordomo fiel',30,'Lucas 12:42–48','A responsabilidade pelo que nos foi confiado exige constância. Revise como seu plano financeiro serve às pessoas e aos seus valores.',1,'Revisite suas prioridades|Compare sua evolução financeira|Revise dívidas e reserva|Escolha um hábito para ensinar|Defina um compromisso de generosidade|Escreva o plano do próximo ano','Como manter o plano útil?','Revisar decisões e acompanhar resultados','Nunca mais consultá-lo']]
let start=0
courses.forEach((c,i)=>{c.start=start;c.level=Math.floor(i/3);c.topics=c[5].split('|');start+=c[1]})
const progressFor=c=>state.journey.done.filter(n=>n>=c.start&&n<c.start+c[1]).length,lessonOf=c=>Array.from({length:c[1]},(_,i)=>i).find(i=>!state.journey.done.includes(c.start+i))??c[1]
// Um nível só abre quando todas as etapas dos anteriores foram concluídas. Etapa já premiada continua valendo, mesmo repetida.
const passed=i=>progressFor(courses[i])===courses[i][1]||state.journey.awards.some(a=>a.course===i)
const levelOpen=k=>courses.every((c,i)=>c.level>=k||passed(i))
const padlock='<svg class="padlock" viewBox="0 0 24 24" role="img" aria-label="Bloqueada" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
function stage(){
 const j=state.journey
 if(!levelOpen(courses[j.course].level))j.course=Math.max(0,courses.findIndex(c=>levelOpen(c.level)&&progressFor(c)<c[1]))
 return courses[j.course]
}
// missão já concluída que está aberta para rever; null mostra a missão da vez
let seen=null
const phases=['','Use um exemplo com números ou uma situação do seu cotidiano.','Compare duas alternativas e explique o que mudaria.','Imagine um imprevisto e revise sua escolha.','Escolha uma data para rever essa decisão.']
function journey(){let c=stage(),n=lessonOf(c)
 return card(art+tag('Jornada 365 · Nível '+(c.level+1))+head(esc(c[0]))+'<div class="row">Missões concluídas<b>'+progressFor(c)+' / '+c[1]+'</b></div><progress value="'+progressFor(c)+'" max="'+c[1]+'"></progress><p>'+(n===c[1]?'Etapa concluída!':c.topics[n%c.topics.length])+'</p>'+wide('Continuar jornada →','go(2)'))}
function chooseCourse(i){if(!levelOpen(courses[i].level))return;seen=null;state.journey.course=i;go(2)}
function seeMission(n){seen=n;go(2)}
function saveAnswer(n){
 const text=$('#reflection').value.trim()
 if(!hasActivity(text))return $('#missionHint').textContent='Escreva a sua atividade antes de salvar.'
 state.journey.notes[n]=text;save()
 $('#missionHint').textContent='Resposta salva.'
}
function challenge(){
 let c=stage(),j=state.journey,d=lessonOf(c),n=c.start+d,done=d===c[1]
 const free=x=>levelOpen(x.level)&&progressFor(x)<x[1]
 let next=courses.findIndex((x,i)=>i>j.course&&free(x));if(next<0)next=courses.findIndex(free)
 const answered=j.done.filter(m=>m>=c.start&&m<c.start+c[1]).sort((a,b)=>a-b),review=answered.includes(seen),at=review?seen:done?c.start+c[1]:n
 const before=answered.filter(m=>m<at).at(-1),after=review?answered.find(m=>m>at)??(done?null:n):null
 const steps=before==null&&!review?'':'<div class="quick">'+(before==null?'':small('← Missão anterior','seeMission('+before+')'))+(!review?'':small(after==null?'Voltar ao fim da etapa':'Próxima missão →','seeMission('+(after===n||after==null?null:after)+')'))+'</div>'
 let prompt=c.topics[d%c.topics.length],phase=phases[Math.floor(d/c.topics.length)%5]
 let task=done?head(courses.slice(c.level*3,c.level*3+3).every(t=>progressFor(t)===t[1])?'Nível '+(c.level+1)+' concluído!':'Etapa concluída!')+actions(next>=0?btn('Continuar jornada','chooseCourse('+next+')','gold'):btn('Certificado','award()','gold'),btn('Repetir','repeatCourse()')):tag('Missão '+(d+1)+' de '+c[1])+head(prompt)+(phase?'<p>'+phase+'</p>':'')+small('Abrir '+esc(names[j.course===1?[1,6,7,7,8,9,10,8][Math.floor(d/7)]:c[4]])+' →','go('+(j.course===1?[1,6,7,7,8,9,10,8][Math.floor(d/7)]:c[4])+')') +missionActivity(n,d===c[1]-1)+(d===c[1]-1?'<p><b>Quiz final · Acerte para concluir esta etapa.</b></p><b>'+esc(c[6])+'</b>'+actions(...(j.course%2?[7,8]:[8,7]).map(k=>btn(esc(c[k]),'courseQuiz('+k+')')))+'<p id="quizResult"></p>':'')+missionButton(n,d===c[1]-1)
 if(review){
   const i=seen-c.start,later=phases[Math.floor(i/c.topics.length)%5]
   task=tag('Missão '+(i+1)+' de '+c[1]+' · Concluída')+head(c.topics[i%c.topics.length])+(later?'<p>'+later+'</p>':'')+
    '<label for="reflection">Minha atividade</label><textarea id="reflection" maxlength="500" aria-describedby="missionHint">'+esc(j.notes[seen]||'')+'</textarea><small id="missionHint" aria-live="polite">Você pode reler ou mudar a sua resposta.</small>'+
    (i===c[1]-1?'<p><b>'+esc(c[6])+'</b><br>✓ '+esc(c[7])+'</p>':'')+wide('Salvar resposta','saveAnswer('+seen+')')
 }
 task+=steps
 let list=levels.map((l,k)=>{let group=courses.slice(k*3,k*3+3),done=group.reduce((s,t)=>s+progressFor(t),0),count=group.reduce((s,t)=>s+t[1],0)
 const open=levelOpen(k)
 return '<details '+(k===c.level?'open':'')+'><summary>'+(open?'':padlock)+(k+1)+'. '+l+(!open?'':done===count?' ✓ Concluído':' · '+done+'/'+count)+'</summary>'+(open?'':'<p class="muted">Conclua o nível '+k+' para abrir.</p>')+group.map((t,h)=>!open?'<button class="course" disabled><span>'+esc(t[0])+'</span>'+padlock+'</button>':btn('<span>'+esc(t[0])+'</span><b>'+progressFor(t)+'/'+t[1]+'</b>','chooseCourse('+(k*3+h)+')','course '+(t===c?'dark':''))).join('')+'</details>'}).join('')
 return '<div class="grid"><div>'+card(art+tag('Nível '+(c.level+1)+' · '+levels[c.level])+head(esc(c[0]))+'<small>Etapa '+(j.course%3+1)+' de 3 · '+c[2]+'</small><p>'+c[3]+'</p>'+(j.course===1?'<div class="wall">'+tasks.map((_,i)=>'<i class="'+(i>=52-d?'done':'')+'"></i>').join('')+'</div>':'<progress value="'+d+'" max="'+c[1]+'"></progress>')+task)+'</div><div>'+card(head('Meu caminho')+'<p>São cinco níveis com três etapas cada. Para concluir um nível, registre cada atividade no app, conclua as missões das três etapas e acerte o quiz no fim de cada uma. O próximo nível abre quando você conclui o anterior.</p>'+row('Progresso geral',j.done.length+' / 365')+'<progress max="365" value="'+j.done.length+'"></progress>'+actions(btn('Conquistas','award()'))+list)+'</div></div>'}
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
 j.notes[n]=answer
 if(j.drafts)delete j.drafts[n]
 j.done.push(n)
 if(j.course===1)state.day=progressFor(c)
 if(progressFor(c)===c[1])j.awards.push({course:j.course,date:today})
 go(2)
}
function repeatCourse(){modal('Repetir jornada?',msg('O progresso desta etapa reinicia. Medalhas e anotações continuam no perfil.')+wide('Recomeçar etapa','restartStep()'))}
function restartStep(){let j=state.journey,c=courses[j.course];j.done=j.done.filter(n=>n<c.start||n>=c.start+c[1]);go(2)}
function award(){let j=state.journey;modal('Minhas conquistas',(j.done.length===365?'<div class="cert">'+tag('Moeda e Milagre')+head('Certificado de conclusão')+'<p>'+esc(state.name)+' concluiu as 365 missões de educação financeira à luz da Bíblia.</p></div>'+wide('Imprimir certificado','window.print()'):'')+(j.awards.map(a=>row('★ '+esc(courses[a.course][0]),isoDay(a.date))).join('')||'Conclua uma jornada para ganhar sua primeira medalha.')+'<details><summary>Minhas anotações</summary>'+Object.entries(j.notes).filter(([,v])=>v).map(([i,v])=>'<p>Dia '+(+i+1)+' · '+esc(v)+'</p>').join('')+'</details>')}
