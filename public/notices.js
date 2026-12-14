// Add entries with a unique id, ISO date, title and body. Set pinned to true for priority.
const notices = [
  // { id: 'sample', date: '2026-12-14', title: '공지 제목', body: '공지 내용', pinned: true },
]

function renderNotices(entries) {
  const list = document.querySelector('.notice-list')
  if (!entries.length) return
  list.replaceChildren()
  const sorted = [...entries].sort((a,b) =>
    Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date))
  for (const item of sorted) {
    const row = document.createElement('details')
    row.id = 'notice-' + item.id
    const title = document.createElement('summary')
    const label = document.createElement('strong')
    label.textContent = item.title
    const time = document.createElement('time')
    time.dateTime = item.date
    time.textContent = item.date.replaceAll('-', '.')
    if (item.pinned) {
      const badge = document.createElement('span')
      badge.textContent = '중요'
      label.prepend(badge)
    }
    title.append(label, time)
    const body = document.createElement('p')
    body.textContent = item.body
    row.append(title, body)
    list.append(row)
    if (location.hash === '#' + row.id) row.open = true
  }
}
renderNotices(notices)
