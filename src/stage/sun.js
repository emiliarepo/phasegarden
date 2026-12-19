export function sun(program, flat) {
  const orbit = `
    float radius(){return (.356+.175*energy+.014*kick+.041*drop)*min(1.,1.4*aspect);}
    vec2 center(){
      float travel=.32*(rough-.5)+.46*sin(phraseTime*.56)*season;
      float frame=smoothstep(.22,1.31,aspect);
      float offset=anchor.x*aspect*intro;
      return vec2(offset+travel*frame,.107+.16*energy+.189*season);
    }
  `
  const bg = program(
    flat,
    orbit +
      `
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.)*vec2(aspect,1.);
      float h=p.y+.371;
      float w=step(h,0.);
      float z=1./max(.017,abs(h));
      float rip=fbm(vec2(p.x*3.*z,12.*z-T*2.7));
      vec2 v=vec2(p.x,abs(h)-.371)+w*(rip-.5)*vec2(.029,.157);
      vec2 q=v-center();
      float r=length(q),a=atan(q.y,q.x);
      float rad=radius()*(1.-build*.71);
      float s=r-rad;
      float cloudValue=fbm(v*2.63+vec2(T*.067,.14));
      float turb=fbm(q*5.+cloudValue*3.+T*.09);
      vec3 tint=mix(vec3(1.,.276,.028),vec3(1.,.042,.006),rough);
      vec3 col=vec3(.064,.013,.024)+tint*(.48*pow(1.-sat(p.y*.51+.29),2.)+.56*turb*cloudValue);
      col+=tint*exp(-abs(s)*3.3)*(.89+turb*1.41);
      float plume=fbm(18.*q+3.1*vec2(turb,cloudValue)+T*.13);
      col+=vec3(.62,.54,.11)*exp(-abs(s-.043*plume)*22.)*plume*2.44;
      col+=vec3(.61,.49,.21)*exp(-abs(s-.003)*134.);
      float trail=length((rot(.31)*q)*vec2(.84,2.38))-rad*(1.31+lowEnd*.1);
      col+=season*vec3(.78,.28,.13)*exp(-abs(trail)*56.)*max(0.,cos(trail*247.));
      vec2 ion=vec2(a*1.6,s*5.2-T*.085);
      vec3 weather=clouds(vec2(v.x*1.3-T*.013,v.y*4.1)+cloudValue*0.47);
      vec3 fingers=clouds(ion+weather.xy*.73);
      float ray=pow(max(0.,fingers.x-.25),2.3)*exp(-max(0.,s)*3.);
      col*=.47+.72*weather.y;
      col+=vec3(1.,.51,.079)*ray*1.78;
      col+=vec3(.76,.27,.11)*exp(-41.*abs(weather.y+.28*turb-.78))*sat(.72+s);
      vec2 local=q/rad;
      float sphereZ=sqrt(max(0.,1.-dot(local,local)));
      vec2 globe=rot(.36)*local;
      vec2 storms=vec2(atan(globe.x,sphereZ)*.92-.068*T,globe.y*2.7);
      vec3 swirl=clouds(storms*1.72+vec2(T*.026,.13));
      vec3 belt=clouds(storms*5.7+swirl.xy*1.77);
      float magma=abs(swirl.z+.237*belt.x-.69);
      float fault=exp(-92.*magma)*smoothstep(.41,.66,belt.y);
      float penumbra=pow(1.-sphereZ,1.81);
      vec3 burnt=vec3(.012,.006,.023)+tint*(.038+.14*swirl.y*swirl.y+penumbra*.42);
      burnt+=vec3(.73,.064,.014)*fault*(.31+.59*penumbra+.21*lowEnd);
      burnt+=vec3(.6,.11,.015)*pow(belt.y,3.)*penumbra;
      vec2 streamer=vec2(10.1859*a-.17*T-.62*log(max(.18,r)),3.*s);
      vec3 flare=clouds(streamer+.23*weather.rg);
      vec3 fire=clouds(streamer*3.+flare.gb*1.37);
      float plumeHeight=.027+.36*flare.x*flare.x+.17*fire.z*fire.z;
      float plasma=sat(1.-max(0.,s)/plumeHeight);
      col+=vec3(1.,.61,.14)*plasma*(.16+.86*fire.y+.39*lowEnd);
      col+=vec3(.97,.37,.056)*exp(-45.*abs(fire.y+.42*flare.x-.91))*plasma;
      col=mix(col,burnt,1.-smoothstep(-.003,0.,s));
      col+=vec3(1.,.77,.38)*exp(-346.*abs(s));
      col+=vec3(.91,.42,.12)*exp(-abs(s-.13-.16*build)*339.)*.63;
      col+=vec3(.91,.64,.41)*exp(-abs(s-.164-.16*build)*422.)*sat(sin(146.*a+T*2.1)*12.);
      col+=vec3(.93,.21,.03)*exp(-139.*abs(v.y-center().y))*.13;
      for(int i=0;i<3;i++){
        float j=float(i);
        float time=T*(.236-j*.059)+2.64*j;
        vec2 orbit=rot(.36+.24*rough)*vec2((rad+.36+.14*j)*cos(time),(.18+.05*j)*sin(time));
        vec2 local=(q-orbit)/(.077+.026*cos(time)-.013*j);
        float limb=length(local)-1.;
        float visible=max(smoothstep(-.05,0.,s),smoothstep(-.15,.06,sin(time)));
        float glint=sat(dot(local,normalize(-orbit)));
        vec3 planet=vec3(.023,.011,.036)+tint*.084*glint;
        col=mix(col,planet,visible*(1.-smoothstep(-.03,.01,limb)));
        col+=vec3(1.,.51,.14)*exp(-14.*abs(limb))*visible*(.13+glint*glint*1.6);
      }
      vec2 eq=rot(.35-.51*rough+.21*sin(T*.119))*q/rad;
      float lens=exp(-eq.x*eq.x*1.46);
      float tilt=.143+.063*sin(T*.31);
      float y=eq.y+.151*lens;
      float orbitR=length(vec2(eq.x,y/tilt));
      float side=atan(y/tilt,eq.x);
      float speed=.57*T+.71*orbitR;
      vec2 disk=vec2(side*2.54648-speed,orbitR*7.9);
      vec3 gas=clouds(disk*.82);
      vec3 grit=clouds(disk*vec2(2.,3.)+gas.yz*.63);
      float banding=pow(.5+.5*cos(123.*orbitR+gas.r*3.),3.);
      float ice=smoothstep(.33,.85,grit.x+.18*gas.g);
      float ring=smoothstep(1.24,1.55,orbitR)*(1.-smoothstep(1.87,2.95,orbitR));
      float visibility=smoothstep(-.009,.007,s)+step(y,0.);
      float front=ring*sat(visibility);
      float drift=exp(-16.*abs(orbitR-1.42));
      float ridge=exp(-78.*abs(orbitR-1.74))+.6*exp(-154.*abs(orbitR-2.27));
      float material=(.19+.44*banding+.91*ice)*(gas.x+.3);
      vec3 trailColor=mix(vec3(.91,.093,.017),vec3(1.,.78,.41),sat(.51-.23*eq.x+.29*ice));
      col*=1.-.53*front;
      col+=trailColor*front*(material+.92*ridge+drift)*(.74+.31*energy+.18*chime);
      col+=vec3(1.,.31,.053)*exp(-16.*abs(y))*exp(-abs(eq.x)*.69)*.33;
      float band=fbm(vec2(1.7*v.x+T*.051,v.y*26.)+cloudValue*2.7);
      col+=tint*pow(band,4.)*2.9*(1.-smoothstep(-.42,-.31,v.y));
      col+=tint*exp(-abs(h)*8.)*(.86+turb);
      for(int i=0;i<3;i++){
        float k=float(i);
        float sx=v.x*(48.+22.*k)+k*13.+T*.21;
        float id=floor(sx);
        float roof=hash(id+k*219.)*.114+.091*k*abs(v.x);
        float tower=smoothstep(.02,.71,abs(v.x))*(1.-smoothstep(roof,roof+.003,abs(h)));
        float lights=step(.79,hash2(vec2(id,floor(v.y*216.))))*step(.22,fract(sx));
        col=mix(col,vec3(.065,.016,.03)+tint*(.25-.082*k)+lights*vec3(.67,.257,.083),tower);
      }
      if(h<0.){
        col*=vec3(.88,.7,.52)*(.38+.81*rip);
        col+=vec3(.16,.047,.051)*pow(.5+.5*cos(rip*68.),5.);
        float ex=abs(p.x-center().x);
        col+=vec3(.99,.53,.18)*exp(-ex*5.7)*pow(rip,3.)*5.;
      }
      color=vec4(col,1.);
    }`,
  )
  const buildings = program(
    `
    out vec3 v;
    out vec3 norm;
    out float depth;
    flat out float k;
    vec2 face(int i){
      return vec2((i==1||i==2||i==4)?1.:0.,(i==2||i==4||i==5)?1.:0.)*2.-1.;
    }
    void main(){
      k=float(gl_InstanceID);
      int side=gl_VertexID/6;
      float f=hash(k*73.16),g=hash(k*9.71);
      float z=fract((k+.37)/104.+T*.038);
      float a=side%2==0?1.:-1.;
      vec2 grid=face(gl_VertexID%6);
      vec3 unit=vec3(grid,a);
      norm=vec3(0,0,a);
      if(side==2||side==3){unit=unit.zyx;norm=norm.zyx;}
      if(side==4||side==5){unit=unit.xzy;norm=norm.xzy;}
      v=unit;
      float pulse=.5+.5*cos(11.*z+T*1.03+f*7.);
      float life=smoothstep(.0,.11,z)*(1.-smoothstep(.88,1.,z));
      float width=(.022+.06*g)*life;
      float height=(.12+pow(f,2.1)*.89*(.46+.6*pulse+energy*.62)+clank*.096*g)*life;
      float edge=(.73+g*.47+z*.56+.07*cos(T*.64+z*2.));
      vec3 p=unit*vec3(width,height,width);
      float turn=rough*.51+.26*f+sin(T*.21+z)*.12;
      p.xz=rot(turn)*p.xz;norm.xz=rot(turn)*norm.xz;
      p.xy=rot((rough-.5)*.49+.12*sin(T*.33+z)+build*.63)*p.xy;
      p.x+=edge*(mod(k,2.)<.5?-1.:1.);
      p.y+=height-.8+build*1.1*(1.-f);
      p.z+=z*4.74-2.27;
      if(k>88.){
        p.y-=height;
        p.y+=1.34+.5*sin(T*.41+g*6.);
        p.x*=1.23;
      }
      depth=z;
      float perspective=1.-p.z*.21;
      gl_Position=vec4(p.xy/vec2(aspect,1.),-.29*p.z,perspective);
    }`,
    `
      in vec3 v;in vec3 norm;in float depth;flat in float k;
      out vec4 color;
      void main(){
        float light=max(0.,dot(norm,normalize(vec3(mod(k,2.)<.5?1.:-1.,.18,-.21))));
        float edge=min(1.-abs(v.x),1.-abs(v.z));
        float vein=abs(fract(v.y*14.+hash(k)*3.)-.5);
        float glint=pow(.5+.5*sin(v.y*11.+k*1.7+T),8.);
        vec3 col=vec3(.021,.012,.026);
        col+=vec3(.82,.114,.019)*pow(1.-depth,3.)*.63;
        vec3 rim=vec3(1.,.21,.04);
        col+=rim*light*(.32+.51*glint+.06*pow(1.-vein,13.));
        col+=rim*pow(abs(v.y),161.)*(.27+.32*glint);
        col+=rim*exp(-abs(v.y+.71)*126.)*(.13+.61*glint);
        vec2 uv=vec2(v.x+v.z+k*2.,v.y*17.);
        vec2 uvGrid=fract(uv*vec2(6.,4.));
        float office=hash2(floor(uv*vec2(6.,4.)));
        float lamp=step(.88,office)*step(.41,uvGrid.y)*step(.27,uvGrid.x);
        float ribs=exp(-97.*abs(fract(uv.x*2.)-.29));
        col+=vec3(.97,.37,.11)*lamp*(.25+.49*glint);
        col+=rim*ribs*(.19+.57*light);
        col*=.82+.21*hash2(gl_FragCoord.xy);
        color=vec4(col,1.);
      }`,
  )
  const flare = program(
    orbit +
      `
    out vec4 glow;
    void main(){
      float i=float(gl_InstanceID),u=float(gl_VertexID)/127.;
      float phase=i*.137+T*.23;
      float k=floor(i/29.);
      float a=k*2.39996+.22*sin(T*.57+k*4.)+.096*sin(phase)+T*.031;
      float f=hash(i+33.);
      float lobe=sin(PI*u);
      float r=radius()*(1.-build*.71)+lobe*(.04+hash(k+13.)*.63)*(.48+f)*(.66+energy*.49+.18*snap);
      float wind=a+u*(.21+hash(k*7.)*.83)-.16*sin(u*TAU)*(rough+.21);
      r+=lobe*(.02*sin(14.*u+phase)+.013*sin(23.*u+phase));
      vec3 p=vec3(polar(wind)*r+center(),-2.76);
      gl_Position=vec4(p.xy/vec2(aspect,1.),.87,1.);
      glow=vec4(1.,.24+.4*f,.031,(.09+.54*pow(f,5.))*(.91-.63*lobe));
    }`,
    `
    in vec4 glow;out vec4 color;
    void main(){color=glow;}`,
  )
  return { bg, buildings, flare }
}
