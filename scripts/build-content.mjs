// Собирает компактный src/data/seed.json из database/zachetka_seed.json.
// Запуск: npm run build:content
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const seed = JSON.parse(readFileSync(join(root, 'database/zachetka_seed.json'), 'utf8'))

// Латинский безопасный id для адресов вида /discipline/s7_b1_58
const TR = { Б: 'b', У: 'u', П: 'p', С: 's', В: 'v', Д: 'd' }
const slug = (code) =>
  [...code].map((c) => TR[c] ?? c).join('').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase()

const bySubject = new Map()
for (const q of seed.questions) {
  const correct = q.options.findIndex((o) => o.is_correct)
  if (q.options.length !== 4 || correct < 0) throw new Error(`Некорректный вопрос ${q.id}`)
  if (!bySubject.has(q.subject_id)) bySubject.set(q.subject_id, [])
  bySubject.get(q.subject_id).push([q.id, q.text, q.options.map((o) => o.text), correct, q.explanation])
}

const ids = new Set()
const subjects = seed.subjects.map((s) => {
  const id = `s${s.semester}_${slug(s.code)}`
  if (ids.has(id)) throw new Error(`Повтор id ${id}`)
  ids.add(id)
  return { id, seedId: s.id, code: s.code, title: s.title, semester: s.semester, assessments: s.assessments, kind: s.kind, q: bySubject.get(s.id) ?? [] }
})

const out = { version: seed.metadata.version, semesters: seed.semesters.map((x) => x.id), subjects }
writeFileSync(join(root, 'src/data/seed.json'), JSON.stringify(out))
const total = subjects.reduce((n, s) => n + s.q.length, 0)
console.log(`seed.json: ${subjects.length} позиций плана, ${total} вопросов`)
