import { glass } from './common.js'

export function tide(program, flat) {
  const jelly = `
    vec3 school(float j) {
      if(j==0.)return vec3(-.14+sin(.311*T)*.31,.24+.11*sin(T*.74)+energy*.087,.02);
      vec3 p=vec3(.99+floor((j-1.)/2.)*.71,.23+.61*sin(T*.24+j*2.849),-.77-.197*j);
      p.x*=mod(j,2.)<.5?1.:-1.;
      p.x+=.38*sin(T*.29+j*5.2);
      p.xy=mix(p.xy,polar(j*1.57+T*.13)*(.94+.14*j),season*.87);
      return p;
    }
    float beat(float j) {return sin(T*1.72+j*4.14)+kick*.31+drop*.52;}
    vec3 swim(vec3 p,float j){
      float a=T*.316+j;
      p.xy=rot(.36*sin(a)+rough-.52)*p.xy;
      p.yz=rot(.27+.163*cos(a*1.3))*p.yz;
      return school(j)+p*(j==0.?1.:.2+hash(j*18.)*.411);
    }
    vec3 bell(float u,float a,float j) {
      float cycle=beat(j);
      float r=sin(u*1.93)*(.54+.17*energy-.08*cycle-.12*build+drop*.23+.042*lowEnd);
      float flute=sin(a*14.+u*2.+T)*.042+sin(a*7.+T*.52)*.068;
      float frill=sin(a*28.+u*5.+T*.81)*.042+sin(a*42.-u*7.)*.011;
      r*=1.+flute*pow(u,3.)+frill*pow(u,8.);
      vec2 h=polar(a)*r;
      float y=.426*cos(u*1.89)*(1.+.21*cycle)+.08+flute*u*u;
      return vec3(h.x,y+.68*frill*pow(u,6.),h.y);
    }
    vec3 arms(float u,float v,float k){
      float a=k*2.39996+u*(2.76+rough)+T*.41;
      float wave=sin(9.*u-T*1.61+k);
      float curl=sin(24.*u+k+v*1.4-T*2.)+.61*sin(53.*u+v*3.1-T*1.6);
      float ridge=sin(u*113.+v*4.+T);
      float radius=(.104+.084*hash(k+1.)+.053*wave)*(1.-.52*u)+.054*curl*v*v;
      float width=(.123+.057*cos(18.*u+k-T*.69))*(1.-pow(u,2.4));
      float len=(.91+.48*hash(k+10.))*(.81+.42*energy);
      float lift=u*len*(1.-.24*build)+.041*v*curl+.014*ridge*v*v;
      vec2 offset=rot(a)*vec2(radius,width*v);
      offset.x+=sin(u*7.+T*.92)*u*.27+sin(T*.41)*u*u*.36;
      return vec3(offset.x,-lift+.046*beat(0.),offset.y);
    }
  `
  const bg = program(
    flat,
    `
    in vec2 uv;
    out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.)*vec2(aspect,1.);
      float h=p.y+.33+.12*(energy-.5);
      float depth=1./max(.031,abs(h));
      float ripple=noise(vec2(p.x*8.*depth,depth*8.+T*1.2));
      float water=step(h,0.);
      vec2 v=vec2(p.x,abs(h));
      v+=water*vec2(.068,.135)*(ripple-.5);
      vec2 moon=v-vec2((rough-.5)*.8+.46,.67+energy*.14);
      float r=length(moon),rad=.392+level*.065;
      vec2 c=moon*(1.9/rad);
      float a=fbm(vec2(p.x+T*.058,v.y*2.7));
      float b=fbm(c+a*3.+T*.02);
      vec3 col=mix(vec3(.015,.047,.144),vec3(.04,.31,.32),sat(1.-v.y*.84))*a;
      col+=vec3(.12,.48,.45)*exp(-r*r*1.38)*(.29+.94*b);
      float sun=smoothstep(-.002,.002,rad-r);
      vec3 disc=mix(vec3(.015,.21,.328),vec3(.64,1.,.817),b*.61+.18*a+pow(sat(r/rad),3.)*.42);
      disc*=.28+.36*smoothstep(-.63,.37,moon.y-moon.x*.56);
      col=mix(col,disc,sun);
      col+=vec3(.36,.8,.69)*exp(-366.*abs(r-rad));
      col+=vec3(.12,.26,.281)*exp(-186.*abs(r-rad*1.31));
      float mist=fbm(vec2(p.x*1.4+T*.04,v.y*16.)+2.7*a);
      col+=vec3(.13,.33,.31)*mist*mist;
      float ray=(v.x-.33+.26*rough)/(1.97-v.y);
      float shafts=noise(vec2(ray*21.+T*.12,T*.18))+.47*noise(vec2(ray*76.,T*.24));
      col+=vec3(.11,.29,.34)*pow(sat(shafts-.13),3.)*smoothstep(.15,1.31,v.y)*(.63+.62*energy);
      vec3 foam=clouds(v*vec2(2.4,6.6)+vec2(.02*T,.1)*energy);
      float fan=clouds(vec2(ray*15.+.084*T,T*.056)).y;
      col+=vec3(.34,.81,.76)*pow(fan,4.)*smoothstep(.0,1.3,v.y)*(.24+.87*foam.g);
      col+=firmament(v,.4)*.26;
      vec4 horizon=highlands(vec2(v.x,v.y*1.41+.212),vec3(.139,.57,.52),vec3(.011,.026,.067),.61);
      col=mix(col,horizon.rgb*.67,horizon.a);
      col+=vec3(.031,.37,.31)*smoothstep(.5,.8,foam.z)*exp(-5.*v.y);
      col+=vec3(.037,.193,.269)*exp(-12.*v.y)*(1.+mist);
      if(h<0.){
        vec2 wet=vec2(p.x*depth*2.7,depth*2.1+T*.28);
        vec3 refraction=clouds(wet*.5);
        float caustics=clouds(wet+refraction.xy*.71).x;
        col+=vec3(.09,.47,.74)*exp(-67.*abs(caustics-.46))*smoothstep(.01,.38,-h);
        col+=vec3(.23,.66,.72)*pow(refraction.r,6.)*exp(-abs(p.x-.3));
        float caustic=pow(abs(ripple-.5)*2.,3.);
        col*=vec3(.34,.48,.68)*(.67+.39*ripple);
        col+=vec3(.117,.46,.51)*caustic*smoothstep(.02,.22,-h);
        col+=vec3(.066,.61,.41)*exp(-p.x*p.x*2.)*pow(ripple,4.);
        col+=vec3(.01,.17,.35)*exp(-abs(h)*4.);
      }
      color=vec4(col,1.);
    }`,
  )
  const cap = program(
    jelly +
      `
    layout(location=0) in vec2 st;
    out vec2 uv;out vec3 pos;
    flat out float j;
    void main(){
      j=float(gl_InstanceID);
      if(j<5.)pos=swim(bell(st.x,st.y*PI,j),j);
      else pos=swim(arms(st.x,st.y,j-5.),0.);
      gl_Position=project(pos);uv=st;
    }`,
    `
    ${glass}
    in vec2 uv;in vec3 pos;flat in float j;
    out vec4 color;
    void main(){
      float a=uv.y*PI,r=uv.x;
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      float edge=pow(1.-abs(n.z),2.3);
      vec3 sea=transmit(n,.083+.056*sin(4.*r+a*2.+T*.27));
      if(j>=5.){
        float pleat=.5+.5*cos(a*7.+4.*sin(18.*r+T)+r*32.);
        float rib=pow(pleat,9.);
        float lace=pow(abs(uv.y),3.);
        vec3 hue=mix(vec3(.09,.88,.92),vec3(.86,.29,.71),.5+.5*sin(j*2.29+r*5.+T*.24));
        vec3 light=mix(vec3(.083,.067,.32),sea,.46);
        float shimmer=pow(sat(dot(n,normalize(vec3(.58,.27,.87)))),9.);
        float pulse=pow(.5+.5*cos(14.*r-phraseTime*PI*2.+j*.41),7.);
        light+=hue*(.086+.19*pleat+.28*edge+.27*lace+.32*pulse);
        light*=.48+.38*sat(.42+n.x*.66+.47*n.z);
        light+=vec3(.56,.87,1.)*(.46*shimmer+.36*rib*lace+.71*pow(lace,7.));
        color=vec4(light,(.71+.28*lace)*(1.-smoothstep(.76,1.,r)));
        return;
      }
      float ridge=.5+.5*cos(a*14.+sin(r*5.+T*.46)*.51);
      float streak=pow(ridge,16.);
      float vein=pow(.5+.5*sin(a*79.+r*16.+ridge*7.),6.);
      float ring=pow(sat(r),18.);
      float bead=hash2(floor(uv*vec2(270.,382.))+j*311.);
      float core=exp(-19.*r*r);
      float top=pow(max(0.,dot(n,normalize(vec3(.32,.54,.73)))),4.);
      vec3 glow=mix(vec3(.22,.91,.94),vec3(1.,.42,.84),.5+.5*sin(a*3.+r*4.+T*.27));
      vec3 col=vec3(.014,.054,.21)+glow*(.13*ridge+.61*streak+.21*vein+1.24*pow(bead,32.))*(.31+.69*r);
      col+=vec3(.056,.25,.49)*(top+core);
      col+=vec3(.53,.87,.94)*(edge+.11*top+.15*chime*ridge);
      col+=mix(vec3(.17,1.,.84),vec3(.98,.54,.66),rough)*(ring+.6*core);
      float segment=a*7./PI+.16*sin(T*.46+5.*r);
      float cell=abs(fract(segment+.5)-.5);
      float bone=exp(-71.*cell);
      float branch=abs(cell-.41*smoothstep(.22,.91,r));
      float tree=exp(-72.*branch)+.55*exp(-116.*abs(branch-.083*sin(17.*r)));
      float scallop=r-.804-.041*cos(a*14.)-.011*cos(a*42.);
      float stripe=exp(-109.*abs(scallop));
      vec2 uvCell=vec2(segment*3.,scallop*14.);
      vec2 vesicle=fract(uvCell)-.5;
      float roundness=length(vesicle)+.11*hash2(floor(uvCell));
      float dots=(1.-smoothstep(.16,.27,roundness))*smoothstep(.32,.54,r);
      float wave=exp(-4.2*(1.-cos(9.*r-phraseTime*PI*2.+j)));
      vec3 aqua=vec3(.29,1.,.87),coral=vec3(1.,.39,.53);
      vec3 tissue=mix(aqua,coral,.5+.5*cos(7.*a+T*.41+.83*r));
      col*=.59+.14*ridge;
      col+=sea*(.16+.29*edge);
      col+=tissue*(.4*bone+.38*tree+.39*dots+.17*stripe)*(.41+.63*r+wave*.53);
      col+=aqua*wave*(.081+.23*lowEnd+.16*ridge)*(.31+top);
      col+=vec3(.88,.77,.94)*(.61*stripe+.36*ring)*(.4+.47*pow(.5+.5*cos(a*84.),8.));
      col*=.79+.27*smoothstep(-.43,.68,n.y)+.11*wave;
      col+=tissue*pow(1.-r,8.)*.68+coral*bone*.23;
      color=vec4(col,j==0.?.96:.71);
    }`,
  )
  const lace = program(
    jelly +
      `
    out vec4 glow;
    void main(){
      float instance=float(gl_InstanceID);
      float j=floor(instance/131.);
      float k=mod(instance,131.);
      float a=k*2.39996;
      float u=float(gl_VertexID)/127.;
      float f=hash(k*12.34+j);
      float phase=T*1.3+f*38.;
      vec3 p=bell(1.,a,j);
      float inner=k<51.?1.:0.;
      p.xz*=1.-inner*.7;
      float len=(.63+f*.65+.44*inner)*(.79+.51*energy);
      float wave=sin(phase*.26+u*5.);
      p.xz*=1.-.77*u+.086*sin(u*8.+T)*sin(PI*u);
      p.xz=rot(u*(1.2+rough*3.8))*p.xz;
      p.y-=u*len*(1.-.22*build);
      p.x+=sin(u*7.+T*.92+j)*u*.27+.079*wave*u+.017*sin(u*27.+phase)*u;
      p.x+=sin(T*.41+j*5.)*u*u*.36;
      p.z+=.076*cos(u*9.+phase*.26);
      gl_Position=project(swim(p,j));
      float z=pow(.5+.5*sin(37.*u-T*3.3+phase),6.);
      float pulse=exp(-18.*abs(u-fract(T*.61+.31*f)));
      vec3 tint=mix(vec3(.031,.88,1.),vec3(.91,.42,1.),f);
      glow=vec4(tint,(.51+z*.56+pulse*(1.12+reply))*(1.-pow(u,2.4))*(.19+.45*f)*(1.-.72*inner)*(j==0.?1.:.64));
    }`,
    `
      in vec4 glow;out vec4 color;
      void main(){color=glow;}`,
  )
  return { bg, cap, lace }
}
