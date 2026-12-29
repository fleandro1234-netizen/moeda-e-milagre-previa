'use strict'
// Prévia sem servidor: a tela de entrada aceita os dois usuários de exemplo.
// A conferência é feita neste navegador e não protege nada: serve para mostrar a entrada funcionando.
// As frases são as do aplicativo com servidor.
const USERS = new Map([['ana@exemplo.test', 'ana'], ['marcos@exemplo.test', 'marcos']])
const SECRET = 'previa2026'
const BAD_LOGIN = 'E-mail ou senha incorretos'
const FAILED = 'Não foi possível concluir. Tente de novo.'

if (new URLSearchParams(location.search).get('recomecar')) {
  try {
    for (const who of USERS.values()) localStorage.removeItem('mm-previa-729:' + who)
    sessionStorage.removeItem('mm-previa-quem')
  } catch {}
  history.replaceState(null, '', location.pathname)
}

const owner = document.querySelector('form[data-form="entrar"]')
const bad = owner.querySelector('[role=alert]')
owner.addEventListener('submit', event => {
  event.preventDefault()
  bad.textContent = ''
  const who = USERS.get(owner.querySelector('#email').value.trim().toLowerCase())
  if (!who || owner.querySelector('#secret').value !== SECRET) {
    bad.textContent = BAD_LOGIN
    return
  }
  try {
    sessionStorage.setItem('mm-previa-quem', who)
  } catch {
    bad.textContent = FAILED
    return
  }
  location.replace('./')
})

// O olhinho: mostra e esconde o que foi digitado em cada campo de senha.
for (const input of document.querySelectorAll('input[type=password]')) {
  const box = document.createElement('span')
  const eye = document.createElement('button')
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  for (const [d, kind] of [
    ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', ''],
    ['M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', ''],
    ['M4 4l16 16', 'off'],
  ]) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    line.setAttribute('d', d)
    if (kind) line.setAttribute('class', kind)
    svg.append(line)
  }
  const show = on => {
    input.type = on ? 'text' : 'password'
    eye.setAttribute('aria-pressed', String(on))
    eye.setAttribute('aria-label', on ? 'Esconder a senha' : 'Mostrar a senha')
  }
  // o nome do campo não pode ganhar o texto do botão, que fica dentro do mesmo rótulo
  input.setAttribute('aria-label', input.closest('label').textContent.trim())
  // visível, o campo vira texto comum: sem maiúscula nem correção automática
  input.setAttribute('autocapitalize', 'none')
  input.setAttribute('autocorrect', 'off')
  input.spellcheck = false
  box.className = 'pw'
  eye.type = 'button'
  eye.append(svg)
  input.before(box)
  box.append(input, eye)
  show(false)
  eye.addEventListener('click', () => show(input.type === 'password'))
  // ao enviar, volta a esconder
  input.form.addEventListener('submit', () => show(false))
}
