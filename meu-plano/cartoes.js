let selectedCard='',invoicePeriod=month
const merchant=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
function remember(n,c){state.rules['@'+merchant(n)]=c}
function guess(n){return state.rules['@'+merchant(n)]||([[/zara|renner|riachuelo|c&a/,'Roupa'],[/arezzo|schutz|centauro/,'Sapato'],[/carrefour|pao de acucar|assa[ií]/,'Mercado'],[/droga|drogaria/,'Saúde'],[/netflix|spotify|disney/,'Assinaturas'],[/ifood|burger/,'Restaurantes']].find(([r])=>r.test(merchant(n)))?.[1]||classify(n))}
function ensureInvoiceCard(name,due,text=''){
 if(cardAt(name))return
 const closing=merchant(text).match(/emissao e envio\s+(\d{1,2})\b/)
 const day=+due.slice(-2)
 state.cards.push({n:name,id:unique(),due:day,close:closing?Number(closing[1]):day>7?day-7:day+21})
}
