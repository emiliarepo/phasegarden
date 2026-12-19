export function captureCalls(program) {
  const calls = new Map()
  const keyboard = new Proxy(
    {},
    {
      get(_target, name) {
        return (...args) => {
          if (!calls.has(name)) calls.set(name, [])
          const notes = calls.get(name)
          if (!notes.some((old) => old.length === args.length && old.every((v, i) => v === args[i])))
            notes.push(args)
        }
      },
    },
  )
  for (let bar = 0; bar < 16; bar++) for (let t = 0; t < 48; t++) program(t, bar, keyboard)
  return Object.fromEntries(calls)
}
