import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, renameSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(here, '../..')
const rootConfig = join(projectRoot, 'quasar.config.ts')
const backupConfig = join(projectRoot, 'quasar.config.pinegrow-base.ts')
const proxyConfig = join(here, 'quasar.config.proxy.ts')

let restored = false

function restore() {
  if (restored) return
  restored = true

  if (existsSync(rootConfig)) {
    rmSync(rootConfig)
  }

  if (existsSync(backupConfig)) {
    renameSync(backupConfig, rootConfig)
  }
}

function fail(message) {
  console.error(message)
  process.exit(1)
}

if (!existsSync(rootConfig)) {
  fail('Pinegrow managed launch could not find root quasar.config.ts.')
}

if (existsSync(backupConfig)) {
  fail('Pinegrow managed launch found an existing quasar.config.pinegrow-base.ts backup. Refusing to continue.')
}

renameSync(rootConfig, backupConfig)
copyFileSync(proxyConfig, rootConfig)

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['quasar', 'dev', ...process.argv.slice(2)],
  {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
  },
)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal)
  })
}

process.on('exit', restore)
process.on('uncaughtException', error => {
  console.error(error)
  restore()
  process.exit(1)
})

child.on('exit', (code, signal) => {
  restore()
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 0)
})
