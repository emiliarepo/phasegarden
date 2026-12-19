export const threads = `
    in vec4 glow;
    out vec4 color;
    void main(){color=glow;}`
export const pollen = `
    in vec4 glow;
    out vec4 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float d=length(p);
      float core=1.-smoothstep(.0,.48,d);
      color=vec4(glow.rgb+core*.43,glow.a*(core+.72*exp(-d*d*5.)));
    }`
export const orbit = `
    uniform vec4 phrase;
    uniform float presence;
    uniform vec4 sourceA,sourceB;
    uniform int kind;
    out vec4 glow;
    float pitchAt(float slot){
      float digit=floor(phrase.x/exp2(4.*mod(slot,phrase.y)));
      return (mod(digit,16.)-6.)*.1;
    }
    void main(){
      float i=float(gl_VertexID),id=float(gl_InstanceID);
      float u=kind==0?i/192.:kind==1?hash(i*74.73):kind==3?floor(id/6.)/phrase.y:i/phrase.y;
      float g=kind==0?hash(id*71.):kind==1?hash(i*57.17):.5;
      float line=2.*g-1.;
      float cell=fract(u)*phrase.y;
      float f=fract(cell),j=floor(cell);
      float pitch=mix(pitchAt(j),pitchAt(j+1.),smoothstep(0.,1.,f));
      float note=phrase.w*exp(-11.*(1.-cos((cell-phrase.z)*TAU/phrase.y)));
      float roll=T*.34+rough*1.1-.55;
      float a=TAU*u+roll;
      float plume=sin(5.*a-1.6*T+line*1.25)*.5+.5;
      float ribbon=line*(.018+.099*plume+.08*rough+.11*note);
      float base=1.39-.56*(build+drop)+.045*kick+.32*pitch;
      float r=base+ribbon;
      vec3 p;
      if(world==4){
        p=vec3(1.34*r*cos(a),.31*r*sin(a)+pitch*.41,.89*sin(a));
        p.y+=.21*sin(T+.98*p.x);
        p.xy=rot(.29+phone*.67)*p.xy;
      }else if(world==5){
        p=vec3(r*polar(a),.71*sin(3.*a+T*.82));
        p.xy*=.96+.12*cos(3.*a+T*.82);
        p.xz=rot(.56*sin(T*.48))*p.xz;
      }else if(world==6){
        float cut=fract(a*8./TAU+.5)-.5;
        p=vec3(polar(a)*r*.69/cos(cut*PI*.25),.38*sin(4.*a+T));
      }else if(world==7){
        p=vec3(r*cos(a),r*.25*sin(a)+.21*pitch-.41,r*sin(a));
        p.y+=.083*cos(a*6.+T);
      }else if(world==1){
        p=vec3(r*cos(a)*1.24,.27*r*sin(2.*a+T*.68)+pitch*.36-.18+.32*r*sin(a),r*sin(a));
        p.y+=ribbon*sin(5.*a-T)*1.75;
        p.xy=rot(.36*(rough-.5))*p.xy;
      }else if(world==2){
        float cut=abs(fract(a*6./TAU+.5)-.5);
        r*=.91-.077*cut;
        p=vec3(polar(a)*r,.27*sin(3.*a+roll)+.32*line);
        p.yz=rot(.54+.3*(1.-energy))*p.yz;
        p.xy=rot(roll*.42)*p.xy;
      }else if(world==3){
        p=vec3(r*cos(a),r*.48*sin(2.*a),r*.85*sin(a));
        p.y+=ribbon*cos(4.*a+roll);
        p.xy=rot(.42+.24*rough+.17*sin(T*.33))*p.xy;
      }else{
        p=vec3(polar(a)*r,.19*sin(a*3.+T)+ribbon*.51);
        p.yz=rot(1.09+.16*cos(.49*T)-.19*energy)*p.yz;
        p.xy=rot(-.36+.84*rough+.21*sin(T*.53))*p.xy;
      }
      vec3 cool=world==2?vec3(1.,.51,.1):world==3?vec3(.39,.42,1.):vec3(.1,.82,1.);
      vec3 warm=world==1?vec3(.67,1.,.69):vec3(1.,.34,.16);
      if(world==4){cool=vec3(.68,.84,1.);warm=vec3(1.,.57,.14);}
      if(world==5){cool=vec3(.61,.46,1.);warm=vec3(1.,.23,.56);}
      if(world==6){cool=vec3(.16,1.,.52);warm=vec3(1.,.37,.02);}
      if(world==7){cool=vec3(.24,.94,.81);warm=vec3(.62,.42,1.);}
      vec3 color=mix(cool,warm,smoothstep(-.49,.54,pitch+line*.27));
      float z=smoothstep(-1.32,1.3,p.z);
      float light=(.41+.68*z)*presence;
      p.xy*=mix(vec2(1.,.92),vec2(.72,1.04),phone);
      float width=1.;
      if(kind==0){
        glow=vec4(color,(.13+.17*hash(id*156.)+.29*note)*light);
      }else if(kind==1){
        p.xy+=polar(hash(i+41.)*TAU)*(.025+.17*note+.14*drop)*hash(i*3.42);
        width=2.+pow(hash(i*381.),6.)*(12.+14.*note);
        glow=vec4(color+.19,(.44+.51*hash(i+3.))*light);
      }else{
        width=46.+77.*note+12.*energy;
        glow=vec4(mix(color,vec3(1.),.29+note*.42),(.76+.24*z)*presence);
      }
      gl_Position=project(p);
      if(kind==3){
        int k=gl_InstanceID/6;
        float packedXY=k<4?sourceA[k]:sourceB[k-4];
        vec2 origin=vec2(mod(packedXY,2048.),floor(packedXY/2048.))/2047.;
        origin=(origin-.5)*vec2(1.8,1.56);
        float lane=mod(id,6.)-2.5;
        float amount=smoothstep(.03,.78,presence);
        float t=amount*i/64.;
        vec2 dest=gl_Position.xy/gl_Position.w;
        vec2 curl=polar(float(k)*2.39996+.56*t+lane*.24)*sin(PI*t);
        vec2 pos=mix(origin,dest,t)+(.13+.055*lane)*curl/vec2(aspect,1.);
        gl_Position=vec4(pos,0.,1.);
        float tail=smoothstep(0.,.17,amount)*(1.-smoothstep(.44,.9,presence));
        glow=vec4(color+.19,(.23+pow(i/64.,5.)*.77)*tail);
      }
      gl_PointSize=clamp(width*min(R.x,R.y)/740./gl_Position.w,1.,164.);
    }`
export const glint = `
    in vec4 glow;
    out vec4 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float d=length(p);
      float core=1.-smoothstep(.09,.21,d);
      float halo=exp(-5.*d);
      float rays=exp(-abs(p.x*p.y)*106.)*pow(max(0.,1.-d),2.);
      color=vec4(glow.rgb+core*.48,(core+halo+rays)*glow.a);
    }`
