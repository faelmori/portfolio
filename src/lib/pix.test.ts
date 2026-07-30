import { describe, expect, it } from 'vitest'
import { crc16, gerarPayloadPix, sanitizar } from './pix'

describe('PIX / BR Code', () => {
  it('calcula o CRC-16/CCITT-FALSE do vetor conhecido', () => {
    // Vetor clássico da variante: "123456789" → 0x29B1.
    expect(crc16('123456789')).toBe('29B1')
  })

  it('fecha o payload com um CRC de 4 hex sobre tudo, inclusive o "6304"', () => {
    const p = gerarPayloadPix({
      chave: 'teste@exemplo.com',
      nome: 'Rafael Mori',
      cidade: 'Sao Paulo',
    })
    expect(p.slice(-8, -4)).toBe('6304')
    const corpo = p.slice(0, -4)
    expect(p.slice(-4)).toBe(crc16(corpo))
    expect(p.slice(-4)).toMatch(/^[0-9A-F]{4}$/)
  })

  it('começa com o indicador de formato e traz o GUI do PIX', () => {
    const p = gerarPayloadPix({ chave: 'x@y.com', nome: 'N', cidade: 'C' })
    expect(p.startsWith('000201')).toBe(true)
    expect(p).toContain('BR.GOV.BCB.PIX')
  })

  it('usa moeda BRL (986) e país BR', () => {
    const p = gerarPayloadPix({ chave: 'x@y.com', nome: 'N', cidade: 'C' })
    expect(p).toContain('5303986')
    expect(p).toContain('5802BR')
  })

  it('inclui o valor quando informado e omite quando zero', () => {
    const com = gerarPayloadPix({ chave: 'k', nome: 'N', cidade: 'C', valor: 12.5 })
    expect(com).toContain('540512.50') // id 54, tamanho 05, "12.50"

    const sem = gerarPayloadPix({ chave: 'k', nome: 'N', cidade: 'C', valor: 0 })
    expect(sem).not.toContain('5405')
  })

  it('respeita o formato TLV: cada campo declara o próprio tamanho', () => {
    const p = gerarPayloadPix({ chave: 'abc', nome: 'N', cidade: 'C' })
    // Campo 00 (formato) tem tamanho 02 e valor "01".
    expect(p.startsWith('0002' + '01')).toBe(true)
    // Dentro do 26 vem o GUI com tamanho 14.
    expect(p).toContain('0014BR.GOV.BCB.PIX')
  })

  it('sanitiza acentos e limita o tamanho dos campos', () => {
    expect(sanitizar('São Paulo', 15)).toBe('SAO PAULO')
    expect(sanitizar('Coração', 4)).toBe('CORA')
    expect(sanitizar('  José  ', 25)).toBe('JOSE')
  })

  it('não deixa acentuação entrar no payload', () => {
    const p = gerarPayloadPix({
      chave: 'k',
      nome: 'José Antônio',
      cidade: 'São Paulo',
    })
    expect(p).toContain('JOSE ANTONIO')
    expect(p).toContain('SAO PAULO')
    // Nenhum byte fora do ASCII imprimível.
    expect(/^[\x20-\x7E]*$/.test(p)).toBe(true)
  })

  it('usa *** como txid padrão', () => {
    const p = gerarPayloadPix({ chave: 'k', nome: 'N', cidade: 'C' })
    expect(p).toContain('0503***')
  })

  it('recusa payload sem chave', () => {
    expect(() => gerarPayloadPix({ chave: '  ', nome: 'N', cidade: 'C' })).toThrow()
  })
})
