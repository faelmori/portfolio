import { SITE } from '@/data/site'

/**
 * Conteúdo editorial — troque o texto à vontade. A estrutura (intro + o que faço
 * + como trabalho) costuma ser o que um recrutador ou cliente lê primeiro.
 */
export default function Sobre() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
        Sobre
      </h1>

      <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-ink-muted">
        <p>
          Sou {SITE.name}, engenheiro de software. Trabalho ponta a ponta: do modelo de
          dados e da API até a interface que o operador usa no dia a dia — com atenção
          especial ao que acontece quando o sistema encontra o mundo real.
        </p>
        <p>
          A <strong className="text-ink">Kubex</strong> é o guarda-chuva onde reúno esse
          trabalho. A ideia é simples: o que é infraestrutura vira biblioteca reutilizável;
          o que é domínio vira produto. Assim um copiloto de IA escrito para uma cozinha
          compartilhada reaproveita o mesmo motor de fluxo e a mesma camada de provedores
          que sustentam os outros serviços.
        </p>
        <p>
          As ferramentas deste site seguem a mesma linha: pequenas, diretas e sem
          fricção. Rodam inteiras no seu navegador — não pedem cadastro e não mandam o que
          você digita para servidor nenhum.
        </p>
      </div>

      <h2 className="mt-10 font-display text-lg font-bold text-ink">Como trabalho</h2>
      <ul className="mt-3 flex flex-col gap-2 text-sm text-ink-muted">
        {[
          'Decisões registradas: o porquê de uma escolha vale tanto quanto o código.',
          'Falhar barulhento em vez de degradar em silêncio — erro visível se conserta.',
          'Testar o que é regra de negócio, não o que é framework.',
          'Segurança como estrutura, não como convenção: o caminho fácil precisa ser o seguro.',
        ].map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
