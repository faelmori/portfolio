/**
 * MOTOR DE DETECÇÃO — o cérebro da omnibox.
 *
 * Recebe qualquer coisa que a pessoa colou e responde: "isto é um JWT", "isto é
 * um CEP", "isto é JSON". Cada detector devolve uma CONFIANÇA; o de maior
 * confiança vira a sugestão principal, os demais viram alternativas ("serve
 * também").
 *
 * Regras de projeto:
 * - Ordem não importa: quem decide é a confiança, não a posição na lista. Assim
 *   acrescentar um detector nunca quebra os outros.
 * - Nada de heurística frouxa: um Base64 qualquer não pode roubar a vez de um
 *   JWT (que TAMBÉM é base64). Detectores específicos pontuam mais alto.
 * - Zero rede. Tudo decidido no cliente, na hora.
 */

export interface Deteccao {
  /** slug da ferramenta que resolve isto (bate com o registry). */
  slug: string
  /** Rótulo curto: "JWT", "CEP", "JSON". Aparece como "detectei: X". */
  tipo: string
  /** 0..100 — quanto mais específico o formato, maior. */
  confianca: number
  /** Texto já normalizado para a ferramenta consumir (trim, sem máscara…). */
  valor: string
  /** Detalhe opcional mostrado ao lado ("3 campos", "expira em 2h"). */
  detalhe?: string
}

type Detector = (bruto: string) => Deteccao | null

const soDigitos = (s: string) => s.replace(/\D/g, '')

/* ── Detectores ───────────────────────────────────────────────────────────── */

/** JWT: três blocos base64url separados por ponto, com header decodificável. */
const detectaJwt: Detector = (s) => {
  const t = s.trim()
  const partes = t.split('.')
  if (partes.length !== 3) return null
  if (!partes.every((p) => /^[A-Za-z0-9_-]+$/.test(p))) return null
  try {
    const header = JSON.parse(atob(partes[0].replace(/-/g, '+').replace(/_/g, '/')))
    if (!header.alg) return null
    return {
      slug: 'jwt',
      tipo: 'JWT',
      confianca: 98,
      valor: t,
      detalhe: `alg ${header.alg}`,
    }
  } catch {
    return null
  }
}

/** JSON: precisa realmente parsear — nada de "começa com chave". */
const detectaJson: Detector = (s) => {
  const t = s.trim()
  if (!/^[[{]/.test(t)) return null
  try {
    const dados = JSON.parse(t)
    const n = Array.isArray(dados) ? dados.length : Object.keys(dados).length
    return {
      slug: 'formatador-json',
      tipo: 'JSON',
      confianca: 95,
      valor: t,
      detalhe: Array.isArray(dados) ? `${n} itens` : `${n} campos`,
    }
  } catch {
    // JSON quebrado ainda é intenção de JSON — confiança menor, mas vale abrir
    // o formatador, que aponta a linha do erro.
    return { slug: 'formatador-json', tipo: 'JSON (inválido)', confianca: 60, valor: t }
  }
}

/** CEP: 8 dígitos, com ou sem máscara. */
const detectaCep: Detector = (s) => {
  const t = s.trim()
  if (!/^\d{5}-?\d{3}$/.test(t)) return null
  return { slug: 'cep', tipo: 'CEP', confianca: 90, valor: soDigitos(t) }
}

/** CPF/CNPJ: 11 ou 14 dígitos com máscara típica (evita confundir com números soltos). */
const detectaDocumento: Detector = (s) => {
  const t = s.trim()
  const d = soDigitos(t)
  const temMascara = /[.\-/]/.test(t)
  if (d.length === 11 && (temMascara || /^\d{11}$/.test(t))) {
    return {
      slug: 'cpf-cnpj',
      tipo: 'CPF',
      confianca: temMascara ? 92 : 70,
      valor: t,
    }
  }
  if (d.length === 14 && (temMascara || /^\d{14}$/.test(t))) {
    return {
      slug: 'cpf-cnpj',
      tipo: 'CNPJ',
      confianca: temMascara ? 92 : 70,
      valor: t,
    }
  }
  return null
}

/** UUID canônico. */
const detectaUuid: Detector = (s) => {
  const t = s.trim()
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) return null
  const versao = t[14]
  return { slug: 'uuid', tipo: 'UUID', confianca: 94, valor: t, detalhe: `v${versao}` }
}

/** Cor HEX. */
const detectaCor: Detector = (s) => {
  const t = s.trim()
  if (!/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t)) return null
  return {
    slug: 'color-picker',
    tipo: 'Cor',
    confianca: 88,
    valor: t.startsWith('#') ? t : `#${t}`,
  }
}

/** Base64: só entra se decodificar para texto legível (senão é ruído). */
const detectaBase64: Detector = (s) => {
  const t = s.trim()
  if (t.length < 8 || t.length % 4 !== 0) return null
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return null
  try {
    const bin = atob(t)
    // fatal: true faz o decoder ERRAR em byte inválido em vez de devolver "�".
    // Sem isso, lixo binário passa como se fosse texto.
    const texto = new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    )
    // E o que sobra precisa ser majoritariamente imprimível.
    const imprimiveis = [...texto].filter(
      (c) => c === '\n' || c === '\t' || (c >= ' ' && c !== ''),
    ).length
    if (texto.length === 0 || imprimiveis / texto.length < 0.85) return null
    return { slug: 'base64', tipo: 'Base64', confianca: 72, valor: t }
  } catch {
    return null // não é UTF-8 válido → não é base64 de texto
  }
}

/** Expressão aritmética: só dígitos e operadores, e que avalie a um número. */
const detectaCalculo: Detector = (s) => {
  const t = s.trim().replace(/,/g, '.')
  if (!/^[\d\s+\-*/().%]+$/.test(t)) return null
  if (!/[+\-*/]/.test(t)) return null // sem operador é só um número
  try {
    // Entrada já restrita a dígitos e operadores pelo teste acima.
    const valor = Function(`"use strict"; return (${t})`)() as unknown
    if (typeof valor !== 'number' || !Number.isFinite(valor)) return null
    return {
      slug: 'conversor-unidades',
      tipo: 'Cálculo',
      confianca: 80,
      valor: t,
      detalhe: `= ${valor.toLocaleString('pt-BR', { maximumFractionDigits: 6 })}`,
    }
  } catch {
    return null
  }
}

/** Regex: delimitada por barras, ou com metacaracteres suficientes para ser intencional. */
const detectaRegex: Detector = (s) => {
  const t = s.trim()
  const delimitada = /^\/.+\/[gimsuy]*$/.test(t)
  const metas = (t.match(/[\\^$.*+?()[\]{}|]/g) ?? []).length
  if (!delimitada && metas < 3) return null
  const corpo = delimitada ? t.slice(1, t.lastIndexOf('/')) : t
  try {
    new RegExp(corpo)
  } catch {
    return null
  }
  return {
    slug: 'regex-tester',
    tipo: 'Regex',
    confianca: delimitada ? 90 : 55,
    valor: corpo,
  }
}

/** Timestamp Unix (segundos ou milissegundos), em faixa plausível. */
const detectaTimestamp: Detector = (s) => {
  const t = s.trim()
  if (!/^\d{10}$|^\d{13}$/.test(t)) return null
  const ms = t.length === 13 ? Number(t) : Number(t) * 1000
  const data = new Date(ms)
  const ano = data.getFullYear()
  if (ano < 2000 || ano > 2100) return null
  return {
    slug: 'timestamp',
    tipo: 'Timestamp',
    confianca: 85,
    valor: t,
    detalhe: data.toLocaleString('pt-BR'),
  }
}

const DETECTORES: Detector[] = [
  detectaJwt,
  detectaJson,
  detectaCep,
  detectaDocumento,
  detectaUuid,
  detectaCor,
  detectaTimestamp,
  detectaRegex,
  detectaCalculo,
  detectaBase64,
]

/**
 * Roda todos os detectores e devolve as suspeitas ordenadas por confiança.
 * A primeira é a sugestão principal; as demais viram "serve também".
 */
export function detectar(entrada: string): Deteccao[] {
  const t = entrada.trim()
  if (t.length < 2) return []

  return DETECTORES.map((d) => {
    try {
      return d(t)
    } catch {
      return null // um detector com defeito não pode derrubar a busca
    }
  })
    .filter((r): r is Deteccao => r !== null)
    .sort((a, b) => b.confianca - a.confianca)
}
