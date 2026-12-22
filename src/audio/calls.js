import { composer } from './composer.js'

// One tune may never need a call, so collect from a few of them.
export function captureCalls(program, song) {
  const calls = new Map()
  const keyboard = new Proxy(
    {},
    {
      get(_target, name) {
        return (...args) => {
          if (!calls.has(name)) calls.set(name, [])
          const notes = calls.get(name)
          if (
            notes.length < 12 &&
            !notes.some((old) => old.length === args.length && old.every((v, i) => v === args[i]))
          )
            notes.push(args)
        }
      },
    },
  )
  for (let seed = 1; seed <= 24; seed++) {
    const tune = composer(seed)
    tune.begin(0, 0)
    for (let bar = 0; bar < 16; bar++)
      for (let t = 0; t < 48; t++)
        program(
          t,
          bar,
          keyboard,
          tune.listen(
            song,
            bar,
            t,
            1,
            { lead: 1, colours: 2, plans: ['a-ab', 'aaab'] },
            { weave: seed % 2 === 0 },
          ),
        )
  }
  return Object.fromEntries(calls)
}
