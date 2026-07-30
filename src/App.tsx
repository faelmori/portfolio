import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ContactFab } from '@/components/contact/ContactFab'

// Páginas em chunks separados — a home não carrega o código das outras.
const Home = lazy(() => import('@/pages/Home'))
const Ferramentas = lazy(() => import('@/pages/Ferramentas'))
const ToolPage = lazy(() => import('@/pages/ToolPage'))
const Projetos = lazy(() => import('@/pages/Projetos'))
const Sobre = lazy(() => import('@/pages/Sobre'))
const Contato = lazy(() => import('@/pages/Contato'))
const NotFound = lazy(() => import('@/pages/NotFound'))

/** Toda navegação começa no topo (o padrão do browser confunde em SPA). */
function ScrollToTop() {
  const { pathname } = useLocation()
  // Corpo em bloco de propósito: com corpo conciso a arrow devolveria o retorno
  // de scrollTo, e o React trataria esse valor como função de limpeza (quebra).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">
          <ErrorBoundary>
            <Suspense fallback={<div className="h-64" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/ferramentas" element={<Ferramentas />} />
                <Route path="/ferramentas/:slug" element={<ToolPage />} />
                <Route path="/projetos" element={<Projetos />} />
                <Route path="/sobre" element={<Sobre />} />
                <Route path="/contato" element={<Contato />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
        <ContactFab />
      </div>
    </BrowserRouter>
  )
}
