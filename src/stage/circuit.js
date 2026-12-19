import { glass } from './common.js'

export function circuit(program, flat) {
  const bg = program(
    flat,
    `
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=(uv*2.-1.-anchor)*vec2(aspect,1.);
      float r=length(p);
      vec2 q=rot(.52+rough*.89)*p;
      float g=noise(vec2(p.x*3.+T*.07,p.y*6.));
      vec3 rgb=mix(vec3(.135,.018,.137),vec3(.02,.016,.083),sat(r*.87));
      vec3 hot=vec3(1.,.049,.374);
      vec3 cool=vec3(.144,.462,1.);
      float a=atan(q.y,q.x);
      float band=pow(.5+.5*cos(a*8.+r*.71),8.);
      rgb+=mix(hot,cool,.5+.5*q.x)*(.49+.21*g)*exp(-r*r*2.);
      for(int k=0;k<3;k++){
        vec2 v=rot(.49*float(k)-.31+.22*sin(T*.45))*q;
        float rad=length(v*vec2(.73,1.99));
        float wire=abs(rad-(.93+.26*float(k)+.04*kick-.057*build));
        rgb+=mix(hot,cool,smoothstep(-1.,1.,v.x))*(exp(-wire*286.)+.16*exp(-wire*26.))*(.21+band+.34*g);
      }
      rgb+=hot*.15*exp(-abs(q.y)*6.)+cool*.097*exp(-abs(q.x)*9.);
      vec2 wheel=vec2(atan(q.y,q.x)/TAU,log(.12+r));
      float iris=wheel.x+.04*T+.16*wheel.y;
      float index=floor(iris*66.);
      float stripe=hash(index);
      vec2 circuit=vec2(iris*66.,wheel.y*14.-T*.34+stripe*8.);
      vec2 cell=abs(fract(circuit)-.5);
      float edge=max(cell.x,cell.y*.92);
      float rail=exp(-92.*abs(cell.x-.37))+.53*exp(-59.*abs(cell.x-.24));
      float diode=pow(sat(1.-length((fract(circuit)-.5)*vec2(5.,2.8))),2.);
      float relief=step(.33,hash2(floor(circuit)));
      vec3 mist=clouds(q*1.49+T*.033);
      vec3 tint=mix(hot,cool,.5+.48*sin(a*2.+T*.091));
      rgb+=tint*smoothstep(.43,1.31,r)*(rail*.22+diode*.93+step(edge,.44)*.087)*relief;
      rgb+=tint*mist.z*mist.z*exp(-abs(r-1.26-.22*mist.x)*4.)*.52;
      rgb+=vec3(.26,.291,.64)*pow(sat(mist.y+.19),6.);
      rgb+=firmament(p,mist.r)*.3;
      color=vec4(rgb,1.);
    }`,
  )
  const knot = program(
    `
    layout(location=0) in vec2 st;
    out vec3 pos;
    out vec3 normal;out vec2 uv;
    flat out float k;
    vec3 core(float a){
      float b=3.*a+T*.72+season*1.42*sin(2.*a-T*.23);
      float rad=.79+.289*cos(b)+.068*rough*cos(a*9.+T*1.6)+.026*kick;
      return vec3(rad*polar(2.*a),(.32+.26*energy+lowEnd*.085)*sin(b)+.096*cos(a*6.-T));
    }
    void main(){
      k=float(gl_InstanceID);
      float u=st.x*TAU,v=st.y*PI;
      float a=u;uv=st;
      float f=hash(k*75.17);
      vec3 pt;
      if(k<4.){
        vec3 axis=normalize(core(a+.005)-core(a-.005));
        vec3 n=normalize(cross(axis,vec3(0.,0.,1.))),m=cross(n,axis);
        float twist=a*5.+T*.74;
        vec3 offset=n*cos(twist+2.0944*k)+m*sin(twist+2.0944*k);
        vec3 tube=n*cos(v)+m*sin(v);
        float g=.224+.066*energy+.028*kick+.061*build;
        float width=g*(1.+.118*cos(a*11.-T*1.72)*rough);
        float bulge=exp(-6.*(1.-cos(a*3.-T*.92)))*chime*.092;
        float rail=abs(fract(st.x*19.+.5)-.5);
        float caseLip=1.-smoothstep(.056,.18,rail);
        width+=bulge+.025*caseLip+.007*cos(12.*v+twist*2.);
        width*=1.-.077*season;
        pt=core(a)+(k==0.?tube*width:offset*(width+.064+.026*sin(u*13.+T))+tube*.014);
        normal=tube;
      }else{
        float az=k*2.39996+T*(.11+.17*f);
        vec3 offset=vec3(polar(az)*(1.12+.72*hash(k*4.3)),.97*sin(3.*az-.66*k));
        float lat=st.y*PI*.5;
        normal=vec3(polar(u)*cos(lat),sin(lat));
        float r=.026+.154*pow(f,4.);
        pt=offset+normal*r*(1.+.49*kick)+.061*vec3(sin(3.1*T+k),cos(T+k),0.);
      }
      mat2 rx=rot(.58*(rough-.49)+sin(T*.48)*.37);
      mat2 ry=rot(.36*cos(T*.41)+.41*(.5-energy));
      mat2 rz=rot(T*.246-.23);
      pt.xz=rx*pt.xz;pt.yz=ry*pt.yz;pt.xy=rz*pt.xy;
      normal.xz=rx*normal.xz;normal.yz=ry*normal.yz;normal.xy=rz*normal.xy;
      pos=pt*(.837-.31*build+.041*drop);
      gl_Position=project(pos);
    }`,
    `
    ${glass}
    in vec3 pos;in vec3 normal;in vec2 uv;
    flat in float k;
    out vec4 color;
    void main(){
      vec3 n=normalize(normal),v=normalize(vec3(pos.xy*.195,-1.));
      float fres=pow(1.-abs(dot(n,v)),2.35);
      vec3 r=reflect(v,n);
      float phi=atan(r.x,r.z)+.37*sin(.53*T);
      float x=phi+1.41*pos.z+.12*pos.x;
      float y=r.y+.23*pos.y+.14*cos(x*3.+pos.y);
      vec3 pink=vec3(.83,.009,.227);
      vec3 blue=vec3(.099,.45,.98);
      vec3 ink=vec3(.026,.011,.058);
      float silver=k>3.?step(.47,hash(71.3*k)):.16+.12*cos(x);
      vec3 coat=mix(pink,vec3(.8,.71,.99),silver);
      if(k>0.&&k<4.)coat=k==1.?pink:blue;
      float h=.5+.5*sin(phi*4.+y*4.);
      vec3 col=ink+coat*pow(sat(.66+y*.48),3.3)*(.57+.44*h);
      float strip=abs(y-.43-.073*sin(x*2.));
      float lamps=smoothstep(.15,.26,cos(x*4.1));
      col+=mix(coat,vec3(1.),.7)*(.3+.81*lamps)*(1.-smoothstep(.082,.131,strip));
      col+=vec3(.98,.96,1.)*1.7*exp(-strip*82.);
      col+=blue*exp(-abs(y+.39)*7.2)*(.61+pow(h,5.));
      col+=pink*1.25*exp(-abs(y+.78)*9.);
      col+=vec3(1.,.66,.25)*exp(-70.*abs(y+.69));
      col+=vec3(1.,.98,.97)*pow(sat(dot(normalize(vec3(-.31,-.34,.94)),r)),22.)*2.;
      col+=fres*(.86+.44*cos(vec3(0.,2.,4.)+9.*dot(n,v)+x*.13));
      float u=uv.x*TAU;
      float winding=uv.y*PI-u*5.-T*.74;
      vec3 film=.54+.43*cos(vec3(.32,2.4,4.52)+8.*dot(n,v)+.73*sin(winding*3.));
      vec3 env=texture(scenery,.5+.47*r.xy).rgb;
      if(k==0.){
        float band=abs(fract(uv.x*19.+.5)-.5);
        float threads=winding*3./TAU;
        float slot=abs(fract(threads+.5)-.5);
        float shell=1.-smoothstep(.076,.108,band);
        float window=1.-smoothstep(.153,.178,slot);
        float ring=exp(-134.*abs(band-.105));
        float emitter=pow(.5+.5*cos(winding*3.),8.);
        float signal=pow(.5+.5*cos(6.*u-phraseTime*PI),8.);
        float bright=pow(.5+.5*cos(11.*u+7.*winding+T*3.4),8.);
        float ribs=pow(.5+.5*cos(uv.x*TAU*114.),11.);
        float valve=step(.16,band)*step(.26,slot);
        float pin=exp(-74.*abs(slot-.39));
        vec3 neon=mix(vec3(.069,.71,1.),vec3(1.,.017,.31),.5+.5*sin(u+T*.61));
        vec3 cells=transmit(n,.27)*.36+neon*((.26+signal+.24*chime)*emitter+.14*ribs+.13*bright);
        float facing=sat(.49+dot(n,normalize(vec3(-.26,.74,.34)))*.57);
        vec3 enamel=col*(.38+.27*window+.44*facing)+env*.27;
        enamel=mix(enamel,cells,.73*window*(1.-fres));
        enamel+=film*(.21*bright+.26*fres)+neon*valve*(.31*ribs+.57*pin);
        float edge=pow(.5+.5*cos(phi*7.+y*4.),4.);
        vec3 chrome=vec3(.018,.012,.06)+env*.46+film*(.11+fres);
        chrome+=vec3(.78,.93,1.)*edge*(.47+fres)+.29*col;
        col=mix(enamel,chrome,shell)*(.41+.51*facing+.17*pos.z);
        col+=film*pow(sat(r.y+.23),17.)*.46;
        col+=mix(neon,vec3(1.),.66)*(ring+.53*exp(-113.*abs(slot-.164)))*(.52+.53*signal);
        col+=neon*signal*(.31*bright+.23+.31*lowEnd)*(.5+fres);
      }else if(k<4.){
        float rush=pow(.5+.5*cos(9.*u-2.*PI*phraseTime+2.0944*k),6.);
        col+=coat*.53+vec3(.86,.95,1.)*rush;
      }else col+=env*.57+film*.47*fres;
      color=vec4(col*.93,1.);
    }`,
  )
  return { bg, knot }
}
