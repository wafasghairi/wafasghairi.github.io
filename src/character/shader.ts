export const VERT = `#version 300 es
in vec2 a;out vec2 vP;uniform vec4 uCrop;
void main(){vP=mix(uCrop.xy,uCrop.zw,vec2(a.x*.5+.5,.5-a.y*.5));gl_Position=vec4(a,0.,1.);}`;

/*
 * Works in texture pixels (1560 x 1560). Each output pixel is traced back to the
 * place it came from, so the painted artwork bends like a rigged puppet. Only the
 * eyes are drawn here, after the painted ones, so they can look around and close cleanly.
 */
export const FRAG = `#version 300 es
precision highp float;
in vec2 vP;out vec4 o;
uniform sampler2D uTex;
uniform vec2 uGaze;      // -1..1
uniform float uClose;     // 0 open .. 1 shut
uniform float uSmile;
uniform vec3 uHead;      // yaw px, pitch px, roll rad
uniform float uBreath;
uniform float uGlow;
uniform vec3 uGrade;
uniform float uPout;     // mouth only, for drinking
uniform sampler2D uArm;  // the arm in use, on its own layer
uniform vec4 uArmAt;     // pivot x, y, angle, unused
uniform vec2 uArmMove;
uniform sampler2D uLaptop;
uniform sampler2D uCup;
uniform sampler2D uGrip;  // the hand that holds it, and its sleeve
uniform sampler2D uSleeve;
uniform vec4 uCupAt;     // x, y, angle, 0 on the desk .. 1 at her lips
uniform vec4 uGripAt;    // x, y, angle, 1 when in use
uniform vec4 uSleeveAt;
uniform vec2 uEyeO[2];uniform vec2 uEyeD[2];uniform float uEyeLen[2];
uniform float uUp[48];uniform float uLo[48];

float px; // size of one screen pixel, in texture pixels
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

vec2 face(vec2 q){ // mouth corners: in for a sip, up for a smile
  float lc=gs(q,vec2(615.,524.),30.),rc=gs(q,vec2(757.,571.),24.);
  return q-(DN*20.+RT*15.)*lc*uPout-(DN*7.-RT*9.)*rc*uPout+(DN*5.+RT*2.)*lc*uSmile+DN*3.*rc*uSmile;
}

/* The eyes. The outline of each is two curves of 24 points; the upper one travels to the lower one to close. */
vec2 lidPoint(int k,int i,float c){int b=k*24+i;return vec2(uEyeLen[k]*float(i)/23.,mix(uUp[b],uLo[b]*.96,c));}
vec2 toLid(int k,vec2 e,float c,bool up){ // distance, place along the lid 0..1
  vec2 r=vec2(1e3,0.),a=vec2(0.);
  for(int i=1;i<24;i++){
    vec2 b=up?lidPoint(k,i,c):vec2(uEyeLen[k]*float(i)/23.,uLo[k*24+i]);
    vec2 pa=e-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.),d=length(pa-ba*h);
    if(d<r.x)r=vec2(d,(float(i)-1.+h)/23.);
    a=b;
  }
  return r;
}
float ink(float d){return 1.-smoothstep(-.7*px,.7*px,d);}
float hair(vec2 p,vec2 a,vec2 b,vec2 c,float w){ // a curved lash: full at a, a fine point at c
  float m=1e3;vec2 q=a;
  for(int i=1;i<=8;i++){
    float t=float(i)/8.;vec2 r=mix(mix(a,b,t),mix(b,c,t),t),pa=p-q,ba=r-q;
    float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.),s=(float(i)-1.+h)/8.;
    m=min(m,length(pa-ba*h)-w*(1.-s*s));q=r;
  }
  return ink(m+.2);
}
vec2 turn(float a,float dir){return vec2(dir*sin(a),-cos(a));} // 0 is up, half pi is outwards

vec3 eyeball(int k,vec2 q,float below){
  vec2 c=k==0?vec2(633.,379.):vec2(824.,432.);
  vec2 ctr=c+RT*uGaze.x*(k==0?25.:21.)+DN*uGaze.y*11.;
  vec2 rad=(k==0?vec2(33.5,38.5):vec2(31.,36.5))*vec2(1.-.09*abs(uGaze.x),1.);
  vec2 e=vec2(dot(q-ctr,RT),dot(q-ctr,DN))/rad;float d=length(e),f=.9*px/rad.x;
  vec2 w=vec2(dot(q-c,RT),dot(q-c,DN))/vec2(60.,42.);
  vec3 col=mix(vec3(.975,.885,.885),vec3(.83,.66,.68),smoothstep(.45,1.15,length(w)));
  col*=1.-.16*(1.-smoothstep(1.,1.25,d));
  // iris: deep at the top, warm and light at the bottom, like the painting
  vec3 ir=mix(vec3(.13,.05,.05),vec3(.50,.235,.16),smoothstep(-.45,.9,e.y+.12*e.x));
  ir+=vec3(.20,.10,.06)*exp(-dot(e-vec2(.10,.60),e-vec2(.10,.60))/.13);
  float ang=atan(e.y,e.x);ir*=1.+.07*sin(ang*31.+sin(ang*9.)*1.6)*smoothstep(.45,.75,d);
  ir=mix(ir,vec3(.085,.03,.035),smoothstep(.74,.99,d)*.88);
  ir=mix(vec3(.04,.014,.02),ir,smoothstep(.42,.56,d));
  col=mix(ir,col,smoothstep(1.-f,1.+f,d));
  col*=1.-vec3(.50,.54,.52)*exp(-max(below,0.)/10.);
  // catchlights stay put on the wet surface while the iris turns under them
  vec2 h=e-vec2(-.34,-.36);h=vec2(h.x*.94+h.y*.34,h.y*.94-h.x*.34)/vec2(.27,.20);
  col=mix(col,vec3(1.,.97,.97),1.-smoothstep(1.-.22-f*3.,1.+f*2.,length(h)));
  col=mix(col,vec3(1.,.90,.88),.75*(1.-smoothstep(.55,1.1,length((e-vec2(.36,.42))/.115))));
  return col;
}

void eye(int k,vec2 q,inout vec3 col){
  vec2 e=toEye(k,q);float len=uEyeLen[k];
  if(e.x<-60.||e.x>len+60.||e.y<-100.||e.y>56.)return;
  float c=uClose,dir=k==0?-1.:1.;
  float U=tab(k,e.x,true),L=tab(k,e.x,false),M=mix(U,L*.96,c);
  bool across=e.x>0.&&e.x<len;
  vec2 up=toLid(k,e,c,true),lo=toLid(k,e,0.,false),open=toLid(k,e,0.,true);
  float o=k==0?1.-up.y:up.y;           // 0 at the nose .. 1 at the outer corner

  // skin: a soft fold above the eye, and a rounded lid once it is down
  float ends=smoothstep(0.,.32,open.y)*(1.-smoothstep(.68,1.,open.y));
  bool lid=across&&e.y>=U;
  if(e.y<M+1.||!across){
    col*=1.-vec3(.09,.14,.12)*ends*exp(-open.x/15.)*(lid?1.:step(e.y,8.));
    if(!lid)col*=1.-vec3(.11,.17,.15)*ends*exp(-pow((open.x-23.)/3.8,2.))*step(e.y,0.)*(1.-smoothstep(0.,.5,c));
  }
  if(lid&&e.y<=M){
    float t=clamp((e.y-U)/max(M-U,1.),0.,1.),side=smoothstep(0.,22.,e.x)*(1.-smoothstep(len-22.,len,e.x))*c;
    col*=1.+(vec3(.05)*sin(t*3.14)-vec3(.10,.15,.12)*smoothstep(.55,1.,t))*side;
  }

  if(across&&e.y>M-2.&&e.y<L+2.){
    float m=smoothstep(-.7*px,.7*px,e.y-M)*(1.-smoothstep(-.7*px,.7*px,e.y-L));
    vec3 ball=eyeball(k,q,e.y-M);
    float duct=length(q-(k==0?vec2(684.,416.):vec2(776.,441.)));
    ball=mix(ball,vec3(.84,.52,.50),.8*(1.-smoothstep(2.,11.,duct)));
    col=mix(col,ball,m);
  }

  // lower lid: a fine line that fades towards the nose, and a few short hairs
  float lout=k==0?1.-lo.y:lo.y;
  col=mix(col,vec3(.27,.10,.10),(1.-smoothstep(.4,.4+1.2*px+1.1*lout,lo.x))*mix(.30,.85,smoothstep(.15,.85,lout)));
  float fine=0.;
  for(int i=0;i<10;i++){
    float g=float(i)/9.,f=mix(.40,.95,g),u=k==0?1.-f:f,A=mix(2.7,2.05,g),l=mix(5.5,11.,g)*(i%2==0?1.:.8);
    vec2 r=vec2(u*len,tab(k,u*len,false)),m=r+turn(A,dir)*l*.5;
    fine=max(fine,hair(e,r,m,m+turn(A-.5,dir)*l*.5,1.05));
  }
  col=mix(col,vec3(.17,.06,.065),fine*.8*(1.-c));

  // eyeliner: the shape of the painted one, slim at the nose, full outside, ending in a solid wing
  float T=(k==0?mix(3.6,10.,smoothstep(0.,.72,o)):mix(2.6,9.2,smoothstep(0.,.72,o)))*mix(.3,1.,smoothstep(0.,.10,o))*mix(1.,.62,c);
  float tipw=mix(.5,1.4,smoothstep(0.,.1,o)),line=!across?up.x-tipw:e.y<M?up.x-T:up.x-min(.9,tipw);
  float black=ink(line);
  float w=k==0?-e.x:e.x-len,W=k==0?37.:24.;
  if(w>-14.&&w<W+3.){
    float v=clamp(w/W,0.,1.),tip=k==0?mix(-15.,-9.,c):mix(-18.,-11.,c),root=mix(k==0?-24.:-23.,-6.,c);
    float a=tip+(root-tip)*(1.-v)*(1.-v);
    a=mix(a,M-.5,c*(1.-smoothstep(-14.,1.,w)));
    float b=w>0.?tip*pow(v,2.3)+4.5*v*(1.-v):M+1.;
    black=max(black,ink(max(max(a-e.y,e.y-b)*.93,w-W)));
  }

  // lashes: swept outwards and curled up, longer with every step; they fold down as the lid closes
  float swing=smoothstep(.1,.95,c);
  for(int i=0;i<18;i++){
    float g=float(i)/17.,f=mix(.24,.985,pow(g,.88)),u=k==0?1.-f:f,j=u*23.;
    int n=int(min(floor(j),22.));
    vec2 a=lidPoint(k,n,c),b=lidPoint(k,n+1,c),r=mix(a,b,j-float(n)),nr=normalize(vec2(b.y-a.y,a.x-b.x));
    float l=mix(8.,k==0?29.:25.,g)*(i%3==0?1.:i%3==1?.80:.91);
    l=mix(l,mix(7.,17.,g),swing);
    float A=mix(mix(.95,1.42,g),mix(2.35,1.85,g),swing),B=A-mix(mix(.62,.80,g),.6,swing);
    r+=nr*mix(T*.6,0.,swing);
    vec2 m=r+turn(A,dir)*l*.55;
    black=max(black,hair(e,r,m,m+turn(B,dir)*l*.62,mix(1.9,1.45,swing)));
  }
  col=mix(col,vec3(.085,.032,.040),black);
}

vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec2 undo(vec2 p,vec2 at,float a,vec2 from){float c=cos(a),s=sin(a);return from+mat2(c,-s,s,c)*(p-at);}
/* Everything that moves by itself, back to front: arm, cup and the hand on it, laptop screen. */
vec4 layers(vec4 d,vec2 q){
  float low=vP.x>560.?1.-step(1440.,vP.y):1.; // nothing shows under the laptop
  vec4 lap=texture(uLaptop,vP/1560.);
  bool deck=vP.y>1405.&&vP.x<597.-(vP.y-1420.)*.2;   // keyboard side: arms pass over it, the screen hides them
  if(deck)d=over(lap,d);
  vec2 u=undo(q,uArmAt.xy+uArmMove,uArmAt.z,uArmAt.xy)/1560.;
  float near=1.-smoothstep(900.,960.,vP.y);
  d.rgb*=1.-.34*textureLod(uArm,u+vec2(.0022,.0042),2.8).a*near*low;
  d=over(texture(uArm,u)*low,d);
  vec2 cp=mix(vP,q,uCupAt.w);
  vec2 cu=undo(cp,uCupAt.xy,uCupAt.z,vec2(294.,1165.));cu=vec2(294.,1165.)+(cu-vec2(294.,1165.))/mix(1.,.95,uCupAt.w);
  d.rgb*=1.-.28*uCupAt.w*textureLod(uCup,cu/1560.-vec2(.006,.010),4.5).a;
  vec4 cup=texture(uCup,cu/1560.)*(1.-uCupAt.w*(1.-smoothstep(1024.,1040.,cu.y)));
  if(uGripAt.w>.5){
    vec2 g=undo(cp,uGripAt.xy,uGripAt.z,vec2(720.,880.))/1560.,v=undo(cp,uSleeveAt.xy,uSleeveAt.z,vec2(785.,1085.))/1560.;
    vec4 hand=over(texture(uSleeve,v),texture(uGrip,g))*low;
    cup.rgb*=1.-.30*textureLod(uGrip,g-vec2(-.005,.006),3.5).a;
    d=over(over(hand,cup),d);
  }else d=over(cup,d);
  return deck?d:over(lap,d);
}

void main(){
  px=max(1.,fwidth(vP.x));
  vec2 q=body(vP);
  if(q.x<0.||q.y<0.||q.x>1560.||q.y>1560.){o=vec4(0.);return;}
  vec4 t;
  if(q.x>520.&&q.x<930.&&q.y>220.&&q.y<680.){
    t=tx(face(q));vec3 c=t.rgb;
    eye(0,q,c);eye(1,q,c);
    t.rgb=c;
  }else t=tx(q);
  t=layers(t,q);
  vec2 lg=smoothstep(vec2(1040.,1190.),vec2(1070.,1215.),q)*(1.-smoothstep(vec2(1210.,1345.),vec2(1240.,1365.),q));
  float pink=smoothstep(.3,.7,t.r)*lg.x*lg.y;
  t.rgb+=vec3(.16,.16,.15)*pink*uGlow;
  t.rgb+=t.a*vec3(1.,.45,.6)*uGlow*.10*gs(q,vec2(1140.,1262.),85.)*step(q.x,1500.);
  t.rgb+=t.a*vec3(1.,.86,.86)*uGlow*.055*gs(q,vec2(760.,560.),150.);
  o=vec4(t.rgb*uGrade,t.a);
}`;
