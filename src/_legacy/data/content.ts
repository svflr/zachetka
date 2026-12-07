import type { Question, QuestionSet, Discipline, Access } from '../types'
import seed from './seed.json'

// q(id, текст, правильный, [неправильные], пояснение, позиция?)
// Позиция правильного ответа (0–3) задана явно или считается от id — порядок вариантов всегда один и тот же.
function makeQ(setId: string) {
  return (id: string, text: string, correct: string, wrong: string[], explanation: string, pos?: number): Question => {
    const all = [...wrong]
    const at = pos ?? [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % (wrong.length + 1)
    all.splice(at, 0, correct)
    return {
      id,
      setId,
      text,
      explanation,
      options: all.map((t, i) => ({ id: `${id}_o${i + 1}`, text: t, is_correct: i === at })),
    }
  }
}

const qb = makeQ('basics')
const basicsQuestions: Question[] = [
  qb('http1', 'Поверх какого протокола работает HTTP?', 'TCP', ['UDP', 'ICMP', 'ARP'],
    'HTTP работает поверх TCP, а при использовании HTTPS между ними добавляется TLS.'),
  qb('http2', 'Что значит «HTTP — stateless»?', 'Сервер не хранит состояние между запросами',
        ['Протокол не умеет передавать файлы', 'Соединение никогда не закрывается', 'Все данные передаются в зашифрованном виде'],
    'Каждый запрос независим. Для сессий используются, например, cookie.'),
  qb('http3', 'Что означает код ответа 404?', 'Документ не найден',
        ['Ошибка на стороне сервера', 'Требуется авторизация', 'Документ перемещён навсегда'],
    '404 Not Found: сервер не нашёл запрошенный документ.'),
  qb('http4', 'Какая группа кодов означает ошибку на стороне сервера?', '5xx', ['2xx', '3xx', '4xx'],
    '5xx — ошибки сервера, 4xx — ошибки клиента, 3xx — перенаправления, 2xx — успех.'),
  qb('http5', 'Каким заголовком браузер передаёт серверу сессию (состояние)?', 'Cookie',
        ['Set-Cookie', 'Location', 'Server'],
    'Cookie отправляет клиент. Set-Cookie — заголовок ответа, которым сервер устанавливает cookie в браузере.'),
  qb('http6', 'Какой HTTP-метод возвращает только заголовки, без тела документа?', 'HEAD',
        ['GET', 'POST', 'PUT'],
    'HEAD работает как GET, но сервер не присылает тело ответа.'),
  qb('http7', 'Какой код сообщает, что документ не изменился и можно использовать кеш?', '304 Not Modified',
        ['200 OK', '301 Moved Permanently', '204 No Content'],
    '304 возвращается на условный запрос (например, с If-Modified-Since).'),
  qb('http8', 'Какая задача относится к frontend (web) серверу, а не к application серверу?', 'Балансировка нагрузки и reverse proxy',
        ['Исполнение бизнес-логики приложения', 'Генерация динамических документов', 'Запуск обработчика на каждый запрос'],
    'Frontend-сервер отдаёт статику, проксирует и балансирует запросы. Бизнес-логика живёт в backend.'),
  qb('bs9', 'Сколько уровней в модели OSI?', '7', ['4', '5', '9'],
    'Модель OSI состоит из семи уровней: от физического до прикладного.'),
  qb('bs10', 'Какой уровень модели OSI отвечает за маршрутизацию?', 'Сетевой', ['Канальный', 'Транспортный', 'Прикладной'],
    'Маршрутизация и IP-адресация относятся к сетевому уровню.'),
  qb('bs11', 'Как называется единица данных на канальном уровне?', 'Кадр', ['Сегмент', 'Пакет', 'Сообщение'],
    'Кадр (frame) — на канальном, пакет — на сетевом, сегмент — на транспортном уровне.'),
  qb('bs12', 'Что такое пропускная способность канала?', 'Максимальный объём данных за единицу времени',
    ['Время прохождения сигнала', 'Длина кабеля', 'Число подключённых узлов'],
    'Измеряется в бит/с. Задержка (latency) — это совсем другая характеристика.'),
]

const qt = makeQ('tcp')
const tcpQuestions: Question[] = [
  qt('tcp_conn', 'Как устанавливается TCP-соединение?', 'SYN → SYN-ACK → ACK', ['ACK → FIN → ACK', 'SYN → FIN → RST', 'Одним пакетом SYN'],
    'Трёхстороннее рукопожатие: клиент шлёт SYN, сервер отвечает SYN-ACK, клиент подтверждает ACK.', 0),
  qt('tcp_ack', 'Зачем используется ACK?', 'Для подтверждения получения данных', ['Для шифрования пакетов', 'Для определения IP-адреса', 'Для уменьшения размера заголовка'],
    'Флаг ACK и номер подтверждения сообщают отправителю, что данные получены.', 0),
  qt('tcp3', 'Что такое Wireshark?', 'Анализатор сетевого трафика', ['Веб-браузер', 'Антивирус', 'Система виртуализации'],
    'Wireshark перехватывает пакеты и показывает их содержимое по протоколам.', 2),
  qt('tcp4', 'Какой флаг TCP корректно завершает соединение?', 'FIN', ['SYN', 'URG', 'PSH'],
    'FIN означает, что отправитель закончил передачу. Каждая сторона закрывает свою половину соединения.', 1),
  qt('tcp5', 'Какой флаг TCP аварийно сбрасывает соединение?', 'RST', ['FIN', 'PSH', 'URG'],
    'RST используется при ошибке или когда порт закрыт.', 3),
  qt('tcp6', 'Какое поле заголовка TCP хранит порядковый номер первого байта сегмента?', 'Sequence number', ['Window size', 'Checksum', 'Urgent pointer'],
    'По Sequence number получатель собирает поток байтов в правильном порядке.', 0),
  qt('tcp7', 'Для чего нужно поле Window size?', 'Для управления потоком: сколько данных готов принять получатель', ['Для шифрования данных', 'Для задания TTL', 'Для указания адреса получателя'],
    'Окно ограничивает объём данных, который можно отправить без подтверждения.', 1),
  qt('tcp8', 'Какой фильтр Wireshark показывает только TCP-пакеты?', 'tcp', ['only tcp', 'proto:tcp', 'show(tcp)'],
    'Фильтры отображения Wireshark записываются именем протокола: tcp, udp, http.', 2),
  qt('tcp9', 'Как отфильтровать пакеты по IP-адресу в Wireshark?', 'ip.addr == 192.168.0.1', ['ip = 192.168.0.1', 'host.ip(192.168.0.1)', 'filter ip 192.168.0.1'],
    'ip.addr совпадает и с адресом источника, и с адресом назначения.', 0),
  qt('tcp10', 'Какой фильтр покажет пакеты с установленным флагом SYN?', 'tcp.flags.syn == 1', ['tcp.syn', 'syn = true', 'tcp.flag(SYN)'],
    'У поля флагов TCP есть подполя: tcp.flags.syn, tcp.flags.ack, tcp.flags.fin и т. д.', 3),
  qt('tcp11', 'Каков минимальный размер заголовка TCP?', '20 байт', ['8 байт', '40 байт', '60 байт'],
    'Без опций заголовок TCP занимает 20 байт (максимум — 60).', 1),
  qt('tcp12', 'Какой протокол транспортного уровня не гарантирует доставку?', 'UDP', ['TCP', 'TLS', 'FTP'],
    'UDP не устанавливает соединение и не подтверждает доставку.', 0),
  qt('tcp13', 'Что такое порт?', 'Числовой идентификатор приложения на узле', ['MAC-адрес устройства', 'Тип сетевого кабеля', 'Размер пакета'],
    'Пара «IP-адрес + порт» однозначно определяет сетевой сокет.', 2),
  qt('tcp14', 'Какие порты называют общеизвестными (well-known)?', '0–1023', ['1024–49151', '49152–65535', 'Только 80 и 443'],
    'Порты 0–1023 закреплены за стандартными службами и выдаются IANA.', 3),
  qt('tcp15', 'Какой порт использует HTTPS по умолчанию?', '443', ['80', '22', '53'],
    'HTTP — 80, HTTPS — 443, SSH — 22, DNS — 53.', 1),
  qt('tcp16', 'Что означает пометка retransmission в трассе Wireshark?', 'Сегмент отправлен повторно из-за отсутствия подтверждения', ['Соединение закрыто', 'Пакет был зашифрован', 'Изменился MAC-адрес'],
    'Если ACK не пришёл за время тайм-аута, TCP отправляет сегмент ещё раз.', 0),
  qt('tcp17', 'О чём говорят повторяющиеся Dup ACK?', 'Получатель сообщает, что один из сегментов потерян', ['Установлено два соединения', 'Данные зашифрованы дважды', 'Произошла ошибка DNS'],
    'Получатель повторно подтверждает последний байт, принятый подряд, — так он указывает на пропуск.', 2),
  qt('tcp18', 'Что задаёт параметр MSS?', 'Максимальный размер данных в одном TCP-сегменте', ['Минимальный размер окна', 'Максимальную скорость канала', 'Тип сервиса'],
    'MSS согласуется при установлении соединения в опциях пакета SYN.', 1),
  qt('tcp19', 'Для чего служит контрольная сумма TCP?', 'Для проверки целостности сегмента', ['Для сжатия данных', 'Для маршрутизации', 'Для выдачи IP-адреса'],
    'Получатель пересчитывает сумму и отбрасывает повреждённые сегменты.', 3),
  qt('tcp_rtt', 'Что означает RTT?', 'Время от отправки данных до получения подтверждения', ['Размер TCP-сегмента', 'Скорость передачи данных', 'Количество потерянных пакетов'],
    'RTT — время передачи данных до получателя и возврата подтверждения отправителю.', 1),
]
const ql = makeQ('lan')
const lanQuestions: Question[] = [
  ql('lan1', 'Какая топология предполагает подключение всех узлов к центральному устройству?', 'Звезда', ['Шина', 'Кольцо', 'Ячеистая'],
    'В «звезде» все узлы соединены с коммутатором или концентратором.'),
  ql('lan2', 'Какое устройство пересылает кадры по MAC-адресам?', 'Коммутатор', ['Повторитель', 'Модем', 'Антенна'],
    'Коммутатор работает на канальном уровне и ведёт таблицу MAC-адресов.'),
  ql('lan3', 'Какова длина MAC-адреса?', '48 бит', ['32 бита', '64 бита', '128 бит'],
    'MAC-адрес записывается как шесть байт, например 00:1A:2B:3C:4D:5E.'),
  ql('lan4', 'Какова длина адреса IPv4?', '32 бита', ['48 бит', '64 бита', '128 бит'],
    '128 бит — это IPv6.'),
  ql('lan5', 'Какой маске соответствует префикс /24?', '255.255.255.0', ['255.255.0.0', '255.0.0.0', '255.255.255.128'],
    '24 единицы в начале маски дают три байта 255 и один 0.'),
  ql('lan6', 'Какой протокол автоматически выдаёт узлам IP-адреса?', 'DHCP', ['DNS', 'ARP', 'NAT'],
    'DHCP раздаёт адрес, маску, шлюз и адрес DNS-сервера.'),
  ql('lan7', 'Какой протокол сопоставляет IP-адрес с MAC-адресом?', 'ARP', ['DHCP', 'ICMP', 'SMTP'],
    'ARP отправляет широковещательный запрос «у кого этот IP?».'),
  ql('lan8', 'Какая утилита проверяет доступность узла?', 'ping', ['nslookup', 'hostname', 'route'],
    'ping использует эхо-запросы ICMP.'),
  ql('lan9', 'Что делает DNS?', 'Преобразует доменные имена в IP-адреса', ['Выдаёт IP-адреса узлам', 'Шифрует трафик', 'Маршрутизирует пакеты'],
    'DNS — распределённая система имён.'),
  ql('lan10', 'Какой диапазон адресов является частным?', '192.168.0.0/16', ['8.8.8.0/24', '1.1.1.0/24', '130.0.0.0/16'],
    'Частные диапазоны: 10.0.0.0/8, 172.16.0.0/12 и 192.168.0.0/16.'),
  ql('lan11', 'Что такое VLAN?', 'Логическое разделение сети на изолированные сегменты', ['Тип кабеля', 'Беспроводной стандарт', 'Вид антивируса'],
    'VLAN позволяет разделить один коммутатор на несколько виртуальных сетей.'),
  ql('lan12', 'Что делает маршрутизатор?', 'Соединяет разные сети и пересылает пакеты по IP-адресам', ['Пересылает кадры только внутри одной сети', 'Преобразует имена в адреса', 'Усиливает сигнал'],
    'Маршрутизатор работает на сетевом уровне и выбирает путь для пакета.'),
]


// ---------------------------------------------------------------------------
// База вопросов (database/zachetka_seed.json, версия 0.3): 8 семестров, 80 позиций учебного плана.
// Дисциплина «Основы телекоммуникаций» остаётся эталонной по макету: её наборы
// «Локальная сеть», «TCP и Wireshark», «Основные понятия» и «Вопросы к экзамену» написаны вручную,
// а вопросы из базы дополняют набор «Основные понятия» (почти дословные повторы пропущены).
// Остальные дисциплины получают набор «Основные понятия» и, если в плане есть экзамен, набор «Вопросы к экзамену».
// ---------------------------------------------------------------------------

interface SeedSubject {
  id: string
  seedId: string
  code: string
  title: string
  semester: number
  assessments: string[]
  kind: string
  q: [string, string, string[], number, string][]
}
const seedSubjects = seed.subjects as SeedSubject[]

const TELECOM_ID = 's7_b1_58'
/** Вопросы базы, которые повторяют уже написанные вручную («Что означает RTT?», ACK, рукопожатие). */
const TELECOM_DUPLICATES = new Set(['q0037', 'q0038', 'q0039'])

/** Доступ по макету: «Микропроцессоры» — допуск не получен, «АСДУ» — требуется согласование. */
const ACCESS: Record<string, Access> = {
  s7_b1_60: 'denied',
  s7_b1_59: 'approval',
}

const sets: QuestionSet[] = []
const setIndex = new Map<string, QuestionSet>()
const questionIndex = new Map<string, Question>()

function addSet(s: QuestionSet): QuestionSet {
  sets.push(s)
  setIndex.set(s.id, s)
  for (const q of s.questions) if (!questionIndex.has(q.id)) questionIndex.set(q.id, q)
  return s
}

function fromSeed(setId: string, rows: SeedSubject['q']): Question[] {
  return rows.map(([id, text, opts, correct, explanation]) => ({
    id,
    setId,
    text,
    explanation,
    options: opts.map((t, i) => ({ id: `${id}_o${i + 1}`, text: t, is_correct: i === correct })),
  }))
}

const telecomSeed = seedSubjects.find((s) => s.id === TELECOM_ID)
const telecomExtra = fromSeed(
  'basics',
  (telecomSeed?.q ?? []).filter((r) => !TELECOM_DUPLICATES.has(r[0])),
)

addSet({ id: 'lan', title: 'Локальная сеть', kind: 'lab', subjectId: TELECOM_ID, questions: lanQuestions })
addSet({ id: 'tcp', title: 'TCP и Wireshark', kind: 'lab', subjectId: TELECOM_ID, questions: tcpQuestions })
addSet({ id: 'basics', title: 'Основные понятия', kind: 'lab', subjectId: TELECOM_ID, questions: [...basicsQuestions, ...telecomExtra] })
// Набор «Вопросы к экзамену» собирается из всех лабораторных наборов дисциплины.
addSet({
  id: 'exam',
  title: 'Вопросы к экзамену',
  kind: 'exam',
  subjectId: TELECOM_ID,
  questions: ['lan', 'tcp', 'basics'].flatMap((id) => setIndex.get(id)!.questions),
})

export const semesters: number[] = seed.semesters

export const disciplines: Discipline[] = seedSubjects.map((s) => {
  const base = { id: s.id, code: s.code, title: s.title, semester: s.semester, assessments: s.assessments, kind: s.kind }
  const access = ACCESS[s.id] ?? 'open'
  if (s.id === TELECOM_ID) {
    return { ...base, access, labSetIds: ['lan', 'tcp', 'basics', 'exam'], examSetIds: ['basics', 'exam'] }
  }
  const labId = `set_${s.id}`
  addSet({ id: labId, title: 'Основные понятия', kind: 'lab', subjectId: s.id, questions: fromSeed(labId, s.q) })
  const hasExam = s.assessments.includes('экзамен')
  let examSetIds: string[] = []
  if (hasExam) {
    const examId = `exam_${s.id}`
    addSet({ id: examId, title: 'Вопросы к экзамену', kind: 'exam', subjectId: s.id, questions: fromSeed(labId, s.q) })
    examSetIds = [examId]
  }
  return { ...base, access, labSetIds: [labId], examSetIds }
})

// Порядок 7 семестра как в макете: телекоммуникации, микропроцессоры, АСДУ; затем остальные.
const FIRST = ['s7_b1_58', 's7_b1_60', 's7_b1_59']
disciplines.sort((a, b) => {
  const ia = FIRST.indexOf(a.id)
  const ib = FIRST.indexOf(b.id)
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
})

export function getDiscipline(id: string): Discipline | undefined {
  return disciplines.find((d) => d.id === id)
}

export function getSet(id: string): QuestionSet | undefined {
  return setIndex.get(id)
}

export function findQuestion(id: string): Question | undefined {
  return questionIndex.get(id)
}

/** Номер вопроса внутри его набора (1, 2, …) */
export function questionNumber(q: Question): number {
  const s = getSet(q.setId)
  return (s ? s.questions.findIndex((x) => x.id === q.id) : 0) + 1
}

/** Уникальные вопросы дисциплины (лабораторные наборы). */
export function disciplineQuestionIds(d: Discipline): string[] {
  const ids = new Set<string>()
  for (const sid of d.labSetIds) for (const q of getSet(sid)?.questions ?? []) ids.add(q.id)
  return [...ids]
}

export function semesterQuestionIds(semester: number): string[] {
  return disciplines.filter((d) => d.semester === semester).flatMap(disciplineQuestionIds)
}

export const DB_VERSION: string = seed.version
