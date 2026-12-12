import { createApp } from './app.js'
import { env } from './config/env.js'
import { closeDb } from './db/index.js'
import { initDatabase } from './db/init.js'

try {
  await initDatabase()
} catch (err) {
  console.error(`[db] could not start: ${err.message}`)
  if (err.code) console.error(`[db] error code: ${err.code}`)
  process.exit(1)
}

const server = createApp().listen(env.port, () => {
  console.log(`[server] API listening on http://localhost:${env.port}/api  (${env.isProd ? 'production' : 'development'})`)
  console.log(`[server] allowed origins: ${env.clientUrls.join(', ')}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(async () => { await closeDb(); process.exit(0) }))
}
