// A menu that is a shape which cannot be built: rings in four dimensions, every one linked through every other, no two ever touching (a Hopf fibration).
// What you see is its shadow in three. It turns through the fourth, so the inside keeps becoming the outside.
// Every ring is a place. Every bead on a ring is one real thing in that place.
// None of it is solid. Each ring is a sheet of hair thin lines of light, so you see straight through it to the rings behind.
// Touch a ring and the others let go of the light. Press it and you go through it. Press a bead and that one thing opens.
// Drag it and it turns through the fourth dimension. Press its middle and it turns inside out, to a second set of rings.
let CAP = 6e6;
const TAU = 6.283185307,
  N = 300,
  M = 4,
  MAXS = 16,
  FAR = 1.27,
  PER = 6.5,
  ICE = [0.7, 0.87, 1];
const GL = `#version 300 es
precision highp float;precision highp int;invariant gl_Position;
uniform vec4 reg;uniform vec2 ctr;uniform float a,t,rev,eta,D,hoop;uniform vec4 fd;uniform mat3 rot;uniform vec4 st[${MAXS}];uniform vec4 su[${MAXS}];uniform vec3 tint[${MAXS}];
const float FAR=${FAR},PER=${PER.toFixed(1)};
// st: where the ring sits, how wide its band opens, turned into the way in, light.  su: strands, bead size, traffic, seed
vec4 at(float h,int i,float o){vec4 q=st[i];/* it breathes: the sheet swells and narrows along its length, its middle line stays put */float y=q.y*(1.+.24*sin(h*2.+t*.55+su[i].w*6.283)*(1.-q.z)),f=q.x+o*y,e=eta+(o*o*y-.4*q.y)*.42;vec4 p=vec4(cos(e)*cos(h+f),cos(e)*sin(h+f),sin(e)*cos(h),sin(e)*sin(h));
  p=vec4(p.x*fd.x-p.w*fd.y,p.y,p.z,p.x*fd.y+p.w*fd.x);p=vec4(p.x,p.y*fd.z-p.w*fd.w,p.z,p.y*fd.w+p.w*fd.z);
  float s=1./(FAR-p.w);vec3 v=rot*(p.xyz*s);float g=q.z;if(g>0.){g=g*g*(3.-2.*g);v=mix(v,vec3(cos(h)*hoop,sin(h)*hoop,-o*.34),g);}return vec4(v,s);}
// pixels to the piece of screen being drawn, with a real camera at distance D so you can fly in
vec4 cam(vec3 p,vec2 push){float w=max(D-p.z,-1.);return vec4(((ctr-reg.xy)/reg.zw*2.-1.)*w+(p.xy*a*PER+push*w)/reg.zw*2.,(60.06*w-12.)/59.94*1.,w);}
vec2 scr(vec3 p){return p.xy*a*PER/max(.02,D-p.z);}
`;
const BAND = [
  GL +
    `uniform float mn;out vec3 P,T,B;out vec2 c;out float mag,wpx;flat out int id;void main(){int i=gl_InstanceID/${M},l=gl_InstanceID%${M};float o=(float(l)+float(gl_VertexID&1))/${M}.*2.-1.,h=float(gl_VertexID/2)/${N}.*6.283185307;
  vec4 p=at(h,i,o);vec3 hp=at(h+.01,i,o).xyz,op=at(h,i,o+.08).xyz,m=at(h,i,0.).xyz;P=p.xyz;T=hp-p.xyz;B=op-p.xyz;mag=p.w;c=vec2(o,h/6.283185307);id=i;
  // seen from the side a band has no width at all. It keeps a hair of it, so it never blinks out
  vec2 s=scr(at(h,i,1.).xyz)-scr(m),g=scr(hp)-scr(p.xyz);g/=max(1e-4,length(g));vec2 n=vec2(-g.y,g.x);float k=dot(s,n),r=max(0.,mn-abs(k));wpx=max(mn,abs(dot(scr(op)-scr(p.xyz),n))/.08);gl_Position=cam(p.xyz,n*o*(k<0.?-1.:1.)*r);float zz=gl_Position.w+.07*p.w;gl_Position.z=(60.06*zz-12.)/59.94*gl_Position.w/zz;if(rev<.995&&fract(c.y+su[i].w*.13)>rev*1.12+.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  `#version 300 es
precision highp float;precision highp int;uniform float t,D,rev,thin,near0,mn;uniform vec4 air;uniform vec4 st[${MAXS}];uniform vec4 su[${MAXS}];uniform vec3 tint[${MAXS}];in vec3 P,T,B;in vec2 c;in float mag,wpx;flat in int id;out vec4 O;
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
void main(){vec4 q=st[id],w=su[id];vec3 V=normalize(vec3(0.,0.,D)-P),Tn=normalize(T),Bn=normalize(B-Tn*dot(B,Tn));float nv=abs(dot(normalize(cross(Tn,Bn)),V));
  float S=w.x,x=(c.x*.5+.5)*S,k=clamp(floor(x),0.,S-1.),sp=2.*wpx/S,d=abs(x-k-.5)*sp,sa=h1(k+w.w*91.),sb=h1(k*3.+w.w*17.);
  float deep=smoothstep(.40,2.3,mag)*.55+smoothstep(-1.3,1.2,P.z)*.45,dep=mix(.07,1.25,deep*deep*(1.8-.8*deep));
  // a line is about one real pixel of a 4K screen, a little more when it is close. Where a sheet turns away and its lines close up, every other one lets go, then every other of those, so it never fills in and turns solid
  float lw=max(mn*(.42+.62*deep),sp*.022),g=sp/mn,m=smoothstep(.75,.3,g),keep=mod(k,2.)>.5?smoothstep(3.6,6.2,g):mod(k,4.)>1.5?smoothstep(1.8,3.3,g):mod(k,8.)>3.5?smoothstep(.85,1.7,g):1.,line=mix(exp(-d*d/(lw*lw))*keep,.24,m);
  // colour. A place without its own is cold light that shifts as it turns. One with its own carries it, and a few cold lines still run through
  float ph=.5+.5*sin(6.2832*(c.y*2.-t*.03)+sa*2.4+w.w*6.+(1.-nv)*3.);vec3 tn=tint[id],ice=mix(mix(vec3(.05,.72,1.),vec3(.16,.40,1.),ph),mix(vec3(.10,1.,.88),vec3(.72,.90,1.),sa),smoothstep(.45,.95,sb)*.8);/* the light of whatever is playing */ice=mix(ice,mix(air.rgb*air.rgb*1.1+.02,mix(air.rgb,vec3(1.),.20),ph*ph),air.a*(.74+.26*sa));float hue=step(.5,max(tn.r,max(tn.g,tn.b))-min(tn.r,min(tn.g,tn.b)));vec3 col=mix(ice,mix(mix(tn*tn*1.1+.02,mix(tn,vec3(1.),.42),ph*ph),ice,step(.86,sb)*.75*(1.-m)),hue);
  // what runs along each line: long and short pieces of light with gaps, and now and then a white hot head
  float LN=5.+floor(sa*9.),dir=h1(k+w.w*13.)>.35?1.:-1.,v=(.008+.022*sb)*dir*(1.+2.4*w.z),u=c.y*LN-t*v*LN,cl=mod(floor(u),LN),z=fract(u),aa=max(fwidth(c.y)*LN,.0008),r=h1(cl*17.+k*5.+w.w*71.);
  float len=.35+.6*h1(cl*7.+k),seg=smoothstep(0.,aa*2.+.004,z)*smoothstep(len,len-aa*2.-.02,z)*step(.42,r)*(.35+.65*r);seg=mix(.09+.78*seg,.36,m);
  if(dir>0.)z=1.-z;float on=step(1.-(.10+.5*w.z),h1(cl*29.+k*11.+w.w*53.)),e=on*exp(-z*mix(26.,14.,w.z))*smoothstep(0.,.012+aa,z)*mix(1.,.25,m);
  float wave=pow(.5+.5*cos(6.2832*(c.y-t*(.035+.05*w.z)-w.w)),18.);
  // small bridges from one line to the next, like the inside of a chip
  float kk=floor(x-.5),y=c.y*220.,fy=max(fwidth(y),1e-4),bd=abs(fract(y)-.5)/fy,br=step(.955,h1(floor(y)*7.3+kk*13.7+w.w*31.))*step(0.,kk)*step(kk,S-2.)*exp(-bd*bd/(lw*lw))*smoothstep(3.6,6.2,g)*smoothstep(.45,.12,fy);
  float rd=(1.-abs(c.x))*wpx-1.5*lw,rail=exp(-rd*rd/(lw*lw))*(1.-.6*m);
  float fr=pow(1.-nv,3.);vec3 o=col*(line*seg*(1.+2.6*wave)*.66+br*.42+rail*(.42+1.1*wave)+(.004+.030*fr)*(1.+2.*wave))*dep*1.5;
  o+=mix(col,vec3(1.),.55)*e*line*(3.4+2.6*w.z)*mix(.2,1.,deep);
  float at=fract(c.y+w.w*.13),seen=smoothstep(0.,.10,rev*1.12-at),head=exp(-abs(rev*1.12-.05-at)*60.)*step(rev,.995);
  o=mix(o,col*(line*(.35+.9*wave)+rail*.75+.012)*(.25+1.5*deep)+col*e*line,thin);
  float nr=smoothstep(.05,near0,D-P.z);/* its own soft edges, so nothing on it is ever a staircase */float ed=clamp((1.-abs(c.x))*wpx/1.6,0.,1.)*mix(.22,1.,smoothstep(.015,.20,nv));O=vec4(min((o*seen*nr+col*head*line*1.6)*q.w*ed,vec3(14.)),1.);}`,
];
// the dust. Thousands of points running with the light. Most stay in the sheet, some leave it
const DUST = [
  GL +
    `uniform vec4 air;uniform float mn,near0,core,cr;uniform int nr;uniform vec2 hp;out vec3 k;out float r1;
vec4 rnd(uint n){uvec4 v=uvec4(n,n+1u,n+2u,n+3u)*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;return vec4(v>>8u)/16777216.;}
void main(){vec4 r=rnd(uint(gl_VertexID)*7u+11u);
  if(core>=0.){/* its heart. Dark until a hand comes near */float z=r.x*2.-1.,f=r.y*6.2832+t*(.5+r.z),s=sqrt(1.-z*z),R=cr*(.35+.65*sqrt(r.w))*(.86+.14*sin(t*2.+r.z*6.));vec3 p=rot*vec3(cos(f)*s,sin(f)*s,z)*R;r1=mn*(.8+.6*r.z);gl_Position=vec4((hp+p.xy-reg.xy)/reg.zw*2.-1.,0.,1.);gl_PointSize=r1*4.;k=mix(vec3(.35,.85,1.),vec3(1.),r.z)*core*(.35+.65*smoothstep(-cr,cr,p.z));return;}
  int i=gl_VertexID%nr;vec4 q=st[i],w=su[i];float away=step(.80,r.w),o=mix(r.z*2.-1.,(r.z<.5?-1.:1.)*(1.+1.5*pow(fract(r.w*37.),2.5)),away),h=r.x*6.2832+t*(.02+.085*r.y)*(1.+2.*w.z)*(fract(r.y*91.)>.3?1.:-1.);
  vec4 p=at(h,i,o);float deep=smoothstep(.40,2.3,p.w)*.55+smoothstep(-1.3,1.2,p.z)*.45,near=D-p.z,c=fract(h/6.2832),wave=pow(.5+.5*cos(6.2832*(c-t*(.035+.05*w.z)-w.w)),18.),big=step(.985,fract(r.w*113.));
  r1=min(mn*(.55+.75*deep+big*.9)*PER/max(near,.35)*mix(1.,D/PER,.0),mn*9.);gl_PointSize=r1*4.;gl_Position=cam(p.xyz,vec2(0.));vec3 tn=tint[i];float hue=step(.5,max(tn.r,max(tn.g,tn.b))-min(tn.r,min(tn.g,tn.b)));vec3 col=mix(mix(mix(vec3(.08,.72,1.),vec3(.55,.95,1.),r.y),air.rgb,air.a*.85),tn,hue);
  float tw=.55+.45*sin(t*(1.+3.*r.z)+r.x*60.);k=mix(col,vec3(1.),big*.6+wave*.3)*tw*(.75+big*1.4+1.6*wave)*mix(.10,1.15,deep*deep)*mix(1.,.5,away)*q.w*(1.-q.z)*smoothstep(.1,near0,near)*smoothstep(0.,.1,rev*1.12-fract(c+w.w*.13));if(near<.08)gl_Position=vec4(2.,2.,2.,1.);}`,
  `#version 300 es
precision highp float;in vec3 k;in float r1;out vec4 o;void main(){vec2 u=(gl_PointCoord-.5)*4.;o=vec4(k*exp(-dot(u,u)*1.6),1.);}`,
];
const BEAD = [
  GL +
    `in vec4 b;out vec2 u;out float al,r1;flat out vec3 col;void main(){int i=int(b.x);vec2 c=vec2(gl_VertexID==1||gl_VertexID>2?1.:-1.,gl_VertexID==2||gl_VertexID==3?1.:-1.);if(gl_VertexID==3)c=vec2(1.);vec4 q=st[i],w=su[i];vec4 P=at(b.y,i,0.);r1=w.y*(.7+1.*b.z)*mix(.75,1.4,smoothstep(.42,2.2,P.w))*(1.+b.w*.9)+.35;u=c*(r1+1.5);P.z+=.05;gl_Position=cam(P.xyz,u);col=mix(tint[i],vec3(1.),.55+.4*b.w);al=(q.w*min(1.,w.y*.6)+b.w)*(1.-q.z)*step(.98,rev);}`,
  `#version 300 es
precision highp float;in vec2 u;in float al,r1;flat in vec3 col;out vec4 o;void main(){float d=length(u),v=min(1.,al)*clamp(r1+.5-d,0.,1.);vec2 n=u/r1;float z=sqrt(max(0.,1.-dot(n,n))),l=.35+.75*max(0.,dot(vec3(n,z),normalize(vec3(.45,.7,.6))))+1.8*pow(max(0.,dot(vec3(n,z),normalize(vec3(.3,.5,.9)))),28.);o=vec4(col*l*1.25*v,v);}`,
];
const FULL = `#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`;
const DOWN = [
  FULL,
  `#version 300 es
precision highp float;uniform sampler2D s;uniform vec2 px,uvs;uniform float first;in vec2 v;out vec4 o;vec3 g(vec2 d){vec3 c=texture(s,min(v*uvs+d*px,uvs-px*.5)).rgb;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.5,l)/(1.+l*.12);}return c;}
void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.1875;o=vec4(c,1.);}`,
];
const UP = [
  FULL,
  `#version 300 es
precision highp float;uniform sampler2D s;uniform vec2 px,uvs;uniform float k;in vec2 v;out vec4 o;vec3 g(vec2 d){return texture(s,clamp(v*uvs+d*px,px*.5,uvs-px*.5)).rgb;}
void main(){vec3 c=g(vec2(0.))*4.+(g(vec2(-1.,0.))+g(vec2(1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*2.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.));o=vec4(c/16.*k,1.);}`,
];
const LAST = [
  FULL,
  `#version 300 es
precision highp float;uniform sampler2D s,b;uniform vec2 uvs,uvb,px;uniform float glow,seed,all,warp;in vec2 v;out vec4 o;
void main(){vec2 d=(v-.5)*warp;vec3 c=warp>.0005?vec3(texture(s,(v-d)*uvs).r,texture(s,v*uvs).g,texture(s,(v+d)*uvs).b):texture(s,v*uvs).rgb;vec2 e=min(v,1.-v);float m=smoothstep(0.,.09,min(e.x,e.y));c+=texture(b,min(v*uvb,uvb)).rgb*glow*mix(m,1.,step(.5,warp*0.+0.));
  c=max(vec3(0.),c*1.08-.004);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.05));float n=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5;float l=max(c.r,max(c.g,c.b));c+=n/255.*step(.002,l)*1.5;c*=all;o=vec4(max(vec3(0.),c),clamp(max(c.r,max(c.g,c.b))*1.15,0.,1.));}`,
];

export function makeKnot({
  canvas,
  box,
  name,
  places,
  under,
  go,
  busy = () => false,
  still = false,
  say = () => {},
  glide = () => {},
  start = () => {},
  near: close = () => {},
  colors = {},
}) {
  const g = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!g) return null;
  const HDR = !!g.getExtension('EXT_color_buffer_float');
  g.getExtension('OES_texture_float_linear');
  const FMT = HDR ? g.R11F_G11F_B10F : g.RGBA8,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mk = ([v, f]) => {
    const s = (k, x) => {
        const o = g.createShader(k);
        g.shaderSource(o, x);
        g.compileShader(o);
        if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error('knot', g.getShaderInfoLog(o));
        return o;
      },
      p = g.createProgram();
    g.attachShader(p, s(g.VERTEX_SHADER, v));
    g.attachShader(p, s(g.FRAGMENT_SHADER, f));
    g.bindAttribLocation(p, 0, 'b');
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) console.error('knot link', g.getProgramInfoLog(p));
    const u = {},
      n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) {
      const q = g.getActiveUniform(p, i).name;
      u[q.replace('[0]', '')] = g.getUniformLocation(p, q);
    }
    return { p, u };
  };
  const L = mk(BAND),
    DU = mk(DUST),
    BD = mk(BEAD),
    PD = mk(DOWN),
    PU = mk(UP),
    PL = mk(LAST),
    va0 = g.createVertexArray(),
    va1 = g.createVertexArray(),
    bb = g.createBuffer();
  g.bindVertexArray(va1);
  g.bindBuffer(g.ARRAY_BUFFER, bb);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
  g.vertexAttribDivisor(0, 1);
  g.bindVertexArray(null);
  const E0 = Math.PI / 4;
  let mode = 'home',
    big = false,
    list = places,
    flip = false,
    on = false,
    raf = 0,
    last = 0,
    W = 0,
    H = 0,
    dp = 1,
    mx = -1,
    my = -1,
    lx = 0,
    ly = 0,
    hov = -1,
    bead = -1,
    mid = false,
    dwell = 0,
    shownAt = 0,
    rev = 0,
    tm = Math.random() * 300,
    DA = {},
    beads = [],
    bn = 0,
    arr = new Float32Array(0),
    spot = null,
    beat = 0,
    beatTo = 0;
  /* the song: how hard, the hush, the drop, one part of the sound for each ring, and its color */ const M0 =
    { b: 0, h: 0, k: 0, hold: 0, drop: 0, amt: 0, rgb: [127, 190, 229], v: new Float32Array(MAXS) };
  let thin = 0,
    base = 0,
    A = 0.5,
    Bq = 0.25,
    vA = 0,
    vB = 0,
    sp = 1,
    eta = E0,
    turnT = -1,
    turnTo = false,
    drag = null,
    moved = false;
  // the camera. D is how far back it stands. fly: going through a ring. come: rushing back out of the middle of it
  let D = PER,
    fly = null,
    come = 0,
    hoop = 1.3,
    vis = 1,
    near = 0;
  const cur = { x: 0, y: 0, a: 0, k: 0 },
    T = [...Array(MAXS)].map((_, i) => ({
      s: (i / MAXS) * TAU,
      l: 0.05,
      e: 0,
      w: 0,
      h: 1,
      b: 0,
      r: 0,
      q: (i * 0.61803) % 1,
    }));
  const goal = () => {
    const w = innerWidth,
      h = innerHeight;
    if (fly) return { x: w / 2, y: h / 2, a: Math.min(h * 0.335, w * 0.25), k: 1 };
    if (mode === 'home') return { x: w / 2, y: h * 0.5, a: Math.min(h * 0.335, w * 0.25), k: 0.95 };
    if (mode === 'deep' && !big)
      return { x: spot?.x ?? w * 0.68, y: spot?.y ?? h * 0.46, a: spot?.a ?? 76, k: 0.95 };
    return big
      ? { x: w / 2, y: h - Math.min(h * 0.27, 230) - 14, a: Math.min(h * 0.19, 165), k: 0.9 }
      : { x: w / 2, y: h - 40, a: 19, k: 0.7 };
  };
  let R = [1, 0, 0, 0, 1, 0, 0, 0, 1],
    F = [1, 0, 1, 0],
    ox = 0,
    oy = 0,
    os = 1;
  function middle(dt) {
    let a = 9,
      b = -9,
      c = 9,
      d = -9;
    const X = cur.x,
      Y = cur.y,
      Q = cur.a || 1,
      sx = ox,
      sy = oy,
      sc = os,
      d0 = D;
    D = PER;
    ox = oy = 0;
    os = 1;
    for (let i = 0; i < list.length; i++)
      for (let j = 0; j < 20; j++) {
        const p = pt((j / 20) * TAU, i),
          x = (p[0] - X) / Q,
          y = (p[1] - Y) / Q;
        if (x < a) a = x;
        if (x > b) b = x;
        if (y < c) c = y;
        if (y > d) d = y;
      }
    D = d0;
    const k = dt < 0 ? 1 : 1 - Math.exp(-dt * 3),
      z = Math.max(0.8, Math.min(1.3, 2.62 / Math.max(b - a, d - c)));
    os = sc + (z - sc) * k;
    ox = sx + ((-(a + b) / 2) * os - sx) * k;
    oy = sy + ((-(c + d) / 2) * os - sy) * k;
  }
  function lean() {
    const a = -0.95 + ly * 0.16 + 0.1 * Math.sin(tm * 0.07),
      b = lx * 0.22 + tm * 0.035,
      ca = Math.cos(a),
      sa = Math.sin(a),
      cb = Math.cos(b),
      sb = Math.sin(b);
    /* spin on its own axis, then tip toward the user. column major */ R = [
      cb,
      ca * sb,
      sa * sb,
      -sb,
      ca * cb,
      sa * cb,
      0,
      -sa,
      ca,
    ];
    F = [Math.cos(A), Math.sin(A), Math.cos(Bq), Math.sin(Bq)];
  }
  function pt(h, i) {
    const q = T[i],
      f = q.s,
      e = eta - 0.168 * q.l;
    let x = Math.cos(e) * Math.cos(h + f),
      y = Math.cos(e) * Math.sin(h + f),
      z = Math.sin(e) * Math.cos(h),
      w = Math.sin(e) * Math.sin(h),
      n = x * F[0] - w * F[1];
    w = x * F[1] + w * F[0];
    x = n;
    n = y * F[2] - w * F[3];
    w = y * F[3] + w * F[2];
    y = n;
    const s = 1 / (FAR - w);
    x *= s;
    y *= s;
    z *= s;
    const X = R[0] * x + R[3] * y + R[6] * z,
      Y = R[1] * x + R[4] * y + R[7] * z,
      Z = R[2] * x + R[5] * y + R[8] * z,
      k = PER / Math.max(0.02, D - Z);
    const u = cur.a * os;
    return [cur.x + ox * cur.a + X * u * k, cur.y + oy * cur.a - Y * u * k, Z, s];
  }
  const wide = () => mode === 'home' || big;
  // the ring under the user's hand. Whatever is nearest the user wins, and the one the user is already on is a little sticky
  function find() {
    if (!on || fly || come > 0.25 || turnT >= 0 || mx < 0 || !wide() || (drag && moved))
      return [-1, -1, false];
    const d = Math.hypot(mx - cur.x, my - cur.y);
    if (d < cur.a * 0.055) return [-1, -1, true];
    let bi = -1,
      bd = 1e9;
    for (let i = 0; i < list.length; i++)
      for (let j = 0; j < 150; j++) {
        const p = pt((j / 150) * TAU, i);
        let e = Math.hypot(p[0] - mx, p[1] - my);
        if (e > 60) continue;
        e -= p[3] * 3;
        if (i === hov) e -= 7;
        if (e < bd) {
          bd = e;
          bi = i;
        }
      }
    if (bi < 0 || bd > (big ? 12 : 22)) return [-1, -1, false];
    let k = -1,
      kd = 13;
    for (let j = 0; j < beads.length; j++) {
      const b = beads[j];
      if (b.i !== bi) continue;
      const p = pt(b.h, bi),
        e = Math.hypot(p[0] - mx, p[1] - my);
      if (e < kd) {
        kd = e;
        k = j;
      }
    }
    return [bi, k, false];
  }
  function tell() {
    const n = performance.now(),
      q = hov >= 0 ? list[hov] : null,
      b = bead >= 0 ? beads[bead] : null,
      t = b ? b.t : q ? DA[q.k]?.say?.() || q.n : '',
      due = n - dwell > (n - shownAt < 900 ? 60 : 420);
    if (t && due) {
      if (name.textContent !== t) name.textContent = t;
      name.style.opacity = b ? 0.95 : 0.72;
      shownAt = n;
      const w = name.offsetWidth,
        x = mx + 20 + w > innerWidth - 14 ? mx - 20 - w : mx + 20;
      name.style.transform = `translate(${Math.round(x)}px,${Math.round(my - 9)}px)`;
    } else name.style.opacity = 0;
  }
  function lay() {
    beads = [];
    list.forEach((p, i) => {
      const I = (DA[p.k]?.items || []).slice(0, 80),
        n = I.length;
      I.forEach((x, j) =>
        beads.push({
          i,
          h: (((j + 0.5) / Math.max(n, 16)) * TAU * 0.96 + T[i].q * TAU) % TAU,
          t: x.t,
          w: Math.max(0, Math.min(1, x.w ?? 0.4)),
          f: x.f,
        }),
      );
    });
    arr = new Float32Array(beads.length * 4);
    bn = beads.length;
  }
  const io = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
  function step(dt) {
    const G = goal();
    const k = 1 - Math.exp(-dt * (fly ? 9 : mode === 'deep' ? 3.4 : wide() ? 4.6 : 6));
    for (const q of ['x', 'y', 'a', 'k']) cur[q] += (G[q] - cur[q]) * k;
    if (mode === 'deep' && spot?.now && !fly && !big) {
      cur.x = spot.x;
      cur.y = spot.y;
      cur.a = spot.a;
    }
    if (cur.a < 0.01) Object.assign(cur, G, { a: G.a * 0.9 });
    const still0 = 1 - M0.hold * 0.93;
    tm += dt * (0.25 + 0.75 * sp) * still0 * (1 + M0.b * 0.5 + M0.drop * 3);
    const mini = !wide() && mode !== 'deep' && !fly;
    thin += ((mini ? 1 : 0) - thin) * k;
    rev = Math.min(1, rev + dt * 0.6);
    beat += (beatTo - beat) * (1 - Math.exp(-dt * 14));
    beatTo *= Math.exp(-dt * 6);
    if (fly) {
      fly.t += dt / fly.s;
      const u = Math.min(1, fly.t);
      D = PER - (PER + 0.75) * Math.pow(u, 2.3);
      hoop = 1.18 + 0.25 * u;
      if (u >= 0.6 && !fly.told) {
        fly.told = 1;
        close();
      }
      if (u >= 1 && !fly.done) {
        fly.done = 1;
        const f = fly;
        vis = 0;
        f.end();
        fly = null;
        D = PER;
        T[f.i].e = 0;
        const S = goal();
        if (mode !== 'home') Object.assign(cur, S, { k: 0 });
        ox = oy = 0;
        os = 1;
      }
    } else if (come > 0) {
      come = Math.max(0, come - dt / 1.25);
      const u = 1 - come;
      D = PER - (PER - 0.9) * Math.pow(1 - u, 3.2);
    } else D = PER;
    vis += ((fly ? 1 : 1) - vis) * (1 - Math.exp(-dt * (mode === 'home' ? 11 : 3.2)));
    const m = 1 - Math.exp(-dt * 2.4),
      ax = wide();
    lx += ((ax && mx >= 0 ? ((mx - cur.x) / innerWidth) * 2 : 0) - lx) * m;
    ly += ((ax && mx >= 0 ? ((my - cur.y) / innerHeight) * 2 : 0) - ly) * m;
    // it holds still for the user to pick, and turns when the user lets it be
    sp += ((hov >= 0 || mid ? 0 : 1) - sp) * (1 - Math.exp(-dt * (hov >= 0 ? 7 : 1.2)));
    if (!drag) {
      const fr = Math.exp(-dt * 1.6);
      vA *= fr;
      vB *= fr;
    }
    A +=
      dt *
      (0.115 * sp * still0 * (1 + M0.b * 1.1 + M0.k * 2.2 + M0.drop * 7) +
        (drag ? 0 : vA) +
        (come > 0 ? come * come * 1.5 : 0) +
        (fly ? 0.5 : 0));
    Bq += dt * (0.047 * sp * still0 * (1 + M0.drop * 5) + (drag ? 0 : vB));
    if (wide()) {
      const w = drag && performance.now() - drag.t > 90 ? 0 : (Math.abs(vA) + Math.abs(vB)) / 4.5;
      if (w > 0.05) glide('spin', w);
    }
    if (turnT >= 0) {
      const was = turnT;
      turnT += dt * 1.5;
      if (was < 0.5 && turnT >= 0.5) {
        flip = turnTo;
        list = flip ? under : places;
        hov = bead = -1;
        T.forEach((q) => {
          q.w = 0;
          q.e = 0;
        });
        lay();
      }
      const u = turnT < 0.5 ? turnT * 2 : 2 - turnT * 2,
        s = u * u * (3 - 2 * u);
      eta = E0 + (turnTo ? 1 : -1) * (turnT < 0.5 ? 1 : -1) * s * (Math.PI / 4 - 0.015);
      A += dt * 2.2 * u;
      if (turnT >= 1) {
        turnT = -1;
        eta = E0;
      }
    }
    {
      const w =
        wide() && mx >= 0 && hov < 0 && turnT < 0
          ? Math.max(0, 1 - Math.hypot(mx - cur.x, my - cur.y) / (cur.a * 0.22))
          : 0;
      near += ((mid ? 1.3 : w * w) - near) * (1 - Math.exp(-dt * 7));
    }
    lean();
    if (!fly) middle(rev < 0.05 ? -1 : dt * (hov >= 0 ? 0 : Math.max(0.12, sp)));
    else {
      const z = Math.exp(-dt * 9);
      ox *= z;
      oy *= z;
      os += (1 - os) * (1 - z);
    }
    const f = find();
    if (f[0] !== hov || f[1] !== bead || f[2] !== mid) {
      if (performance.now() - movT > 220); /* the user's hand did it, not the shape turning under it */
      else if (f[0] !== hov && f[0] >= 0) say('hover', f[0]);
      else if (f[0] === hov && f[1] !== bead && f[1] >= 0) say('bead', null, 0.32);
      else if (f[2] && !mid) say('hover', 0);
      if (f[0] !== hov) dwell = performance.now();
      [hov, bead, mid] = f;
      box.style.cursor = hov >= 0 || mid || !wide() ? 'pointer' : 'default';
    }
    // the one the user is on gets room, the rest close up
    const n = list.length,
      gap = TAU / n;
    /* the ring under the user's hand never moves, the others make room around it */ if (hov >= 0)
      base = T[hov].s - hov * gap;
    const bz = busy();
    for (let i = 0; i < MAXS; i++) {
      const q = T[i],
        u = 1 - Math.exp(-dt * 9),
        is = i < n,
        me = i === hov || fly?.i === i;
      if (is) {
        let to = base + i * gap;
        if (hov >= 0 && !me) {
          let d = (i - hov + n) % n;
          if (d > n / 2) d -= n;
          to += Math.sign(d) * gap * 0.34 * Math.exp(-(Math.abs(d) - 1) * 0.9);
        }
        if (!me) q.s += (to - q.s) * u;
      }
      const work = is && list[i].k === 'claude' && bz,
        hue = is && !!colors[list[i].k];
      const wd = Math.min(gap, 0.5);
      q.l +=
        ((me
          ? wd * 0.36
          : hov >= 0
            ? wd * 0.13
            : mid
              ? wd * 0.4
              : wd *
                0.255 *
                (1 + (work ? beat * 0.9 : 0) + (M0.v[i] * 0.95 + M0.k * 0.28 + M0.drop * 0.8) * M0.amt) *
                (1 - M0.hold * 0.45)) -
          q.l) *
        u;
      const lit = !is
        ? 0
        : fly
          ? i === fly.i
            ? 1.25
            : 0.75 * Math.max(0, 1 - fly.t * 1.1)
          : hov >= 0
            ? me
              ? 1.3
              : 0.16
            : mid
              ? 0.95
              : cur.k *
                (mode === 'deep' && !wide()
                  ? work
                    ? 1.5
                    : hue
                      ? 0.8
                      : 0.55
                  : mini
                    ? hue
                      ? 1.15
                      : 0.42
                    : hue
                      ? 1.12
                      : 0.86) *
                (1 +
                  (work ? beat * 1.6 : 0) +
                  (M0.v[i] * 1.5 + M0.b * 0.2 + M0.k * 0.55 + M0.drop * 1.5) * M0.amt) *
                (1 - M0.hold * 0.8);
      q.w += (lit - q.w) * (1 - Math.exp(-dt * (M0.amt > 0.1 && lit > q.w ? 20 : 8)));
      q.b += ((me && !fly ? 2.6 : 0) - q.b) * u;
      q.r +=
        ((work ? 1 : DA[list[i]?.k]?.hot ? 0.35 : 0) * (mini ? 0.6 : 1) - q.r) * (1 - Math.exp(-dt * 1.5));
      if (fly && i === fly.i) q.e = Math.min(1, fly.t * 1.75);
      else if (q.e > 0) q.e = Math.max(0, q.e - dt * 2.4);
    }
    const r = cur.a * (wide() ? 1.38 : mode === 'deep' ? 1.2 : 2.1);
    box.style.left = cur.x - r + 'px';
    box.style.top = cur.y - r + 'px';
    box.style.width = box.style.height = r * 2 + 'px';
    tell();
  }
  // ---- where it is drawn. Only the piece of the screen it is on, so all the detail goes into the shape and none into empty black
  const tex = (w, h, i) => {
    const x = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, x);
    g.texStorage2D(g.TEXTURE_2D, 1, FMT, w, h);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    const f = g.createFramebuffer();
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, x, 0);
    return { x, f, w, h };
  };
  let tg = null;
  function target(w, h) {
    if (tg && tg.w >= w && tg.h >= h && tg.w * tg.h <= w * h * 2.6 + 9e5) return;
    if (tg)
      for (const q of [tg.one, ...tg.b]) {
        g.deleteTexture(q.x);
        g.deleteFramebuffer(q.f);
      }
    w = Math.ceil(w / 64) * 64;
    h = Math.ceil(h / 64) * 64;
    const b = [];
    for (let i = 1; i <= 6; i++) b.push(tex(Math.max(2, w >> i), Math.max(2, h >> i)));
    tg = { w, h, b, one: tex(w, h) };
  }
  function size() {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(2.5, devicePixelRatio);
    if (w === W && h === H && d === dp) return;
    W = w;
    H = h;
    dp = d;
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  // a hit makes it swell. The small one at the bottom of a room swells more, or the user would never see it
  const puff = () =>
    1 +
    (M0.b * (0.022 + 0.06 * thin) + M0.k * (0.035 + 0.11 * thin) + M0.drop * 0.06) *
      M0.amt *
      (1 - M0.hold * 0.8);
  function draw() {
    size();
    const cw = canvas.width,
      ch = canvas.height,
      wd = fly || come > 0.02;
    let x0 = 0,
      y0 = 0,
      x1 = cw,
      y1 = ch;
    if (!wd) {
      const r = cur.a * (wide() ? 1.62 : mode === 'deep' ? 1.75 : 2) * Math.max(1, puff()) * dp + 40 * dp,
        cx = (cur.x + ox * cur.a) * dp,
        cy = ch - (cur.y + oy * cur.a) * dp;
      x0 = Math.max(0, Math.floor(cx - r));
      y0 = Math.max(0, Math.floor(cy - r));
      x1 = Math.min(cw, Math.ceil(cx + r));
      y1 = Math.min(ch, Math.ceil(cy + r));
    }
    const rw = x1 - x0,
      rh = y1 - y0;
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, cw, ch);
    g.disable(g.SCISSOR_TEST);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    if (rw < 8 || rh < 8) return;
    const sc = Math.min(1, Math.sqrt((wd ? Math.min(CAP, 4.2e6) : CAP) / (rw * rh))),
      tw = Math.max(8, Math.round(rw * sc)),
      th = Math.max(8, Math.round(rh * sc));
    target(tw, th);
    const s1 = new Float32Array(MAXS * 4),
      s2 = new Float32Array(MAXS * 4),
      s3 = new Float32Array(MAXS * 3),
      S = wide() || fly || come > 0 ? (big ? 13 : 21) : mode === 'deep' ? 9 : 4;
    T.forEach((q, i) => {
      s1.set([q.s, q.l, q.e, q.w], i * 4);
      s2.set([S, q.b * dp * sc, q.r, q.q], i * 4);
      s3.set(colors[list[i]?.k] || ICE, i * 3);
    });
    const put = (P) => {
      g.useProgram(P.p);
      const u = P.u;
      g.uniform4f(u.reg, x0 * sc, y0 * sc, tw, th);
      g.uniform2f(u.ctr, (cur.x + ox * cur.a) * dp * sc, ch * sc - (cur.y + oy * cur.a) * dp * sc);
      if (u.air) g.uniform4f(u.air, M0.rgb[0] / 255, M0.rgb[1] / 255, M0.rgb[2] / 255, M0.amt * 0.94);
      g.uniform1f(u.a, cur.a * os * puff() * dp * sc);
      g.uniform1f(u.t, tm);
      g.uniform1f(u.rev, rev);
      if (u.thin) g.uniform1f(u.thin, thin);
      if (u.mn) g.uniform1f(u.mn, (wide() || wd ? 0.95 : 0.8) * dp * sc * 0.5);
      if (u.near0) g.uniform1f(u.near0, wd ? 1.1 : 0.2);
      g.uniform1f(u.D, D);
      g.uniform1f(u.hoop, hoop);
      g.uniform1f(u.eta, eta);
      g.uniform4fv(u.fd, F);
      g.uniformMatrix3fv(u.rot, false, R);
      g.uniform4fv(u.st, s1);
      g.uniform4fv(u.su, s2);
      g.uniform3fv(u.tint, s3);
    };
    g.bindFramebuffer(g.FRAMEBUFFER, tg.one.f);
    g.viewport(0, 0, tw, th);
    g.enable(g.SCISSOR_TEST);
    g.scissor(0, 0, tw, th);
    g.clearColor(0, 0, 0, 1);
    g.clear(g.COLOR_BUFFER_BIT);
    g.disable(g.DEPTH_TEST);
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE);
    g.bindVertexArray(va0);
    /* light only ever adds. Nothing hides anything */ put(L);
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, (N + 1) * 2, list.length * M);
    put(DU);
    g.uniform1i(DU.u.nr, list.length);
    g.uniform1f(DU.u.core, -1);
    g.drawArrays(
      g.POINTS,
      0,
      list.length *
        Math.round(
          wide() || wd ? Math.min(5200, cur.a * 17) : mode === 'deep' ? Math.min(2600, cur.a * 9) : 40,
        ),
    );
    if (near > 0.01 && !fly) {
      g.uniform1f(DU.u.core, near);
      g.uniform1f(DU.u.cr, cur.a * 0.05 * dp * sc * (0.7 + 0.5 * near));
      g.uniform2f(DU.u.hp, cur.x * dp * sc, ch * sc - cur.y * dp * sc);
      g.drawArrays(g.POINTS, 0, 700);
    }
    if (bn && T.some((q) => q.b > 0.03)) {
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      for (let j = 0; j < bn; j++) {
        const b = beads[j];
        arr[j * 4] = b.i;
        arr[j * 4 + 1] = b.h;
        arr[j * 4 + 2] = b.w;
        arr[j * 4 + 3] = j === bead ? 1 : 0;
      }
      g.bindVertexArray(va1);
      g.bindBuffer(g.ARRAY_BUFFER, bb);
      g.bufferData(g.ARRAY_BUFFER, arr, g.DYNAMIC_DRAW);
      put(BD);
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, bn);
    }
    g.disable(g.BLEND);
    g.disable(g.DEPTH_TEST);
    g.disable(g.SCISSOR_TEST);
    g.bindVertexArray(va0);
    // the light it gives off
    const pass = (P, src, dst, w, h, uw, uh, f) => {
        g.useProgram(P.p);
        g.bindFramebuffer(g.FRAMEBUFFER, dst);
        g.viewport(0, 0, w, h);
        g.activeTexture(g.TEXTURE0);
        g.bindTexture(g.TEXTURE_2D, src.x);
        g.uniform1i(P.u.s, 0);
        if (P.u.px) g.uniform2f(P.u.px, 1 / src.w, 1 / src.h);
        g.uniform2f(P.u.uvs, uw / src.w, uh / src.h);
        f?.(P.u);
        g.drawArrays(g.TRIANGLES, 0, 3);
      },
      sz = [[tw, th]];
    const nb = Math.min(6, Math.max(3, Math.floor(Math.log2(Math.min(tw, th))) - 3));
    for (let i = 0; i < nb; i++) sz.push([Math.max(1, tw >> (i + 1)), Math.max(1, th >> (i + 1))]);
    for (let i = 0; i < nb; i++)
      pass(PD, i ? tg.b[i - 1] : tg.one, tg.b[i].f, sz[i + 1][0], sz[i + 1][1], sz[i][0], sz[i][1], (u) =>
        g.uniform1f(u.first, i ? 0 : 1),
      );
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE);
    for (let i = nb - 1; i > 0; i--)
      pass(PU, tg.b[i], tg.b[i - 1].f, sz[i][0], sz[i][1], sz[i + 1][0], sz[i + 1][1], (u) =>
        g.uniform1f(u.k, 0.78),
      );
    g.disable(g.BLEND);
    g.useProgram(PL.p);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, tg.b[0].x);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    const u = PL.u;
    g.uniform1i(u.b, 1);
    g.uniform2f(u.uvb, sz[1][0] / tg.b[0].w, sz[1][1] / tg.b[0].h);
    g.uniform1f(u.glow, mini0() ? 0.1 : 0.34);
    g.uniform1f(u.seed, (tm * 61) % 97);
    g.uniform1f(u.all, Math.min(1, vis) * (fly ? 1 - Math.pow(Math.max(0, (fly.t - 0.66) / 0.34), 1.6) : 1));
    g.uniform1f(u.warp, fly ? 0.007 * fly.t * fly.t : come > 0 ? 0.006 * come * come : 0);
    g.useProgram(PL.p);
    g.viewport(x0, y0, rw, rh);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, tg.one.x);
    g.uniform1i(u.s, 0);
    g.uniform2f(u.uvs, tw / tg.one.w, th / tg.one.h);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindVertexArray(null);
  }
  const mini0 = () => !wide() && mode !== 'deep';
  let live = 0,
    slow = 12,
    cut = performance.now() + 4000;
  const stir = () => {
    live = performance.now();
  };
  // small on a page it only needs a few frames a second. In the void it runs at half speed until the user touches it, so it costs the graphics card next to nothing
  function f(n) {
    if (!on) return;
    raf = requestAnimationFrame(f);
    const quick = n - live < 1600 || fly || come > 0 || rev < 1 || turnT >= 0 || vis < 0.97,
      gap = window.eased ? 110 : quick ? 0 : mode === 'home' ? 27 : mode === 'deep' ? 27 : 70;
    if (n - last < gap) return;
    /* if this PC is having a hard time, fewer pixels, same motion */ if (quick && n - last < 200) {
      slow += (n - last - slow) * 0.06;
      if (slow > 25 && CAP > 1.3e6 && n - cut > 1500) {
        CAP *= 0.8;
        cut = n;
        slow = 16;
      }
    }
    const dt = Math.min(fly || come > 0 ? 0.07 : 0.1, (n - last) / 1000);
    last = n;
    step(dt);
    draw();
  }
  let born = false,
    movT = 0;
  const run = (v) => {
    if (v === on) return;
    on = v;
    cancelAnimationFrame(raf);
    if (v) {
      if (!born && !still) {
        born = true;
        say('boot');
      }
      last = performance.now();
      stir();
      raf = requestAnimationFrame(f);
    } else name.style.opacity = 0;
  };
  let gT = 0;
  const grow = (v) => {
    clearTimeout(gT);
    if (mode === 'home' || (spot?.now && mode === 'deep')) return;
    gT = setTimeout(
      () => {
        if (big === v) return;
        big = v;
        stir();
        document.body.classList.toggle('lp', v);
        if (v) say('hover', 2);
      },
      v ? (mode === 'deep' ? 420 : 110) : 320,
    );
  };
  if (!still) {
    box.addEventListener('pointermove', (e) => {
      if (e.clientX !== mx || e.clientY !== my) movT = performance.now();
      mx = e.clientX;
      my = e.clientY;
      stir();
      if (drag) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) moved = true;
        if (moved) {
          const n = performance.now(),
            s = 2.1 / Math.max(120, cur.a * 1.4),
            k = Math.max(0.008, (n - drag.t) / 1000);
          A += dx * s;
          Bq += dy * s;
          vA = vA * 0.6 + ((dx * s) / k) * 0.4;
          vB = vB * 0.6 + ((dy * s) / k) * 0.4;
          drag.t = n;
        }
        drag.x = e.clientX;
        drag.y = e.clientY;
      }
      if (!big && !drag && mode !== 'deep') grow(true);
    });
    box.addEventListener('pointerleave', () => {
      if (drag) return;
      mx = my = -1;
      stir();
      grow(false);
    });
    box.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.button) return;
      moved = false;
      if (wide()) {
        drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() };
        vA = vB = 0;
        box.setPointerCapture(e.pointerId);
      }
    });
    const up = () => {
      if (drag && performance.now() - drag.t > 90) vA = vB = 0;
      vA = Math.max(-4, Math.min(4, vA));
      vB = Math.max(-4, Math.min(4, vB));
      drag = null;
    };
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      stir();
      if (moved) {
        moved = false;
        return;
      }
      if (fly) return;
      mx = e.clientX;
      my = e.clientY;
      if (!wide()) {
        big = true;
        document.body.classList.add('lp');
        return;
      }
      [hov, bead, mid] = find();
      if (mid) return turn();
      const b = beads[bead],
        p = list[hov];
      if (!p) {
        if (mode !== 'home') go('home');
        return;
      }
      if (b?.f) {
        say('take');
        return b.f();
      }
      open(hov);
    });
  }
  // through its own heart, to the other side
  function turn(v = !flip) {
    if (turnT >= 0 || v === flip) return;
    turnTo = v;
    turnT = 0;
    hov = bead = -1;
    mid = false;
    say('turn');
    stir();
  }
  // through a ring, to the place behind it. then runs when the user is on the other side
  function through(i, then, s = 0.62, k) {
    if (fly) return then();
    if (calm || !on) return then();
    clearTimeout(gT);
    const small = !wide();
    mx = my = -1;
    name.style.opacity = 0;
    if (small) {
      cur.x = innerWidth / 2;
      cur.y = innerHeight / 2;
      cur.a = goal().a || 60;
    }
    hov = bead = -1;
    mid = false;
    come = 0;
    vis = Math.max(vis, 0.6);
    fly = {
      i,
      t: 0,
      s,
      end() {
        big = false;
        document.body.classList.remove('lp');
        then();
        if (flip)
          setTimeout(() => {
            flip = false;
            list = places;
            rev = 0;
            hov = bead = -1;
            T.forEach((q) => {
              q.w = 0;
              q.e = 0;
            });
            lay();
          }, 80);
      },
    };
    T[i].w = Math.max(T[i].w, 0.8);
    say('fly', k || list[i].k);
    stir();
    if (k) start(k);
  }
  const open = (i) => through(i, () => go(list[i].k), 0.62, list[i].k);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    on = false;
    setTimeout(() => location.reload(), 1500);
  });
  return {
    run,
    set(m, o = {}) {
      if (o.spot) spot = o.spot;
      if (m === mode) return;
      const was = mode;
      mode = m;
      big = false;
      document.body.classList.remove('lp');
      mx = my = -1;
      if (m === 'home' && was === 'off' && !calm && !o.soft) {
        Object.assign(cur, goal());
        come = 1;
        vis = 0;
        thin = 0;
        ox = oy = 0;
      }
      stir();
    },
    spot(s) {
      spot = s;
      stir();
    },
    data(d) {
      DA = d || {};
      lay();
    },
    turn,
    song(S) {
      M0.b = S.b;
      M0.h = S.h;
      M0.k = S.kick || 0;
      M0.hold = S.hold;
      M0.drop = S.drop;
      M0.amt = S.amt;
      M0.rgb = S.rgb;
      const n = list.length;
      for (let i = 0; i < MAXS; i++) {
        let m = 0;
        if (S.on && i < n) {
          const a = Math.floor((i / n) * 46);
          for (let j = a; j < a + 4; j++) m = Math.max(m, S.bins[j] || 0);
          m *= m;
        }
        M0.v[i] += (m - M0.v[i]) * (m > M0.v[i] ? 0.55 : 0.16);
      }
      if (S.amt > 0.05) live = Math.max(live, performance.now() - 1200);
    },
    get music() {
      return M0;
    },
    beat(v) {
      beatTo = Math.max(beatTo, Math.min(1, v));
      if (v > 0.05) live = Math.max(live, performance.now() - 1200);
    },
    // say the name of a place and the user goes there the same way as pressing it. False if there is no such ring in sight
    fly(k, then) {
      const i = list.findIndex((p) => p.k === k);
      if (i < 0 || !on) return false;
      through(i, then || (() => go(k)), mode === 'home' ? 0.62 : 0.5, k);
      return true;
    },
    get flying() {
      return !!fly;
    },
    get state() {
      return {
        mode,
        big,
        flip,
        hov: hov < 0 ? null : list[hov].k,
        bead: bead < 0 ? null : beads[bead].t,
        mid,
        cur: { ...cur },
        list: list.map((p) => p.k),
        beads: bn,
        A,
        Bq,
        D,
        come,
      };
    },
    pose(a, b) {
      A = a;
      Bq = b;
      rev = 1;
    },
    at: (k, h = 0) => {
      const i = list.findIndex((p) => p.k === k);
      return i < 0 ? null : pt(h, i);
    },
    beadAt: (k, j = 0) => {
      const i = list.findIndex((p) => p.k === k),
        b = beads.filter((b) => b.i === i)[j];
      return b ? pt(b.h, i) : null;
    },
    probe(x, y) {
      mx = x;
      my = y;
      stir();
    },
    cap: (v) => (CAP = v),
    stats: () => tg && { w: tg.w, h: tg.h },
  };
}
