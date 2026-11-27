import { createHash } from 'node:crypto'
import { mailSummary } from './google-assistant.js'

const name = 'gmail'
const row = 'new-mail'
export const defaultGmailPollSeconds = 900

/** 主人 2026-11-25 给的默认收信偏好；也是「个人助手 → 邮件筛选」的预填值。 */
export const defaultFilterPreference = '评估对用户高价值的，忽略任何营销和社交媒体通知。'

/** 列表与自由文本的硬上限；模型生成、面板手填、旧配置折叠都走同一组。 */
export const filterLimits = Object.freeze({
  items: 12,
  keyword: 100,
  address: 254,
  preference: 1000,
  reason: 500,
  warnings: 5,
  warning: 200,
  updatedAt: 40,
})

const configKeys = [
  'pollSeconds', 'observeNewMail', 'matchAll',
  'subjectAny', 'fromAny', 'excludeSubjectAny', 'excludeFromAny',
  'filterPreference', 'filterUpdatedAt', 'filterReason', 'filterWarnings',
  // 旧形状仍然接受，读时折进列表，写时不再产出。
  'subjectContains', 'fromAddress',
]

const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
const domain = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i

function object(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !keys.includes(key))) {
    throw new Error('Gmail 来源配置包含无效字段')
  }
}

function schema(parse) {
  return {
    parse,
    safeParse(value) {
      try { return { success: true, data: parse(value) } }
      catch (error) { return { success: false, error } }
    },
  }
}

const clip = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : ''
  return text.length > max ? text.slice(0, max) : text
}

/** 一条发件人条件：完整邮箱，或一个域名（`example.com` 命中 `*@example.com`）。 */
export function validSender(value) {
  return typeof value === 'string' && value.length <= filterLimits.address && (email.test(value) || domain.test(value))
}

function keywordList(value, label) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error(`${label}必须是一组关键词`)
  const items = value.map(item => {
    const text = typeof item === 'string' ? item : item?.text
    return typeof text === 'string' ? text.trim() : ''
  })
  if (items.some(item => item === '')) throw new Error(`${label}不能有空条目`)
  if (items.some(item => item.length > filterLimits.keyword)) throw new Error(`${label}每条最多 ${filterLimits.keyword} 个字`)
  if (items.length > filterLimits.items) throw new Error(`${label}最多 ${filterLimits.items} 条`)
  const seen = new Set()
  return items.filter(item => {
    const key = item.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).map(text => ({ text }))
}

function senderList(value, label) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error(`${label}必须是一组发件人`)
  const items = value.map(item => {
    const text = clip(typeof item === 'string' ? item : item?.address, filterLimits.address).toLowerCase()
    if (!validSender(text)) throw new Error(`${label}里「${text || '空'}」不是邮箱或域名`)
    return text
  })
  if (items.length > filterLimits.items) throw new Error(`${label}最多 ${filterLimits.items} 条`)
  return [...new Set(items)].map(address => ({ address }))
}

function stringList(value, label, maximum) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error(`${label}必须是一组字符串`)
  const items = value.map(item => clip(item, maximum)).filter(item => item !== '')
  return items.slice(0, filterLimits.warnings)
}

function parseConfig(value) {
  object(value, configKeys)
  const {
    pollSeconds = defaultGmailPollSeconds,
    observeNewMail = false,
    matchAll = false,
    subjectContains = '',
    fromAddress = '',
    filterPreference = defaultFilterPreference,
    filterUpdatedAt = '',
    filterReason = '',
    filterWarnings = [],
  } = value
  if (!Number.isInteger(pollSeconds) || pollSeconds < 60 || pollSeconds > 3600) {
    throw new Error('Gmail 轮询间隔必须在 60–3600 秒之间')
  }
  if (typeof observeNewMail !== 'boolean' || typeof matchAll !== 'boolean' || typeof subjectContains !== 'string' || typeof fromAddress !== 'string') {
    throw new Error('Gmail 监控配置类型无效')
  }
  const legacySubject = typeof subjectContains === 'string' ? subjectContains.trim() : ''
  const legacySender = clip(fromAddress, filterLimits.address).toLowerCase()
  if (legacySubject.length > filterLimits.keyword) {
    throw new Error(`主题包含最多 ${filterLimits.keyword} 个字`)
  }
  if (legacySender !== '' && !validSender(legacySender)) {
    throw new Error('请输入有效的发件人邮箱')
  }
  const subjectAny = keywordList(value.subjectAny, '主题包含')
  const fromAny = senderList(value.fromAny, '发件人')
  // 旧的两个单值字段折进列表：老配置语义不变，且不会在保存时丢掉。
  if (legacySubject !== '' && !subjectAny.some(item => item.text.toLowerCase() === legacySubject.toLowerCase())) {
    subjectAny.unshift({ text: legacySubject })
  }
  if (legacySender !== '' && !fromAny.some(item => item.address === legacySender)) {
    fromAny.unshift({ address: legacySender })
  }
  if (typeof filterPreference !== 'string') throw new Error('收信偏好必须是文本')
  const rawPreference = filterPreference.trim()
  if (rawPreference.length > filterLimits.preference) throw new Error(`收信偏好最多 ${filterLimits.preference} 字`)
  const preference = rawPreference || defaultFilterPreference
  const config = {
    pollSeconds,
    observeNewMail,
    matchAll,
    subjectAny,
    fromAny,
    excludeSubjectAny: keywordList(value.excludeSubjectAny, '主题排除'),
    excludeFromAny: senderList(value.excludeFromAny, '发件人排除'),
    filterPreference: preference,
    filterUpdatedAt: clip(filterUpdatedAt, filterLimits.updatedAt),
    filterReason: clip(filterReason, filterLimits.reason),
    filterWarnings: stringList(filterWarnings, '过滤警告', filterLimits.warning),
  }
  if (config.observeNewMail && !config.matchAll && config.subjectAny.length === 0 && config.fromAny.length === 0) {
    throw new Error('启用 Gmail 监控前请填写主题关键词、发件人，或打开「收取全部新邮件」')
  }
  if (config.excludeSubjectAny.some(item => config.subjectAny.some(keep => keep.text.toLowerCase() === item.text.toLowerCase()))) {
    throw new Error('同一条主题不能既包含又排除')
  }
  return config
}

function senderAddress(from) {
  const text = typeof from === 'string' ? from.trim() : ''
  return (/<([^<>]+)>\s*$/.exec(text)?.[1] ?? text).trim().toLowerCase()
}

/** `include`：只收匹配；`exclude`：收全部但排除噪声；`all`：真不过滤。 */
export function filterMode(config) {
  if (config.matchAll) return (config.excludeSubjectAny?.length ?? 0) + (config.excludeFromAny?.length ?? 0) === 0 ? 'all' : 'exclude'
  return 'include'
}

function senderMatches(entry, address) {
  if (address === '') return false
  if (entry.includes('@')) return address === entry
  return address === entry || address.endsWith('@' + entry)
}

function excluded(config, subject, sender) {
  if (config.excludeSubjectAny.some(item => subject.includes(item.text.toLowerCase()))) return true
  return config.excludeFromAny.some(item => senderMatches(item.address, sender))
}

export const gmailSourceKind = {
  kind: name,
  title: { zh: 'Gmail', en: 'Gmail' },
  description: {
    zh: '定时查看已连接的 Gmail，按包含条件筛选新邮件，也可以收全部新邮件并排除噪声；排除条件始终生效。收信偏好可在「个人助手 → 邮件筛选」用自然语言更新。授权在「技能与连接器 → 内置能力」管理。',
    en: 'Polls connected Gmail: keep matching mail, or keep every new mail except the excluded noise; exclusions always apply. Update the preference in the assistant panel. Manage Google authorization under Skills & Connectors.',
  },
  schema: schema(parseConfig),
  fields: [
    { key: 'pollSeconds', type: 'number', min: 60, max: 3600, label: { zh: '轮询间隔 / 秒', en: 'Polling interval / seconds' } },
    { key: 'observeNewMail', type: 'switch', label: { zh: '将新邮件送交规则评估', en: 'Evaluate new mail' },
      hint: { zh: '在策略中把「新邮件 → 名单外、未点名」设为「推断」，并启用要执行的规则。', en: 'Set the new-mail admission cell to Inferred and enable the rule you want to apply.' } },
    { key: 'matchAll', type: 'switch', label: { zh: '收取全部新邮件：不按包含条件筛选', en: 'Keep every new mail (ignore include conditions)' },
      hint: { zh: '打开后忽略关键词与发件人条件，但下面的排除条件仍然生效。仍只取上次水位之后的新邮件，并按消息 ID 去重。', en: 'Ignores include conditions; exclusions still apply. Only mail newer than the last poll is read, deduplicated by message ID.' } },
    { key: 'subjectAny', type: 'rows', label: { zh: '主题包含任一关键词', en: 'Subject contains any keyword' },
      hint: { zh: '命中任一条即算主题匹配；与发件人同时填写时须同时满足。已保存条目只读，删掉再加即可改。', en: 'Any match counts; both dimensions must match when both are set. Saved rows are read-only here: remove and re-add to change one.' },
      columns: [{ key: 'text', label: { zh: '关键词', en: 'Keyword' }, type: 'text' }] },
    { key: 'fromAny', type: 'rows', label: { zh: '发件人是任一邮箱或域名', en: 'Sender is any email or domain' },
      hint: { zh: '`a@b.com` 只命中该地址；`b.com` 命中该域名下所有发件人。', en: 'An email matches exactly; a domain matches every sender at that domain.' },
      columns: [{ key: 'address', label: { zh: '邮箱或域名', en: 'Email or domain' }, type: 'text' }] },
    { key: 'excludeSubjectAny', type: 'rows', label: { zh: '主题命中即排除', en: 'Exclude when the subject contains' },
      hint: { zh: '排除条件在两种模式里都生效；别用「通知」「邮件」这类过宽的词。', en: 'Exclusions apply in both modes; avoid over-broad words.' },
      columns: [{ key: 'text', label: { zh: '关键词', en: 'Keyword' }, type: 'text' }] },
    { key: 'excludeFromAny', type: 'rows', label: { zh: '发件人命中即排除', en: 'Exclude when the sender is' },
      columns: [{ key: 'address', label: { zh: '邮箱或域名', en: 'Email or domain' }, type: 'text' }] },
    { key: 'filterPreference', type: 'text', advanced: true, label: { zh: '收信偏好（自然语言）', en: 'Mail preference (plain language)' },
      hint: { zh: '在「个人助手 → 邮件筛选」里写并点更新，生成器会把偏好变成上面的条件；这里手改只影响下一次生成。', en: 'Write it in the assistant panel; the generator turns it into the conditions above. Editing it here only affects the next run.' } },
  ],
  health: [name],
  scope({ meta }, config) {
    if (!config.observeNewMail || meta.acquisition !== 'poll') return { listened: true, observed: false }
    const subject = typeof meta.subject === 'string' ? meta.subject.toLowerCase() : ''
    const sender = senderAddress(meta.from)
    if (excluded(config, subject, sender)) return { listened: true, observed: false }

    if (config.matchAll) return { listened: true, observed: true, row }
    const bySubject = config.subjectAny.length === 0 ? undefined : config.subjectAny.some(item => subject.includes(item.text.toLowerCase()))
    const bySender = config.fromAny.length === 0 ? undefined : config.fromAny.some(item => senderMatches(item.address, sender))
    if (bySubject === false || bySender === false || (bySubject === undefined && bySender === undefined)) {
      return { listened: true, observed: false }
    }
    return { listened: true, observed: true, row }
  },
  policy: {
    schema: schema(value => {
      object(value, ['allowed'])
      if (value.allowed !== undefined && (!Array.isArray(value.allowed) || value.allowed.length)) {
        throw new Error('Gmail 由匹配规则接收')
      }
      return { allowed: [] }
    }),
    fields: [],
    explicit: {
      zh: 'Gmail 轮询事件只进入推断评估。是否处理由接收策略、评估模式和已启用的规则决定。',
      en: 'Gmail polls produce inferred candidates governed by admission, evaluation mode and enabled rules.',
    },
    rows: config => [{
      id: row,
      label: filterMode(config) === 'all'
        ? { zh: '所有新邮件（不过滤）', en: 'All new mail (no filter)' }
        : filterMode(config) === 'exclude'
          ? {
            zh: `所有新邮件（排除 ${config.excludeSubjectAny.length + config.excludeFromAny.length} 条）`,
            en: `All new mail (${config.excludeSubjectAny.length + config.excludeFromAny.length} exclusions)`,
          }
          : { zh: '匹配的新邮件', en: 'Matching new mail' },
      note: config.observeNewMail ? { zh: '启用监控', en: 'Watch enabled' } : { zh: '在来源中启用监控', en: 'Enable watching in Sources' },
      cells: { listedUnaddressed: false, unlistedAddressed: false, unlistedUnaddressed: Boolean(config.observeNewMail) },
    }],
  },
}

const key = (...parts) => createHash('sha256').update(JSON.stringify(parts)).digest('hex')

export function gmailTrigger(account, message, receivedAt) {
  const mail = mailSummary(message)
  const thread = key(account, message.threadId ?? message.id)
  return {
    id: key(name, account, message.id),
    source: name,
    threads: [{ source: name, id: thread }],
    actor: { source: name, id: '' },
    human: false,
    at: Number.isFinite(Date.parse(mail.receivedAt)) ? new Date(mail.receivedAt).toISOString() : receivedAt,
    text: mail.subject || '(无主题)',
    url: mail.url,
    meta: {
      messageId: message.id,
      threadId: message.threadId ?? message.id,
      from: mail.from,
      subject: mail.subject,
      acquisition: 'poll',
    },
  }
}

export async function gmailWatchStatus(ctx, google) {
  const orchestrator = ctx.get('orchestrator')
  const connector = await google.status()
  if (!orchestrator?.sources.kind(name)) return { sourceInstalled: false, connected: Boolean(connector.account) }
  const { value: { enabled, config }, revision } = orchestrator.settings.block('source:' + name)
  const { value: policy } = orchestrator.settings.block('policy')
  const { value: evaluation } = orchestrator.settings.block('eval')
  return {
    sourceInstalled: true, connected: Boolean(connector.account), gmailGranted: connector.gmail.granted,
    connectorEnabled: connector.gmail.enabled, enabled, config, revision, filterMode: filterMode(config),
    admission: policy.sources[name]?.admission?.[row]?.unlistedUnaddressed ?? 'ignore',
    evaluationMode: evaluation.mode,
    enabledRules: policy.rules.filter(rule => rule.enabled).map(({ id, name }) => ({ id, name })),
    lastSyncAt: connector.gmail.lastSuccess, syncError: connector.gmail.error,
  }
}

export function createGmailSource(ctx, google) {
  return ctx.inject(['orchestrator'], scope => {
    const orchestrator = scope.get('orchestrator')
    const unregister = orchestrator.sources.register(gmailSourceKind)
    const context = orchestrator.context(gmailSourceKind)
    const config = () => context.config(name)
    const detach = google.attachSource({
      enabled: () => config() !== undefined,
      pollSeconds: () => config()?.pollSeconds ?? defaultGmailPollSeconds,
      receive: trigger => context.receive(trigger),
      async report() {
        const status = await google.status()
        const { gmail } = status
        const watching = config()
        const detail = gmail.error
          ?? (!status.configured ? '缺少 Google OAuth 客户端配置'
            : !gmail.granted ? '请在技能与连接器授权 Gmail'
            : !gmail.enabled ? '连接器中的 Gmail 同步已暂停'
            : !watching ? 'Gmail 来源已停用'
            : gmail.lastSuccess
              ? '每 ' + watching.pollSeconds + ' 秒检查 · 最近成功 ' + new Date(gmail.lastSuccess).toISOString()
              : '等待 Gmail 首次同步')
        const state = !status.configured || gmail.error ? 'error'
          : !gmail.granted || !gmail.enabled || !watching ? 'paused'
          : gmail.lastSuccess ? 'ready' : 'starting'
        context.report(name, { state, detail, at: new Date().toISOString() })
      },
    })
    scope.effect(() => () => { detach(); unregister() }, 'Gmail source lifecycle')
  })
}
