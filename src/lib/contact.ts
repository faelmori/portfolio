import { SITE } from '@/data/site'

export interface MensagemContato {
  nome: string
  email: string
  assunto: string
  mensagem: string
}

export type ResultadoEnvio =
  | { ok: true; via: 'api' | 'mailto' }
  | { ok: false; erro: string }

/**
 * Endpoint de contato. Ausente (o padrão) = o envio sai pelo cliente de e-mail
 * da pessoa, sem backend.
 *
 * Só configure isto apontando para um endpoint com proteção real contra abuso
 * (limite por IP, verificação de origem, anti-bot). Um formulário público que
 * dispara e-mail sem essas guardas vira relay de spam — e quem responde pelo
 * domínio é você.
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined

/** Monta o corpo do e-mail preservando o que a pessoa escreveu. */
export function comoTexto(m: MensagemContato): string {
  return [`Nome: ${m.nome}`, `E-mail: ${m.email}`, '', m.mensagem].join('\n')
}

/** Link mailto com assunto e corpo já preenchidos. */
export function linkMailto(m: MensagemContato): string {
  const assunto = m.assunto.trim() || 'Contato pelo site'
  return `mailto:${SITE.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(comoTexto(m))}`
}

export interface ErrosContato {
  nome?: string
  email?: string
  mensagem?: string
}

/** Validação mínima — o suficiente para a resposta ser possível. */
export function validar(m: MensagemContato): ErrosContato {
  const erros: ErrosContato = {}
  if (!m.nome.trim()) erros.nome = 'Como devo te chamar?'
  if (!m.email.trim()) erros.email = 'Preciso de um e-mail para responder.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email.trim()))
    erros.email = 'Esse e-mail parece incompleto.'
  if (m.mensagem.trim().length < 10) erros.mensagem = 'Conte um pouco mais (mín. 10 caracteres).'
  return erros
}

/**
 * Envia a mensagem. Sem endpoint configurado, abre o cliente de e-mail com tudo
 * preenchido — caminho que não depende de servidor nenhum e funciona mesmo com o
 * backend fora do ar.
 */
export async function enviar(
  m: MensagemContato,
  armadilha = '',
): Promise<ResultadoEnvio> {
  if (!ENDPOINT) {
    window.location.href = linkMailto(m)
    return { ok: true, via: 'mailto' }
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: m.nome,
        email: m.email,
        subject: m.assunto,
        message: m.mensagem,
        // Campo da armadilha anti-robô do servidor: vazio quando é gente.
        website: armadilha,
      }),
    })
    if (!res.ok) {
      const corpo = await res.json().catch(() => null)
      return { ok: false, erro: corpo?.message ?? `Não consegui enviar (HTTP ${res.status}).` }
    }
    return { ok: true, via: 'api' }
  } catch {
    return { ok: false, erro: 'Sem resposta do servidor. Verifique a conexão.' }
  }
}
