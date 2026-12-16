import MarkdownIt from 'markdown-it'
import katex from 'katex'
import { models } from '../src/models.js'

export const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const md = MarkdownIt({ html: false, linkify: false, typographer: false })
// Math is rendered at build time. Code spans and fenced code stay literal.
md.inline.ruler.before('escape', 'math', (state, silent) => {
  const p = state.pos,
    src = state.src
  if (src[p] !== '$') return false
  const delimiter = src[p + 1] === '$' ? '$$' : '$'
  const end = src.indexOf(delimiter, p + delimiter.length)
  if (end < 0 || end >= state.posMax) return false
  if (!silent) {
    const token = state.push('math', 'math', 0)
    token.content = src.substring(p + delimiter.length, end)
    token.block = delimiter === '$$'
  }
  state.pos = end + delimiter.length
  return true
})
md.renderer.rules.math = (tokens, i) =>
  katex.renderToString(tokens[i].content, {
    displayMode: tokens[i].block,
    output: 'htmlAndMathml',
    trust: false,
    throwOnError: true,
    strict: 'error',
    maxExpand: 500,
  })
function demonstration(id) {
  const { controls, plot } = models[id]
  const data = plot(controls.map((c) => c[4]))
  return `<figure class="demo" data-model="${id}">
    <svg role="img" viewBox="0 0 440 296" aria-labelledby="plot-description">${data.svg}</svg>
    <figcaption aria-live="polite" id="plot-description"><strong>${data.result}</strong> <span>${data.detail}</span></figcaption>
    <div class="controls" hidden>${controls.map(([name, min, max, step, val], i) => `<div class="control"><label for="input-${i}">${name}</label><input id="input-${i}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><span aria-hidden="true">${val}</span></div>`).join('')}
    <div class="actions">${id === 'waves' ? '<button data-trace>Trace</button>' : ''}<button data-reset>Reset</button></div></div>
    <noscript>Enable JavaScript to vary the parameters. The figure shows the starting example.</noscript></figure>`
}
export function renderMarkdown(source, model) {
  const chunks = source.split(/^:::demo$/m)
  if (chunks.length !== (model ? 2 : 1))
    throw Error('Check demo markup for ' + model)
  return chunks
    .map((chunk) => md.render(chunk))
    .join(model ? demonstration(model) : '')
}
