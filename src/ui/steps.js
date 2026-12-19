export function stepEditor(host, button, send) {
  const lanes = ['Kick', 'Snare', 'Hat', 'Bass']
  let row = 0,
    previous = null,
    painted = -1
  const groups = ['lanes', 'cells', 'ops'].map((id) => {
    const group = document.createElement('div')
    group.id = id
    host.append(group)
    return group
  })
  const tabs = lanes.map((name, i) =>
    button(name, name + ' pattern', () => {
      row = i
    }),
  )
  const cells = Array.from({ length: 16 }, (_, i) => {
    const b = button(String(i + 1), 'Toggle step ' + (i + 1), () => send('edit', row, i))
    b.className = 'cell'
    return b
  })
  const control = (name, action, label = name) => button(name, label, () => send('transform', row, action))
  const length = control('16', 'length', 'Change loop length')
  const rotate = control('Shift', 'rotate', 'Shift one step right')
  const reverse = control('Forward', 'reverse', 'Reverse this pattern')
  const gain = control('100%', 'gain', 'Change row level')
  const pin = button('Pin', 'Keep or free this row', () => send('pin', row))
  groups[0].append(...tabs, pin)
  groups[1].append(...cells)
  groups[2].append(length, rotate, reverse, gain, control('Clear', 'clear'))
  function update(p) {
    if (
      previous &&
      painted === row &&
      previous.step === p.step &&
      previous.hits === p.hits &&
      ['lengths', 'pins', 'rows', 'reverse', 'shifts', 'gain'].every(
        (key) => p[key][row] === previous[key][row],
      )
    )
      return
    previous = p
    painted = row
    host.dataset.part = row === 3 ? 1 : 0
    for (const [i, tab] of tabs.entries()) {
      tab.setAttribute('aria-pressed', String(i === row))
      tab.classList.toggle('pinned', p.pins[i])
    }
    pin.textContent = p.pins[row] ? 'Free' : 'Pin'
    for (const [i, cell] of cells.entries()) {
      const fired = p.cursors[row] === i
      cell.setAttribute('aria-pressed', String(!!(p.rows[row] & (1 << i))))
      cell.classList.toggle('out', i >= p.lengths[row])
      cell.classList.toggle('cursor', fired)
      cell.classList.toggle('playing', fired && !!(p.hits & (1 << row)))
    }
    length.textContent = p.lengths[row] + ' steps'
    rotate.textContent = 'Shift ' + p.shifts[row]
    reverse.textContent = ['Forward', 'Reverse', 'Rev 1 in 4'][p.reverse[row]]
    gain.textContent = Math.round(100 * p.gain[row]) + '%'
  }
  return update
}
