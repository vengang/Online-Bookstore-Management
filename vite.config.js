import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

function pagesRedirectPlugin() {
  const redirects = {
    '/': '/src/pages/index.html',
    '/index.html': '/src/pages/index.html',
    '/browsebook.html': '/src/pages/browsebook.html',
    '/view_detail.html': '/src/pages/view_detail.html',
    '/cart.html': '/src/pages/cart.html',
    '/orders.html': '/src/pages/orders.html',
    '/account.html': '/src/pages/account.html',
    '/login.html': '/src/pages/login.html',
    '/admin.html': '/src/pages/admin.html',
  }

  return {
    name: 'pages-redirect',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [pathname, query] = (req.url || '').split('?')
        if (redirects[pathname]) {
          const location = query ? `${redirects[pathname]}?${query}` : redirects[pathname]
          res.writeHead(302, { Location: location })
          res.end()
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    pagesRedirectPlugin(),
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'src/pages/index.html'),
        browsebook: resolve(process.cwd(), 'src/pages/browsebook.html'),
        view_detail: resolve(process.cwd(), 'src/pages/view_detail.html'),
        cart: resolve(process.cwd(), 'src/pages/cart.html'),
        orders: resolve(process.cwd(), 'src/pages/orders.html'),
        account: resolve(process.cwd(), 'src/pages/account.html'),
        login: resolve(process.cwd(), 'src/pages/login.html'),
        admin: resolve(process.cwd(), 'src/pages/admin.html'),
      },
    },
  },
})
