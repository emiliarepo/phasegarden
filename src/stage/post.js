export const blur = `
    in vec2 uv;
    uniform sampler2D tex;
    uniform vec2 dir;
    out vec4 color;
    void main(){
      vec3 c=texture(tex,uv).rgb*.227;
      for(float i=-1.;i<2.;i+=2.){
        c+=texture(tex,uv+i*dir*1.3846).rgb*.3162;
        c+=texture(tex,uv+i*dir*3.2308).rgb*.07027;
      }
      color=vec4(c,1.);
    }`
export const grade = `
    in vec2 uv;
    uniform sampler2D tex, light, haze, last;
    uniform float dissolve;
    uniform vec4 ripple;
    uniform vec4 palette;
    out vec4 color;
    void main(){
      vec2 p=uv*2.-1.;
      vec2 d=(p-anchor)*vec2(aspect,1.);
      float r=length(d);
      vec2 v=uv;
      if(fracture>.0){
        float j=hash(floor(uv.y*34.)+floor(clock*9.6));
        float pull=fracture*(1.-calm);
        if(cutType==0.||cutType==4.)v=.5+rot(.09*sin(r*7.)*pull)*(v-.5)*(1.-.074*pull);
        else if(cutType==2.)v.y+=sin(d.x*14.+clock)*.023*pull;
        else if(cutType==6.)v.x+=.057*sin(uv.y*8.+clock*3.)*pull;
        else v.x+=pow(j,7.)*.057*pull;
      }
      float sheen=0.;
      if(ripple.z>.03){
        vec2 delta=p-ripple.xy;
        float offset=length(delta*vec2(aspect,1.))-.6*(1.-sqrt(ripple.z));
        sheen=exp(-570.*offset*offset)*ripple.z;
        v+=delta*.118*sheen;
      }
      float ring=exp(-116.*pow(abs(r-1.89*(1.-drop)),2.));
      v+=d*drop*.068*ring;
      float wipe=0.;
      float meniscus=0.;
      vec2 lens=vec2(0.);
      if(dissolve>0.){
        float t=1.-dissolve;
        vec2 ray=(uv-vec2(.09,.925))*vec2(aspect,1.);
        float range=length(ray);
        float angle=atan(ray.y,ray.x);
        float wave=.049*sin(angle*11.+7.*t)+.026*sin(angle*25.-t*8.+range*3.);
        float front=range+wave*min(1.,range*3.)-mix(-.19,length(vec2(aspect,1.))+.16,smoothstep(0.,1.,t));
        wipe=smoothstep(-.123,.123,front);
        float envelope=exp(-19.*abs(front));
        lens=(uv-vec2(.09,.925))*(.058*envelope+.017*sin(45.*front)*exp(-6.*abs(front)));
        meniscus=.23*envelope+.28*exp(-183.*abs(front+.039));
        v-=lens;
      }
      vec2 split=d*(.00048+.0019*fracture+.0012*build);
      vec3 direct=vec3(texture(tex,v+split).r,texture(tex,v).g,texture(tex,v-split).b);
      vec3 neon=texture(light,v).rgb, air=texture(haze,uv).rgb;
      vec3 prev=texture(last,uv+lens).rgb;
      direct=mix(direct,prev,wipe);
      neon=mix(neon,prev,wipe);
      air=mix(air,prev*.8,wipe);
      vec3 rgb=direct+neon*neon*.54+air*air*(1.37+.7*level)+air*.17;
      rgb+=meniscus*vec3(.39,.72,1.);
      if(world==0)rgb+=vec3(.053,.017,.007)*exp(-r*r*5.);
      rgb+=vec3(.39,.21,.08)*drop*ring;
      rgb+=mix(vec3(.33,.145,.07),vec3(.07,.23,.33),ripple.w)*sheen;
      vec3 neutral=vec3(.57735027);
      vec3 gray=neutral*dot(rgb,neutral);
      rgb=gray+palette.x*(rgb-gray)+palette.y*cross(neutral,rgb);
      rgb+=palette.z*(neon.rgb-air.rgb)+palette.w*vec3(.11,.063,.17)*air;
      rgb=max(rgb,vec3(0.))*(1.-.48*build);
      rgb=vec3(1.)-exp(-rgb*1.23);
      rgb*=1.-.34*pow(length(p)*.71,2.);
      float focus=smoothstep(-.85,.21,p.x);
      if(phone>.5)focus=smoothstep(-.35,.48,p.y);
      rgb*=mix(1.,.27+.79*focus,intro);
      rgb=pow(max(rgb,vec3(0.)),vec3(.958));
      rgb+=.029*(hash2(gl_FragCoord.xy)-.5);
      color=vec4(rgb*fade,1.);
    }`
