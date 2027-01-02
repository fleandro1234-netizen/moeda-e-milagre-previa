const regra=(()=>{
// DESENHO. As regras da primeira entrega do Meu Plano, para provar os números das telas. Não é código do app.
// Dinheiro em centavos, inteiro. Mês no formato 'AAAA-MM'.
const soma = a => a.reduce((s, x) => s + x, 0)
const mais = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return String(Math.floor(t / 12)).padStart(4, '0') + '-' + String(t % 12 + 1).padStart(2, '0') }
const entre = (a, b) => { const f = m => { const [x, y] = m.split('-').map(Number); return x * 12 + y }; return f(b) - f(a) }

// Dívida cara: {n, v: quanto falta no começo do mês, p: {mês: parcela}}. Sem parcela combinada, p fica vazio.
// As próximas n parcelas de uma dívida cara. Quem paga antes tira as últimas.
const agenda = (x, m, n) => { let falta = x.v; return Array.from({ length: n }, (_, i) => { const q = Math.min(x.p?.[mais(m, i)] || 0, falta); falta -= q; return q }) }
const parcelasDoMes = (c, m) => (c.parcelas[m] || 0) + soma(c.caras.map(x => agenda(x, m, 1)[0]))
// O que ainda dá para pagar antes: o que falta, menos a parcela deste mês, que já saiu da sobra.
const faltaDasCaras = (c, m) => soma(c.caras.map(x => x.v - agenda(x, m, 1)[0]))
const pagarAntes = (caras, v, m) => caras.map(x => { const p = Math.min(v, x.v - agenda(x, m, 1)[0]); v -= p; return { ...x, v: x.v - p } })
// 1. Sobra firme: pagar uma conta, no dia ou antes da hora, não muda o número. Conta o que VENCE no mês.
//    O cartão é o maior entre o anotado e a fatura de costume: anotar uma compra nunca faz o número subir.
function sobra(c, m) {
  return c.renda - c.gastos - Math.max(c.cartao[m] || 0, c.faturaCostume) - parcelasDoMes(c, m)
}
// 2. Contas do ano: o que falta, dividido pelos meses até o mês anterior ao vencimento. A que vence neste mês, ou já venceu, entra inteira.
//    Conta de todo ano que já está completa no mês do vencimento começa a juntar para o ano seguinte, paga ou não.
//    O total do mês sobe para o real inteiro; no mês do vencimento entra o que faltar, com centavos.
//    Passou mais de um ano sem tocar em "Já paguei": vira uma vez por ano já coberto.
const virar = (ano, m) => ano.map(x => { while (x.todo && x.v > 0 && x.vence <= m && x.tem >= x.v) x = { ...x, tem: x.tem - x.v, vence: mais(x.vence, 12) }; return x })
const contaDoAno = (x, m) => { const falta = Math.max(0, x.v - x.tem), n = entre(m, x.vence); return n <= 0 ? falta : falta / n }
function contasDoAno(c, m) { const agora = soma(c.ano.filter(x => x.vence <= m).map(x => contaDoAno(x, m))), depois = soma(c.ano.filter(x => x.vence > m).map(x => contaDoAno(x, m))); return agora + Math.ceil(depois / 100 - 1e-6) * 100 }
// Reparte o depósito: primeiro a que vence antes, sem passar do que cada uma pede; o que sobrar adianta a mais próxima.
function repartir(ano, v, m) {
  const fila = ano.map(x => ({ ...x })).sort((a, b) => a.vence.localeCompare(b.vence)), pede = fila.map(x => Math.round(contaDoAno(x, m)))
  fila.forEach((x, i) => { const p = Math.min(v, pede[i]); x.tem += p; v -= p })
  for (const x of fila) { const p = Math.min(v, Math.max(0, x.v - x.tem)); x.tem += p; v -= p }
  return { ano: fila, resto: v }
}
// 3. Meta da reserva completa: meses × essencial + parcelas que vencem dentro desses meses.
const metaCompleta = (c, m) => c.meses * c.essencial + soma(Array.from({ length: c.meses }, (_, i) => c.parcelas[mais(m, i)] || 0)) + soma(c.caras.flatMap(x => agenda(x, m, c.meses)))
// 4. O degrau de agora. Cada um tem um alvo em dinheiro; quem já tem o alvo passa adiante.
function degrau(c, m) {
  if (c.atraso > 0 || sobra(c, m) < 0) return { n: 1, falta: c.atraso }
  if (c.reserva < c.inicial) return { n: 2, falta: c.inicial - c.reserva }
  if (faltaDasCaras(c, m) > 0) return { n: 3, falta: faltaDasCaras(c, m) }
  const meta = metaCompleta(c, m)
  return c.reserva < meta ? { n: 4, falta: meta - c.reserva } : { n: 5, falta: Infinity }
}
// 5. O número do mês: 80% da sobra, em reais inteiros. Primeiro o que está atrasado, depois as contas do ano, depois o degrau.
//    As contas do ano têm data, por isso podem levar o número até a sobra inteira.
function numeroDoMes(c, m) {
  if (!c.renda || !c.gastos) return { estado: 'falta informação' }
  const s = sobra(c, m); if (s <= 0) return { estado: 'sem sobra', falta: 0 - s }
  const ano = contasDoAno({ ano: virar(c.ano, m) }, m), parte = Math.floor(s * c.parte / 100 / 100) * 100, atraso = Math.min(c.atraso, parte)
  const total = Math.max(parte, Math.min(s, atraso + ano)), paraAno = Math.min(ano, total - atraso)
  if (!total) return { estado: 'sem sobra', falta: 0 }
  let resto = total - atraso - paraAno; const vai = atraso ? { 1: atraso } : {}, d = { ...c, atraso: c.atraso - atraso }
  for (let i = 0; resto > 0 && i < 5; i++) {
    const g = degrau(d, m), v = Math.min(resto, g.falta)
    vai[g.n] = (vai[g.n] || 0) + v; resto -= v
    if (g.n === 2 || g.n === 4) d.reserva += v; else if (g.n === 3) d.caras = pagarAntes(d.caras, v, m)
  }
  return { estado: 'ok', sobra: s, guardar: total, ano: paraAno, anoNaoCabe: ano - paraAno, vai, livre: s - total }
}
// O último mês fechado gastou mais de 10% acima do previsto? Diz quanto seria o número com aquele gasto. O número não muda sozinho.
const aviso = (c, m, gastou) => gastou * 10 > c.gastos * 11 ? numeroDoMes({ ...c, gastos: gastou }, m) : null
// 6. Por quantos dias a casa se mantém com a reserva: gasta mês a mês o essencial e a parcela de cada mês (mês de 30 dias).
function dias(c, m) {
  let tem = c.reserva, n = 0; const caras = c.caras.map(x => agenda(x, m, 360))
  if (!c.essencial) return null
  for (let i = 0; i < 1200 && tem > 0; i++) { const custo = c.essencial + (c.parcelas[mais(m, i)] || 0) + soma(caras.map(a => a[i] || 0)); if (tem >= custo) { tem -= custo; n += 30 } else { n += Math.floor(tem * 30 / custo); tem = 0 } }
  return n
}
const emPalavras = n => n < 60 ? n + (n === 1 ? ' dia' : ' dias') : Math.floor(n / 30) + ' meses'
// 7. Simula mês a mês, se o plano for seguido. `ate` diz quando parar. Mês que não fecha tira o que falta da reserva.
function seguir(c, desde, ate, limite, semBuraco) {
  let d = { ...c }
  for (let i = 0; i < limite; i++) {
    const m = mais(desde, i), r = numeroDoMes(d, m); d.ano = virar(d.ano, m)
    if (r.falta) { if (semBuraco) return null; d.reserva -= r.falta }
    if (r.estado === 'ok') { d.ano = repartir(d.ano, r.ano, m).ano; d.atraso -= r.vai[1] || 0; d.reserva += (r.vai[2] || 0) + (r.vai[4] || 0); d.caras = pagarAntes(d.caras, r.vai[3] || 0, m) }
    if (ate(d, m)) return m
    d.caras = d.caras.map(x => ({ ...x, v: x.v - agenda(x, m, 1)[0] }))
  }
  return null
}
// Mês em que a reserva completa fica pronta. Com dívida cara aberta a tela não mostra esta data, porque faltam os juros.
const pronta = (c, desde, limite = 600) => seguir(c, desde, (d, m) => degrau(d, m).n === 5, limite)
// Mês em que a reserva inicial se completa; nulo se não couber em 50 anos.
const inicialPronta = (c, desde) => seguir(c, desde, d => d.reserva >= d.inicial, 600)
// Mês em que a dívida cara acaba, sem contar juros. Passou de 12 meses, ou falta dinheiro em algum mês do caminho, não há data.
const quitada = (c, desde) => seguir(c, desde, (d, m) => faltaDasCaras(d, m) === 0, 12, true)
const ana = {
  renda: 320000, gastos: 181000, faturaCostume: 24000, cartao: { '2027-01': 24000 },
  parcelas: { '2027-01': 50000, '2027-02': 50000, '2027-03': 50000 }, essencial: 180000, meses: 3, parte: 80,
  inicial: 80000, atraso: 0, caras: [], reserva: 100000,
  ano: [{ n: 'IPVA', v: 50000, tem: 0, vence: '2028-01', todo: true }, { n: 'IPTU', v: 30000, tem: 0, vence: '2028-01', todo: true }, { n: 'Material escolar', v: 40000, tem: 0, vence: '2028-01', todo: true }],
}

return {soma,mais,entre,agenda,parcelasDoMes,faltaDasCaras,pagarAntes,sobra,virar,contaDoAno,contasDoAno,repartir,metaCompleta,degrau,numeroDoMes,aviso,dias,emPalavras,pronta,inicialPronta,quitada,ana}})()
