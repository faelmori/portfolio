import { describe, expect, it } from 'vitest'
import { detectar } from './detect'

/** Atalho: qual ferramenta a omnibox abriria para esta entrada. */
const principal = (s: string) => detectar(s)[0]

describe('detecção da omnibox', () => {
  it('reconhece um JWT e extrai o algoritmo', () => {
    // header {"alg":"HS256","typ":"JWT"} . payload {"sub":"123"} . assinatura
    const jwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.Ks_dQPZBB0Bh1WLL9wLh0mZBqTPFhq0nCLcOhX9Ktbo'
    const r = principal(jwt)
    expect(r?.slug).toBe('jwt')
    expect(r?.detalhe).toContain('HS256')
  })

  it('não deixa o Base64 roubar a vez do JWT (um JWT também é base64)', () => {
    const jwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.Ks_dQPZBB0Bh1WLL9wLh0mZBqTPFhq0nCLcOhX9Ktbo'
    expect(principal(jwt)?.tipo).toBe('JWT')
  })

  it('reconhece JSON válido e conta os campos', () => {
    const r = principal('{"id":42,"nome":"teste"}')
    expect(r?.slug).toBe('formatador-json')
    expect(r?.detalhe).toBe('2 campos')
  })

  it('ainda oferece o formatador para JSON quebrado (é onde se vê o erro)', () => {
    const r = principal('{"id":42,')
    expect(r?.slug).toBe('formatador-json')
    expect(r?.tipo).toContain('inválido')
  })

  it('reconhece CEP com e sem máscara, normalizando para dígitos', () => {
    expect(principal('01310-100')?.slug).toBe('cep')
    expect(principal('01310-100')?.valor).toBe('01310100')
    expect(principal('01310100')?.slug).toBe('cep')
  })

  it('reconhece CPF e CNPJ mascarados', () => {
    expect(principal('529.982.247-25')?.tipo).toBe('CPF')
    expect(principal('11.222.333/0001-81')?.tipo).toBe('CNPJ')
  })

  it('reconhece UUID e informa a versão', () => {
    const r = principal('0f5cadad-6ddb-42e5-92ef-1bc86778e869')
    expect(r?.slug).toBe('uuid')
    expect(r?.detalhe).toBe('v4')
  })

  it('reconhece cor hex, com ou sem cerquilha, e normaliza', () => {
    expect(principal('#35a7d4')?.slug).toBe('color-picker')
    expect(principal('35a7d4')?.valor).toBe('#35a7d4')
  })

  it('reconhece timestamp unix e mostra a data', () => {
    const r = principal('1785357980')
    expect(r?.slug).toBe('timestamp')
    expect(r?.detalhe).toBeTruthy()
  })

  it('recusa número fora de faixa plausível como timestamp', () => {
    expect(detectar('1234567890123456').some((d) => d.slug === 'timestamp')).toBe(false)
  })

  it('reconhece regex delimitada por barras', () => {
    const r = principal('/^\\w+@\\w+$/g')
    expect(r?.slug).toBe('regex-tester')
    expect(r?.valor).toBe('^\\w+@\\w+$')
  })

  it('calcula expressão aritmética', () => {
    const r = principal('1500*1.3')
    expect(r?.tipo).toBe('Cálculo')
    expect(r?.detalhe).toContain('1.950')
  })

  it('decodifica Base64 de texto, mas ignora ruído', () => {
    expect(principal('SGVsbG8gbXVuZG8=')?.slug).toBe('base64')
    // Sequência que casa o formato mas decodifica para bytes não-texto.
    expect(detectar('////////')?.some((d) => d.slug === 'base64')).toBe(false)
  })

  it('não inventa detecção para texto comum nem entrada curta', () => {
    expect(detectar('oi')).toHaveLength(0)
    expect(detectar('uma frase qualquer sem formato')).toHaveLength(0)
  })

  it('ordena por confiança — a mais específica vem primeiro', () => {
    const r = detectar('{"a":1}')
    expect(r[0].confianca).toBeGreaterThanOrEqual(r[r.length - 1].confianca)
  })
})
