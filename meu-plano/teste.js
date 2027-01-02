/* TESTE. Entra no lugar do sync.js: a conta é inventada e fica só neste aparelho. Nenhum pedido sai daqui. */
const Situacoes=(()=>{
 const base=()=>JSON.parse(JSON.stringify({"name":"Ana","items":[["Farmácia",80,6,"2026-12-12","Saúde","Cartão de crédito",null,"Cartão azul",{"id":"i0"}],["Mercado",60,6,"2026-12-18","Mercado","Cartão de crédito",null,"Cartão azul",{"id":"i1"}],["Lanchonete",55,6,"2026-12-19","Restaurantes","Cartão de crédito",null,"Cartão azul",{"id":"i2"}],["Loja de roupa",45,6,"2026-12-20","Roupa","Cartão de crédito",null,"Cartão azul",{"id":"i3"}],["Salário CLT",3200,5,"2027-01-05","Salário CLT",null,null,null,{"id":"s1"}],["Moradia",800,6,"2027-01-05","Moradia","Pix",null,null,{"id":"i5"}],["Salário CLT",3200,5,"2026-12-05","Salário CLT",null,null,null,{"id":"dez6"}],["Moradia",800,6,"2026-12-08","Moradia","Pix",null,null,{"id":"dez7"}],["Mercado",620,6,"2026-12-08","Mercado","Pix",null,null,{"id":"dez8"}],["Água, energia e internet",230,6,"2026-12-08","Água, energia e internet","Pix",null,null,{"id":"dez9"}],["Transporte",160,6,"2026-12-08","Transporte","Pix",null,null,{"id":"dez10"}],["Lazer",140,6,"2026-12-08","Lazer","Pix",null,null,{"id":"dez11"}],["Generosidade",60,6,"2026-12-08","Generosidade","Pix",null,null,{"id":"dez12"}]],"plans":[{"id":1,"n":"Loja de móveis","p":500,"count":3,"date":"2027-01-15","cat":"Moradia","kind":"Carnê ou crediário"}],"cards":[{"n":"Cartão azul","id":"c1","close":28,"due":10,"archived":false,"sample":false}],"bills":[],"labels":{"5":["Saldo mês anterior","Salário CLT","Pró-labore","Distribuição de lucros","Prestação de serviços","Comissões","Vendas","Aluguéis","Investimentos","Aposentadoria e benefícios","Renda extra","Outras receitas"],"6":["Saldo mês anterior","Roupa","Sapato","Mercado","Moradia","Transporte","Saúde","Contas da casa","Educação","Lazer","Restaurantes","Beleza","Generosidade","Dívidas","Outros","Assinaturas","Encargos do cartão","Mercado › sabão","Mercado › carnes","Previdência social","Água, energia e internet"]},"journey":{"course":0,"done":[0,1],"awards":[{"course":0,"date":"2026-12-26"}],"notes":{"0":"Atividade 1 registrada","1":"Atividade 2 registrada"},"drafts":{"2":"Rascunho da terceira atividade"}},"reserves":{"pending":0,"sorted":true,"groups":[{"name":"Tesouro Direto","cents":0},{"name":"CDB","cents":0},{"name":"Poupança","cents":100000},{"name":"Ações","cents":0},{"name":"Criptomoedas","cents":0}]},"debts":[],"goal":1000,"saved":350,"res":2300,"income":3200,"out":1810,"day":0,"focus":0,"extra":0,"paid":0,"has":1,"schema":1,"counter":1,"rules":{"@farmacia exemplo":"Saúde"},"legacy":[],"labels75":true,"previousMonthLabels":true,"sources":["CLT"],"bin":[],"ignored":[],"goalName":"Viagem em família","catalog":[],"categoryMoves":{"6":{"@Lazer":"Restaurantes"}},"owed":[],"forecast":[{"k":5,"cat":"Salário CLT","v":3200},{"k":6,"cat":"Moradia","v":800},{"k":6,"cat":"Mercado","v":520},{"k":6,"cat":"Água, energia e internet","v":210},{"k":6,"cat":"Transporte","v":130},{"k":6,"cat":"Lazer","v":90},{"k":6,"cat":"Generosidade","v":60}]})),ano=[['ipva','IPVA',50000],['iptu','IPTU',30000],['escola','Material escolar',40000]]
 const plano=(x={})=>({v:1,renda:'igual',meses:3,parte:80,essencial:{cats:['Moradia','Mercado','Água, energia e internet','Transporte'],cartao:14000},inicial:{v:80000,n:'Uma ida ao dentista'},caras:[],moves:[],caixas:[{id:'emergencia',k:'emergencia',n:'Reserva de emergência',v:0,ini:100000},...ano.map(([id,n,v])=>({id,k:'ano',n,v,ini:0,vence:'2028-01',todo:true}))],...x})
 const com=(f,x)=>{const d=base();d.plan=plano(x);f?.(d);return d},poup=(d,c)=>{d.reserves.groups.find(g=>g.name==='Poupança').cents=c}
 const banco=d=>{d.owed=[{id:'emp1',k:'aberta',n:'Empréstimo do banco',date:'2027-12-10',log:[{id:'l1',date:'2026-12-02',v:1200,paid:0}]}]}
 const J='2027-01-05'
 return {
  zero:['Ana, sem plano ainda','Comece por aqui: responda às quatro perguntas.',J,base],
  pronto:['Ana, com o plano pronto','O número do mês, os degraus, "Já guardei" e "Precisei usar".',J,()=>com()],
  sobra:['Mês em que não sobra','A renda caiu para R$ 2.400.',J,()=>com(d=>{d.forecast.find(f=>f.k===5).v=2400;d.income=2400;d.items.find(x=>x[2]===5&&x[3]===J)[1]=2400})],
  cara:['Dívida cara','Empréstimo do banco de R$ 1.200, com juro alto.',J,()=>com(banco,{caras:['emp1']})],
  atraso:['Conta atrasada','R$ 180 em atraso.',J,()=>com(null,{atraso:{id:'a1',v:18000}})],
  contas:['Chegaram as contas do ano','Um ano depois, janeiro de 2028. A reserva está completa.','2028-01-05',()=>{const d=JSON.parse(JSON.stringify(base()).replaceAll('2027-01','2028-01').replaceAll('2026-12','2027-12'));d.plans=[];d.plan=plano();for(const c of d.plan.caixas)c.ini=c.k==='ano'?c.v:540000;poup(d,660000);return d}],
  falta:['Falta informação','Ana ainda não anotou os gastos previstos.',J,()=>com(d=>{d.forecast=d.forecast.filter(f=>f.k===5);d.out=0})],
  meta:['Quem já tinha uma meta','Meta de R$ 10.000 escolhida antes, sem plano.',J,()=>{const d=base();d.reserves.goal=1000000;return d}],
  nova:['Conta nova','Nada anotado ainda.',J,()=>{const d=base();Object.assign(d,{items:[],plans:[],forecast:[],income:0,out:0,owed:[],cards:[]});poup(d,0);return d}],
 }
})()
const remote=(()=>{
 const K='mm-teste-meu-plano',ler=()=>{try{return JSON.parse(localStorage.getItem(K))}catch{return null}},por=x=>{try{localStorage.setItem(K,JSON.stringify(x));return true}catch{return false}}
 const cria=q=>({q,dia:Situacoes[q][2],doc:Situacoes[q][3]()}),pedida=new URLSearchParams(location.search).get('s')
 let tudo=pedida&&Situacoes[pedida]?cria(pedida):ler();if(!tudo?.doc||!Situacoes[tudo.q])tudo=cria('zero')
 por(tudo)
 const status=()=>document.getElementById('syncState'),hora=()=>Date.parse(tudo.dia+'T12:00:00-03:00')
 async function boot(){
  barra()
  for(const file of ['app','fin','parcelas','cartoes','money','bill','principios','path','updates','cursos','aprender','folha','saldos','juntar','leitor','fatura','importar','ajuda','fale','medalhas','certificado','avisos','regra','plano','start'])await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=file+'.js';s.onload=ok;s.onerror=()=>fail(Error(file));document.body.append(s)}).catch(e=>{status().textContent='Falha ao abrir: '+e.message;throw e})
 }
 function save(d){tudo.doc=JSON.parse(JSON.stringify(d));const ok=por(tudo);status().textContent=ok?'Salvo neste aparelho':'Não deu para salvar neste aparelho';status().className=ok?'saved':''}
 function barra(){
  const b=document.createElement('div');b.id='barraTeste';b.innerHTML='<b>TESTE</b><span>'+tudo.dia.split('-').reverse().join('/')+' · dados inventados</span><button type="button" onclick="remote.lista()">Situações</button><button type="button" onclick="remote.avanca()">Mês seguinte</button>'
  document.body.prepend(b);document.head.insertAdjacentHTML('beforeend','<style>#barraTeste{display:flex;gap:8px;align-items:center;background:#7a1f5c;color:#fff;padding:6px 12px;font:13px system-ui}#barraTeste span{flex:1;line-height:1.25}#barraTeste button{background:#fff;color:#5d1546;padding:7px 11px;font-size:13px;border-radius:8px;min-height:36px;white-space:nowrap}</style>')
 }
 const lista=()=>modal('Situações para testar','<p>Cada uma recomeça do zero, com dados inventados. Nada aqui chega ao aplicativo de verdade.</p>'+Object.entries(Situacoes).map(([k,[t,s]])=>'<button type="button" class="course" onclick="remote.abre(\''+k+'\')"><span>'+t+'<small style="display:block">'+s+'</small></span><b>'+(k===tudo.q?'✓':'›')+'</b></button>').join(''))
 const recarrega=()=>{por(tudo);location.href=location.pathname},abre=q=>{tudo=cria(q);recarrega()}
 const avanca=()=>{const [a,m]=tudo.dia.split('-').map(Number);tudo.dia=(m===12?a+1:a)+'-'+String(m%12+1).padStart(2,'0')+'-05';tudo.doc=JSON.parse(JSON.stringify(state));recarrega()}
 return {boot,save,lista,abre,avanca,now:hora,notes:()=>[],download(){},retry(){},logout:()=>lista(),entered:async()=>true,initial:()=>tudo.doc}
})()
remote.boot()
