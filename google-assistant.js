const gmail = 'https://gmail.googleapis.com/gmail/v1/users/me'

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/calendar.freebusy',
]

const mailHeaders = ['Subject', 'From', 'Date']
const maxBody = 16_000

export function mailSummary(message) {
  const headers = new Map((message.payload?.headers ?? []).map(({ name, value }) => [name.toLowerCase(), value]))
  const timestamp = Number(message.internalDate)
  const date = Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp) : null
  return {
    id: message.id,
    subject: (headers.get('subject') ?? '').slice(0, 300),
    from: (headers.get('from') ?? '').slice(0, 300),
    receivedAt: date && Number.isFinite(date.valueOf()) ? date.toISOString() : (headers.get('date') ?? '').slice(0, 100),
    snippet: (message.snippet ?? '').slice(0, 300),
    url: 'https://mail.google.com/mail/#all/' + encodeURIComponent(message.threadId ?? message.id),
  }
}

function htmlText(markup) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
  return markup
    .replace(/<(script|style|head)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(?:p|div|li|br|tr|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, name) => entities[name])
    .replace(/\n{3,}/g, '\n\n')
}

function mailBody(payload) {
  const plain = []
  const html = []
  function collect(part) {
    if (!part || part.filename || part.headers?.some(header =>
      header.name.toLowerCase() === 'content-disposition' && /^attachment\b/i.test(header.value))) return
    const data = part.body?.data
    if (typeof data === 'string' && part.mimeType === 'text/plain') plain.push(data)
    if (typeof data === 'string' && part.mimeType === 'text/html') html.push(data)
    for (const child of part.parts ?? []) collect(child)
  }
  collect(payload)
  const parts = plain.length ? plain : html
  const text = parts.map(value => {
    const decoded = Buffer.from(value, 'base64url').toString('utf8')
    return plain.length ? decoded : htmlText(decoded)
  }).join('\n\n').trim()
  return { body: text.slice(0, maxBody), truncated: text.length > maxBody }
}

export function createGoogleAssistant({ token, fetch = globalThis.fetch, now = Date.now }) {
  async function request(url, options = {}, signal) {
    const timeout = AbortSignal.timeout(20000)
    const response = await fetch(url, {
      ...options,
      redirect: 'error',
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      headers: { ...options.headers, authorization: 'Bearer ' + await token(signal) },
    })
    if (!response.ok) {
      throw Object.assign(new Error('Google API returned HTTP ' + response.status), { status: response.status })
    }
    return response.json()
  }

  function message(id, format, signal) {
    const query = new URLSearchParams({ format })
    if (format === 'metadata') for (const header of mailHeaders) query.append('metadataHeaders', header)
    return request(gmail + '/messages/' + encodeURIComponent(id) + '?' + query, {}, signal)
  }

  async function searchMail(query, limit, signal) {
    const params = new URLSearchParams({ q: query, maxResults: String(limit) })
    const result = await request(gmail + '/messages?' + params, {}, signal)
    const messages = []
    for (const { id } of (result.messages ?? []).slice(0, limit)) {
      let item
      try {
        item = await message(id, 'metadata', signal)
      } catch (error) {
        if (error.status === 404) continue
        throw error
      }
      messages.push(mailSummary(item))
    }
    return messages
  }

  async function readMail(id, signal) {
    const item = await message(id, 'full', signal)
    return { ...mailSummary(item), ...mailBody(item.payload) }
  }

  // The caller commits messages idempotently before saving the returned cursor.
  async function baseline(commit) {
    const { historyId } = await request(gmail + '/profile')
    if (!historyId) throw new Error('Gmail did not return a history ID')
    const after = Math.floor((now() - 7 * 86400000) / 1000)
    const query = new URLSearchParams({ q: 'after:' + after, labelIds: 'INBOX', maxResults: '50' })
    const page = await request(gmail + '/messages?' + query)
    for (const { id } of page.messages ?? []) {
      const item = await message(id, 'metadata')
      await commit(item, { backfill: true })
    }
    return historyId
  }

  async function syncInbox(cursor, commit) {
    if (!cursor) return baseline(commit)
    const seen = new Set()
    let pageToken
    let latest = cursor
    do {
      const query = new URLSearchParams({ startHistoryId: cursor, historyTypes: 'messageAdded', labelId: 'INBOX' })
      if (pageToken) query.set('pageToken', pageToken)
      let page
      try {
        page = await request(gmail + '/history?' + query)
      } catch (error) {
        if (error.status === 404) return baseline(commit)
        throw error
      }
      for (const record of page.history ?? []) {
        for (const { message: added } of record.messagesAdded ?? []) {
          if (!added?.id || seen.has(added.id)) continue
          seen.add(added.id)
          let item
          try {
            item = await message(added.id, 'metadata')
          } catch (error) {
            if (error.status === 404) continue
            throw error
          }
          if (item.labelIds?.includes('INBOX')) await commit(item, { backfill: false })
        }
      }
      latest = page.historyId ?? latest
      pageToken = page.nextPageToken
    } while (pageToken)
    return latest
  }

  async function busyBetween(start, end, signal) {
    const reply = await request('https://www.googleapis.com/calendar/v3/freeBusy', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        timeMin: new Date(start).toISOString(),
        timeMax: new Date(end).toISOString(),
        items: [{ id: 'primary' }],
      }),
    }, signal)
    const primary = reply.calendars?.primary
    if (!Array.isArray(primary?.busy) || primary.errors?.length) throw new Error('Primary calendar availability is unavailable')
    return primary.busy.map(block => ({ start: Date.parse(block.start), end: Date.parse(block.end) }))
  }

  return { syncInbox, searchMail, readMail, readMessage: id => message(id, 'full'), busyBetween }
}

export function earliestFreeSlot(windows, busy, duration) {
  const ordered = [...busy].sort((a, b) => a.start - b.start)
  for (const window of [...windows].sort((a, b) => a.start - b.start)) {
    let start = window.start
    for (const block of ordered) {
      if (block.end <= start) continue
      if (block.start >= window.end || block.start - start >= duration) break
      start = Math.max(start, block.end)
    }
    if (start + duration <= window.end) return { start, end: start + duration }
  }
  return null
}
