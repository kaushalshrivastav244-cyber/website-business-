import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const directory = dirname(fileURLToPath(import.meta.url))
const frontendUrl = 'http://127.0.0.1:5173'
const frontendProcess = spawn(
  process.execPath,
  [join(directory, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '127.0.0.1'],
  { cwd: directory, stdio: 'inherit' },
)
const processes = [
  spawn(process.execPath, ['server.js'], {
    cwd: directory,
    stdio: 'inherit',
  }),
  frontendProcess,
]

const openBrowser = () => {
  if (process.platform === 'win32') {
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', frontendUrl], {
      cwd: directory,
      windowsHide: true,
      stdio: 'ignore',
      detached: true,
    }).unref()
  } else if (process.platform === 'darwin') {
    spawn('open', [frontendUrl], { stdio: 'ignore', detached: true }).unref()
  } else {
    spawn('xdg-open', [frontendUrl], { stdio: 'ignore', detached: true }).unref()
  }
}

let browserOpened = false
const waitForFrontend = async (attempt = 0) => {
  if (stopping || browserOpened || attempt >= 60) return

  try {
    const response = await fetch(frontendUrl)
    if (response.ok) {
      browserOpened = true
      openBrowser()
      console.log(`Website ready at ${frontendUrl}`)
      return
    }
  } catch {
    // Vite may still be starting.
  }

  setTimeout(() => waitForFrontend(attempt + 1), 250)
}

let stopping = false
const stopAll = (exitCode = 0) => {
  if (stopping) return
  stopping = true
  for (const child of processes) {
    if (child.exitCode === null && child.signalCode === null) child.kill()
  }
  process.exitCode = exitCode
}

waitForFrontend()

for (const child of processes) {
  child.on('error', (error) => {
    console.error('Could not start a website service:', error.message)
    stopAll(1)
  })
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`Website service stopped${code ? ` with exit code ${code}` : ''}.`)
      stopAll(code || 0)
    }
  })
}

process.on('SIGINT', () => stopAll())
process.on('SIGTERM', () => stopAll())
