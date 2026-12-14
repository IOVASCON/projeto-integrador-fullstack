export async function api(caminho, metodo = 'GET', dados) {
  const opcoes = { method: metodo }

  if (dados !== undefined) {
    opcoes.headers = {
      'Content-Type': 'application/json'
    }
    opcoes.body = JSON.stringify(dados)
  }

  const resposta = await fetch(`/api${caminho}`, opcoes)

  const texto = await resposta.text()

  let resultado

  try {
    resultado = texto ? JSON.parse(texto) : null
  } catch {
    throw new Error('Resposta invalida do servidor.')
  }

  if (!resposta.ok) {
    throw new Error(
      resultado?.erro ||
      resultado?.mensagem ||
      `Erro HTTP ${resposta.status}`
    )
  }

  return resultado
}
