import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { ErrorApi } from './lib/api'
import { iniciarTema } from './lib/tema'
import { router } from './router'
import './styles/index.css'

iniciarTema()

/* Si la cookie venció a mitad de uso, cualquier 401 cierra la sesión en caché y ConSesion manda a ingresar. */
function siVencioLaSesion(error: Error) {
  if (error instanceof ErrorApi && error.status === 401) queryClient.setQueryData(['sesion'], null)
}

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: siVencioLaSesion }),
  mutationCache: new MutationCache({ onError: siVencioLaSesion }),
  defaultOptions: {
    queries: { staleTime: 60 * 1000, retry: (fallas, error) => fallas < 1 && !(error instanceof ErrorApi && error.status < 500) },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
