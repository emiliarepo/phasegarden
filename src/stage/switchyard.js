export function switchyard(program, flat) {
  const tunnel = `
    vec2 center(float t){
      float a=T*.53;
      float drift=((rough-.5)*.51+.16*sin(a+t*2.7))*smoothstep(.15,1.16,aspect);
      return vec2(drift,.15*(energy-.34)+.14*sin(a*.74-.5+t*2.31))+anchor*vec2(aspect,1.);
    }
    float twist(float t){return .27*cos(.34*T+t*2.)+.81*(rough-.5)+.22*build+season*.81*sin(t*6.+T*.39);}
  `
  const bg = program(
    flat,
    tunnel +
      `
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.)*vec2(aspect,1.)-center(1.);
      p=rot(-twist(1.))*p;
      float r=length(p);
      float a=atan(p.y,p.x)/TAU+.5;
      float s=fract(a*8.+.5)-.5;
      float radius=max(.016,r*cos(.785398*s));
      vec2 q=vec2(1./radius*1.27+T*1.69,a*56.);
      float stripe=hash2(floor(q));
      vec3 jade=vec3(.043,1.,.51);
      vec3 flame=vec3(.99,.192,.021);
      vec3 rgb=vec3(.012,.026,.037);
      float haze=noise(vec2(p.x*3.+T*.23,p.y*5.));
      rgb+=mix(jade,vec3(.04,.285,.62),.56)*exp(-r*1.72)*(.32+.61*haze);
      rgb+=mix(flame,jade,sat(.5+p.x))*(.21+.53*haze)*exp(-r*6.13);
      float gate=exp(-92.*abs(radius-.123-.02*kick));
      rgb+=jade*(gate+exp(-7.*abs(radius-.11))*.29);
      rgb+=vec3(.88,.96,.43)*exp(-abs(p.y)*93.-abs(p.x)*1.71)*.81;
      rgb+=flame*exp(-abs(p.y-.07)*142.-abs(p.x)*4.);
      float wire=pow(abs(cos(a*TAU*52.)),26.);
      float edge=smoothstep(.35,.91,radius);
      rgb+=vec3(.05,.13,.087)*stripe*edge*(.23+wire);
      rgb+=jade*wire*pow(stripe,12.)*.27*edge;
      float angle=a*320.;
      float moving=fract(hash(floor(angle)*71.)+T*.97-r*.78);
      float line=pow(.5+.5*cos(angle*TAU),4.)*step(.81,hash(floor(angle)));
      float comet=smoothstep(.78,.97,moving)*(1.-smoothstep(.975,1.,moving));
      rgb+=mix(jade,flame,hash(floor(angle)+4.))*comet*line*smoothstep(.1,.77,r)*(.22+.39*energy+.6*drop);
      vec3 fog=clouds(p*2.1+T*.021);
      rgb+=mix(jade,flame,.5+.5*cos(a*22.+T*.11))*pow(sat(fog.x+.06),4.)*.42;
      rgb+=vec3(.19,.62,.7)*exp(-abs(p.y+.53*p.x)*25.)*fog.g*exp(-r*1.87);
      color=vec4(rgb,1.);
    }`,
  )
  const rails = program(
    tunnel +
      `
    out vec3 v;
    flat out float k,cell,group,side;
    vec2 plane(int i){
      return vec2((i==1||i==2||i==4)?1.:0.,(i==2||i==4||i==5)?1.:0.)*2.-1.;
    }
    void main(){
      int i=gl_InstanceID;
      k=float(i);
      group=float(i%8);
      float j=floor(k/8.);
      side=mod(j,8.);
      float layer=floor(j/8.);
      float offset=T*1.83;
      cell=floor(offset)+layer;
      float z=layer-fract(offset);
      float gap=.18+hash(cell*9.71+side*2.1)*.49;
      float along=0.;
      float breadth=.419;
      float thick=.065;
      float depth=.083;
      float radius=1.;
      if(group==0.){breadth=.44;thick=.09;depth=.39;radius=1.216;}
      if(group==1.){radius=1.098;depth=.19;}
      if(group==2.){thick=.022;radius=.967;breadth=.386;depth=.019;}
      if(group==3.){thick=.089;radius=.953;breadth=.049;along=.393;depth=.56;}
      if(group==4.){thick=.011;radius=.848;breadth=.008;along=.375;depth=.58;}
      if(group==5.){thick=.069;radius=.961;along=.096;breadth=.03;depth=.48;}
      if(group==6.){thick=.009;radius=.895;along=-.071;breadth=.007;depth=.52;}
      if(group==7.){thick=.124;radius=.94;along=-.24;breadth=.064;depth=gap;}
      vec2 q=plane(gl_VertexID%6);
      float d=(gl_VertexID/6)%2==0?1.:-1.;
      int face=gl_VertexID/12;
      v=face==0?vec3(q,d):face==1?vec3(d,q):vec3(q.x,d,q.y);
      vec3 point=v*vec3(breadth,thick,depth)+vec3(along,radius,z);
      float zz=max(.046,point.z*.34+.47+build*.68);
      float t=1.-1./(1.+zz);
      float angle=side*PI*.25+twist(t);
      vec2 p=rot(angle)*point.xy;
      p+=center(t)*zz;
      gl_Position=vec4(p/vec2(aspect,1.),zz-.173,zz);
    }`,
    `
    in vec3 v;
    flat in float k,cell,group,side;
    out vec4 color;
    void main(){
      float f=hash(cell*137.+side*49.+group);
      float b=hash(side*79.+cell*17.7);
      float z=gl_FragCoord.w;
      vec3 green=vec3(.062,.99,.47);
      vec3 flame=vec3(1.,.174,.018);
      vec3 light=mix(green,flame,step(4.5,side));
      vec3 n=abs(normalize(cross(dFdx(v),dFdy(v))));
      float border=min(min(1.-abs(v.x)+n.x,1.-abs(v.y)+n.y),1.-abs(v.z)+n.z);
      float line=exp(-border*49.);
      vec3 col=vec3(.011,.026,.037)+light*((.023+.083*b)*(.29+.61*n.z)+.117*line);
      if(group==2.)col=light*(.37+.73*pow(b,2.)+.23*clank);
      if(group==4.)col=(light+.14)*(.61+.52*energy);
      if(group==6.)col=(flame+.113)*(.61+drop+.24*hiss);
      if(group==7.){
        col+=light*line*.34;
        float slot=smoothstep(.24,.26,abs(v.z))*(1.-smoothstep(.53,.56,abs(v.z)));
        col+=(1.-n.z)*slot*(.16+.42*f)*flame;
      }
      if(group==0.||group==1.||group==3.||group==7.){
        vec2 face=n.z>.5?v.xy:n.y>.5?v.xz:v.zy;
        vec2 uv=face*vec2(4.,6.)+vec2(cell*3.,side);
        float tile=hash2(floor(uv));
        vec2 local=fract(uv);
        float groove=max(abs(local.x-.5),abs(local.y-.5));
        float seam=exp(-89.*abs(groove-.45));
        float edge=smoothstep(.04,.12,line);
        float slat=step(.73,fract(local.x*7.))*step(.6,local.y);
        float panel=step(.49,tile)*step(.4,groove);
        float lamp=step(.86,tile)*step(.85,local.y)*step(.31,local.x);
        vec3 alloy=mix(vec3(.021,.017,.041),light,.15);
        col+=alloy*(seam*1.04+panel*.23+slat*.46)*(.51+.49*b);
        col+=light*edge*.18+vec3(.61,.93,.84)*lamp*(.24+.36*tile);
      }
      float veil=1.-smoothstep(.91,2.1,z);
      col=mix(vec3(.021,.148,.113),col,smoothstep(.089,.49,z));
      color=vec4(col,veil);
    }`,
  )
  const express = program(
    tunnel +
      `
    out vec4 glow;
    void main(){
      float i=float(gl_InstanceID);
      float u=float(gl_VertexID)/127.;
      float group=floor(i/34.);
      float stripe=mod(i,34.);
      float phase=fract(T*(.164+.024*hash(group+7.))+hash(group*4.29));
      float side=hash(group*9.38)*TAU+.47*sin(T*.36+group*1.41);
      float z=1.08-phase*1.18+u*.88;
      float radius=(.28+.47*hash(group*5.61))*(1.-.6*build)+.03*sin(5.*z+group);
      float t=1.-1./(1.+max(0.,z*8.));
      float a=side+twist(t)+1.85*sin(z*2.61+T*.14)*(rough+.138);
      float w=(stripe-17.)/17.;
      vec2 p=polar(a+.05*w)*(radius+.067*w+.011*sin(w*2.+4.*u));
      float zz=.27+z*6.4;
      vec2 q=center(t)+p/max(.19,zz);
      gl_Position=vec4(q/vec2(aspect,1.),-.99,1.);
      vec3 light=mix(vec3(.39,.91,1.),vec3(1.,.19,.042),step(.46,hash(group*3.13)));
      float alpha=smoothstep(.04,.31,zz)*(1.-smoothstep(.76,1.,z))*pow(1.-u,2.);
      float powerLine=stripe==0.||stripe==33.?1.:.074+hash(i)*.089;
      glow=vec4(light+.73*exp(-u*53.),powerLine*alpha*(1.+snap*.32+.63*drop));
    }`,
    `in vec4 glow;out vec4 color;void main(){color=glow;}`,
  )
  const iris = program(
    tunnel +
      `
    out vec3 v,pos;
    flat out float k,layer;
    void main(){
      int i=gl_VertexID%6;
      vec2 quad=vec2(i==1||i==2||i==4?1.:-1.,i==2||i==4||i==5?1.:-1.);
      float signZ=(gl_VertexID/6)%2==0?1.:-1.;
      int face=gl_VertexID/12;
      v=face==0?vec3(quad,signZ):face==1?vec3(signZ,quad):vec3(quad.x,signZ,quad.y);
      k=float(gl_InstanceID%48);
      layer=float(gl_InstanceID/48);
      float spin=mod(layer,2.)<.5?1.:-1.;
      float t=T*.64+.79*energy;
      float a=k*TAU/48.+spin*(.7-.048*layer)*t+layer*2.7;
      float life=.5+.5*cos(k*TAU/8.+T*1.14);
      float pulse=sin(k*PI*.25);
      float aperture=.15+.092*energy+.049*lowEnd-.114*build+.16*drop;
      float wall=.448+.089*season;
      float rad=wall;
      vec3 scale=vec3(.028,.046,.023);
      float slant=.31;
      if(layer<.5){
        float len=(wall-aperture)*.51;
        scale=vec3(.022,len,.009);
        rad=wall-len;
        slant=.48+rough*.52;
      }else if(layer<1.5){
        rad=aperture+.024;
        scale=vec3(.014,.019,.016);
        slant=-.41;
      }else if(layer<2.5){
        rad=wall-.039;
        scale=vec3(.026,.015,.031);
        slant=.0;
      }else if(layer>3.5){
        rad=wall+.064+.079*life;
        scale=vec3(.026,.019+.076*life,.022);
        slant=-.41*life;
        if(layer>4.5){
          rad=wall+.177+.081*pulse+.017*lowEnd;
          scale=vec3(.037,.013,.012);
          slant=.17;
        }
      }
      vec3 p=v*scale;
      p.xy=rot(slant)*p.xy;
      p.y+=rad;
      p.xy=rot(a)*p.xy;
      p.z+=(layer-2.)*.026+.013*life;
      p.xz=rot(.2*sin(T*.69)+rough*.52-.31)*p.xz;
      p.yz=rot(.21*cos(T*.54)+.21*build)*p.yz;
      pos=p;
      vec2 origin=center(.88)*vec2(1./aspect,1.);
      float magnification=min(1.,aspect*1.24)*(1.+.093*cos(T*.63)+.32*drop);
      float z=1.-p.z*.62;
      gl_Position=vec4(origin*z+p.xy*magnification/vec2(aspect,1.),.61-p.z,z);
    }`,
    `
    in vec3 v,pos;
    flat in float k,layer;
    out vec4 color;
    void main(){
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      vec3 bevel=abs(normalize(cross(dFdx(v),dFdy(v))));
      vec3 e=1.-abs(v)+bevel;
      float seam=exp(-19.*min(e.x,min(e.y,e.z)));
      float roll=.5+.5*cos(k*PI*.25-T*1.67);
      float segment=.5+.5*cos(k*PI/6.+layer+T*.82);
      vec3 jade=vec3(.061,.94,.61),orange=vec3(1.,.228,.038);
      vec3 light=mix(jade,orange,step(2.5,layer));
      if(layer==5.)light=vec3(.37,.81,.94);
      float l=sat(dot(n,normalize(vec3(.48,.68,.5))));
      float slot=smoothstep(.72,.76,cos(v.y*14.));
      float rib=exp(-18.*abs(v.x-.61));
      float bolt=exp(-94.*dot(v.xy-vec2(0.,.71),v.xy-vec2(0.,.71)));
      vec3 metal=vec3(.084,.137,.16)*(.23+.6*l+.67*roll);
      metal*=.29+.79*smoothstep(-.86,.8,v.y)+.4*slot;
      vec3 col=metal+vec3(.43,.64,.76)*(.39*seam+.67*bolt)*l;
      col+=light*(.34*seam+rib*.52)*(.21+.74*segment+.32*chime);
      if(layer==0.)col+=jade*pow((1.-v.y)*.5,4.)*(.46+.5*roll+.29*lowEnd);
      if(layer==1.||layer==2.||layer==5.){
        float led=smoothstep(.08,.31,roll)*(.42+.79*segment);
        col+=(light+.13)*led*(.67+.49*seam+.39*clank);
      }else if(layer==3.)col+=orange*pow(roll,3.)*step(.23,v.x)*.83;
      else if(layer==4.)col+=orange*pow((v.y+1.)*.5,4.)*(.53+roll);
      float coil=exp(-19.*abs(v.y+.83));
      float sheen=pow(.5+.5*cos(k*TAU/24.-T*.92),6.);
      col+=light*coil*(.63+.59*roll)+vec3(.44,.67,.91)*sheen*seam;
      color=vec4(col,1.);
    }`,
  )
  return { bg, rails, express, iris }
}
