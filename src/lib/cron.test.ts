import { describe, expect, it } from 'vitest'
import { descrever, parseCron, proximasExecucoes } from './cron'

describe('cron', () => {
  it('expande curinga, listas, faixas e passos', () => {
    expect(parseCron('0 0 * * *')[0].valores).toEqual([0])
    expect(parseCron('*/15 * * * *')[0].valores).toEqual([0, 15, 30, 45])
    expect(parseCron('0 9-11 * * *')[1].valores).toEqual([9, 10, 11])
    expect(parseCron('0 8,20 * * *')[1].valores).toEqual([8, 20])
  })

  it('aceita apelidos', () => {
    expect(parseCron('@daily')[1].valores).toEqual([0])
    expect(parseCron('@weekly')[4].valores).toEqual([0])
  })

  it('recusa expressão malformada', () => {
    expect(() => parseCron('0 0 *')).toThrow(/5 campos/)
    expect(() => parseCron('0 99 * * *')).toThrow(/faixa/)
    expect(() => parseCron('*/0 * * * *')).toThrow(/Passo/)
  })

  it('descreve em português', () => {
    expect(descrever('0 0 * * *')).toContain('00:00')
    expect(descrever('* * * * *')).toContain('cada minuto')
    expect(descrever('*/15 * * * *')).toContain('minutos 0, 15, 30 e 45')
    expect(descrever('0 9 * * 1')).toContain('segunda')
  })

  it('calcula as próximas execuções', () => {
    const base = new Date('2026-03-10T10:30:00')
    const p = proximasExecucoes('0 12 * * *', 3, base)
    expect(p).toHaveLength(3)
    expect(p[0].getHours()).toBe(12)
    expect(p[0].getMinutes()).toBe(0)
    // dias consecutivos
    expect(p[1].getDate()).toBe(p[0].getDate() + 1)
  })

  it('não trava com expressão impossível (30 de fevereiro)', () => {
    const p = proximasExecucoes('0 0 30 2 *', 1, new Date('2026-01-01T00:00:00'))
    expect(p).toHaveLength(0)
  })
})
