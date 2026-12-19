export function makeAtmosphere(gl) {
  const size = 512
  let seed = 3731
  const samples = new Uint8Array(size * size * 4)
  const field = new Float32Array(size * size * 3)
  let weight = 0.497
  for (let n = 8; n <= size; n *= 2) {
    const grid = new Float32Array(n * n * 3)
    for (let i = 0; i < grid.length; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223
      grid[i] = (seed >>> 0) / 4294967296
    }
    const s = n / size
    for (let y = 0; y < size; y++) {
      const row = Math.floor(y * s)
      const next = ((row + 1) % n) * n
      let v = y * s - row
      v = v * v * (3 - 2 * v)
      for (let x = 0; x < size; x++) {
        const col = Math.floor(x * s),
          right = (col + 1) % n
        let u = x * s - col
        u = u * u * (3 - 2 * u)
        for (let c = 0; c < 3; c++) {
          const a = grid[(row * n + col) * 3 + c] * (1 - u) + grid[(row * n + right) * 3 + c] * u
          const b = grid[(next + col) * 3 + c] * (1 - u) + grid[(next + right) * 3 + c] * u
          field[(y * size + x) * 3 + c] += weight * (a * (1 - v) + b * v)
        }
      }
    }
    weight *= 0.51
  }
  for (let i = 0; i < size * size; i++) {
    for (let j = 0; j < 3; j++) samples[i * 4 + j] = Math.round(250 * field[i * 3 + j])
    samples[i * 4 + 3] = 255
  }
  const map = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, samples)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(gl.TEXTURE_2D)
  return map
}

export const air = `
  uniform sampler2D atmosphere;
  vec3 clouds(vec2 p){return texture(atmosphere,p*.123).rgb;}
  vec3 firmament(vec2 p,float density){
    vec3 outLight=vec3(0.);
    for(int i=0;i<3;i++){
      float k=float(i);
      vec2 s=p*(24.+k*59.)+vec2(T*.063,cos(T*.056))*(1.+k);
      vec2 cell=floor(s);
      vec2 q=fract(s)-.5;
      float star=hash2(cell);
      q-=.58*(vec2(hash2(cell+101.),hash2(cell+31.71))-.5);
      float r=length(q);
      float point=exp(-r*r*(k==0.?620.:163.));
      float spike=exp(-232.*min(abs(q.x),abs(q.y))-r*12.);
      float intensity=smoothstep(.991-density*.058,1.,star);
      vec3 tint=mix(vec3(.39,.65,1.),vec3(1.,.75,.48),hash2(cell+37.));
      outLight+=tint*intensity*(point+.27*spike+.044*exp(-r*7.))*(.48+.46*density);
    }
    return outLight;
  }
  vec4 highlands(vec2 p,vec3 lit,vec3 shade,float crag){
    vec3 land=vec3(0.);
    float cover=0.;
    for(int i=0;i<4;i++){
      float k=float(i);
      float x=p.x+(rough-.5)*.064*k+.027*k*sin(T*.119)+k*5.7;
      vec2 coord=vec2(x*(1.04+k*.12),k*2.9);
      float hill=clouds(coord).x;
      float swell=clouds(coord*2.43).y;
      float notch=clouds(coord*10.).z;
      float range=smoothstep(.25,1.52,abs(p.x))*.36;
      float ridge=.077+.058*k+range*.42+hill*.418+swell*.23+notch*.072;
      ridge+=crag*(.22-abs(.54-hill))*.62;
      ridge+=.07*crag*sin(p.x*3.+4.12*k);
      float cliff=ridge-p.y-.136*k;
      vec2 wall=vec2(x+.48*p.y,p.y*.31);
      vec3 stone=clouds(wall*7.+k);
      vec3 fine=clouds(wall*24.+stone.xy*1.12);
      float face=.69*stone.x+.31*fine.z+.21*(swell-.51)+.135*sin(25.*x+stone.y*5.7+fine.x);
      float cleft=clouds(vec2(x+p.y*.62,p.y*.31)*16.+fine.xy*.22).g;
      face+=.23*(cleft-.5);

      float snow=smoothstep(.436,.547,face-.91*cliff);
      vec3 rock=mix(shade,lit,.029+.13*stone.x+snow*(.24+.38*crag));
      rock=mix(rock,lit,.39*exp(-k*.66)+.24*exp(-max(0.,cliff)*15.));
      rock*=.71+.46*fine.z;
      rock+=lit*pow(sat(.25+fine.r),4.)*.24*crag*exp(-max(0.,cliff)*8.);
      float m=smoothstep(-.003,.002,cliff);
      land=mix(land,rock,m);
      cover=max(cover,m);
    }
    return vec4(land,cover);
  }
`
