// Validate first, then format the original tokens to preserve large IDs,
// exponent notation, duplicate keys and escape sequences.
export function jsonText(text, indent) {
  JSON.parse(text)
  const tokens = text.match(/"(?:\\.|[^"\\])*"|[^\s"{}\[\],:]+|[{}\[\],:]/gu)
  if (!indent) return tokens.join('')
  let depth = 0
  const line = () => '\n' + ' '.repeat(depth * indent)
  return tokens.map((token, i) => {
    if (token === ':') return ': '
    if (token === ',') return ',' + line()
    if (token === '[' || token === '{') {
      if ([']','}'].includes(tokens[i+1])) return token
      depth++
      return token + line()
    }
    if (token === ']' || token === '}') {
      if (['[','{'].includes(tokens[i-1])) return token
      depth--
      return line() + token
    }
    return token
  }).join('')
}

export function base64(text, decode, urlSafe) {
  if (decode) {
    const raw = text.replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')
    const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0))
    return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
  }
  const bytes = new TextEncoder().encode(text)
  let raw = ''
  for (let i=0;i<bytes.length;i+=8192) raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
  const encoded = btoa(raw)
  return urlSafe ? encoded.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'') : encoded
}

export function urlText(text, decode, full) {
  if (full) return decode ? decodeURI(text) : encodeURI(text)
  return decode ? decodeURIComponent(text) : encodeURIComponent(text)
}

export function fromUnix(value, unit) {
  if (!/^-?\d+$/.test(value.trim())) throw new RangeError()
  const date=new Date(Number(value)*(unit==='s'?1000:1))
  date.toISOString()
  return date
}
export function wallTime(date,utc) {
  const offset=utc?0:date.getTimezoneOffset()*60000
  return new Date(date.getTime()-offset).toISOString().slice(0,-1)
}
export function fromWall(value,utc) {
  const date=new Date(value+(utc?'Z':''))
  const normalized=value.length===16 ? value+':00.000' : (value.includes('.')?value.padEnd(23,'0'):value+'.000')
  if (wallTime(date,utc)!==normalized) throw new RangeError()
  return date
}
