import { leaves, velvet } from './thicket.js'
import { beads, dew, blossom } from './particles.js'
import { makeAtmosphere, air } from './atmosphere.js'
import { head, flat } from './common.js'
import { background, petals, silk, tendrils, nectar } from './orchid.js'
import { threads, pollen, orbit, glint } from './phrase.js'
import { blur, grade } from './post.js'
import { loom } from './loom.js'
import { constellations } from './constellations.js'
import { tide } from './tide.js'
import { sun } from './sun.js'
import { flight } from './flight.js'
import { slipstream } from './slipstream.js'
import { circuit } from './circuit.js'
import { switchyard } from './switchyard.js'
import { whiteout } from './whiteout.js'
export function makeStage(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  if (!gl) return null
  const map = makeAtmosphere(gl)
  const programs = []
  function program(vertex, fragment) {
    let prog = gl.createProgram()
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type)
      const sky = type === gl.FRAGMENT_SHADER && vertex === flat && fragment !== blur && fragment !== grade
      gl.shaderSource(shader, head + (sky ? air : '') + src)
      gl.compileShader(shader)
      gl.attachShader(prog, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(prog)
    const result = { prog }
    programs.push(result)
    return result
  }
  const sky = program(flat, background),
    petal = program(petals, silk),
    dots = program(tendrils, pollen),
    seeds = program(tendrils, nectar),
    lines = program(tendrils, threads),
    diffuse = program(flat, blur),
    finish = program(flat, grade)
  const droplets = program(beads, dew),
    flowers = program(blossom, threads)
  const counts = [353, 170, 0, 0, 132, 81, 0, 375]
  const garden = program(leaves, velvet)
  const helix = program(loom, threads),
    embers = program(loom, pollen)
  const scoreLines = program(constellations, threads),
    scoreLights = program(constellations, pollen)
  const filament = program(orbit, threads),
    spray = program(orbit, pollen),
    lights = program(orbit, glint)
  const sea = tide(program, flat),
    eclipse = sun(program, flat),
    swarm = flight(program, flat)
  const koi = slipstream(program, flat),
    chrome = circuit(program, flat),
    transit = switchyard(program, flat),
    snow = whiteout(program, flat)
  const skies = [sky, sea.bg, eclipse.bg, swarm.bg, koi.bg, chrome.bg, transit.bg, snow.bg]
  for (const entry of programs) {
    let p = entry.prog
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(
        gl.getProgramInfoLog(p) +
          gl
            .getAttachedShaders(p)
            .map((s) => gl.getShaderInfoLog(s))
            .join(' '),
      )
    }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i)
      entry[name] = gl.getUniformLocation(p, name)
    }
  }
  const cols = 114,
    rows = 80,
    verts = [],
    idx = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      verts.push(i / cols, (j / rows) * 2 - 1)
      if (i === cols || j === rows) continue
      let a = j * (cols + 1) + i,
        b = a + cols + 1
      idx.push(a, a + 1, b, b, b + 1, a + 1)
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
  const targets = [1, 4, 4, 12, 12, 1, 1].map((div) => ({
    div,
    tex: gl.createTexture(),
    fbo: gl.createFramebuffer(),
  }))
  const depth = gl.createRenderbuffer()
  let W = 0,
    V = 0,
    previous = -1,
    transitionStart = -Infinity
  function resize(w, h) {
    if (w === W && h === V) return
    canvas.width = W = w
    canvas.height = V = h
    previous = -1
    transitionStart = -Infinity
    for (let buf of targets) {
      gl.bindTexture(gl.TEXTURE_2D, buf.tex)
      buf.w = Math.max(2, Math.round(w / buf.div))
      buf.h = Math.max(2, Math.round(h / buf.div))
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, buf.w, buf.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      for (let f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR)
      for (let f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, buf.fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buf.tex, 0)
      if (buf === targets[0]) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
      }
    }
  }
  function bind(i) {
    const t = targets[i]
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null)
    gl.viewport(0, 0, t ? t.w : W, t ? t.h : V)
  }
  function texture(slot, i) {
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.bindTexture(gl.TEXTURE_2D, targets[i].tex)
  }
  let bias = 0,
    hue = 0,
    edge = 0
  function paint(f, sec, title, still = false, opacity = 1, offset = 0, orbit = false) {
    bias = title || still ? offset : bias + (offset - bias) * 0.078
    const x = still ? 0.37 + 0.16 * f.x : (f.cameraX ?? f.x),
      y = still ? 0.45 + 0.16 * f.y : (f.cameraY ?? f.y),
      world = f.world,
      w = W / V,
      phone = w < 0.92 ? 1 : 0,
      s = still ? 0.14 : 1
    const time = still ? 1.67 : f.motion,
      force = f.pressed ? 1 : 0
    const phase = title || still ? 0 : f.phase / 48
    const season = (1 - Math.cos((phase * Math.PI) / 8)) * 0.5
    const zoom =
      (title
        ? phone
          ? w * 0.91
          : 0.808
        : Math.min(1, w * 1.08) * (0.681 + y * 0.156 + 0.054 * Math.sin(time * 0.23) * s - 0.084 * season)) *
      (1 + f.flare * 0.13 * s)
    const ox = title
        ? phone
          ? 0
          : 0.363
        : bias + (x - 0.5) * 0.24 * s + 0.084 * season * Math.sin(phase * 0.47),
      oy = title ? (phone ? 0.416 : 0.0) : (y - 0.5) * 0.12 * s + (phone ? 0.179 : 0.035)
    function use(p) {
      gl.useProgram(p.prog)
      if (p.scenery) {
        texture(5, 6)
        gl.uniform1i(p.scenery, 5)
      }
      if (p.performance)
        gl.uniform4f(p.performance, phase, season, title || still ? 0 : f.sub * 3, f.cutKind ?? 0)
      if (p.tail) {
        gl.uniform4fv(p['signals[0]'], f.meters.waves)
        gl.uniform1i(p.tail, f.meters.index)
        gl.uniform3fv(p.voices, f.parts.active)
      }
      if (p.masks) {
        gl.uniform4iv(p.masks, f.pattern.rows)
        gl.uniform4iv(p.lengths, f.pattern.lengths)
        gl.uniform4iv(p.cursors, f.pattern.cursors)
        gl.uniform4f(p.accents, f.impact, f.snare, f.dust, f.sub * 2.7)
      }
      if (p.R) gl.uniform4f(p.R, W, V, w, still ? 0 : sec)
      if (p.C) gl.uniform4f(p.C, x, y, +title, 1 - s)
      if (p.M) gl.uniform4f(p.M, f.impact * s, f.snare * s, f.spark * s, f.dust * s)
      if (p.H) gl.uniform4f(p.H, f.lift * s, f.flare * s, f.shift * s, f.cut * s)
      if (p.J) gl.uniform4f(p.J, time, f.level * s, (f.reply || 0) * s, (f.clank || 0) * s)
      if (p.P)
        gl.uniform4f(
          p.P,
          ((f.pressed ? f.fingerX : f.x) - 0.5) * 2,
          ((f.pressed ? f.fingerY : f.y) - 0.5) * 2,
          force * s,
          phone,
        )
      if (p.L) gl.uniform4f(p.L, ox, oy, zoom, opacity)
      if (p.world) gl.uniform1i(p.world, world)
      if (p.phrase) {
        gl.uniform4f(p.sourceA, f.positions[0], f.positions[1], f.positions[2], f.positions[3])
        gl.uniform4f(p.sourceB, f.positions[4], f.positions[5], 0, 0)
        gl.uniform4f(p.phrase, f.figure, f.size, f.lit, f.lead * s)
        gl.uniform1f(p.presence, f.presence * (still ? 0.46 : 1))
      }
    }
    function draw(prog, mode, kind, n, num) {
      use(prog)
      gl.uniform1i(prog.kind, kind)
      gl.drawArraysInstanced(mode, 0, n, num)
    }
    bind(0)
    if (world !== previous) {
      if (previous >= 0) {
        texture(3, 5)
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, V)
        transitionStart = performance.now()
      }
      previous = world
    }
    gl.depthMask(true)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    const sky = skies[world]
    use(sky)
    if (sky.atmosphere) {
      gl.activeTexture(gl.TEXTURE4)
      gl.bindTexture(gl.TEXTURE_2D, map)
      gl.uniform1i(sky.atmosphere, 4)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (world === 0 || world === 1 || world === 3) {
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      use(garden)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 32, 96 * 19)
      gl.disable(gl.BLEND)
    }
    if (world === 1 || world === 5 || world === 7) {
      texture(5, 6)
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, V)
    }
    gl.enable(gl.DEPTH_TEST)
    if (world === 0) {
      use(petal)
      gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, 21)
      gl.depthMask(false)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
      draw(lines, gl.LINE_STRIP, 3, 128, 168)
      draw(lines, gl.LINE_STRIP, 4, 175, 87)
      draw(lines, gl.LINE_STRIP, 1, 63, 179)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      draw(seeds, gl.POINTS, 5, 1, 377)
      draw(seeds, gl.POINTS, 2, 1, 179)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    } else {
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      if (world === 1) {
        use(sea.cap)
        gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, 11)
      } else if (world === 2) {
        use(eclipse.buildings)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 104)
      } else if (world === 4 || world === 5) {
        use(world === 4 ? koi.bodies : chrome.knot)
        gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, world === 4 ? 28 : 19)
      } else if (world === 7) {
        use(snow.ice)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6 * 6 * 5, 2 * 55)
      } else if (world === 6) {
        use(transit.rails)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 64 * 28)
        use(transit.iris)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 6 * 48)
      } else {
        use(swarm.wings)
        gl.uniform1i(swarm.wings.closeup, 0)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6 * 6 * 32, 498)
        gl.uniform1i(swarm.wings.closeup, 1)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6 * 6 * 112, 18)
      }
      gl.depthMask(false)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
      if (world === 1) {
        use(sea.lace)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 128, 131 * 5)
      } else if (world === 2) {
        use(eclipse.flare)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 128, 29 * 12)
      } else if (world === 4) {
        use(koi.trails)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 128, 65 * 4)
      } else if (world === 6) {
        use(transit.express)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 128, 34 * 11)
      } else if (world === 3) {
        use(swarm.trace)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 190, 141)
      }
    }
    if (counts[world]) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      use(droplets)
      gl.drawArrays(gl.POINTS, 0, counts[world])
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    }
    draw(dots, gl.POINTS, 0, 5900, 1)
    if (!title && !still) {
      if (orbit) {
        draw(helix, gl.LINE_STRIP, 0, 385, 108)
        draw(embers, gl.POINTS, 1, 128, 24)
      } else {
        draw(scoreLines, gl.LINE_STRIP, 0, 257, 20)
        draw(scoreLights, gl.POINTS, 1, 16, 4)
      }
    }
    if (f.presence > 0.008 && f.size) {
      draw(filament, gl.LINE_STRIP, 0, 193, 35)
      draw(spray, gl.POINTS, 1, 1520, 1)
      gl.disable(gl.DEPTH_TEST)
      if (!still && f.holding && f.lastSlot >= 0 && f.presence < 0.9)
        draw(filament, gl.LINE_STRIP, 3, 65, 6 * f.size)
      draw(lights, gl.POINTS, 2, f.size, 1)
    }
    gl.disable(gl.DEPTH_TEST)
    if (!still && !title && (f.touch > 0.009 || f.reply > 0.019)) {
      use(flowers)
      if (f.touch > 0.009) {
        gl.uniform4f(flowers.seed, 2 * f.touchX - 1, 2 * f.touchY - 1, -Math.log(f.touch) / 4.72, 0)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 80, 121)
      }
      if (f.reply > 0.019) {
        gl.uniform4f(flowers.seed, 2 * f.answerX - 1, 2 * f.answerY - 1, -Math.log(f.reply) / 3.97, 1)
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 80, 86)
      }
    }
    gl.disable(gl.BLEND)
    use(diffuse)
    for (let i = 1; i <= 4; i++) {
      bind(i)
      texture(0, i - 1)
      gl.uniform2f(diffuse.dir, i % 2 ? 1.14 / targets[i].w : 0, i % 2 ? 0 : 1.14 / targets[i].h)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    bind(-1)
    use(finish)
    texture(0, 0)
    texture(1, 2)
    texture(2, 4)
    texture(3, 5)
    gl.uniform1i(finish.light, 1)
    gl.uniform1i(finish.haze, 2)
    gl.uniform1i(finish.last, 3)
    const manual = !title && f.parts.picked
    const tone = manual && manual[2] >= 0 ? [0, -0.65, 0.82, -0.32, 0.36, 1.08, -1.02, 0.59][manual[2]] : 0
    const color = manual && manual[1] >= 0 ? [0, 0.23, -0.19, -0.24, 0.33][manual[1]] : 0
    const intensity = manual && manual[0] >= 0 ? 0.32 : 0
    const ease = title || still ? 1 : 0.084
    hue += (tone + color - hue) * ease
    edge += (intensity - edge) * ease
    gl.uniform4f(finish.palette, Math.cos(hue), Math.sin(hue), edge, still ? 0 : edge * f.impact)
    const answer = f.reply > f.touch
    const u = title ? 0.5 : answer ? f.answerX : f.touchX,
      v = title ? 0.5 : answer ? f.answerY : f.touchY
    gl.uniform4f(
      finish.ripple,
      (u - 0.5) * 2,
      (v - 0.5) * 2,
      title || still ? 0 : answer ? f.reply : f.touch,
      +answer,
    )
    const age = performance.now() - transitionStart
    gl.uniform1f(finish.dissolve, still ? 0 : Math.max(0, 1 - age / 850))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  return { paint, resize }
}
