export const background = `
  in vec2 uv;out vec4 color;
  void main(){
    vec2 p=(uv*2.-1.-anchor)*vec2(aspect,1.);
    float r=length(p);
    vec2 q=rot(.52-.094*rough+.12*sin(T*.031))*(p+vec2(.11*rough,.05*energy));
    float sweep=q.y-.34*sin(q.x*1.72+T*.037)-.19*q.x;
    vec2 field=vec2(q.x*.74+.017*T,sweep*1.31);
    vec3 fold=clouds(field*1.44+vec2(.09,.007*T));
    vec2 stream=field+(.63+.14*season)*(fold.gr-.5);
    vec3 gas=clouds(stream*3.1+vec2(.3,-T*.012));
    vec3 dust=clouds(7.*stream+gas.rb*1.61);
    float scar=2.*(gas.r-.5)+.57*(dust.g-.5);
    float glow=exp(-2.87*abs(sweep+.66*(fold.b-.46)));
    float mass=smoothstep(.35,.76,gas.r+.31*(fold.g-.4));
    float filament=exp(-32.*abs(scar-.31))+.44*exp(-49.*abs(scar-.12));
    vec3 indigo=vec3(.048,.174,.53),ruby=vec3(.55,.072,.118);
    vec3 gasLight=mix(indigo,ruby,smoothstep(-1.22,1.,q.x+fold.r-.4));
    vec3 rimLight=mix(vec3(.39,.66,1.),vec3(1.,.51,.19),smoothstep(.15,.83,dust.r));
    vec3 rgb=vec3(.004,.006,.029)+gasLight*(.106+.37*fold.b*fold.b);
    rgb+=gasLight*glow*(.21+mass*.91+.39*scar);
    rgb+=rimLight*glow*(.57*filament*mass+.25*pow(sat(dust.g+.21),5.));
    float shadow=clouds(stream*2.37-dust.xy*.55).z;
    rgb*=1.-glow*.84*smoothstep(.42,.7,shadow);
    rgb+=firmament(p+.04*anchor,glow)*(.39+.62*mass);
    rgb+=vec3(.131,.072,.144)*exp(-r*r);
    float dist=length((uv*2.-1.-pointer)*vec2(aspect,1.));
    rgb+=vec3(.19,.12,.17)*exp(-dist*4.)*power;
    color=vec4(rgb,1.);
  }`
export const petals = `
    layout(location=0) in vec2 st;
    out vec2 uv;
    out vec3 pos;
    flat out float k;
    void main(){
      k=float(gl_InstanceID);
      uv=st;
      pos=ribbon(k,st.x,st.y);
      gl_Position=project(pos);
    }`
export const silk = `
    in vec2 uv;
    in vec3 pos;
    flat in float k;
    out vec4 color;
    void main(){
      float u=uv.x,v=uv.y;
      float f=hash(k*12.69);
      float layer=floor(k/7.);
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      float rim=pow(1.-abs(n.z),2.52);
      float l=dot(n,normalize(vec3(.58,.65,.49)));
      vec3 halfV=normalize(vec3(-.44,.55,.79));
      float sheen=pow(max(0.,dot(n,halfV)),7.);
      float stripe=v*63.+.38*sin(u*21.+v*29.)+.76*sin(v*11.+u*4.)+f*72.;
      float grain=hash(floor(stripe)+k*37.);
      float fiber=pow(.5+.5*cos(stripe*TAU),7.)*grain;
      float line=abs(fract(stripe*.103)-.5);
      float bands=.5+.5*cos(31.*v+u*5.+T*.6+f*8.);
      float glint=exp(-125.*line)*smoothstep(.2,.8,sin(stripe*.31+u*.44)+.12);
      float vein=pow(.5+.5*sin(u*95.+cos(v*9.)*5.+v*34.),7.);
      float edge=pow(abs(v),11.)+pow(u,17.);
      float hot=smoothstep(.18,1.,-.1+layer*.269+.54*f-.14*n.y+.37*sheen+.31*u+.27*v-1.16*(rough-.46));
      vec3 deep=mix(vec3(.011,.013,.105),vec3(.146,.008,.071),hot);
      vec3 base=mix(vec3(.093,.289,.94),vec3(1.,.094,.144),hot);
      vec3 pearl=mix(vec3(.46,.93,1.),vec3(1.,.72,.42),hot);
      vec3 rgb=deep+base*(.107+.56*sheen+.138*bands+.83*fiber+.036*vein+glint);
      rgb=mix(rgb,pearl,.42*sheen+.36*rim);
      rgb*=.218+.62*max(0.,l)+.39*pow(1.-abs(n.z),.74)+.54*sheen;
      rgb+=pearl*(.64*edge+.6*glint+.6*rim)*(.26+.74*grain);
      rgb*=.49+.51*smoothstep(-.55,.49,pos.z)+snap*.083;
      float speck=hash2(floor(uv*vec2(433.,277.))+k*11.);
      rgb+=pearl*(grain*.43*pow(speck,24.)+1.6*pow(speck,172.))*(.44+sheen+rim);
      rgb*=1.+.21*sin(u*8.+v*3.+T*.33);
      rgb=mix(rgb,vec3(.073,.021,.062),.73*exp(-u*5.2));
      float iridescence=sat(.56+.36*n.x-.54*n.y+.43*cos(v*5.7-u*4.+T*.24+layer));
      vec3 opal=mix(vec3(.11,.76,1.),vec3(1.,.52,.184),iridescence);
      vec3 nap=mix(vec3(.44,.16,.68),opal,iridescence);
      float crest=pow(sat(dot(normalize(vec3(.2,.48,1.)),n)),24.);
      float stripeLight=pow(sat(.5+.5*cos(stripe*1.03)),19.);
      float travel=fract(phraseTime*.5+layer*.333+f*.08);
      float light=exp(-pow(abs(u-travel*1.52+.22)*5.7,2.));
      float sheenBand=pow(.5+.5*sin(u*7.+v*3.1+n.x*3.+T*.6),9.);
      rgb+=nap*(.46*rim+.31*sheenBand+.56*crest)*(.37+stripeLight+.56*grain);
      rgb+=mix(pearl,opal,.4)*(.16+.27*lowEnd+.24*chime)*light*(.34+rim+glint+stripeLight+edge);
      float fluting=abs(v+.041*sin(u*13.+f*6.)*sin(3.14159*u));
      float fan=u*9.1-1.42*fluting*fluting-1.13*fluting;
      float branch=abs(fract(fan+.5)-.5);
      float spine=exp(-71.*fluting);
      float stem=exp(-48.*branch)*smoothstep(.07,.22,u)*(1.-smoothstep(.72,.93,u));
      float rib=abs(fluting-.774-.04*sin(8.*u));
      float aperture=pow(1.-smoothstep(.0,.37,branch),2.)*smoothstep(.45,.73,fluting);
      vec2 cell=vec2((u-.35)*17.3-2.8*fluting,7.3*fluting+.23*sin(21.*u));
      vec2 pore=fract(cell)-.5;
      float mark=length(pore*vec2(.73,1.))-.16*hash2(floor(cell));
      float inlay=smoothstep(.63,.82,fluting)*(1.-smoothstep(.09,.18,mark));
      float copper=exp(-114.*rib);
      float flow=exp(-4.3*(1.-cos(u*9.-T*1.84+layer)));
      vec3 gold=mix(vec3(.82,.31,.069),vec3(1.,.88,.43),.38+.51*flow);
      vec3 enamel=mix(vec3(.009,.051,.23),vec3(.36,.019,.137),hot);
      rgb=mix(rgb,enamel,.42*aperture+.29*fluting*fluting);
      rgb*=.86+.19*crest-.59*exp(-31.*rib);
      rgb+=gold*(.72*spine+.37*stem+.55*copper+.74*inlay)*(.36+.51*flow+.39*light+.27*chime);
      rgb+=opal*exp(-51.*abs(rib-.148))*(.29+flow*.67);
      rgb+=vec3(.95,.39,.066)*exp(-u*12.)*(.44+lowEnd);
      color=vec4(rgb,1.);
    }`
export const tendrils = `
  out vec4 glow;
  uniform int kind;
  vec3 stamen(float id,float u){
    float f=hash(id*4.235),h=hash(id+7.);
    float a=id*2.39996+.61*sin(T*.58+id*.43)*u;
    float r=(.086+.511*f*f)*u;
    float z=(.18+.59*h)*u;
    vec3 p=vec3(polar(a+u*(1.+rough*1.6))*r,z);
    p.x+=.13*u*u*sin(T*.44);
    return bend(p);
  }
  void main(){
    float i=float(gl_VertexID),id=float(gl_InstanceID);
    float v=hash(id*93.1);
    float f=hash(id*11.4);
    vec3 p=vec3(0);
    float radius=1.;
    if(kind==0){
      float a=hash(i)*TAU;
      float z=hash(i+333.)*4.-2.;
      float r=pow(hash(i+123.),.65)*2.65;
      a+=T*.042*(1.+z*.32)+.1*sin(r+T*.18)+.6*build;
      r*=(1.+drop*.21);
      p=vec3(polar(a)*r,z);
      float s=pow(hash(i+112.),11.);
      radius=1.5+s*(7.6+6.*pow(abs(z)*.5,6.));
      vec3 tint=mix(vec3(.39,.68,1.),vec3(1.,.51,.27),hash(i*41.11));
      glow=vec4(tint,(.19+.79*pow(hash(i*7.),4.))*(.71+.29*cos(T*1.47+18.*i))+.14*hiss);
      if(z>1.82){radius*=4.;glow.a*=.21;}
      if(hash(i*133.)>.983){
        glow.rgb=vec3(1.,.64,.32);
        glow.a=.94;
        radius=6.+s*18.;
      }
    } else if(kind==1){
      float u=i/62.;
      p=stamen(id,u);
      glow=vec4(1.,.42+.44*f,.24,.14+.39*pow(u,2.4));
    } else if(kind==2){
      p=stamen(id,1.);
      radius=(4.+14.*pow(v,4.))*(1.19+.37*chime);
      glow=vec4(1.,.61+.28*v,.29+.35*v,.93);
    } else if(kind==5){
      float z=id/377.;
      float phase=id*2.39996+T*.267;
      float r=sqrt(z)*(.239+.061*season+.039*lowEnd);
      p=bend(vec3(polar(phase)*r,.21+.16*sqrt(1.-z)+.018*sin(z*9.-T*.98)));
      radius=(10.+11.*sqrt(z))*(.91+.28*f);
      float fire=.5+.5*cos(sqrt(id)*.92-phraseTime*PI);
      glow=vec4(mix(vec3(.86,.114,.017),vec3(1.,.72,.24),.32+.51*fire+.13*v),1.);
    } else if(kind==3){
      float u=i/127.;
      float k=floor(id/8.);
      float l=mod(id,8.);
      float d=(l-3.5)/3.7;
      p=ribbon(k,u,d);
      p.z+=.003;
      glow=vec4(mix(vec3(.26,.65,1.),vec3(1.,.54,.21),v),.26+.28*f);
    }else{
      float u=i/174.;
      float a=id*2.39996;
      float r=u*(1.04+f*1.13);
      float phase=T*.41+v*34.;
      p=vec3(polar(a+u*(1.1+.5*sin(phase)+rough*.51)+u*u*.62)*r,.24*sin(phase+u*5.1)+v-.34);
      p=bend(p);
      glow=vec4(mix(vec3(.13,.41,.92),vec3(1.,.39,.18),f),(.39+.64*pow(v,4.))*(1.-u*u)*.64);
    }
    if(kind==0&&world==2){glow.rgb=vec3(1.,.49,.082);glow.a*=.72;}
    if(kind==0&&world==4){
      glow.rgb=vec3(1.,.79,.321);
      p.x=mod(p.x-T*(.62+p.z*.13)+3.,6.)-3.;
    }
    if(kind==0&&world==5)glow.rgb=mix(vec3(.32,.68,1.),vec3(1.,.19,.47),f);
    if(kind==0&&world==6){glow.rgb=vec3(.39,.92,.57);glow.a*=.36;}
    if(kind==0&&world==7){
      glow.rgb=vec3(.76,.91,1.);
      p.y=mod(p.y-T*(.27+p.z*.06)+3.,6.)-3.;
      p.x+=sin(T*.64+i)*.15;
      radius*=1.34;
    }
    if(kind==0&&world==1)glow.rgb=mix(glow.rgb,vec3(.38,1.,.91),.74);
    gl_Position=project(p);
    gl_PointSize=clamp(radius*R.y/870./gl_Position.w,1.,128.);
  }`

export const nectar = `
  in vec4 glow;
  out vec4 color;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    if(r>1.)discard;
    vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
    float rim=pow(r,6.);
    float spec=pow(sat(dot(n,normalize(vec3(-.37,-.61,.71)))),12.);
    float pearl=pow(sat(dot(n,normalize(vec3(.48,.81,.41)))),4.);
    vec3 body=glow.rgb*(.18+.74*pearl+.53*rim+.31*chime);
    body+=vec3(1.,.83,.43)*spec*1.42+vec3(.19,.12,.33)*rim;
    color=vec4(body,glow.a*(1.-smoothstep(.82,1.,r)));
  }`
