import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base '/' for real hosting: BrowserRouter deep links (/academy, /insights/x)
// need absolute asset URLs. The 'preview' mode build uses relative URLs and
// pairs with MemoryRouter for the claude.ai preview environment.
export default defineConfig(({ mode }) => ({
  base: mode === 'preview' ? './' : '/',
  plugins: [react(), tailwindcss()],
}))
