import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const assets = fileURLToPath(new URL('../src/assets/', import.meta.url))
const manifest = JSON.parse(readFileSync(new URL('../media.json', import.meta.url)))
const pending = []
for (const [name, expected] of Object.entries(manifest)) {
  if (!/^[a-zA-Z0-9_-]+\.(webp|ttf|png|pdf)$/.test(name)) throw Error('Invalid media name')
  const path = join(assets, name)
  const present = existsSync(path)
  if (!present && !process.argv[2]) throw Error('Missing ' + name + '. Supply the preview assets directory to scripts/media.mjs')
  const data = readFileSync(present ? path : join(process.argv[2], name))
  if (createHash('sha256').update(data).digest('hex') !== expected) throw Error('Media mismatch for ' + name)
  if (!present) pending.push([path, data])
}
for (const [path, data] of pending) writeFileSync(path, data, { flag: 'wx' })
console.log('Verified', Object.keys(manifest).length, 'media files. Imported', pending.length)
