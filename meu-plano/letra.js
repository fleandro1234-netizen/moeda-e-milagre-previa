// Letra ampliada nos ajustes do aparelho: o valor em dinheiro não parte no meio, e o menu de baixo não cobre o fim das telas.
// Só age no valor que partiu e no menu que cresceu: com a letra normal e o valor cabendo, nada muda.
{
 const nav=document.querySelector('nav'),places=document.querySelectorAll('main,dialog'),smaller=new Set()
 const lines=(text,m)=>{
  const range=document.createRange();range.setStart(text,m.index);range.setEnd(text,m.index+m[0].length)
  return new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size
 }
 const split=text=>[...text.data.matchAll(/-?R\$\s?[\d.]+,\d\d/g)].some(m=>lines(text,m)>1)
 // diminui aos poucos, só até caber; a medida é em relação à letra em volta, que já vem ampliada pelo aparelho
 function shrink(text){
  const e=text.parentElement,before=e.style.fontSize,size=x=>parseFloat(getComputedStyle(x).fontSize),full=size(e)/size(e.parentElement)
  for(let part=.95;part>.35;part-=.05){e.style.fontSize=full*part+'em';if(!split(text)){smaller.add(e);return}}
  e.style.fontSize=before
 }
 function check(){
  for(const e of smaller)if(!e.isConnected)smaller.delete(e)
  for(const place of places){
   const walk=document.createTreeWalker(place,NodeFilter.SHOW_TEXT);let text
   while(text=walk.nextNode())if(split(text))shrink(text)
  }
 }
 function again(){
  document.documentElement.style.setProperty('--menu',nav.offsetHeight+'px')
  for(const e of smaller)e.style.fontSize=''
  smaller.clear();check()
 }
 // antes de a tela nova aparecer; e quando uma lista, janela ou parte escondida abre
 const watch=new MutationObserver(check)
 for(const place of places)watch.observe(place,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['open','hidden']})
 // virar o aparelho ou trocar o tamanho da letra com o aplicativo aberto
 addEventListener('resize',again)
 globalThis.ResizeObserver&&new ResizeObserver(again).observe(nav)
 again()
}
