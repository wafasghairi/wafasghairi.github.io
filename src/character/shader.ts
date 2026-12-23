export const VERT = `#version 300 es
in vec2 a;out vec2 vP;uniform vec4 uCrop;
void main(){vP=mix(uCrop.xy,uCrop.zw,vec2(a.x*.5+.5,.5-a.y*.5));gl_Position=vec4(a,0.,1.);}`;

/*
 * Works in texture pixels (1560 x 1560). Each output pixel is traced back to the
 * place it came from, so the painted artwork bends like a rigged puppet. Only the
 * eyeballs and the moving part of the lids are drawn from scratch.
 */
export const FRAG = `#version 300 es
precision highp float;
in vec2 vP;out vec4 o;
uniform sampler2D uTex;
uniform vec2 uGaze;      // -1..1
uniform vec2 uClose;     // upper lid, left / right eye
uniform float uRaise;    // lower lid
uniform float uAnnoyed;
uniform float uSmile;
uniform vec3 uHead;      // yaw px, pitch px, roll rad
uniform float uBreath;
uniform float uGlow;
uniform vec3 uGrade;
uniform vec2 uEyeO[2];uniform vec2 uEyeD[2];uniform float uEyeLen[2];
uniform float uUp[48];uniform float uLo[48];

const vec2 RT=vec2(.954,.300);
const vec2 DN=vec2(-.300,.954);

vec4 tx(vec2 p){return texture(uTex,p/1560.);}
float gs(vec2 p,vec2 c,float s){vec2 d=(p-c)/s;return exp(-.5*dot(d,d));}
float tab(int k,float u,bool up){
  float f=clamp(u/uEyeLen[k],0.,1.)*23.;int i=int(min(floor(f),22.));float t=f-float(i);int b=k*24+i;
  return up?mix(uUp[b],uUp[b+1],t):mix(uLo[b],uLo[b+1],t);
}
vec2 body(vec2 p){
  float h=1.-smoothstep(560.,790.,p.y);
  vec2 piv=vec2(720.,810.);float a=-uHead.z*h;float c=cos(a),s=sin(a);
  vec2 q=piv+mat2(c,s,-s,c)*(p-piv);
  float b=(1.-smoothstep(790.,945.,p.y))*(1.-smoothstep(1035.,1085.,p.x));
  q.y+=uBreath*b;
  vec2 g=(q-vec2(735.,430.))/vec2(200.,235.);
  q-=uHead.xy*exp(-dot(g,g));
  return q;
}
vec2 toEye(int k,vec2 q){vec2 e=q-uEyeO[k];return vec2(dot(e,uEyeD[k]),dot(e,vec2(-uEyeD[k].y,uEyeD[k].x)));}
vec2 fromEye(int k,vec2 e){return uEyeO[k]+uEyeD[k]*e.x+vec2(-uEyeD[k].y,uEyeD[k].x)*e.y;}

vec2 face(vec2 q){
  float a=uAnnoyed;vec2 s=q;
  float keep=1.;
  for(int k=0;k<2;k++){vec2 e=toEye(k,q);
    float nearU=smoothstep(-24.,0.,e.x)*(1.-smoothstep(uEyeLen[k],uEyeLen[k]+24.,e.x));
    keep*=1.-nearU*smoothstep(-36.,-14.,e.y-tab(k,e.x,true));}
  vec2 d=vec2(0.);
  d+=(DN*22.+RT*7.)*gs(q,vec2(722.,310.),30.);
  d+=DN*8.*gs(q,vec2(660.,286.),30.);
  d-=DN*3.*gs(q,vec2(602.,284.),22.);
  d+=(DN*20.-RT*7.)*gs(q,vec2(818.,352.),27.);
  d+=DN*6.*gs(q,vec2(862.,350.),22.);
  s-=d*a*keep;
  // mouth: corners drop and pull in for a pout, lift a little for a smile
  float lc=gs(q,vec2(615.,524.),30.),rc=gs(q,vec2(757.,571.),24.);
  s-=(DN*20.+RT*15.)*lc*a+(DN*7.-RT*9.)*rc*a;
  s+=DN*9.*gs(q,vec2(690.,563.),30.)*a;
  s+=(DN*5.+RT*2.)*lc*uSmile+DN*3.*rc*uSmile;
  // puffed cheeks
  vec2 c1=q-vec2(625.,470.);s-=c1*.10*a*exp(-dot(c1,c1)/3600.);
  return s;
}

vec3 eyeball(int k,vec2 q,float below){
  vec2 c=k==0?vec2(631.,381.):vec2(823.,435.);
  float rx=k==0?25.:22.;
  vec2 ctr=c+RT*uGaze.x*rx+DN*uGaze.y*12.;
  vec2 rad=(k==0?vec2(31.,36.):vec2(29.,34.5))*vec2(1.-.10*abs(uGaze.x),1.);
  vec2 e=vec2(dot(q-ctr,RT),dot(q-ctr,DN))/rad;float d=length(e);
  vec2 w=vec2(dot(q-c,RT),dot(q-c,DN))/vec2(56.,40.);
  vec3 col=vec3(.965,.80,.795)*(1.-.22*smoothstep(.35,1.15,length(w)));
  float ang=atan(e.y,e.x);
  float fib=.5+.5*sin(ang*23.+sin(ang*7.)*2.);
  vec3 ir=mix(vec3(.12,.045,.05),vec3(.47,.215,.155),smoothstep(-.35,.95,e.y+.15*e.x));
  ir*=1.+.16*(fib-.5)*smoothstep(.4,.8,d);
  ir+=vec3(.16,.07,.05)*exp(-pow((d-.62)/.14,2.))*smoothstep(-.1,.8,e.y);
  ir*=1.-.72*smoothstep(.76,1.,d);
  ir=mix(vec3(.035,.012,.018),ir,smoothstep(.40,.52,d));
  col*=1.-.22*(1.-smoothstep(1.,1.22,d));
  col=mix(ir,col,smoothstep(.965,1.03,d));
  col*=1.-.52*exp(-max(below,0.)/11.);
  vec2 h=(e-vec2(-.36,-.36))/vec2(.21,.17);
  col=mix(col,vec3(1.,.95,.95),.96*(1.-smoothstep(.72,1.08,length(h))));
  vec2 h2=(e-vec2(.38,.44))/.10;
  col=mix(col,vec3(1.,.82,.80),.5*(1.-smoothstep(.4,1.1,length(h2))));
  return col;
}

float lash(vec2 p,vec2 a,vec2 b,float w){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  return 1.-smoothstep(-.6,.8,length(pa-ba*h)-w*(1.-h*.9));}

void eye(int k,vec2 q,inout vec3 col){
  vec2 e=toEye(k,q);float len=uEyeLen[k];
  if(e.x<-22.||e.x>len+22.||e.y<-110.||e.y>70.)return;
  float U=tab(k,e.x,true),L=tab(k,e.x,false);
  float c=k==0?uClose.x:uClose.y;
  float L2=L-uRaise*(L-U);
  float M=mix(U,L2-.5,c),sh=M-U;
  if(e.x>0.&&e.x<len){
    if(e.y>=L2){
      float s=(L-L2)*(1.-smoothstep(L2,L2+30.,e.y));
      if(s>.05)col=tx(fromEye(k,vec2(e.x,e.y+s))).rgb;
    }
    if(sh>.05){
      if(e.y>M-17.&&e.y<=M+1.)col=tx(fromEye(k,vec2(e.x,e.y-sh))).rgb;
      else if(e.y>U-17.&&e.y<=M-17.){
        float t=clamp((e.y-U+17.)/max(sh,1.),0.,1.);
        vec3 a=tx(fromEye(k,vec2(e.x,U-17.))).rgb,b=textureLod(uTex,fromEye(k,vec2(e.x,U-34.))/1560.,2.).rgb;
        col=mix(a,b,smoothstep(0.,.25,t))*(1.-.16*t*t+.05*sin(t*3.14));
      }
    }
    float m=smoothstep(M-1.,M+1.,e.y)*(1.-smoothstep(L2-1.,L2+.6,e.y))*smoothstep(0.,2.,e.x)*(1.-smoothstep(len-2.,len,e.x));
    if(m>0.)col=mix(col,eyeball(k,q,e.y-M),m);
  }
  // lashes ride on the lid and swing down as it closes
  float dir=k==0?-1.:1.,swing=mix(-1.,1.05,smoothstep(.15,.95,c)),ink=0.;
  for(int i=0;i<6;i++){
    float f=(float(i)+.5)/6.;float x=mix(.24,.86,f)*len;if(k==1)x=mix(.20,.80,f)*len;
    float mu=tab(k,x,true);float mm=mix(mu,tab(k,x,false)-uRaise*(tab(k,x,false)-mu)-.5,c);
    float out_=k==0?1.-f:f;
    float root=k==0?11.:mix(2.,10.,f);
    vec2 r=vec2(x,mm-mix(root,2.,smoothstep(.15,.95,c)));
    vec2 t=r+vec2(dir*(3.+7.*out_),swing*(8.+4.*out_));
    ink=max(ink,lash(e,r,t,2.));
  }
  col=mix(col,vec3(.09,.03,.045),ink*.92);
}

void main(){
  vec2 q=body(vP);
  if(q.x<0.||q.y<0.||q.x>1560.||q.y>1560.){o=vec4(0.);return;}
  vec4 t;
  if(q.x>520.&&q.x<930.&&q.y>220.&&q.y<680.){
    t=tx(face(q));vec3 c=t.rgb;
    eye(0,q,c);eye(1,q,c);
    float bl=gs(q,vec2(610.,455.),34.)+gs(q,vec2(850.,500.),26.);
    c*=1.-vec3(0.,.13,.09)*bl*uAnnoyed;
    t.rgb=c;
  }else t=tx(q);
  vec2 lg=smoothstep(vec2(1040.,1190.),vec2(1070.,1215.),q)*(1.-smoothstep(vec2(1210.,1345.),vec2(1240.,1365.),q));
  float pink=smoothstep(.3,.7,t.r)*lg.x*lg.y;
  t.rgb+=vec3(.16,.16,.15)*pink*uGlow;
  t.rgb+=t.a*vec3(1.,.45,.6)*uGlow*.10*gs(q,vec2(1140.,1262.),85.)*step(q.x,1500.);
  t.rgb+=t.a*vec3(1.,.86,.86)*uGlow*.055*gs(q,vec2(760.,560.),150.);
  o=vec4(t.rgb*uGrade,t.a);
}`;
