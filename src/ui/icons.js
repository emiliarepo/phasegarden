const icons = {
  code: '<path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16"/>',
  orbit:
    '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-38 12 12)"/><circle cx="12" cy="12" r="8"/><circle cx="19" cy="5.6" r="1.25" fill="currentColor"/>',
  remix: '<path d="M2 6h2q3 0 6 6t6 6h5m-4-4 4 4-4 4M2 18h2q2.5 0 4-2.5M13 8.5Q15 6 17 6h4m-4-4 4 4-4 4"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  prev: '<path d="m15 6-6 6 6 6"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 3q0-2 2-1l15 9q1.6 1 0 2L7 22q-2 1-2-1Z"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  wave: '<path d="M2 7q4-5 10 0t10 0M2 12q4-5 10 0t10 0M2 17q4-5 10 0t10 0"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12"/>',
  muted: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5"/>',
  question:
    '<path d="M8.2 8.3a3.9 3.9 0 1 1 6.4 3c-1.6 1.2-2.6 1.2-2.6 3.1"/><circle fill="currentColor" stroke="none" cx="12" cy="18.8" r="1.15"/>',
  phones: '<path d="M3 14v-2a9 9 0 1 1 18 0v2M3 14q0-2 2-2h2v8H5q-2 0-2-2Zm18 0q0-2-2-2h-2v8h2q2 0 2-2Z"/>',
  slice: '<path d="M2 10v4m4-8v13m4-16v8m4 0v10m4-15v12m4-10v4"/>',
  rise: '<path d="m3 17 9-7 9 7M3 11l9-7 9 7M7 20l5-4 5 4"/>',
  replay: '<path d="M4 10a8.6 8.6 0 1 1 .8 6M4 4v6h6"/>',
  download: '<path d="M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5"/>',
  close: '<path d="m5 5 14 14m-14 0L19 5"/>',
  focus: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="2"/>',
  plus: '<path d="M12 3v18M3 12h18"/>',
  koi: '<path d="M2 12Q8 1 17 10l5-3-1 5 1 5-5-3Q8 23 2 12ZM9 7l4-3 1 4M9 17l4 3 1-4"/><circle cx="7" cy="11" r=".7"/>',
  loop: '<path d="M7 9C8 0 16 0 17 9c9 3 4 11-2 9-4 7-11 0-7-5s14-7 11 1S1 17 3 11q2-6 7 0l6 8"/>',
  rail: '<path d="M5 21 2 7l10-5 10 5-3 14M8 16 6 9l6-3 6 3-2 7M5 21l6-9m8 9-6-9"/>',
  ice: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.3L7 6m10 12-1-3.7 4-.3M4 14l4 .3L7 18m10-12-1 3.7 4 .3"/>',
  flower: Array.from(
    { length: 6 },
    (_, i) => '<ellipse cx="12" cy="6.8" rx="3.1" ry="5.05" transform="rotate(' + i * 60 + ' 12 12)"/>',
  ).join(''),
  sun: '<circle cx="12" cy="12" r="6.2"/><path d="M12 1v2m11 9h-2M12 23v-2M1 12h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
  flight:
    '<path d="M12 12C9 4 2 1 2 6q0 6 5 7-5 2-2 6t7-7c3-8 10-11 10-6q0 6-5 7 5 2 2 6t-7-7ZM12 10l-2-6m2 6 2-6"/>',
}
export function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">' +
    icons[name] +
    '</svg>'
  )
}
