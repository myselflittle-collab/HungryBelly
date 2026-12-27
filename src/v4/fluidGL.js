// A small GPU fluid solver (stable-fluids method: advection, vorticity, pressure projection)
// tuned for a thick sauce. The "dye" texture holds the sauce colour (rgb) and surface height (a).
const VS = `#version 300 es
in vec2 aPos; out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB; uniform vec2 texel;
void main(){ vUv=aPos*.5+.5; vL=vUv-vec2(texel.x,0.); vR=vUv+vec2(texel.x,0.); vT=vUv+vec2(0.,texel.y); vB=vUv-vec2(0.,texel.y); gl_Position=vec4(aPos,0.,1.); }`
const H = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB; out vec4 o;`
const FS = {
  advect: H + `uniform sampler2D uVel, uSrc; uniform vec2 velTexel; uniform float dt, diss;
    void main(){ vec2 c=vUv-dt*texture(uVel,vUv).xy*velTexel; o=texture(uSrc,c)/(1.+diss*dt); }`,
  splat: H + `uniform sampler2D uTarget; uniform float aspect, radius; uniform vec2 point; uniform vec4 value;
    void main(){ vec2 p=vUv-point; p.x*=aspect; float g=exp(-dot(p,p)/radius); o=texture(uTarget,vUv)+value*g; }`,
  curl: H + `uniform sampler2D uVel;
    void main(){ float L=texture(uVel,vL).y, R=texture(uVel,vR).y, T=texture(uVel,vT).x, B=texture(uVel,vB).x; o=vec4(.5*(R-L-T+B),0.,0.,1.); }`,
  vort: H + `uniform sampler2D uVel, uCurl; uniform float curl, dt;
    void main(){ float L=texture(uCurl,vL).x, R=texture(uCurl,vR).x, T=texture(uCurl,vT).x, B=texture(uCurl,vB).x, C=texture(uCurl,vUv).x;
      vec2 f=.5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f/=length(f)+1e-4; f*=curl*C; f.y*=-1.;
      o=vec4(texture(uVel,vUv).xy+f*dt,0.,1.); }`,
  div: H + `uniform sampler2D uVel;
    void main(){ float L=texture(uVel,vL).x, R=texture(uVel,vR).x, T=texture(uVel,vT).y, B=texture(uVel,vB).y; vec2 C=texture(uVel,vUv).xy;
      if(vL.x<0.) L=-C.x; if(vR.x>1.) R=-C.x; if(vT.y>1.) T=-C.y; if(vB.y<0.) B=-C.y; o=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
  press: H + `uniform sampler2D uP, uDiv;
    void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x, d=texture(uDiv,vUv).x; o=vec4((L+R+B+T-d)*.25,0.,0.,1.); }`,
  grad: H + `uniform sampler2D uP, uVel;
    void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x; o=vec4(texture(uVel,vUv).xy-vec2(R-L,T-B),0.,1.); }`,
  mc: H + `uniform sampler2D uVel, uSrc, uF, uB; uniform vec2 velTexel, dyeTexel; uniform float dt;
    void main(){ vec2 c=vUv-dt*texture(uVel,vUv).xy*velTexel;
      vec2 st=c/dyeTexel-.5, i=floor(st);
      vec4 a=texture(uSrc,(i+vec2(.5,.5))*dyeTexel), b=texture(uSrc,(i+vec2(1.5,.5))*dyeTexel), d=texture(uSrc,(i+vec2(.5,1.5))*dyeTexel), e=texture(uSrc,(i+vec2(1.5,1.5))*dyeTexel);
      vec4 mn=min(min(a,b),min(d,e)), mx=max(max(a,b),max(d,e));
      o=clamp(texture(uF,vUv)+.5*(texture(uSrc,vUv)-texture(uB,vUv)),mn,mx); }`,
  // thick sauce: velocity diffuses into its neighbours (viscosity), so the flow stays broad and heavy
  visc: H + `uniform sampler2D uVel; uniform float k;
    void main(){ vec2 c=texture(uVel,vUv).xy, n=(texture(uVel,vL).xy+texture(uVel,vR).xy+texture(uVel,vT).xy+texture(uVel,vB).xy)*.25; o=vec4(mix(c,n,k),0.,1.); }`,
  orig0: H + `void main(){ o=vec4(vUv,0.,1.); }`,
  // flow back: every bit of sauce travels toward the spot it came from (a reversed smear), only where the sauce is calm
  back: H + `uniform sampler2D uSrc, uOrig, uVel, uBaseM; uniform float k, dt, isOrig, idle;
    void main(){ float s=length(texture(uVel,vUv).xy); float w=(1.-smoothstep(1.5,18.,s))*idle;
      vec2 tx=vec2(dFdx(vUv.x),dFdy(vUv.y))*3.;
      vec2 off=(texture(uOrig,vUv).xy-vUv)*.4+(texture(uOrig,vUv+vec2(tx.x,0.)).xy-vUv-vec2(tx.x,0.)+texture(uOrig,vUv-vec2(tx.x,0.)).xy-vUv+vec2(tx.x,0.)+texture(uOrig,vUv+vec2(0.,tx.y)).xy-vUv-vec2(0.,tx.y)+texture(uOrig,vUv-vec2(0.,tx.y)).xy-vUv+vec2(0.,tx.y))*.15;
      vec2 v=off*k*w; vec4 r=texture(uSrc,vUv-dt*v);
      float home=(1.-smoothstep(.003,.03,length(off)))*w;
      if(isOrig>.5) o=vec4(mix(r.xy,vUv,home*.25+w*.015),0.,1.);
      else { vec4 c=texture(uSrc,vUv); o=vec4(mix(r.rg,texture(uBaseM,vUv).rg,home*.16),c.b,c.a); } }`,
  scale: H + `uniform sampler2D uSrc; uniform float k; void main(){ o=texture(uSrc,vUv)*k; }`,
  // settle: the ketchup surface levels out in place (no reversal); the toppings polish back once home and idle
  mix: H + `uniform sampler2D uDye, uVel, uBaseM; uniform vec2 dyeTexel; uniform float mixK, restore, level, idle, sink; uniform vec4 uL[80]; uniform float uP[80]; uniform int nL;
    void main(){ vec4 c=texture(uDye,vUv); float s=length(texture(uVel,vUv).xy);
      vec4 n=(texture(uDye,vUv+vec2(dyeTexel.x,0.))+texture(uDye,vUv-vec2(dyeTexel.x,0.))+texture(uDye,vUv+vec2(0.,dyeTexel.y))+texture(uDye,vUv-vec2(0.,dyeTexel.y)))*.25;
      c.rg=mix(c.rg,n.rg,clamp((s-60.)*mixK,0.,.18));
      c.b=mix(c.b,n.b,.35)*level;
      vec2 m=texture(uBaseM,vUv).rg;
      if(restore>=1.){ c.rg=m; o=c; return; }
      c.rg=mix(c.rg,m,sink*idle);   // previous version: smooth fade back to the lettering, only once the pointer is still
      o=c; }`,
  render: H + `uniform sampler2D uDye, uBurger, uBaseK, uBaseM; uniform vec4 uL[80]; uniform float uP[80]; uniform int nL; uniform vec2 dyeTexel, res; uniform float t, barH, live, hasB, wash, washAng, film; uniform vec4 bRect; uniform vec3 bun; uniform vec2 shOff;
    float hash(float n){ return fract(sin(n)*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=hash(i.x+i.y*57.), b=hash(i.x+1.+i.y*57.), c=hash(i.x+(i.y+1.)*57.), d=hash(i.x+1.+(i.y+1.)*57.); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
    void main(){
      vec2 px=vec2(vUv.x*res.x,(1.-vUv.y)*res.y);
      float e=barH+9.+4.*sin(px.x*.012+t*.5)+2.5*sin(px.x*.033-t*.35);
      for(int i=0;i<14;i++){ float fi=float(i); float xi=hash(fi*7.13+1.)*res.x, s=20.+hash(fi*3.7+2.)*36.; float A=7.*(.5+.5*sin(t*.33+hash(fi+3.)*6.283)); e+=A*exp(-pow((px.x-xi)/s,2.)); }
      float d=e-px.y;
      if(d<-16.){ o=vec4(0.); return; }
      if(d<0.){ float sh=.26*exp(d/5.5); o=vec4(vec3(.33,.06,.03)*sh,sh); return; }
      vec4 c=texture(uDye,vUv);
      vec3 MAYO=vec3(1.,.968,.918), MUST=vec3(.93,.69,.18);
      vec3 base=texture(uBaseK,vUv).rgb;
      // a letter rising: scaled up out of the sauce with a little overshoot, plus a ripple ring around it
      float ring=0.; vec2 popC=vec2(0.); float popS=1., popA=0., popLift=0.; int ph=-1;
      for(int i=0;i<80;i++){ if(i>=nL) break; float p=uP[i]; if(p<=0.||p>=.999) continue; vec4 r=uL[i]; vec2 ce=(r.xy+r.zw)*.5, hs=(r.zw-r.xy)*.5;
        vec2 dd=(vUv-ce)/max(hs.x,hs.y)*vec2(res.x/res.y,1.); float rad=length(dd*vec2(hs.x/max(hs.x,hs.y),1.));
        ring+=exp(-pow((rad-p*2.4)/.18,2.))*(1.-p)*.9;
        if(vUv.x>r.x-hs.x*.4&&vUv.x<r.z+hs.x*.4&&vUv.y>r.y-hs.y*.4&&vUv.y<r.w+hs.y*.4){ ph=i; popC=ce; float e=1.-p; popS=.25+.75*(1.-pow(e,3.)+.18*sin(p*3.1416)); popA=smoothstep(0.,.35,p); popLift=(1.-p)*.8; } }
      vec2 cm=c.rg;
      if(ph>=0){ vec2 q=popC+(vUv-popC)/max(popS,.05); vec2 bm=texture(uBaseM,q).rg*popA; cm=max(cm,bm); }
      c.rgb=mix(mix(base,MAYO,clamp(cm.x,0.,1.)),MUST,clamp(cm.y,0.,1.));
      #define HT(q) (dot(texture(uDye,q).rgb,vec3(.7,.6,1.)))
      float hL=HT(vUv-vec2(dyeTexel.x,0.)), hR=HT(vUv+vec2(dyeTexel.x,0.)), hT=HT(vUv+vec2(0.,dyeTexel.y)), hB=HT(vUv-vec2(0.,dyeTexel.y));
      if(ph>=0){ vec2 tx=dyeTexel; vec2 q0=popC+(vUv-popC)/max(popS,.05);
        #define PB(o) (texture(uBaseM,q0+(o)/max(popS,.05)).r*popA*(.7+popLift))
        hL=max(hL,PB(-vec2(tx.x,0.))); hR=max(hR,PB(vec2(tx.x,0.))); hT=max(hT,PB(vec2(0.,tx.y))); hB=max(hB,PB(-vec2(0.,tx.y))); }
      vec3 n=vec3((hL-hR)*5.5,(hB-hT)*5.5,1.);
      vec2 q=px*.03+vec2(t*.12,t*.05)*live; n.xy+=(vec2(vn(q)-.5,vn(q+17.3)-.5)*.13+vec2(vn(q*2.3+5.)-.5,vn(q*2.3+9.)-.5)*.05)*(1.-.8*clamp(cm.x,0.,1.));
      float lip=1.-smoothstep(0.,11.,d); n.y-=lip*1.1; n.xy+=vec2(sin(ring*9.),cos(ring*7.))*ring*.35;
      n=normalize(n);
      vec3 L=normalize(vec3(-.35,.6,.72)), Hh=normalize(L+vec3(0.,0.,1.));
      float nh=max(dot(n,Hh),0.);
      float lum=dot(c.rgb,vec3(.3,.59,.11)); vec3 col=c.rgb*(mix(.72,.86,lum)+.26*max(dot(n,L),0.)) + vec3(1.,.96,.92)*(pow(nh,80.)*.6+pow(nh,14.)*.07);
      col*=1.-lip*.2;
      vec3 sauce=col;
      if(hasB>.5){
        vec2 bp=(px-bRect.xy)/bRect.zw;
        // contact shadow of the floating burger, pushed away from the light and toward the lean
        vec2 sq=(bp-vec2(.5)-shOff)/vec2(.47,.47); float sh=smoothstep(1.15,.55,length(sq)); col*=1.-sh*.42;
        // a wet meniscus ring where the sauce meets the burger
        float rq=length(bp-vec2(.5))/.455; col+=vec3(1.,.9,.86)*exp(-pow((rq-1.)/.06,2.))*.18;
        if(bp.x>0.&&bp.x<1.&&bp.y>0.&&bp.y<1.){
          vec4 b=texture(uBurger,vec2(bp.x,1.-bp.y));
          if(b.a>.01){
            vec3 bc=b.rgb/max(b.a,1e-3);
            // sauce washing over the side that dips into it (surf on a shore), leaving a glossy film behind
            vec2 q=bp-bun.xy; float ang=atan(q.y,q.x), rr=length(q)/bun.z;
            float face=pow(max(cos(ang-washAng),0.),1.6);
            float reach=wash*face*(.62+.12*sin(ang*7.+t*3.3)+.08*sin(ang*13.-t*5.1));
            float cover=smoothstep(1.34-reach-.05,1.34-reach,rr)*step(.001,wash);
            float filmR=film*face*(.8+.18*vn(vec2(ang*6.,t*.5)));
            float fl=smoothstep(1.34-filmR-.07,1.34-filmR,rr)*(1.-cover)*.55*step(.001,film);
            float edge=exp(-pow((rr-(1.36-reach))/.03,2.))*step(.02,wash)*face;
            bc=mix(bc,sauce*.95,fl)+vec3(1.,.92,.88)*(fl*pow(max(dot(n,Hh),0.),24.)*.6+edge*.35);
            col=mix(col,mix(bc,sauce,cover),b.a);
          }
        }
      }
      float a=smoothstep(0.,1.3,d);
      o=vec4(col*a,a); }`,
}

export function createFluid(canvas) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null
  gl.getExtension('OES_texture_float_linear')
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const vs = compile(gl.VERTEX_SHADER, VS)
  const P = {}
  for (const k in FS) {
    const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FS[k])); gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p)
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name) }
    P[k] = { p, u }
  }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const tex = (w, h, internal, format, type, data = null) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data); return t
  }
  const fbo = (w, h, internal, format) => { const t = tex(w, h, internal, format, gl.HALF_FLOAT); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h } }
  const dbl = (w, h, i, f) => { let a = fbo(w, h, i, f), b = fbo(w, h, i, f); return { get r() { return a }, get w() { return b }, swap() { [a, b] = [b, a] } } }

  let L = { rects: new Float32Array(320), p: new Float32Array(80).fill(1), n: 0 }
  let S = null, baseK = null, baseM = null, burgerT = null, B = { rect: [0, 0, 0, 0], wash: 0, washAng: 0, film: 0, bun: [0.5, 0.5, 0.34], shOff: [0.03, 0.04] }
  function setup(cssW, cssH, dpr) {
    const W = Math.round(cssW * dpr), Hh = Math.round(cssH * dpr)
    canvas.width = W; canvas.height = Hh
    const sw = Math.max(16, Math.round(cssW / 5)), sh = Math.max(8, Math.round(cssH / 5))
    S = { cssW, cssH, W, H: Hh, sw, sh, vel: dbl(sw, sh, gl.RG16F, gl.RG), press: dbl(sw, sh, gl.R16F, gl.RED), div: fbo(sw, sh, gl.R16F, gl.RED), curl: fbo(sw, sh, gl.R16F, gl.RED), dye: dbl(W, Hh, gl.RGBA16F, gl.RGBA), tmpF: fbo(W, Hh, gl.RGBA16F, gl.RGBA), tmpB: fbo(W, Hh, gl.RGBA16F, gl.RGBA), orig: dbl(W, Hh, gl.RG16F, gl.RG) }
  }
  function setBase(ketchupCanvas, materialCanvas) {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    if (baseK) { gl.deleteTexture(baseK); gl.deleteTexture(baseM) }
    baseK = tex(ketchupCanvas.width, ketchupCanvas.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ketchupCanvas)
    baseM = tex(materialCanvas.width, materialCanvas.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, materialCanvas)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    resetOrig(); clearDye(); mixPass(1, 1, 0)
  }
  function clearDye() { const u = use('scale'); texel(u, S.W, S.H); bindT(u.uSrc, 0, S.dye.r.t); gl.uniform1f(u.k, 0); draw(S.dye.w); S.dye.swap() }
  function resetOrig() { const u = use('orig0'); texel(u, S.W, S.H); draw(S.orig.w); S.orig.swap() }
  function setBurger(cnv, rect) {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    if (!burgerT) burgerT = tex(cnv.width, cnv.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cnv)
    else { gl.bindTexture(gl.TEXTURE_2D, burgerT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cnv) }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    if (rect) B.rect = rect
  }
  const setBurgerState = (s) => Object.assign(B, s)
  const use = (k) => { gl.useProgram(P[k].p); return P[k].u }
  const bindT = (u, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit) }
  const draw = (target) => {
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.f) } else { gl.viewport(0, 0, S.W, S.H); gl.bindFramebuffer(gl.FRAMEBUFFER, null) }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const texel = (u, w, h) => gl.uniform2f(u.texel, 1 / w, 1 / h)
  const letterU = (u) => { gl.uniform4fv(u['uL[0]'], L.rects); gl.uniform1fv(u['uP[0]'], L.p); gl.uniform1i(u.nL, L.n) }
  function setLetters(rects) { L.n = Math.min(80, rects.length); L.rects.fill(0); rects.slice(0, 80).forEach((r, i) => L.rects.set(r, i * 4)); L.p.fill(1) }
  function setLetterP(arr) { L.p.set(arr.slice(0, 80)) }
  function mixPass(restore, idle = 1, level = 1, sink = 1) {
    const u = use('mix'); texel(u, S.W, S.H); letterU(u); gl.uniform1f(u.sink, sink)
    bindT(u.uDye, 0, S.dye.r.t); bindT(u.uVel, 1, S.vel.r.t); bindT(u.uBaseM, 2, baseM)
    gl.uniform2f(u.dyeTexel, 1 / S.W, 1 / S.H); gl.uniform1f(u.mixK, 0.0042); gl.uniform1f(u.restore, restore); gl.uniform1f(u.idle, idle); gl.uniform1f(u.level, level)
    draw(S.dye.w); S.dye.swap()
  }
  function splat(xCss, yCss, dxCss, dyCss, groove) {
    if (!S) return
    const aspect = S.cssW / S.cssH, point = [xCss / S.cssW, 1 - yCss / S.cssH]
    let u = use('splat'); texel(u, S.sw, S.sh)
    bindT(u.uTarget, 0, S.vel.r.t); gl.uniform1f(u.aspect, aspect); gl.uniform2f(u.point, point[0], point[1])
    gl.uniform1f(u.radius, Math.pow(44 / S.cssH, 2)); gl.uniform4f(u.value, dxCss * (S.sw / S.cssW) * 30, -dyCss * (S.sh / S.cssH) * 30, 0, 0)
    draw(S.vel.w); S.vel.swap()
    u = use('splat'); texel(u, S.W, S.H)
    bindT(u.uTarget, 0, S.dye.r.t); gl.uniform1f(u.aspect, aspect); gl.uniform2f(u.point, point[0], point[1])
    gl.uniform1f(u.radius, Math.pow(15 / S.cssH, 2)); gl.uniform4f(u.value, 0, 0, -groove * 1.6, 0)
    draw(S.dye.w); S.dye.swap()
  }
  function step(dt, t, barH, live = 1, idle = 1) {
    if (!S || !baseK) return
    let u = use('curl'); texel(u, S.sw, S.sh); bindT(u.uVel, 0, S.vel.r.t); draw(S.curl)
    u = use('vort'); texel(u, S.sw, S.sh); bindT(u.uVel, 0, S.vel.r.t); bindT(u.uCurl, 1, S.curl.t); gl.uniform1f(u.curl, 0.6); gl.uniform1f(u.dt, dt); draw(S.vel.w); S.vel.swap()
    u = use('visc'); texel(u, S.sw, S.sh); gl.uniform1f(u.k, 0.85)
    for (let i = 0; i < 4; i++) { bindT(u.uVel, 0, S.vel.r.t); draw(S.vel.w); S.vel.swap() }
    u = use('div'); texel(u, S.sw, S.sh); bindT(u.uVel, 0, S.vel.r.t); draw(S.div)
    u = use('scale'); texel(u, S.sw, S.sh); bindT(u.uSrc, 0, S.press.r.t); gl.uniform1f(u.k, 0.6); draw(S.press.w); S.press.swap()
    u = use('press'); texel(u, S.sw, S.sh); bindT(u.uDiv, 1, S.div.t)
    for (let i = 0; i < 18; i++) { bindT(u.uP, 0, S.press.r.t); draw(S.press.w); S.press.swap() }
    u = use('grad'); texel(u, S.sw, S.sh); bindT(u.uP, 0, S.press.r.t); bindT(u.uVel, 1, S.vel.r.t); draw(S.vel.w); S.vel.swap()
    u = use('advect'); texel(u, S.sw, S.sh); gl.uniform2f(u.velTexel, 1 / S.sw, 1 / S.sh); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, 2.6)
    bindT(u.uVel, 0, S.vel.r.t); bindT(u.uSrc, 1, S.vel.r.t); draw(S.vel.w); S.vel.swap()
    u = use('advect'); texel(u, S.W, S.H); gl.uniform2f(u.velTexel, 1 / S.sw, 1 / S.sh); gl.uniform1f(u.diss, 0); bindT(u.uVel, 0, S.vel.r.t)
    gl.uniform1f(u.dt, dt); bindT(u.uSrc, 1, S.dye.r.t); draw(S.tmpF)
    gl.uniform1f(u.dt, -dt); bindT(u.uSrc, 1, S.tmpF.t); draw(S.tmpB)
    u = use('mc'); texel(u, S.W, S.H); gl.uniform2f(u.velTexel, 1 / S.sw, 1 / S.sh); gl.uniform2f(u.dyeTexel, 1 / S.W, 1 / S.H); gl.uniform1f(u.dt, dt)
    bindT(u.uVel, 0, S.vel.r.t); bindT(u.uSrc, 1, S.dye.r.t); bindT(u.uF, 2, S.tmpF.t); bindT(u.uB, 3, S.tmpB.t); draw(S.dye.w); S.dye.swap()
    mixPass(0, idle, Math.exp(-dt * 1.4), 1 - Math.exp(-dt / 0.4))
    u = use('render'); texel(u, S.W, S.H); bindT(u.uDye, 0, S.dye.r.t); bindT(u.uBaseK, 2, baseK); bindT(u.uBaseM, 3, baseM); letterU(u)
    gl.uniform2f(u.dyeTexel, 1 / S.W, 1 / S.H); gl.uniform2f(u.res, S.cssW, S.cssH); gl.uniform1f(u.t, t); gl.uniform1f(u.barH, barH); gl.uniform1f(u.live, live)
    gl.uniform1f(u.hasB, burgerT ? 1 : 0); if (burgerT) bindT(u.uBurger, 1, burgerT)
    gl.uniform4f(u.bRect, ...B.rect); gl.uniform1f(u.wash, B.wash); gl.uniform1f(u.washAng, B.washAng); gl.uniform1f(u.film, B.film); gl.uniform3f(u.bun, ...B.bun); gl.uniform2f(u.shOff, ...B.shOff)
    draw(null)
  }
  return { setup, setBase, splat, step, setBurger, setBurgerState, setLetters, setLetterP }
}
