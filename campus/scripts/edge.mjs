import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true })
  .filter(f => statSync('dist/' + f).isFile()).sort().map(f => '/' + f.replaceAll('\\', '/'))
const handler = readFileSync('cloudflare/handler.mjs', 'utf8')
const digest = createHash('sha256').update(handler)
for (const file of files) digest.update(file).update('\0').update(readFileSync('dist' + file))
const release = digest.digest('hex').slice(0, 16)
mkdirSync('.edge', {recursive: true})
writeFileSync('.edge/worker.mjs', handler.replace('export function createCampus', 'function createCampus') +
  '\nexport default createCampus(' + JSON.stringify(files) + ', "' + release + '")\n')
console.log('Campus release ' + release + ' with ' + files.length + ' static files')
