export const loom = `
  uniform vec4 signals[96];
  uniform int tail;
  uniform vec3 voices;
  uniform int kind;
  out vec4 glow;
  float sampleAt(int band, int i){
    int k=(tail+i)&127;
    return signals[band*32+k/4][k%4];
  }
  float history(int band, float at){
    int i=int(floor(at));
    float a=sampleAt(band,i-1), b=sampleAt(band,i);
    float c=sampleAt(band,i+1), d=sampleAt(band,i+2);
    return mix(a+2.*b+c,b+2.*c+d,fract(at))*.25;
  }
  void main(){
    int band=gl_InstanceID%3;
    float lane=float(band);
    float v=float(gl_InstanceID/3)/(kind==0?35.:7.);
    float u=float(gl_VertexID)/(kind==0?384.:128.);
    float a=TAU*u;
    float arch=sin(u*PI);
    float phase=T*.22+lane*2.0944;
    float signal=sqrt(max(0.,history(band,124.*u+1.)*2.2));
    float r=1.42+.072*lane+.18*v+.4*signal*arch*(.35+.65*v);
    float pitch=voices[band];
    float tilt=sin(.22*T+lane*2.1);
    float twist=.22*sin(phase+a*3.+v*2.)+.54*sin(phase+a*2.+v*.84);
    float warp=.24*sin(a*floor(3.+mod(pitch,5.))+phase+v*1.72);
    float h=twist+warp*(.2+rough*.8)+.53*(v-.5)+signal*arch*(v-.52);
    float w=phase*.37+a;
    vec3 wheel=vec3(r*cos(w),h,r*sin(w));
    wheel.yz=rot(.38+.45*tilt+.24*energy)*wheel.yz;
    wheel.xy=rot(.43*tilt-.25+rough*.28)*wheel.xy;
    vec3 knot=vec3((1.46+h*.59)*polar(w),sin(a*3.+T*.63+v*1.31));
    knot.yz=rot(sin(T*.16)*.76+.74)*knot.yz;
    knot.xy=rot(phase*.51)*knot.xy;
    vec3 p=mix(wheel,knot,smoothstep(.15,.95,season)*.84);
    p*=.84;
    p.xy*=(1.-.33*build+.21*drop);
    p.xy=rot(fracture*sin(T*.9+v*5.)*.41)*p.xy;
    p.z+=fracture*.55*sin(cutType+a*5.)-.09;
    vec3 tint=band==0?vec3(1.,.34,.14):band==1?vec3(.11,.76,1.):vec3(.72,.32,1.);
    float leading=smoothstep(.88,.998,u);
    float alpha=(.048+.133*signal+.105*pow(v,8.)+.21*leading)*(.4+.6*smoothstep(-1.,1.,p.z));
    glow=vec4(mix(tint,vec3(1.,.94,.85),leading*.77+.15*v),kind==0?alpha:.45*signal);
    gl_Position=project(p);
    gl_PointSize=clamp((3.7+signal*8.)*R.y/(800.*gl_Position.w),1.5,23.);
  }`
