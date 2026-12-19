export const head = `#version 300 es
  precision highp float;
  precision highp int;
  #define PI 3.14159265359
  #define TAU 6.28318530718
  uniform vec4 R, C, M, H, J, P, L, performance;
  #define phraseTime performance.x
  #define season performance.y
  #define lowEnd performance.z
  #define cutType performance.w
  uniform int world;
  #define aspect R.z
  #define clock R.w
  #define energy C.y
  #define rough C.x
  #define intro C.z
  #define calm C.w
  #define kick M.x
  #define snap M.y
  #define chime M.z
  #define hiss M.w
  #define build H.x
  #define drop H.y
  #define shift H.z
  #define fracture H.w
  #define T J.x
  #define level J.y
  #define reply J.z
  #define clank J.w
  #define pointer P.xy
  #define power P.z
  #define phone P.w
  #define anchor L.xy
  #define size L.z
  #define fade L.w
  float hash(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
  float hash2(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float sat(float x){return clamp(x,0.,1.);}
  mat2 rot(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
  }
  float fbm(vec2 p){
    float k=0.;float a=.5;
    for(int i=0;i<5;i++){k+=a*noise(p);p=rot(.81)*p*2.08+31.7;a*=.49;}
    return k;
  }
  vec2 polar(float a){return vec2(cos(a),sin(a));}
  vec3 bend(vec3 p) {
    p.yz=rot((.34+.23*sin(T*.217)+(.54-energy)*.78)*(1.-calm))*p.yz;
    p.xz=rot((-.39*cos(T*.14)+(.5-rough)*1.24)*(1.-calm))*p.xz;
    p.xy=rot(T*.091+rough*1.35-1.11)*p.xy;
    return p;
  }
  vec4 project(vec3 p) {
    vec2 d=(pointer-anchor)*vec2(aspect,1.)/size;
    float f=length(d-p.xy);
    p.xy+=(d-p.xy)*(.22*power*exp(-f*f*3.1));
    float zz=max(.35,1.-p.z*.195);
    return vec4(p.xy*size/vec2(aspect,1.)+anchor*zz,-p.z*.226,zz);
  }
  vec3 ribbon(float k,float u,float v) {
    float layer=floor(k/7.);
    float a=TAU*(k/7.+.069*layer)+hash(k*81.)*.186;
    float f=hash(k*12.69);
    float wave=T*.62+a*1.27;
    float s=sin(PI*clamp(u,0.,1.));
    float width=pow(max(.0001,s),.64)*(.208+.17*u+.145*f);
    float ruffle=sin(v*11.+4.*u+wave)*.52+sin(v*23.-6.*u+wave)*.17+sin(v*4.+u*6.+wave);
    float r=u*(1.09+f*.42)+(.043+.054*rough)*ruffle*pow(u,3.)*(1.-pow(u,8.));
    float z=(.15+f*.2)*s+u*u*(.27+.51*sin(wave)-.12*layer);
    z+=width*(.28*ruffle+.26*v*sin(u*6.+wave)+v*v*.49);
    float fl=(layer-1.)*.39-.27+.87*build+.21*cos(wave)+.98*(.52-energy)-.26*drop;
    float lip=pow(abs(v),4.)*s;
    float flute=sin(21.*v+7.*u+wave)*.36+.56*cos(v*9.+wave+u*3.);
    float fold=cos(u*53.+wave+v*5.);
    r+=width*lip*.056*fold;
    z+=width*(.12*flute-.13*exp(-19.*abs(v))+.16*lip*fold);
    float silhouette=1.+.21*smoothstep(.57,.93,u)*sin(v*9.+wave)+.13*flute;
    vec3 pos=vec3(r,width*v*silhouette,z);
    pos.xz=rot(fl)*pos.xz;
    pos.xy=rot(a+u*(.27+rough*.83)+.14*sin(wave+u*3.)+v*width*.32)*pos.xy;
    float opening=.5-.5*cos(.38*T+layer*.62);
    float curl=season*.83+.17*opening;
    pos.xz=rot(curl*(u*u*.81-.32)*(.25+.49*layer))*pos.xz;
    pos.xy=rot((layer-1.)*(season*.77+.16*opening))*pos.xy;
    pos*=1.-.218*layer;
    pos.xy=rot(season*(.42+.4*layer)*sin(2.*u+layer+wave*.4))*pos.xy;
    pos.z+=season*.27*sin(4.*u+a+phraseTime*.91)*s+lowEnd*.04*layer;
    pos.z+=layer*.064;
    pos.xy*=1.+.042*kick-.26*build;
    return bend(pos);
  }
  `
export const glass = `
  uniform sampler2D scenery;
  vec3 transmit(vec3 n,float thickness){
    vec2 offset=n.xy*thickness/vec2(aspect,1.);
    vec2 ray=gl_FragCoord.xy/R.xy-offset;
    return vec3(texture(scenery,ray-.074*offset).r,
                texture(scenery,ray).g,
                texture(scenery,ray+.074*offset).b);
  }`
export const flat = `
    out vec2 uv;
    void main(){
      vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(p*2.-1.,0.,1.);uv=p;
    }`
