/**
 * PIX — geração do payload "copia e cola" (BR Code).
 *
 * O BR Code é o padrão do Banco Central sobre o EMV® QR Code: uma sequência de
 * campos no formato TLV (ID + tamanho + valor), fechada por um CRC-16.
 * Tudo é montado aqui no navegador — nenhuma chave PIX sai da máquina.
 *
 * Referências do formato: Manual do BR Code (BCB) e EMV® MPM.
 */

export interface DadosPix {
  /** Chave PIX: CPF/CNPJ, e-mail, telefone ou chave aleatória. */
  chave: string
  /** Nome do recebedor (máx. 25 caracteres no padrão). */
  nome: string
  /** Cidade do recebedor (máx. 15 caracteres). */
  cidade: string
  /** Valor em reais. 0 ou ausente = o pagador escolhe quanto pagar. */
  valor?: number
  /** Identificador da transação (máx. 25). Sem informar, usa "***". */
  txid?: string
  /** Mensagem opcional ao pagador. */
  descricao?: string
}

/** Monta um campo TLV: id + tamanho com 2 dígitos + valor. */
function tlv(id: string, valor: string): string {
  const tamanho = String(valor.length).padStart(2, '0')
  return `${id}${tamanho}${valor}`
}

/**
 * CRC-16/CCITT-FALSE — polinômio 0x1021, inicial 0xFFFF, sem reflexão.
 * É o que o padrão exige; qualquer outra variante gera QR que o banco recusa.
 */
export function crc16(payload: string): string {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/**
 * Remove acentos e caracteres fora do ASCII imprimível.
 * O padrão não aceita acentuação nos campos de nome/cidade — deixar passar
 * produz um código que alguns bancos leem torto e outros recusam.
 */
export function sanitizar(texto: string, max: number): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
    .slice(0, max)
    .toUpperCase()
}

/** Gera o payload completo do PIX copia-e-cola. */
export function gerarPayloadPix(dados: DadosPix): string {
  const chave = dados.chave.trim()
  if (!chave) throw new Error('Informe a chave PIX.')

  const nome = sanitizar(dados.nome || 'RECEBEDOR', 25)
  const cidade = sanitizar(dados.cidade || 'BRASIL', 15)
  const txid = sanitizar(dados.txid || '***', 25) || '***'

  // Merchant Account Information: GUI do PIX + chave (+ descrição opcional).
  let mai = tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', chave)
  if (dados.descricao?.trim()) {
    mai += tlv('02', sanitizar(dados.descricao, 72))
  }

  let payload =
    tlv('00', '01') + // Payload Format Indicator
    tlv('26', mai) + // Merchant Account Information (PIX)
    tlv('52', '0000') + // Merchant Category Code (não informado)
    tlv('53', '986') + // Moeda: 986 = BRL
    (dados.valor && dados.valor > 0 ? tlv('54', dados.valor.toFixed(2)) : '') +
    tlv('58', 'BR') + // País
    tlv('59', nome) +
    tlv('60', cidade) +
    tlv('62', tlv('05', txid)) // Additional Data: Reference Label

  // O CRC é calculado sobre TUDO, incluindo o próprio "6304".
  payload += '6304'
  return payload + crc16(payload)
}
