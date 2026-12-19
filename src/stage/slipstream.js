export function slipstream(program, flat) {
  const bg = program(
    flat,
    `
    in vec2 uv;
    out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.-anchor)*vec2(aspect,1.);
      vec2 q=rot(-.22+.22*rough)*p;
      vec2 drift=vec2(T*.067,-T*.012);
      float vapour=fbm(vec2(q.x*.64,q.y*2.7)+drift);
      float mass=fbm(vec2(q.x*1.6,q.y*6.1)+drift*2.+3.3*vapour);
      float light=fbm(vec2(q.x*3.,q.y*11.)+5.*mass+drift*2.);
      float horizon=q.y-.08*energy;
      vec3 dawn=mix(vec3(.71,.22,.102),vec3(.04,.105,.27),smoothstep(-.47,.74,horizon+.51*vapour));
      vec3 mist=mix(vec3(.17,.067,.135),vec3(1.,.51,.238),sat(.38+q.x*.42+light*.51));
      float bank=smoothstep(.04,.55,mass+.22*vapour-horizon*.56-.32);
      vec3 rgb=mix(dawn,mist*(.31+mass*mass),bank);
      vec2 v=q-vec2(-.34+.3*rough,.17+.36*energy);
      float r=length(v);
      rgb+=vec3(.98,.46,.159)*exp(-r*r*2.36)*(.52+.28*light);
      rgb+=vec3(1.,.82,.48)*(1.-smoothstep(.275,.28,r))*(.71-.47*bank);
      rgb+=vec3(.94,.63,.36)*exp(-310.*abs(r-.34-.067*build));
      rgb+=vec3(.75,.36,.19)*exp(-abs(q.y-.14+vapour*.46)*7.)*(.46+.76*mass);
      rgb+=vec3(.64,.31,.16)*pow(light,4.)*2.;
      vec2 sky=vec2(q.x*.93,q.y*2.67)+drift*.71;
      vec3 cloud=clouds(sky+mass*.48);
      vec3 edge=clouds(sky*2.9+cloud.rg*1.25);
      float rolls=cloud.r*.79+edge.g*.21+.21*(light-.46);
      float shade=smoothstep(.49,.65,rolls);
      float silver=exp(-34.*abs(rolls-.54));
      float sunlight=exp(-r*.91);
      vec3 cloudsLight=mix(vec3(.11,.057,.146),vec3(1.,.39,.133),sunlight*.95);
      rgb=mix(rgb,cloudsLight*(.53+.66*edge.r),.71*shade);
      rgb+=vec3(1.,.65,.27)*silver*(.23+edge.z)*sunlight*.64;
      rgb+=vec3(.52,.39,.19)*exp(-1.92*r)*pow(clouds(vec2(21.*atan(v.y,v.x),.02*T)).x,3.);
      vec2 landscape=vec2(p.x,p.y+.91);
      vec4 peaks=highlands(landscape,vec3(1.,.55,.29),vec3(.052,.026,.097),.28);
      rgb=mix(rgb,peaks.rgb*(.37+.61*exp(-abs(p.x)*1.5)),peaks.a);
      rgb+=vec3(.61,.273,.136)*exp(-abs(landscape.y-.29)*7.)*(.44+cloud.g);
      rgb*=1.-smoothstep(.61,1.63,length(q*vec2(.62,.95)))*.64;
      color=vec4(rgb,1.);
    }`,
  )
  const swim = `
    float radius(float u){
      return .31*pow(max(.0001,sin(PI*u)),.63)*(1.57-1.11*u);
    }
    vec3 fish(vec3 p,float u,float k){
      float a=T*2.8+3.1*k-u*5.12;
      float wave=sin(a)*(.14+.24*rough+.11*snap);
      p.z+=wave*(u+.94*u*u);
      p.y+=cos(a*.87)*(.07+.28*u*u)+.18*(.54-u);
      p.xy=rot(.29*sin(T*.59+k*4.)+.27+(.56-rough)*.65+phone*.73)*p.xy;
      p.xz=rot(.52*sin(T*.44+k*2.1)+.26*(rough-.45))*p.xz;
      p.yz=rot(.18*cos(T*.76+k))*p.yz;
      if(k<.5){
        p*=1.-.33*build+.053*kick;
        p.xy+=vec2(.13*cos(.52*T),.31*(energy-.5)+.1*sin(T*.93));
      }else{
        p*=k==1.?.53:k==2.?.41:.26;
        vec2 dir=polar(.31*sin(T*.21)+k*2.4+1.+season*sin(T*.32+k*.1)*1.6);
        p.xy+=dir*(.99+.31*k)*(.99-season*.33)+vec2(.23*sin(T*.45+k),.22*cos(T*.63+k));
        p.z-=.36+.3*k;
      }
      return p;
    }
  `
  const bodies = program(
    swim +
      `
    layout(location=0) in vec2 st;
    out vec3 pos;
    out vec2 tex;
    flat out float k,part;
    void main(){
      k=floor(float(gl_InstanceID)/7.);
      part=mod(float(gl_InstanceID),7.);
      float u=st.x,v=st.y;
      float a=PI*v;
      float s=u;
      float r=radius(u);
      float iris=length(vec2((u-.114)*7.5,(asin(sin(a))-.209)*.84));
      r+=.018*exp(-69.*iris*iris);
      vec3 p=vec3(1.055-1.829*u,r*sin(a),.78*r*cos(a));
      if(part==1.){
        float split=pow(abs(v),.87);
        float vane=.5+.5*cos(31.42*v+.52*sin(v*4.+u*3.+T));
        float len=.478+.63*split+.161*pow(vane,3.)*split+.073*sin(16.*v+T*.82);
        s=.963+u*len*.54;
        p=vec3(-.69-u*len,v*(.059+.52*pow(u,.72)),(.042*sin(16.*v+u*3.)+.09*cos(5.3*u+T*2.3))*u);
        p.y+=sin(v*3.1+.71*T+u*3.)*.126*u;
        p.z+=u*(.029*vane+.11*v*sin(7.*u-T*1.72));
        p.y+=.16*sign(v)*smoothstep(.0,.54,abs(v))*sin(PI*u)*u;
      }
      if(part==2.||part==3.){
        float side=part==2.?1.:-1.;
        float wing=(.69+.26*energy)*(1.-v*v*.271+.071*sin(14.*v+u*2.))*u;
        s=.264+.38*wing;
        p=vec3(.539-.77*wing+.17*v*wing,-.083-wing*(.42+.3*v+.21*sin(T*2.+k)),side*(.18+wing*(.49-.31*v+.1*cos(12.*v+2.*u))));
      }
      if(part==4.){
        s=.255+.591*u;
        float g=(v+1.)*.5;
        float fin=(.81+.57*pow(1.-u,2.)+.07*sin(46.*u-T))*g;
        p=vec3(1.055-1.829*s-.29*g,radius(s)*(.72+.63*fin),sin(15.*u+T*2.)*g*.097);
      }
      if(part>4.){
        float side=part==5.?1.:-1.;
        float vane=1.-v*v*.46+.096*sin(13.*v+T*.53);
        s=.569+.33*u;
        p=vec3(.051-.64*u*vane,-.148-u*(.19+.134*v+.103*cos(4.5*u+T*2.))*vane,side*(.086+u*.26*(1.-v)));
        p.z+=.043*u*sin(17.*v+T*2.3);
      }
      tex=st;pos=fish(p,s,k);
      gl_Position=project(pos);
    }`,
    `
    in vec3 pos;
    in vec2 tex;
    flat in float k,part;
    out vec4 color;
    void main(){
      float u=tex.x,v=tex.y;
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      float l=sat(dot(n,normalize(vec3(-.23,.81,.56))));
      float rim=pow(1.-abs(n.z),2.6);
      float spec=pow(sat(dot(n,normalize(vec3(-.26,.46,.78)))),27.);
      vec3 ruby=vec3(.933,.067,.009);
      vec3 ivory=vec3(.846,.728,.56);
      vec3 gold=vec3(1.,.49,.084);
      vec3 ink=vec3(.014,.019,.063);
      float f=noise(vec2(7.7*u,4.2*v)+k*147.);
      float h=noise(vec2(23.*u,13.*v)+.073);
      vec3 rgb;
      if(part==0.){
        vec2 q=vec2(37.*u+.56*cos(v*PI),22.*v*(.91-.33*u*u));
        vec2 t1=fract(q*vec2(.5,1.))-.5;
        vec2 t2=fract(q*vec2(.5,1.)+.5)-.5;
        t1.x*=2.;t2.x*=2.;
        vec2 tile=dot(t1,t1)<dot(t2,t2)?t1:t2;
        float scale=length((tile+vec2(.23,0.))*vec2(.74,1.));
        float fleck=hash2(floor((q-tile)*2.+.5));
        float overlap=exp(-34.*abs(scale-.423))*smoothstep(-.31,-.05,tile.x);
        float enamel=smoothstep(.16,.27,u)*(1.-smoothstep(.86,.994,u));
        float glint=overlap*(.26+.73*fleck)*enamel;
        float stripe=f+.22*h+.14*sin(23.*u+.56)+.24*sin(4.5*v);
        float red=smoothstep(.51,.57,stripe);
        float black=smoothstep(.81,.88,f+.25*cos(v*5.1+u*17.));
        rgb=mix(ivory,ruby,red);
        rgb=mix(rgb,ink,black);
        vec3 gradient=mix(vec3(.21,.17,.33),vec3(.74,.37,.11),l);
        rgb*=.18+.79*l+.093*h;
        rgb*=1.+enamel*(.18*(fleck-.5)-.31*smoothstep(.34,.48,scale)*smoothstep(-.23,-.04,tile.x));
        float shine=pow(.5+.5*cos(15.*u-phraseTime*PI+v*1.7),8.);
        float arc=exp(-33.*abs(tile.x+.23+tile.y*.61));
        rgb+=gradient*(.19+.41*shine)*arc*enamel;
        rgb+=mix(gold,vec3(.41,.84,.97),fleck)*shine*glint*(.42+.37*chime);
        rgb+=gold*glint*(.41+l);
        float lat=asin(sin(PI*v));
        vec2 iris=vec2((u-.114)*7.5,(lat-.209)*.84);
        float eye=length(iris);
        float gill=abs(u-.234+.031*cos(lat*2.)+.042*sin(lat));
        rgb*=1.-.41*exp(-88.*gill);
        rgb+=gold*exp(-376.*abs(gill-.006))*(.21+.53*l);
        rgb*=1.-.76*exp(-27.*eye);
        rgb=mix(rgb,ink,1.-smoothstep(.145,.169,eye));
        float shineEye=exp(-962.*dot(iris+vec2(.036,-.034),iris+vec2(.036,-.034)));
        rgb+=gold*(exp(-116.*abs(eye-.161))+.68*exp(-76.*abs(eye-.103)));
        rgb+=vec3(.42,.91,.98)*(.73*exp(-137.*abs(eye-.064))+.32*exp(-67.*abs(eye-.122)));
        rgb+=vec3(1.)*shineEye;
        float mouth=abs(lat+.14-.096*cos(u*34.));
        rgb*=1.-.74*exp(-56.*mouth)*(1.-smoothstep(.013,.072,u));
      }else{
        float hair=part==4.?u*36.:v*16.+.17*sin(u*6.+4.*v+T);
        float line=pow(.5+.5*cos(hair*TAU),7.);
        float flow=part==4.?.5+.5*v:u;
        float edge=pow(flow,9.);
        float fold=.5+.5*cos(hair*1.9+flow*2.1);
        float pattern=pow(.5+.5*cos(v*31.+4.7*u+sin(11.*u-T*.49)),3.);
        vec3 amber=mix(vec3(.36,.019,.082),ruby,fold);
        float clear=smoothstep(.29,.98,flow+.26*fold-.21*pattern);
        rgb=mix(amber,ivory,.11+.74*clear);
        rgb*=.29+.63*l+.18*pattern;
        rgb+=gold*(line*.53+pow(abs(v),8.)*.47+pow(flow,19.));
        rgb+=vec3(.92,.56,.27)*pow(fold,4.)*(.25+.41*edge);
        rgb+=vec3(.95,.83,.64)*line*pow(.5+.5*sin(u*9.-T*3.+v),4.)*.52;
      }
      float alpha=part==0.?1.:.77-.22*u+.19*pow(abs(v),3.);
      color=vec4(rgb+vec3(1.,.83,.56)*(rim*.67+spec*.36),alpha);
    }`,
  )
  const trails = program(
    swim +
      `
    out vec4 glow;
    void main(){
      float u=float(gl_VertexID)/127.;
      float id=float(gl_InstanceID);
      float k=floor(id/65.);
      float side=mod(id,2.)*2.-1.;
      float lane=hash(id*5.71);
      vec3 p=vec3(-.81-2.67*u,side*(.09+lane*(.52+.42*u)),u*(lane-.5)*.8);
      p.y+=.21*u*sin(u*6.+lane*1.52+T*1.88);
      if(mod(id,65.)<2.){
        side=mod(id,65.)<1.?1.:-1.;
        p=vec3(1.017-.23*u*u,-.086-.175*u-.04*sin(PI*u*1.74+T)*u,side*(.04+u*.174));
        gl_Position=project(fish(p,.035+u*.139,k));
        glow=vec4(1.,.51,.19,.91);
        return;
      }
      p=fish(p,1.+u*.56,k);
      gl_Position=project(p);
      glow=vec4(mix(vec3(1.,.18,.042),vec3(1.,.86,.371),lane),(.18+.19*chime)*sin(u*PI));
    }`,
    `in vec4 glow;out vec4 color;void main(){color=glow;}`,
  )
  return { bg, bodies, trails }
}
