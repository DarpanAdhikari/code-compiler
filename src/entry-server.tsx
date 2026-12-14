import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './App'
import { Toaster } from './components/ui/Toast'
import { ThemeProvider } from './hooks/useTheme'

export function render(url: string) {
  return renderToString(
    <ThemeProvider>
      <StaticRouter location={url}>
        <AppRoutes />
        <Toaster />
      </StaticRouter>
    </ThemeProvider>,
  )
}
