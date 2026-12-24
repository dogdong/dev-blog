// Keep user patterns off the UI thread. The caller terminates slow runs.
self.onmessage = ({ data: { pattern, flags, text } }) => {
  try {
    const re = new RegExp(pattern, flags)
    const first = re.global ? null : re.exec(text)
    const results = re.global ? text.matchAll(re) : first ? [first] : []
    const matches = []
    let truncated = false
    for (const match of results) {
      if (matches.length >= 500) { truncated = true; break }
      const start = match.index
      const groups = match.slice(1, 21).map(value => value?.slice(0, 256))
      matches.push({start, end: start + match[0].length, groups, more: match.length > 21})
    }
    self.postMessage({matches, truncated})
  } catch {
    self.postMessage({invalid:true})
  }
}
