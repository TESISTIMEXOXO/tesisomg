import { useEffect } from 'react'

/**
 * Pone el título de la pestaña mientras la pantalla está montada y al salir devuelve el anterior.
 * No usa el <title> de React 19 porque el de index.html queda primero en el <head> y el navegador se queda con ese.
 */
export function useTitulo(titulo: string) {
  useEffect(() => {
    const anterior = document.title
    document.title = titulo
    return () => {
      document.title = anterior
    }
  }, [titulo])
}
