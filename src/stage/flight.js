export function flight(program, flat) {
  const bg = program(
    flat,
    `
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.-anchor)*vec2(aspect,1.);
      float r=length(p);
      vec2 st=rot(T*.133-r*(1.+rough*1.14))*p;
      float c=fbm(st*2.7+T*.093);
      float a=fbm(st*4.4+c*2.3);
      float band=exp(-abs(st.y+.48*(c-.5))*3.2);
      vec3 hue=mix(vec3(.146,.19,.86),vec3(.69,.146,.36),sat(.51+st.x*.83));
      vec3 col=vec3(.025,.013,.081)+hue*(c*c*.4+1.6*a*a*band);
      col+=vec3(.51,.32,.94)*exp(-r*r*5.)*(.44+a);
      col+=vec3(1.,.67,.82)*exp(-r*r*49.)*(.74+.12*chime);
      col+=vec3(.193,.137,.24)*exp(-abs(p.y)*71.)*exp(-abs(p.x)*1.3);
      vec3 gas=clouds(st*1.63+vec2(.01*T,.04*T));
      vec3 fine=clouds(4.32*st+2.17*gas.zy);
      float lace=exp(-25.*abs(gas.x+.29*fine.z-.73));
      col*=.36+.56*fine.g;
      col+=hue*band*(.43+.64*lace+.64*smoothstep(.46,.79,gas.z));
      col+=vec3(.49,.41,.83)*pow(sat(fine.x+.07),5.)*.46;
      col+=firmament(p,gas.x)*.54;
      col+=vec3(.36,.162,.52)*exp(-6.*r);
      color=vec4(col,1.);
    }`,
  )
  const trace = program(
    `
    out vec4 glow;
    void main(){
      float i=float(gl_InstanceID),u=float(gl_VertexID)/189.;
      float t=i*2.39996;
      float g=hash(i+71.);
      float r=.06+u*u*2.37;
      float a=(mod(i,2.)<.5?0.:PI)+r*(1.+rough*1.14)-T*.133+.19*sin(u*8.+t+T*.43)+.3*g;
      vec3 p=vec3(polar(a)*r,-.91+g);
      gl_Position=project(p);
      glow=vec4(mix(vec3(.166,.34,1.),vec3(1.,.39,.7),g),.11+.081*sin(u*12.+t));
    }`,
    `
      in vec4 glow;out vec4 color;
      void main(){color=glow;}`,
  )
  const wings = program(
    `
    out vec2 uv;out vec3 pos;
    flat out float j;
    flat out float col;
    out float depth;
    flat out float part;
    uniform int closeup;
    void main(){
      float id=float(gl_InstanceID);
      j=closeup==1?floor(mod(id,6.)*.5):3.+floor(id*.5);
      part=closeup==1?floor(id/6.):0.;
      float side=mod(id,2.)<.5?1.:-1.;
      int n=gl_VertexID/6;
      int k=gl_VertexID%6;
      float u=(float(n%6)+(k==1||k==2||k==4?1.:0.))/6.;
      float a=(float(n/6)+(k==2||k==4||k==5?1.:0.))/(closeup==1?112.:32.);
      float f=hash(j*4.71),g=hash(j*67.51);
      col=hash(j*16.873);
      float h=fract(T*.073+(j+.1)/252.);
      float z=pow(h,1.9);
      float phase=T*(3.46+f*3.1)+f*TAU;
      float t=(mod(j,2.)<.5?PI:0.)-T*.133+z*(1.9+rough*2.1)+g*1.61-.8;
      float r=.032+z*(1.17+.84*f)+z*.26*sin(phase*.24);
      float span=(.24+.74*f)*(.033+.26*z);
      float rotation=t+.43*sin(g*39.+T*.662)+1.2;
      if(j<3.){
        t=j*2.29+.17*T-.43+rough*1.84;
        r=.476+.24*cos(T*.48+j);
        span=.423+.14*energy+.061*cos(T*.41+j*4.)+.104*season;
        z=.71-.046*j;
        rotation=t-.83+sin(T*.49+f*4.)*.52;
        h=.71;
      }
      r*=1.-.54*build+.22*drop;
      if(j>=3.)r+=season*.48*cos(3.*t+T*.19)*z;
      rotation+=season*.88*sin(t*2.+T*.44);
      float angle=a*2.65-1.42;
      float lobes=.27+.76*exp(-pow(abs(a-.826)*4.12,2.))+.38*exp(-pow(abs(a-.26)*5.,2.))+.026*cos(65.*a);
      if(j<3.){
        float tail=exp(-pow(abs(a-.126)*31.,2.));
        lobes+=.064*sin(PI*a)*cos(51.*a)+.071*exp(-pow(abs(a-.945)*21.,2.));
        lobes+=.47*tail+.066*exp(-pow(abs(a-.091)*56.,2.));
        angle+=tail*.18*cos(9.*u-T*2.)*u;
      }
      float x=u*lobes*cos(angle);
      vec3 p=vec3(side*x,u*lobes*sin(angle),.22*x*x);
      p.xz=rot(side*(.48+.65*sin(phase+u*.44)+.09*kick))*p.xz;
      if(part==1.){
        float girth=.021+.021*exp(-pow(abs(a-.69)*7.,2.))+.019*exp(-pow(abs(a-.94)*19.,2.));
        girth*=pow(sin(PI*clamp(a,.001,.999)),.46)*(.92+.08*cos(65.*a));
        p=vec3(girth*side*sin(u*PI),.578*a-.342,girth*cos(u*PI)+.032);
      }else if(part==2.){
        float tip=smoothstep(.87,.981,a);
        float stalk=(.0037+tip*.009)*cos(PI*u);
        p=vec3(side*(.158*a*a+.039*sin(PI*a)+.016+stalk),.189+.29*a,.049+.081*a);
        p.x+=.021*sin(a*4.+T*1.7)*a;
      }
      p.xz=rot(.29*sin(t+T*.61))*p.xz;
      p.yz=rot(.23*sin(T+j*43.))*p.yz;
      p.xy=rot(rotation)*p.xy;
      p*=span*(1.-smoothstep(.907,1.,h));
      p+=vec3(polar(t)*r,z*3.46-1.61);
      gl_Position=project(p);
      pos=p;uv=vec2(u,a);depth=z;
    }`,
    `
    in vec2 uv;in vec3 pos;
    flat in float j;flat in float col;
    in float depth;flat in float part;out vec4 color;
    void main(){
      float r=uv.x,a=uv.y;
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      float v=.56+.44*sin(9.*a+1.1*r+2.6*n.y+col*8.);
      float edge=pow(r,12.);
      float stripe=sin(a*67.+2.*sin(19.*a+.4*r)+r*2.);
      float line=pow(.5+.5*stripe,16.);
      float grain=hash2(floor(uv*vec2(153.,326.))+j);
      float dots=smoothstep(.71,.95,cos(81.*a))*exp(-170.*pow(abs(r-.824-.04*sin(20.*a)),2.));
      vec3 pearl=mix(vec3(.053,.43,1.),vec3(1.,.14,.28),col);
      vec3 hue=mix(vec3(.16,.062,.46),pearl,v);
      float silk=pow(sat(dot(normalize(vec3(.32,.23,.74)),n)),4.);
      vec3 c=hue*(.27+.36*grain+silk*.59+.37*r);
      c+=vec3(.94,.89,.73)*(.44*silk+.67*edge+1.29*dots+.33*line);
      c*=.53+.47*smoothstep(.046,.33,r);
      c+=vec3(.91,.42,.69)*pow(grain,21.)*(.61+chime);
      if(j<3.){
        vec3 sapphire=vec3(.015,.021,.096);
        vec3 ink=vec3(.021,.012,.057);
        vec3 blue=mix(vec3(.041,.81,.94),vec3(1.,.26,.092),col);
        vec3 fire=mix(vec3(.98,.54,.129),vec3(1.,.86,.39),col);
        vec3 enamel=mix(vec3(.059,.09,.67),vec3(.73,.022,.37),col);
        vec3 nacre=.54+.43*cos(vec3(.3,2.,4.)+8.*n.x+6.*a+3.*r);
        if(part>.5){
          float bead=pow(.5+.5*cos(a*60.),3.);
          vec3 body=ink+blue*(.093+.19*silk+.31*bead);
          body+=fire*(.44*pow(abs(n.x),5.)+.72*pow(a,9.)+.36*bead);
          color=vec4(body,1.);
          return;
        }
        float arc=19.*a+.13*cos(12.*a+2.*r)+.06*sin(23.*a-3.*r);
        float gaps=abs(fract(arc)-.5);
        float vein=smoothstep(.414,.475,gaps);
        float tail=smoothstep(.058,.136,a)*(1.-smoothstep(.15,.193,a));
        float angle=sin(arc*PI+2.9*r)*.036;
        float border=r+.043*sin(14.*a)+.072*gaps+angle;
        float edgeInk=smoothstep(.777,.846,border);
        float wing=smoothstep(.11,.63,r)*(.41+.56*silk+.18*grain);
        float path=exp(-13.*abs(border-.68));
        c=mix(sapphire,mix(enamel,blue,wing)*(.5+.61*grain),sat(wing*1.68));
        c+=nacre*(.37*silk+.28*path)+blue*(.12*line+.31*pow(grain,6.));
        c+=blue*pow(.5+.5*cos(11.*r+9.*a-phraseTime*PI),5.)*.32;
        c=mix(c,ink,max(.71*vein*sat(.41+r),.96*edgeInk));
        float spot=length(vec2(gaps*1.48,(border-.912)*4.91));
        c+=mix(fire,nacre,.32)*(1.-smoothstep(.19,.254,spot))*(.71+.28*chime);
        c+=fire*(exp(-152.*abs(border-.819))*.73+.55*pow(r,31.));
        c+=blue*(exp(-96.*abs(border-.763))+.78*tail*pow(r,6.));
        float ocellus=min(length((uv-vec2(.638,.849))*vec2(.94,2.38)),
                          length((uv-vec2(.61,.285))*vec2(.77,1.94)));
        c=mix(c,ink,1.-smoothstep(.162,.181,ocellus));
        c+=fire*exp(-134.*abs(ocellus-.151))+.69*blue*exp(-123.*abs(ocellus-.114));
        c+=nacre*.66*exp(-97.*abs(ocellus-.089))+.41*blue*exp(-21.*ocellus);
        c+=vec3(.93,.88,1.)*pow(grain,37.)*(.44+.43*silk);
      }
      c=mix(vec3(.71,.39,1.),c,sat(depth*2.7));
      color=vec4(c,1.);
    }`,
  )
  return { bg, wings, trace }
}
