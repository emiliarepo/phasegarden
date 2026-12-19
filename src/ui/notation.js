const voices = ['kick', 'snare', 'hat', 'bass']
const keywords = /\b(function|if|const|return|let)\b|\b(\d+(?:\.\d+)?)\b|(\w+)(?=\()/g

export function sourceViewer(container, command) {
  function block({ source, calls }) {
    const node = document.createElement('code')
    const cues = []
    for (const text of source.split('\n')) {
      const method = text.match(/\b(kit|play)\.(\w+)\(/)
      const row = document.createElement(method ? 'button' : 'span')
      if (method) {
        const name = method[2]
        row.title = 'Play ' + name
        row.dataset.call = name
        let hit = 0
        row.onclick = () => {
          if (calls) {
            const args = calls[name]
            command('trigger', name, args[hit++ % args.length])
          } else command('hit', voices.indexOf(name))
        }
        const part = method[1] === 'kit' ? voices.indexOf(method[2]) : -1
        row.dataset.part = part === -1 ? 2 : part === 3 ? 1 : 0
        cues.push({ row, part, name: method[2] })
      }
      let at = 0
      for (const match of text.matchAll(keywords)) {
        const part = document.createElement('span')
        part.className = match[1] ? 'keyword' : match[2] ? 'literal' : 'name'
        part.textContent = match[0]
        row.append(text.slice(at, match.index), part)
        at = match.index + match[0].length
      }
      row.append(text.slice(at))
      node.append(row)
    }
    return { node, cues }
  }
  const [rhythm, ...songs] = PROGRAMS.map(block)
  let current
  container.append(rhythm.node)
  return (f) => {
    const song = songs[f.parts.active[2]]
    if (current !== song) {
      current?.node.remove()
      container.append(song.node)
      current = song
    }
    for (const { row, part } of rhythm.cues)
      row.classList.toggle('running', !!(f.pattern.hits & (1 << part)) && !f.cut)
    for (const { row, name } of current.cues)
      row.classList.toggle('running', f.phrase.includes(name) && !f.cut)
  }
}
