export const beads = `
  out vec4 tint;
  out float softness;
  out float spin;
  void main(){
    float i=float(gl_VertexID);
    float a=hash(81.328*i+2.);
    float b=hash(61.43*i+21.);
    float c=hash(i+369.);
    float d=hash(i+43.);
    float z=1.2-2.33*b;
    float scale=.002+.031*pow(d,4.);
    float t=fract(c+T*(.038+.043*b));
    spin=a*TAU+T*.26;
    vec3 pos=vec3((a-.5)*4.,t*3.4-1.6,z);
    tint=vec4(.48,.97,.99,.67*(.27+.73*d));
    if(world==0){
      float k=mod(i,21.);
      float u=.34+.65*fract(c+T*(.006+.012*a));
      float side=b>.5?1.:-1.;
      pos=ribbon(k,u,side*(.83+.14*d));
      pos.z+=.009;
      tint.rgb=mix(vec3(.48,.821,1.),vec3(1.,.61,.251),sat(.23+hash(k*12.69)-rough));
      tint.a=.86*sin(PI*(u-.34)/.65);
      scale=.004+.019*d*d*d;
      if(i<45.){
        float h=fract(.074*T+c);
        vec3 p=vec3(polar(i*2.39996+h*1.7)*(.19+.79*h),.27+1.15*h);
        pos=bend(p);
        tint=vec4(1.,.64,.27,.87*sin(PI*h));
        scale=.004+.039*d*d*d;
      }
    }else if(world==1){
      pos.x+=sin(5.*t+spin)*(.09+.23*rough);
      scale*=.69+.87*b;
      tint.a*=smoothstep(-.54,-.27,pos.y);
    }else if(world==4){
      pos.xy=vec2(4.4*t-2.2,(a-.5)*2.7+.17*sin(T*.74+d*TAU));
      spin=T*(.68+1.37*d)+c*TAU;
      scale=.012+.039*d*d;
      tint=vec4(mix(vec3(1.,.38,.26),vec3(1.,.81,.61),b),.52+.46*d);
    }else if(world==7){
      pos.y=-pos.y;
      pos.x+=.37*sin(spin)+.22*rough*pos.y;
      scale*=.94;
      tint=vec4(.59,.82,1.,.32+.54*d);
    }else if(world==5){
      pos.xy=rot(.29*sin(.38*T))*(polar(a*TAU+T*.28)*vec2(1.47,.86));
      pos.z+=.22*sin(spin);
      tint=vec4(.92,.44,.88,.83);
      scale=.003+.063*pow(d,3.);
    }
    pos.xy*=1.+.04*lowEnd-.22*build+.12*drop;
    gl_Position=project(pos);
    gl_PointSize=clamp(R.y*size*scale*(1.+.11*chime)/gl_Position.w,1.8,130.);
    softness=.14*pow(b,3.);
  }`

export const dew = `
  in vec4 tint;
  in float softness;
  in float spin;
  out vec4 color;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    p.y=-p.y;
    if(world==4){
      p=rot(spin)*p;
      p.x/=.38+.25*sin(spin*1.4);
      p.x-=.33*p.y*p.y;
      float edge=length(p)+.16*exp(-16.*abs(p.x))*smoothstep(.41,.89,p.y);
      vec3 pigment=mix(tint.rgb,vec3(1.,.91,.73),sat(.4+.37*p.x+.54*p.y));
      color=vec4(pigment,tint.a*(1.-smoothstep(.87-softness,1.,edge)));
      return;
    }
    if(world==7){
      p=rot(spin)*p;
      float facet=2.2*abs(p.x)+abs(p.y);
      float side=step(0.,p.x)*.46+step(0.,p.y)*.37;
      color=vec4(tint.rgb+side,tint.a*(.37+side)*(1.-smoothstep(.72,1.,facet)));
      return;
    }
    float r=length(p);
    if(r>1.) discard;
    vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
    float rim=pow(r,6.);
    float glint=pow(sat(dot(n,normalize(vec3(-.44,.55,.49)))),38.);
    float caustic=pow(sat(dot(n,normalize(vec3(.27,-.63,.43)))),8.);
    float reflected=smoothstep(.15,.83,cos(n.y*5.+spin*.55+n.z*3.));
    float band=pow(sat(.48+.49*cos(n.y*4.8+spin*.44+n.x)),8.);
    vec3 c=tint.rgb*(rim+.72*caustic+.17*reflected+.42*band+.035);
    c+=vec3(.94,.97,.94)*(glint*3.+.24*band+.35*smoothstep(.77,1.,r));
    float alpha=world==1?.17+.69*rim+glint+caustic:.9;
    color=vec4(c,tint.a*sat(alpha)*(1.-smoothstep(.93-softness,1.,r)));
  }`

export const blossom = `
  uniform vec4 seed;
  out vec4 glow;
  void main(){
    float id=float(gl_InstanceID);
    float f=hash(id*1.71+4.),g=hash(id*73.9+5.);
    float u=float(gl_VertexID)/79.;
    float t=seed.z;
    float open=1.-pow(1.-t,4.);
    float head=sin(t*PI);
    float blades=world==0?7.:world==3?4.:world==7?6.:world==6?8.:11.;
    float lobe=mod(id,blades);
    float angle=TAU*lobe/blades+seed.x*1.97+seed.y*3.+open*.5;
    float line=sin(u*PI)*(.55+.55*f);
    float stem=.3+.68*open;
    float tail=pow(u,.74);
    float direction=seed.w>.5?-1.:1.;
    float distanceFromCenter=(.115+.278*rough+.11*energy)*stem;
    float lengthFactor=world==6?.53+.65*g:.88+.21*hash(lobe+7.);
    float wind=world==1?1.28:world==4?.84:world==7?.05:.45;
    vec2 filament=vec2(lengthFactor*tail,line*(g-.5)*(.4+.21*head));
    filament.y+=sin(9.*u+f*.42+t*6.)*.05*u;
    filament=rot(angle+direction*wind*open*tail)*filament;
    filament.y+=.21*t*t;
    vec2 delta=filament*distanceFromCenter*mix(1.,.69,seed.w);
    gl_Position=vec4(seed.xy+delta/vec2(aspect,1.),-.94,1.);
    vec3 warm=world==1||world==7?vec3(.07,.86,1.):vec3(1.,.49,.18);
    vec3 ink=world==3||world==5?vec3(.96,.24,.8):vec3(.35,.68,1.);
    vec3 rgb=mix(warm,ink,seed.w*.61+f*.38);
    float intensity=(.061+.22*pow(f,3.))*(1.-smoothstep(.14,1.,t));
    glow=vec4(mix(rgb,vec3(1.),u*u*.31),intensity*(.28+u)*(1.-seed.w*.37));
  }`
