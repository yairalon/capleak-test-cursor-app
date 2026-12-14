import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

const redirect = sessionStorage.getItem('tn-redirect')
if (redirect) {
  sessionStorage.removeItem('tn-redirect')
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  if (redirect.startsWith(base)) {
    const rest = redirect.slice(base.length) || '/'
    window.history.replaceState(null, '', base + rest)
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
