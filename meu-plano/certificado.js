// Certificado da Jornada: desenhado no próprio aparelho, como imagem, para sair igual na tela, no papel e na mensagem.
// Aprovado em 30/12/2026. As medidas são os milímetros da folha: 297x210 deitado (papel) e 108x192 em pé (celular).
// Etapa já premiada vale mesmo depois de repetida; a data é a do dia em que a última etapa foi concluída pela primeira vez.
const certified=()=>courses.every((_,i)=>passed(i))
const firstAward=i=>state.journey.awards.filter(a=>a.course===i).map(a=>a.date).sort()[0]
function certDate(){
 const last=courses.map((_,i)=>firstAward(i)||'').sort().at(-1)
 return last?new Date(last+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1º '):''
}
let certParts=null
function certLoad(){
 const face=(f,file,d)=>new FontFace(f,'url('+file+'.ttf)',d).load().then(x=>document.fonts.add(x)),logo=new Image()
 logo.src='conta/marca.jpg'
 certParts??=Promise.all([logo.decode().then(()=>logo),face('Gloock','gloock'),face('Crimson','crimson'),face('Crimson','crimson-negrito',{weight:'700'}),face('Crimson','crimson-italico',{style:'italic'})]).then(x=>x[0])
 certParts.catch(()=>{certParts=null})
 return certParts
}
function certDraw(logo,name,date,tall,dots){
 const canvas=document.createElement('canvas'),W=tall?108:297,H=tall?192:210
 canvas.width=Math.round(W*dots);canvas.height=Math.round(H*dots)
 const g=canvas.getContext('2d'),night='#0b1829',bronze='#7d5514',ink='#0b1829'
 g.scale(dots,dots)
 // letra pequena demais perde o ajuste fino: mede-se sempre dez vezes maior
 const font=(style,size,family)=>{g.font=style+' '+size*10+'px '+family}
 const width=(s,style,family)=>{font(style,10,family);return g.measureText(s).width/100}
 const box=(style,size,family)=>{font(style,size,family);const m=g.measureText('x');return [m.fontBoundingBoxAscent/10,m.fontBoundingBoxDescent/10]}
 // x: começo; top: alto da linha; line: altura dela
 const text=(s,x,top,size,line,color,style='400',family='Crimson,Georgia,serif',align='left')=>{
  const [up,down]=box(style,size,family);g.fillStyle=color;g.textAlign=align
  g.save();g.translate(x,top+(line-up-down)/2+up);g.scale(.1,.1);g.fillText(s,0,0);const w=g.measureText(s).width/10;g.restore();return x+(align==='left'?w:0)
 }
 const title='Gloock,Georgia,serif',pw=tall?W:122,ph=tall?100:H,[cx,cy,r0,r1]=tall?[54,50,33.6,44.5]:[61,97.5,41.6,54]
 g.fillStyle='#f9f3e6';g.fillRect(0,0,W,H);g.fillStyle=night;g.fillRect(0,0,pw,ph)
 const [lx,ly,lw]=tall?[22.4,25.3,63]:[22.7,67.4,76.5];g.drawImage(logo,lx,ly,lw,lw*logo.naturalHeight/logo.naturalWidth)
 // 365 raios, um para cada missão: 73 pontas de 5 raios, por isso o sol fecha certo
 const light=g.createRadialGradient(cx,cy,0,cx,cy,r1);light.addColorStop(r0/r1,'#ffe3a0');light.addColorStop(r0/r1*.55+.45,'#e6bc67');light.addColorStop(1,'#8f6a2b')
 g.strokeStyle=light;g.lineCap='round';g.lineWidth=r0*2*Math.PI/365*.4;g.beginPath()
 for(let i=0;i<365;i++){const a=(-90+(i-2)*360/365)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),f=r0+(r1-r0)*[.5,.66,1,.66,.5][i%5];g.moveTo(cx+r0*c,cy+r0*s);g.lineTo(cx+f*c,cy+f*s)}
 g.stroke()
 // o nome sai no maior tamanho que cabe: uma linha quando grande, até duas quando comprido
 const x0=tall?9:142,x1=tall?99:277,words=name.trim().split(/\s+/),unit=s=>width(s,'400',title)
 let lines=[words.join(' ')],pair=lines
 for(let i=1,best=Infinity;i<words.length;i++){const p=[words.slice(0,i).join(' '),words.slice(i).join(' ')],w=Math.max(...p.map(unit));if(w<best){best=w;pair=p}}
 let n=tall?13:19;const two=tall?10:14.5
 for(;n>2;n-=.5){if(unit(lines[0])*n<=x1-x0)break;if(n<=two&&Math.max(...pair.map(unit))*n<=x1-x0){lines=pair;break}}
 const said=['concluiu as 365 missões da Jornada','de educação financeira à luz da Bíblia.'],k=tall?{h:7.4,p:4.6,gap:5.5,up:1.4,down:2.4}:{h:10.2,p:5.8,gap:14,up:2.5,down:4.5}
 let y=109
 if(!tall){
  text('Cada raio é uma missão concluída.',61,186.9,5.2,6.5,'#e6bc67','400','Crimson,Georgia,serif','center')
  text('Moeda e Milagre',x0,20,6.4,6.4,bronze,'400',title)
  const foot=183.1,block=k.h*1.08+k.gap+k.p*3.9+k.up+n*1.08*lines.length+k.down+9+5.4*1.3
  y=26.4+(foot-26.4-block)/2
 }
 text('Certificado de conclusão',x0,y,k.h,k.h*1.08,ink,'400',title);y+=k.h*1.08+k.gap
 text('Certificamos que',x0,y,k.p,k.p*1.3,ink);y+=k.p*1.3+k.up
 for(const l of lines){text(l,x0,y,n,n*1.08,bronze,'400',title);y+=n*1.08}
 y+=k.down
 for(const l of said){text(l,x0,y,k.p,k.p*1.3,ink);y+=k.p*1.3}
 if(!tall){const x=text('“Muito bem, servo bom e fiel.”',x0,y+9,5.4,7.02,ink,'italic 400');text('Mateus 25:21',x+3.2,y+9,5.4,7.02,bronze)}
 const foot=tall?169.6:183.1,size=tall?4.1:4.8,line=tall?5.54:5.4,pad=tall?3:4.5
 g.fillStyle='#b28a3b';g.fillRect(x0,foot,x1-x0,.35)
 if(date)text(date,text('Concluído em ',x0,foot+pad,size,line,ink),foot+pad,size,line,ink,'700')
 if(tall)text('moedaemilagre.com.br',x0,foot+pad+(date?line:0),size,line,ink);else text('moedaemilagre.com.br',x1,foot+pad,size,line,ink,'400','Crimson,Georgia,serif','right')
 return canvas
}
// a imagem em pé fica pronta antes do toque: o celular só deixa compartilhar no mesmo instante do toque
let certFile=null
async function certShow(){
 const place=$('#cert'),name=state.name,date=certDate()
 certFile=null
 try{
  const logo=await certLoad(),wide=innerWidth>600,show=certDraw(logo,name,date,!wide,wide?6:9),image=certDraw(logo,name,date,true,10)
  if(!place.isConnected)return
  show.setAttribute('role','img');show.setAttribute('aria-label','Certificado de conclusão: '+name+' concluiu as 365 missões da Jornada'+(date?' em '+date:''))
  place.replaceChildren(show)
  const blob=await new Promise(r=>image.toBlob(r,'image/png'))
  if(!place.isConnected||!blob)return
  certFile=new File([blob],'certificado-moeda-e-milagre.png',{type:'image/png'})
  for(const b of dialog.querySelectorAll('.certDo button'))b.disabled=false
 }catch{if(place.isConnected)place.innerHTML='<p class="info" role="status">O certificado não abriu. Confira a internet e tente de novo.</p>'}
}
async function certSave(){
 if(!certFile)return
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[certFile]})){try{await navigator.share({files:[certFile]})}catch{}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(certFile);a.download=certFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function certPrint(){
 const image=new Image();image.alt='Certificado de conclusão'
 // 300 pontos por polegada na folha A4
 let page=certDraw(await certLoad(),state.name,certDate(),false,300/25.4)
 // o iPhone e o iPad não obedecem à folha deitada: a imagem vai girada e enche a folha em pé
 const turned=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 if(turned){const c=document.createElement('canvas');c.width=page.height;c.height=page.width;const g=c.getContext('2d');g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(page,0,0);page=c}
 image.src=page.toDataURL('image/png')
 await image.decode()
 certClear();const sheet=document.createElement('div');sheet.id='sheet';sheet.className=turned?'turned':'';sheet.innerHTML=turned?'':'<style>@page{size:A4 landscape;margin:0}</style>';sheet.append(image)
 document.body.append(sheet);document.body.classList.add('printing');print()
}
function certClear(){$('#sheet')?.remove();document.body.classList.remove('printing')}
dialog.addEventListener('close',()=>{if(!dialog.open)certClear()})
const certHtml=()=>'<div class="cert" id="cert"><p class="muted" role="status">Preparando o seu certificado…</p></div><div class="certDo">'+actions(btn('Salvar imagem','certSave()','gold'),btn('Imprimir','certPrint()')).replaceAll('<button','<button disabled')+'</div>'
// Enquanto faltam missões: o desenho apagado, sem o nome da pessoa e sem botões, só para mostrar o que vem no fim
const certSoonHtml=()=>'<figure class="certSoon"><div id="certSoon" aria-hidden="true"></div><figcaption>Conclua as 365 missões para receber o seu certificado.<small>'+state.journey.done.length+' de 365 missões</small></figcaption></figure>'
async function certSoon(){
 const place=$('#certSoon')
 // sem o desenho, a frase continua valendo sozinha
 try{const logo=await certLoad();if(place.isConnected)place.replaceChildren(certDraw(logo,'Seu nome','',false,4))}catch{}
}
