export const leaves = `
  out vec2 uv;
  out vec4 tint;
  out float bud;
  void main(){
    float branch=float(gl_InstanceID%19);
    float i=float(gl_InstanceID/19);
    float side=mod(i,2.)<.5?-1.:1.;
    float depth=i/95.;
    float closeUp=depth*depth;
    float f=hash(i+262.),g=hash(i*23.5+17.),h=hash(i*15.3+2.);
    float a=hash(i*43.+branch*33.);
    float hanging=world==3&&g>.62?-1.:1.;
    float root=(.29+.85*f)*aspect;
    float drift=sin(T*.115+i)*.037+(rough-.5)*.117;
    float u=float(gl_VertexID/2)/15.;
    float v=mod(float(gl_VertexID),2.)*2.-1.;
    bool stalk=branch==0.;
    float joint=.056+.089*floor((branch-1.)*.5);
    float t=stalk?u:joint;
    float wave=.106*sin(6.7*t+T*.26+TAU*h);
    float height=(.16+.86*g)*(.24+.95*f)+.32*closeUp;
    if(world==1)height*=.79;
    if(world==3)height*=1.34;
    float bend=(.42*h-.21+.12*energy)*t*t;
    float swing=sin(T*(.28+.17*f)+i+1.8*t)*t*t;
    vec2 p=vec2(root+drift*closeUp+bend+t*wave+.105*swing,-1.07+t*height);
    float width=.011*(1.-t)+.002;
    bud=0.;
    if (!stalk){
      float direction=mod(branch,2.)<.5?1.:-1.;
      float len=(.43+.64*a)*(.29-.18*t);
      float tip=sin(PI*u);
      width=.17*len*pow(max(0.,tip),.69);
      float cut=world==3?.17:.04;
      width*=1.+cut*sin(46.*u+f);
      float angle=.42+.31*a+.61*t+.34*cos(t*6.+4.*h+T*.21)+.53*u;
      vec2 leaf=rot(angle)*vec2(u*len,v*width+.044*tip*(h-.43));
      if(world==1){
        leaf.y+=sin(u*6.+T*.61+h*8.)*.027*tip;
        leaf.x*=.88;
      }
      p+=vec2(direction*leaf.x,leaf.y);
      if(a>.73&&t>.43)bud=1.;
    }else p.x+=v*width;
    p.x*=side;
    p.y*=hanging;
    p.x+=anchor.x*aspect*(.13-.21*closeUp);
    uv=vec2(u,v);
    gl_Position=vec4(p.x/aspect,p.y,.94,1.);
    vec3 cold=world==1?vec3(.034,.49,.52):world==3?vec3(.32,.23,.74):vec3(.16,.29,.61);
    vec3 warm=world==1?vec3(.21,.89,.73):world==3?vec3(1.,.165,.61):vec3(1.,.48,.21);
    tint=vec4(mix(cold,warm,hash(i*11.))*(.28-.21*closeUp),.59+.4*closeUp);
  }`
export const velvet = `
  in vec2 uv;
  in vec4 tint;
  in float bud;
  out vec4 color;
  void main(){
    float u=uv.x,v=uv.y;
    float fibres=.5+.5*cos(62.*u+12.*abs(v));
    float vein=exp(-19.*abs(v))+.28*pow(fibres,5.);
    float ray=pow(max(0.,v),9.);
    float tip=pow(u,7.);
    float light=pow(.5+.5*cos(7.*u+2.*v+T*.32),3.);
    vec3 ink=vec3(.008,.009,.041);
    vec3 rgb=ink+tint.rgb*(.33+.36*v+.24*vein+.81*ray+.24*light);
    vec3 hue=world==1?vec3(.131,.93,.84):world==3?vec3(1.,.45,.84):vec3(1.,.56,.31);
    rgb+=hue*bud*tip*(.58+.33*light+.16*chime);
    color=vec4(rgb,tint.a);
  }`
