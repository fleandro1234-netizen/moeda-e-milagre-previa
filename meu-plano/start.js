names.push('Categorias',null,'Lixeira')
function startApp(){
 const previouslyTemporary=temporary
 temporary=true
 try{migrate();setupPlans();init7();temporary=previouslyTemporary;postDue();render();save()}
 catch{
 temporary=true;bootWarning='Não foi possível abrir os registros anteriores. Nenhum dado foi apagado.'
 state=personal?blankState():demo()
 migrate();setupPlans();init7();render()
 }
}
startApp()
