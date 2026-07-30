/**
 * Cron — tradução para português e cálculo das próximas execuções.
 * Formato de 5 campos: minuto hora dia-do-mês mês dia-da-semana.
 */

export interface CampoCron {
  nome: string
  valores: number[]
  curinga: boolean
}

const LIMITES: [number, number][] = [
  [0, 59], // minuto
  [0, 23], // hora
  [1, 31], // dia do mês
  [1, 12], // mês
  [0, 6], // dia da semana (0 = domingo)
]
const NOMES = ['minuto', 'hora', 'dia do mês', 'mês', 'dia da semana']

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

const APELIDOS: Record<string, string> = {
  '@hourly': '0 * * * *',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@weekly': '0 0 * * 0',
  '@monthly': '0 0 1 * *',
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
}

// Expande um campo ("*/15", "1-5", "1,3") na lista de valores que ele casa.
// (comentário de linha de propósito: a sequência de passo fecharia um /* */)
function expandir(campo: string, min: number, max: number): number[] {
  const valores = new Set<number>()

  for (const parte of campo.split(',')) {
    const [base, passoTxt] = parte.split('/')
    const passo = passoTxt ? parseInt(passoTxt, 10) : 1
    if (passo <= 0 || Number.isNaN(passo)) throw new Error(`Passo inválido em "${parte}"`)

    let ini = min
    let fim = max
    if (base !== '*' && base !== '') {
      const [a, b] = base.split('-')
      ini = parseInt(a, 10)
      fim = b !== undefined ? parseInt(b, 10) : passoTxt ? max : ini
      if (Number.isNaN(ini) || Number.isNaN(fim)) throw new Error(`Valor inválido: "${parte}"`)
      if (ini < min || fim > max) throw new Error(`"${parte}" fora da faixa ${min}-${max}`)
    }
    for (let v = ini; v <= fim; v += passo) valores.add(v)
  }

  return [...valores].sort((x, y) => x - y)
}

export function parseCron(expressao: string): CampoCron[] {
  const bruto = expressao.trim().toLowerCase()
  const texto = APELIDOS[bruto] ?? bruto
  const campos = texto.split(/\s+/)
  if (campos.length !== 5) {
    throw new Error(`Um cron tem 5 campos (recebi ${campos.length}): minuto hora dia mês semana`)
  }
  return campos.map((c, i) => ({
    nome: NOMES[i],
    valores: expandir(c, LIMITES[i][0], LIMITES[i][1]),
    curinga: c === '*',
  }))
}

function lista<T>(valores: T[], formata: (v: T) => string): string {
  if (valores.length === 1) return formata(valores[0])
  if (valores.length === 2) return `${formata(valores[0])} e ${formata(valores[1])}`
  return valores.slice(0, -1).map(formata).join(', ') + ' e ' + formata(valores[valores.length - 1])
}

/** Descreve a expressão em português corrente. */
export function descrever(expressao: string): string {
  const [min, hora, dia, mes, semana] = parseCron(expressao)

  let quando: string
  if (min.curinga && hora.curinga) quando = 'A cada minuto'
  else if (min.valores.length > 1 && hora.curinga)
    quando = `Nos minutos ${lista(min.valores, String)} de cada hora`
  else if (hora.curinga) quando = `Todo minuto ${min.valores[0]} de cada hora`
  else if (min.curinga) quando = `A cada minuto das ${lista(hora.valores, (h) => `${h}h`)}`
  else {
    const horarios = hora.valores.map(
      (h) => `${String(h).padStart(2, '0')}:${String(min.valores[0]).padStart(2, '0')}`,
    )
    quando = `Às ${lista(horarios, String)}`
    if (min.valores.length > 1) {
      quando = `Nos minutos ${lista(min.valores, String)} das ${lista(hora.valores, (h) => `${h}h`)}`
    }
  }

  const partes: string[] = [quando]
  if (!semana.curinga) partes.push(`toda ${lista(semana.valores, (d) => DIAS[d])}`)
  if (!dia.curinga) partes.push(`no dia ${lista(dia.valores, String)}`)
  if (!mes.curinga) partes.push(`em ${lista(mes.valores, (m) => MESES[m - 1])}`)
  if (dia.curinga && semana.curinga && mes.curinga) partes.push('todos os dias')

  return partes.join(', ')
}

/** Próximas execuções a partir de agora (varredura minuto a minuto, com teto). */
export function proximasExecucoes(expressao: string, quantas = 5, agora = new Date()): Date[] {
  const [min, hora, dia, mes, semana] = parseCron(expressao)
  const setMin = new Set(min.valores)
  const setHora = new Set(hora.valores)
  const setDia = new Set(dia.valores)
  const setMes = new Set(mes.valores)
  const setSemana = new Set(semana.valores)

  const saida: Date[] = []
  const cursor = new Date(agora)
  cursor.setSeconds(0, 0)
  cursor.setMinutes(cursor.getMinutes() + 1)

  // Teto de ~4 anos em minutos: evita laço infinito com expressão impossível
  // (ex.: 30 de fevereiro).
  const maxIteracoes = 60 * 24 * 366 * 4
  for (let i = 0; i < maxIteracoes && saida.length < quantas; i++) {
    if (
      setMin.has(cursor.getMinutes()) &&
      setHora.has(cursor.getHours()) &&
      setMes.has(cursor.getMonth() + 1) &&
      // No cron, dia-do-mês e dia-da-semana se combinam por OU quando ambos
      // estão restritos — comportamento do padrão, não engano.
      (dia.curinga || semana.curinga
        ? setDia.has(cursor.getDate()) && setSemana.has(cursor.getDay())
        : setDia.has(cursor.getDate()) || setSemana.has(cursor.getDay()))
    ) {
      saida.push(new Date(cursor))
    }
    cursor.setMinutes(cursor.getMinutes() + 1)
  }
  return saida
}
