import { glass } from './common.js'

export function whiteout(program, flat) {
  const bg = program(
    flat,
    `
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.-anchor*.63)*vec2(aspect,1.);
      float h=p.y+.379+.103*(energy-.5);
      float water=step(h,0.);
      float d=1./max(.021,abs(h));
      float rip=noise(vec2(d*p.x*5.,d*12.+T*.68));
      vec2 q=vec2(p.x,abs(h))+water*vec2(.042,.17)*(rip-.5);
      vec2 moon=q-vec2(mix(.79+.6*(rough-.5),.34+.26*rough,phone),.84+.13*energy);
      float r=length(moon);
      float vapor=fbm(vec2(q.x*.74+.05*T,q.y*2.7));
      vec3 sky=mix(vec3(.224,.318,.57),vec3(.004,.012,.082),smoothstep(.1,1.04,q.y));
      sky+=vec3(.092,.061,.174)*vapor+vec3(.47,.26,.23)*exp(-q.y*2.);
      float t=.19*T;
      float x=q.x+.54*q.y+.091*sin(q.y*5.);
      float curl=noise(vec2(x*2.,t))+.38*noise(vec2(x*5.,t+.3));
      float curtain=.51+.26*sin(x*2.7+t)+.36*curl;
      float band=q.y-curtain;
      float strand=.32+.34*noise(vec2(x*67.,t))+.21*noise(vec2(x*203.,t));
      vec3 aurora=mix(vec3(.054,1.,.48),vec3(.417,.19,.98),smoothstep(-.16,.22,band));
      sky+=aurora*strand*exp(-abs(band)*(band>0.?3.7:23.))*(.81+energy*.59+.23*reply);
      sky+=vec3(.58,.91,1.)*exp(-r*4.7)*.4;
      float rad=.212+.048*build;
      float rock=fbm(16.*moon+vapor*.72);
      sky+=vec3(.81,.94,1.)*(1.-smoothstep(rad-.004,rad,r))*(.24+.87*rock);
      sky+=vec3(.56,.74,1.)*exp(-247.*abs(r-rad));
      sky+=vec3(.58,.84,.93)*exp(-310.*abs(r-.33-.03*energy))*.68;
      vec3 snow=vec3(.64,.79,1.);
      vec3 drift=clouds(q*vec2(1.7,8.)+.017*T);
      sky+=firmament(q,.71)*smoothstep(.42,1.1,q.y)*.72;
      float flame=noise(vec2(197.*x+sin(7.*x+T*.2),t*.71));
      float sheet=exp(-abs(band-.12*(drift.y-.5))*(band>0.?4.1:42.));
      sky+=mix(vec3(.11,.96,.73),vec3(.41,.19,.91),drift.z)*sheet*pow(flame,2.)*.71;
      sky+=vec3(.26,.65,.93)*exp(-abs(band+.127)*33.)*drift.r*drift.g;
      vec4 ridge=highlands(q,vec3(.74,.87,1.),vec3(.024,.043,.15),1.);
      sky=mix(sky,ridge.rgb,ridge.a);
      sky*=1.-.61*exp(-2.2*dot(p,p));
      sky*=1.-.43*smoothstep(.3,.72,drift.b)*(1.-smoothstep(.1,.72,q.y));
      sky+=vec3(.25,.36,.77)*exp(-abs(q.y)*10.)*(.38+vapor);
      if(h<0.){
        vec3 frost=clouds(vec2(d*p.x*1.72,d*2.89+T*.24));
        sky+=snow*pow(sat(frost.x+.1),6.)*.71;
        sky+=aurora*exp(-abs(q.x+.34)*5.)*frost.z*frost.z*.35;
        sky*=vec3(.62,.67,.83)*(.54+.56*rip);
        sky+=snow*exp(-abs(moon.x)*6.)*.42*pow(rip,3.);
        sky+=vec3(.22,.38,.54)*exp(-abs(q.x+.12*(rip-.5))*3.)*smoothstep(.03,.44,-h)*rip;
        sky+=vec3(.14,.28,.31)*exp(-abs(h+.08+.094*(rip-.5))*37.-abs(p.x)*3.);
      }
      color=vec4(sky,1.);
    }`,
  )
  const ice = program(
    `
    out vec3 pos;
    out vec2 tex;
    flat out float k,mirror;
    void main(){
      int facet=gl_VertexID/6;
      int i=gl_VertexID%6;
      int tier=facet/6+(i==2||i==4||i==5?1:0);
      float side=float(facet%6);
      float v=i==1||i==2||i==4?1.:0.;
      k=mod(float(gl_InstanceID),55.);
      mirror=step(55.,float(gl_InstanceID));
      float layer=floor((k+5.)/6.);
      float seed=hash(k*71.73);
      float a=side*PI/3.+v*PI/3.;
      float u=float[6](0.,.144,.213,.69,.761,1.)[tier];
      float radius=float[6](0.,.81,1.,1.,.839,0.)[tier];
      float extension=sat(.64+.46*cos(phraseTime*PI*.5-layer*.94));
      float spread=.129+.083*season+.054*lowEnd;
      float lengthScale=1.44;
      float width=.215;
      if(k>0.){
        lengthScale=layer<=2.?.94+.16*seed:layer<=4.?.58+.11*seed:.19+.32*seed;
        width=layer<=2.?.117:layer<=4.?.076:.016+.024*seed;
      }
      vec3 p=vec3(radius*width*polar(a),u*lengthScale).xzy;
      p.xz=rot(.36*layer+.13*T)*p.xz;
      p.y-=lengthScale*.24;
      if(k==0.)p.y-=.271;
      else{
        float turn=PI*.267+(layer-1.)*.69+.17*energy-.43*build+.19*extension;
        float az=k*PI/3.+layer*1.52;
        if(layer>4.){
          az+=T*.19+seed*3.1;
          turn=1.5+sin(k*4.21+T*.37)*.73;
        }
        p.y+=layer<=4.?spread+.12*extension:.82+.46*hash(k)+.102*sin(T+k);
        p.xy=rot(turn)*p.xy;
        p.xz=rot(az)*p.xz;
      }
      p.yz=rot(.18+.21*sin(T*.28))*p.yz;
      p.xz=rot(.32*T+rough*2.)*p.xz;
      p.xy=rot(.16*sin(.49*T)+season*.46*sin(T*.213))*p.xy;
      p*=.91+.127*energy+.057*kick+.139*drop;
      p.y+=.057*sin(T*.69)+.07;
      tex=vec2(u,v);pos=p;
      gl_Position=project(p);
      if(mirror>.5){
        float water=anchor.y*.63-.379-.103*(energy-.5);
        float h=gl_Position.y/gl_Position.w-water;
        gl_Position.y=(water-h*.84)*gl_Position.w;
        gl_Position.z+=.52*gl_Position.w;
      }
    }`,
    glass +
      `
    in vec3 pos;
    in vec2 tex;
    flat in float k,mirror;
    out vec4 color;
    void main(){
      float u=tex.x,v=tex.y;
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      vec3 r=reflect(normalize(vec3(.18*pos.xy,-1.)),n);
      float internal=1.-abs(n.z);
      float salt=noise(vec2(12.*u+k*1.71,v*1.9));
      float plane=dot(n,normalize(vec3(.62,-.52,.83)));
      float fault=fract(u*4.7+v*.34+.21*salt+.21*r.y+k*1.71);
      float split=smoothstep(.72,.74,fault);
      vec3 transmitted=transmit(n,.27+.32*split+.061*salt);
      vec3 dark=vec3(.014,.019,.112),blue=vec3(.041,.61,.97);
      vec3 aqua=vec3(.29,1.,.79),pearl=vec3(.86,.95,1.);
      vec3 col=mix(dark,transmitted*(.58+split*.33),sat(.23+.79*abs(plane)));
      float trace=r.y-.27*cos(r.z*3.+T*.27)+.14*sin(v*4.+u*6.+T*.36);
      col+=mix(blue,aqua,sat(r.x*.5+.5))*(.62*exp(-5.*abs(trace))+.33*internal);
      col+=vec3(.6,.21,.97)*pow(sat(-r.x-.14*r.z),4.)*.83;
      col*=.19+.83*sat(.12+plane*.93+salt*.49+.5*split);
      float ridge=min(v,1.-v)/max(.001,fwidth(v));
      float facets=min(abs(u-.213),abs(u-.761))/max(.001,fwidth(u));
      float frost=pow(.5+.5*cos(u*311.+salt*13.+v*5.),7.);
      float caustic=exp(-34.*abs(fault-.72));
      float wave=exp(-6.*(1.-cos(6.28*(u-phraseTime*.25)+k*.97)));
      vec3 prism=.53+.44*cos(vec3(.2,2.,4.)+v*7.+u*3.+n.y*6.);
      col+=prism*(frost*.18+caustic*.28+.64*exp(-41.*abs(trace-.24)));
      col+=pearl*(.84*exp(-1.6*ridge)+.36*exp(-1.6*facets)+1.2*pow(sat(r.z),22.));
      col+=mix(blue,aqua,wave)*(.23+.51*chime)*wave*(.31+caustic+frost);
      col+=pearl*(.49*pow(u,9.)+.17*internal);
      col+=prism*.42*exp(-61.*abs(fault-.41));
      col+=vec3(.54,.91,1.)*exp(-6.*length(pos))*(.87+.37*lowEnd);
      float alpha=.985;
      if(mirror>.5){
        vec2 st=gl_FragCoord.xy/R.xy;
        float h=anchor.y*.63-.379-.103*(energy-.5)-(st.y*2.-1.);
        if(h<0.)discard;
        float surf=noise(st*vec2(36.,280.)+vec2(T*.46,T*1.57));
        surf*=.53+.47*sin(st.y*951.+surf*4.+T*.61);
        alpha=.73*surf*exp(-h*2.7);
        col*=vec3(.47,.79,1.)*(.44+surf);
      }
      color=vec4(col,alpha);
    }`,
  )
  return { bg, ice }
}
