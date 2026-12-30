// Medalhas da Jornada: uma por etapa, com o símbolo da passagem. Cada raio é uma missão da etapa; os das quinze somam 365.
// Os símbolos são traços numa grade de 48, com o centro em 24,24.
const medalArt=[
 // baú do tesouro
 '<path d="M10 24v11h28V24"/><path d="M10 24v-3a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v3z"/><path d="M21 21.500h6v7h-6z" class="f"/>',
 // muro de Neemias
 '<path d="M9 37V15h6v4h6v-4h6v4h6v-4h6v22z"/><path d="M9 25h30M19 19.500v5.500M30 19.500v5.500M14 25v6M34 25v6M9 31h10M29 31h10"/><path d="M19 37v-5a5 5 0 0 1 10 0v5z" class="f"/>',
 // vaso de azeite e a gota
 '<path d="M19 9h10M20.500 9v6c-5.500 2.500-8 6-8 10.500 0 5.500 4.500 9.500 8 13h7c3.500-3.500 8-7.500 8-13 0-4.500-2.500-8-8-10.500V9M18 38.500h12M20.500 11.500c-6.500-1.500-10 3-7.500 9M27.500 11.500c6.500-1.500 10 3 7.500 9"/><path d="M24 20.500c2.800 3.600 4 5.400 4 7.400a4 4 0 0 1-8 0c0-2 1.200-3.800 4-7.400z" class="f"/>',
 // espiga de trigo
 '<path d="M24 40V14"/><path d="M24 8c2.600 2.600 2.600 5.400 0 8-2.600-2.600-2.600-5.400 0-8zM24 21c.5-4 3-6 7-6 0 4-3 6-7 6zM24 21c-.5-4-3-6-7-6 0 4 3 6 7 6zM24 28c.5-4 3-6 7-6 0 4-3 6-7 6zM24 28c-.5-4-3-6-7-6 0 4 3 6 7 6zM24 35c.5-4 3-6 7-6 0 4-3 6-7 6zM24 35c-.5-4-3-6-7-6 0 4 3 6 7 6z" class="f"/>',
 // torre
 '<path d="M15 38l2-19h14l2 19z"/><path d="M14 19v-8h4v3h4v-3h4v3h4v-3h4v8z"/><path d="M21 38v-5a3 3 0 0 1 6 0v5zM22.500 23h3v4h-3z" class="f"/><path d="M11 38h26"/>',
 // formiga
 '<path d="M27 25l-2 9M23 25l-1 9M19.500 25.500L16 34M31 27l3 7M35 19l2-6M37 20l4-4"/><ellipse cx="14" cy="24" rx="6.500" ry="5" class="f"/><ellipse cx="25" cy="23" rx="4.500" ry="3.200" class="f"/><circle cx="34" cy="21.500" r="4" class="f"/>',
 // talentos: pilhas de moedas que crescem
 '<path d="M9 33.500h8v4H9zM20 33.500h8v4h-8zM20 28h8v4h-8zM31 33.500h8v4h-8zM31 28h8v4h-8zM31 22.500h8v4h-8z" class="f"/><circle cx="24" cy="16" r="6"/><path d="M24 13v6M21.500 15.200h5"/>',
 // celeiro
 '<path d="M9 22l4.500-8L24 9l10.500 5 4.500 8M12 20v18h24V20"/><path d="M18 38V26h12v12M18 26l12 12M30 26L18 38"/><path d="M21.500 16h5v5h-5z" class="f"/>',
 // o pão repartido em oito
 '<path d="M26.86 25.19L38.96 25.05A15 15 0 0 1 35.32 33.84zM25.19 26.86L33.84 35.32A15 15 0 0 1 25.05 38.96zM22.81 26.86L22.95 38.96A15 15 0 0 1 14.16 35.32zM21.14 25.19L12.68 33.84A15 15 0 0 1 9.04 25.05zM21.14 22.81L9.04 22.95A15 15 0 0 1 12.68 14.16zM22.81 21.14L14.16 12.68A15 15 0 0 1 22.95 9.04zM25.19 21.14L25.05 9.04A15 15 0 0 1 33.84 12.68zM26.86 22.81L35.32 14.16A15 15 0 0 1 38.96 22.95z" class="f" stroke-width=".8"/>',
 // coroa de Salomão
 '<path d="M11 33L8.500 17l8.500 7 7-12 7 12 8.500-7L37 33z"/><path d="M11 35.500h26v3H11z" class="f"/><circle cx="24" cy="10.500" r="2" class="f"/><circle cx="8" cy="15" r="2" class="f"/><circle cx="40" cy="15" r="2" class="f"/>',
 // balança
 '<path d="M24 11v26M12 15h24M12 15l-5 12h10zM36 15l-5 12h10zM17 38h14"/><path d="M6.500 27h11a5.500 5.500 0 0 1-11 0zM30.500 27h11a5.500 5.500 0 0 1-11 0z" class="f"/><circle cx="24" cy="11" r="2.200" class="f"/>',
 // ovelha do rebanho
 '<path d="M16 32v6.500M20.500 33v5.500M27 33v5.500M31 32v6.500"/><path d="M14 32a5.500 5.500 0 0 1-3-10 5.500 5.500 0 0 1 6-6 6.500 6.500 0 0 1 11-1 6 6 0 0 1 6 5M32 32a6 6 0 0 1-9 1 6 6 0 0 1-9-1M32 32c2-.8 3-2 3.300-4"/><path d="M31 19.500c-1.500-.6-2.600-1.800-3-3.300 1.800-.4 3.300-.1 4.600.8 1.300-.8 3-1 4.700-.4 2.700 1 4.600 4.200 5.200 7.500.3 1.900-1.300 3-3 2.800-2.700-.2-4.200 1-6 .6-3-.7-3.700-5-2.500-8z" class="f"/><circle cx="36.500" cy="20.500" r="1.100" fill="#0b1829" stroke="none"/>',
 // mão que ajuda
 '<path d="M24 25.500c-6-4-8.500-7-8.500-10.500a4.600 4.600 0 0 1 8.500-2.500 4.600 4.600 0 0 1 8.500 2.500c0 3.500-2.500 6.500-8.500 10.500z" class="f"/><path d="M8 29h5l5 2h7a2.500 2.500 0 0 1 0 5h-6M27 33.500l9-4.500a2.600 2.600 0 0 1 2.600 4.500L27 40.500H17l-4-2H8"/>',
 // árvore com raízes
 '<path d="M24 24v12M24 30l5-4M24 32l-5-4M24 36c-2 3-5 3-8 3M24 36c2 3 5 3 8 3M24 36v5"/><path d="M15 26a6 6 0 0 1-2-11 6.500 6.500 0 0 1 8-6 6.500 6.500 0 0 1 9 1 6.500 6.500 0 0 1 5.500 7.500A5.500 5.500 0 0 1 33 27H15z"/><circle cx="19" cy="18" r="1.700" class="f"/><circle cx="25" cy="14.500" r="1.700" class="f"/><circle cx="29.500" cy="20.500" r="1.700" class="f"/>',
 // chave do mordomo
 '<circle cx="16.500" cy="16.500" r="7.500"/><circle cx="16.500" cy="16.500" r="2.500" class="f"/><path d="M22 22l15 15M31 31l4.500-4.500M35 35l4-4"/>']
// um metal por nível, do bronze ao ouro claro: [borda clara, borda escura, traço]
const medalMetal=[['#d69a62','#7c4519','#eebd90'],['#d8dde2','#76818d','#eef1f4'],['#f0cd7c','#9a6d1e','#f3d48c'],['#f7dc92','#b07a1c','#fbe6b0'],['#fff0c2','#cf9a35','#fff3d0']]
function medal(i,won=true){
 const n=courses[i][1],k=won?medalMetal[courses[i].level]:['#d9cdb9','#b9ad98','#a2967f'],id='md'+i,at=(r,a)=>{a=(a/n-.25)*2*Math.PI;return (60+r*Math.cos(a)).toFixed(2)+' '+(60+r*Math.sin(a)).toFixed(2)};let sun='M'
 for(let r=0;r<n;r++)sun+=(r?'L':'')+at(49.500,r-.5)+'L'+at(59,r)
 return '<svg class="medal'+(won?'':' off')+'" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="'+id+'" x1=".15" y1="0" x2=".85" y2="1"><stop stop-color="'+k[0]+'"/><stop offset=".5" stop-color="'+k[1]+'"/><stop offset="1" stop-color="'+k[0]+'"/></linearGradient></defs>'
  +(won?'<path d="'+sun+'z" fill="'+k[1]+'"/>':'<path d="'+sun+'z" fill="none" stroke="'+k[0]+'" stroke-width="1.500" stroke-linejoin="round"/>')
  +(won?'<circle cx="60" cy="60" r="48" fill="url(#'+id+')"/>':'')
  +(won?'<circle cx="60" cy="60" r="40" fill="#0b1829"/><circle cx="60" cy="60" r="44" fill="none" stroke="#0b1829" stroke-opacity=".45" stroke-width="1.600" stroke-dasharray=".1 4.219" stroke-linecap="round"/>':'')
  +'<g transform="translate(60 60) scale(1.480) translate(-24 -24)" fill="none" stroke="'+k[2]+'" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">'+medalArt[i].replaceAll('class="f"','fill="'+k[2]+'"')+'</g></svg>'
}
// Conquistas: o certificado (apagado enquanto a Jornada não acaba) e as quinze medalhas, com as que faltam só no contorno.
function medals(title='Minhas conquistas'){
 const j=state.journey,full=certified()
 modal(title,(full?certHtml():certSoonHtml())+(j.awards.length?'':'<p>Conclua uma etapa da Jornada para ganhar sua primeira medalha.</p>')
  +levels.map((l,k)=>'<h3 class="medalLevel">Nível '+(k+1)+' · '+l+'</h3><ul class="medals">'+courses.slice(k*3,k*3+3).map((c,h)=>{const i=k*3+h,won=passed(i),date=firstAward(i);return '<li'+(won?'':' class="off"')+'>'+medal(i,won)+'<b>'+esc(c[0])+'</b><small>'+(won?(date?isoDay(date):'Concluída'):progressFor(c)+' de '+c[1]+' missões')+'</small></li>'}).join('')+'</ul>').join('')
  +'<details><summary>Minhas anotações</summary>'+Object.entries(j.notes).filter(([,v])=>v).map(([i,v])=>'<p>Dia '+(+i+1)+' · '+esc(v)+'</p>').join('')+'</details>')
 full?certShow():certSoon()
}
