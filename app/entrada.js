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
