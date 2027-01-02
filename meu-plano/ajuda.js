// Vídeos de ajuda: um "?" no alto de todas as telas. Só abre quando a pessoa toca; o vídeo da tela em que ela está vem primeiro.
const films=['Criar a sua conta','Anotar o que entra e o que sai','Cartão de crédito','O que você deve','Planejar os próximos meses','Minhas reservas','A Jornada','Corrigir erros e cuidar da conta','Ler o código da conta','Para que serve o Moeda e Milagre','Descobrir para onde o dinheiro vai','Decidir antes de o mês apertar']
const filmOf={0:10,1:11,2:7,4:8,5:2,6:2,7:4,8:5,9:6,11:12,12:3,13:2,15:8}
const playIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>'
function filmList(){
 const line=(n,c)=>'<button type="button" class="link '+c+'" onclick="film('+n+')">'+playIcon+'<span>'+films[n-1]+'</span></button>',here=filmOf[page]
 modal('Vídeos de ajuda','<div class="menuList films">'+(here?line(here,'menuMain here'):'')+films.map((_,i)=>i+1).filter(n=>n!==here).map(n=>line(n,'')).join('')+'</div>'+gold('Fale com o Moeda e Milagre','talk()'))
}
function film(n){
 globalThis.countUse?.('video:'+n)
 modal(films[n-1],'<video class="film" src="videos/'+String(n).padStart(2,'0')+'.mp4" controls playsinline preload="metadata"></video><p class="info" id="filmNote" role="status" hidden>O vídeo não abriu. Confira a internet e tente de novo.</p>'+btn('Ver todos os vídeos','filmList()','link wide'))
 const v=$('.film');v.onerror=()=>{$('#filmNote').hidden=false};v.play()?.catch(()=>{})
}
// Fechou a janela ou mudou de tela: o som para.
dialog.addEventListener('close',()=>{if(!dialog.open)$('dialog .film')?.remove()})
