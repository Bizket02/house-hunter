// paint.js: how the land is coloured and lit. Everything is worked out on the screen; the only pictures are two small blocks of noise made when the game starts.
import * as T from '../gen/three.module.min.js';
import { COMMON, LIT } from '../gen/view.js';
// smooth noise, and the cracks between cells, each kept with its own slope so bumps cost nothing extra
let NZ = null; export function noiseBlocks() { if (NZ) return NZ; const S = 64, C = 16, K = S / C; let s = 99173; const R = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, lat = Float32Array.from({ length: C * C * C }, R), A = new Float32Array(S * S * S), at = (i, j, k) => lat[(k % C) * C * C + (j % C) * C + i % C]; const f = t => t * t * t * (t * (t * 6 - 15) + 10); for (let z = 0, o = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, o++) { const X = x / K, Y = y / K, Z = z / K, i = X | 0, j = Y | 0, k = Z | 0, u = f(X - i), v = f(Y - j), w = f(Z - k), m = (a, b, t) => a + (b - a) * t; A[o] = m(m(m(at(i, j, k), at(i + 1, j, k), u), m(at(i, j + 1, k), at(i + 1, j + 1, k), u), v), m(m(at(i, j, k + 1), at(i + 1, j, k + 1), u), m(at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1), u), v), w); }
  const Q = 11, px = Array.from({ length: Q * Q * Q }, () => [R() * .8 + .1, R() * .8 + .1, R() * .8 + .1]), B = new Float32Array(S * S * S); for (let z = 0, o = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, o++) { const X = x / S * Q, Y = y / S * Q, Z = z / S * Q, i = X | 0, j = Y | 0, k = Z | 0; let a = 9, b = 9; for (let c = k - 1; c <= k + 1; c++) for (let e = j - 1; e <= j + 1; e++) for (let g = i - 1; g <= i + 1; g++) { const p = px[((c + Q) % Q) * Q * Q + ((e + Q) % Q) * Q + (g + Q) % Q], dx = g + p[0] - X, dy = e + p[1] - Y, dz = c + p[2] - Z, d = dx * dx + dy * dy + dz * dz; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const d = Math.sqrt(b) - Math.sqrt(a), t = Math.min(1, d / .3); B[o] = t * t * (3 - 2 * t); }
  const pack = (A, per) => { const D = new Uint8Array(S * S * S * 4), w = v => (v + S) % S, I = (x, y, z) => w(z) * S * S + w(y) * S + w(x); for (let z = 0, o = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, o++) { const g = [A[I(x + 1, y, z)] - A[I(x - 1, y, z)], A[I(x, y + 1, z)] - A[I(x, y - 1, z)], A[I(x, y, z + 1)] - A[I(x, y, z - 1)]]; for (let k = 0; k < 3; k++) D[o * 4 + k] = Math.max(0, Math.min(255, (g[k] * .5 * per / 6 + .5) * 255)); D[o * 4 + 3] = A[o] * 255; } const t = new T.Data3DTexture(D, S, S, S); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.generateMipmaps = true; t.needsUpdate = true; return t; }; return NZ = [pack(A, K), pack(B, S / Q)]; }
export const COM = COMMON.replace('p+n*(.03+.09*(1.-nl))', 'p+n*uBi*(.3+1.*(1.-nl))').replace('uniform vec2 uShS;', 'uniform vec2 uShS; uniform float uBi;') + `
uniform highp sampler3D uNz,uVo; uniform sampler2D uHt,uCo; uniform vec4 uLd; uniform vec4 uHead; uniform vec3 uFw; uniform float uSeaY,uUnd;
const mat3 MA=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6), MB=mat3(.6,0.,.8,.48,.8,-.36,-.64,.6,.48);
vec4 S0(vec3 p,float f){vec4 t=texture(uNz,p*f/16.,-.7);return vec4((t.xyz-.5)*6.*f,t.w);}
vec4 SA(vec3 p,float f){vec4 t=texture(uNz,MA*p*f/16.+.37,-.7);return vec4((t.xyz-.5)*6.*f*MA,t.w);}
vec4 SB(vec3 p,float f){vec4 t=texture(uNz,MB*p*f/16.+.71,-.7);return vec4((t.xyz-.5)*6.*f*MB,t.w);}
vec4 CK(vec3 p,float f){vec4 t=texture(uVo,MB*p*f/11.,-.7);return vec4((t.xyz-.5)*6.*f*MB,t.w);}
uniform vec3 uLp;
vec3 head(vec3 P,vec3 N){vec3 d=uLp-P;float L=dot(d,d)+.01;vec3 v=d/sqrt(L);return uHead.rgb*uHead.w*max(dot(N,v)*.92+.08,0.)/(1.+L*.011)*mix(.2,1.,smoothstep(.6,.96,dot(-v,uFw)));}
`;
const LITW = 'float gSu=1.;' + LIT.replace('shadow(P,Ng,clamp(ng,0.,1.)):0.', 'shadow(P,Ng,clamp(ng,0.,1.))*gSu:0.').replace('return dif+sp+env*Fe*so*(1.-rough*.55);', 'return dif+sp+env*Fe*so*(1.-rough*.55)+alb*head(P,N)+vec3(.5)*F*head(P,N)*(1.-rough)*pow(nv,20.);');
const LOOK = `uniform vec3 wA,wB,wC,wGa,wGb,wMo,wSd,wSo,wSn; uniform vec4 wK1,wK2,wK3,wF;`; // K1 lay fq warp crk, K2 speck vein ice rough, K3 tilt.x tilt.z wet moist, F sand salt paint autumn
export const GROUND_V = `
#ifdef STONE
in vec4 iL,iG; uniform float uSz;
#else
in vec4 a,b,e;
#endif
out vec3 P,N; out vec4 A,B,E;
void main(){
#ifdef STONE
vec4 p=instanceMatrix*vec4(position,1.);P=p.xyz;N=mat3(instanceMatrix)*normal;vec3 n=normalize(N);A=vec4(iL.x*mix(.6,1.,n.y*.5+.5),0.,0.,0.);B=vec4(0.,0.,iL.y,0.);E=vec4(iG.xyz,iL.z);N=n;gl_Position=projectionMatrix*viewMatrix*p;
#else
P=position;N=normal;A=a;B=b;E=e;E.xyz=e.xyz*e.xyz*4.;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
#endif
}`;
export const GROUND_F = COM + LITW + LOOK + `
in vec3 P,N; in vec4 A,B,E; layout(location=0) out vec4 o; uniform float uSnL,uGrn;
void main(){if(P.y<uClip)discard;vec3 Ng=normalize(N);float D=length(uCam-P);
vec4 a=S0(P,.045),b=SA(P,.21),c=SB(P,.9),d=SA(P.zxy,3.7),e=SB(P,15.);float nr=1.-smoothstep(18.,80.,D),nc=1.-smoothstep(5.,22.,D),nf=1.-smoothstep(2.,8.,D);vec4 f1=SA(P,47.);float cw=smoothstep(.22,.78,c.w),dw=smoothstep(.22,.78,d.w),ew=mix(.5,mix(smoothstep(.2,.8,e.w),e.w*.5+f1.w*.5,nf*.6),nc);
// rock: beds of stone, tilted and warped, split by joints
float s=(P.y+dot(P.xz,wK3.xy))*wK1.y+(a.w-.5)*wK1.z*7.+(b.w-.5)*wK1.z*1.4;float l0=floor(s),lf=s-l0,h0=h11(l0+3.),h1=h11(floor(s*3.3)+9.);float fs=fwidth(s);float lay=wK1.x*(1.-smoothstep(.35,1.1,fs)),sub=lay*(1.-smoothstep(.1,.35,fs));
float tn=a.w*.35+b.w*.4+c.w*.25;float bd=mix(h0,h1,.35*step(.001,sub));vec3 rk=mix(wA,wB,smoothstep(.3,.7,mix(tn,bd,lay*.8)));rk=mix(rk,wC,smoothstep(.66,.8,mix(h11(l0*1.7+5.),tn+.12,1.-lay))*.75);
rk=mix(rk,mix(wA,wB,tn),smoothstep(.35,1.1,fs)*wK1.x*.5);rk*=.66+.22*cw+.34*mix(.5,dw,nr)+.24*ew;
float gv=sub*(smoothstep(.12,.0,lf)+.5*smoothstep(.16,.0,fract(s*3.3)));
vec4 k1=CK(P*vec3(1.,.6,1.)+b.xyz*.0+vec3(c.w)*.25,.34),k2=CK(P+vec3(d.w)*.1,1.25);float crk=wK1.w;float ck=mix(1.,k1.w,crk*.8)*mix(1.,k2.w,crk*.5*nr);
vec3 gr=b.xyz*.32+c.xyz*.13*mix(.6,1.,nr)+d.xyz*.03*nr+e.xyz*.0065*nc+f1.xyz*.0016*nf+k1.xyz*.10*crk+k2.xyz*.028*crk*nr;gr*=mix(1.,.45,wK2.z);gr.y+=sub*(smoothstep(.0,.1,lf)*smoothstep(.3,.1,lf))*.8;
rk*=mix(.5,1.,ck)*(1.-.35*gv);if(wK2.x>0.){float sp=e.w;rk=mix(rk,mix(vec3(.07),vec3(.62,.58,.56),step(.5,sp)),wK2.x*smoothstep(.2,.32,abs(sp-.5))*.55*nc);}
if(wK2.y>0.){float v=abs(SB(P+c.xyz*.16,.3).w*.6+b.w*.4-.5);rk=mix(rk,wB*.6,wK2.y*smoothstep(.045,.0,v)*.8);}
if(E.w>.05){float cv=E.w*(1.-wK2.z);vec3 pf=vec3(P.x+c.w*.3,P.y*.12,P.z);vec4 rb=S0(pf,1.7),rc=SA(pf,4.6),pt=CK(P,1.9),p2=CK(P.zxy,5.5);float ws=smoothstep(.96,.5,abs(Ng.y))*cv,rl=abs(rb.w-.5)*2.,r2=abs(rc.w-.5)*2.;rk*=mix(1.,(.38+.72*smoothstep(0.,.42,rl))*(.66+.42*smoothstep(0.,.4,r2)),ws);rk*=mix(1.,(.55+.5*pt.w)*(.75+.28*mix(1.,p2.w,nr)),cv*(1.-ws*.7));
float cal=smoothstep(.52,.72,SA(pf,.5).w)*cv;rk=mix(rk,(vec3(.62,.5,.37)*.6+rk*.6)*(.7+.4*smoothstep(0.,.5,rl)),cal*.65);gr+=(vec3(rb.x,rb.y*.12,rb.z)*sign(rb.w-.5)*.26*smoothstep(.75,.3,rl)+vec3(rc.x,rc.y*.12,rc.z)*sign(rc.w-.5)*.055*smoothstep(.8,.3,r2)*nr)*ws+(pt.xyz*.055+p2.xyz*.014*nr)*(cv-ws*.6);}
// stains run down steep faces, and damp rock grows moss
float st=S0(vec3(P.x*1.,P.y*.09,P.z*1.),.9).w;rk*=mix(1.,.62+.6*st,smoothstep(.6,.1,abs(Ng.y))*.7);
float ms=wK3.w*smoothstep(.5,.78,Ng.y*.45+b.w*.5+d.w*.25)*A.x;rk=mix(rk,wMo*(.6+.7*d.w),ms*.85*(1.-wK2.z));
vec3 al=rk,g=gr;float ro=wK2.w,cav=mix(.75,1.,ck);
// the loose ground: sand, gravel or soil
float wet=B.x;float mx=(b.w-.5)*.5+(d.w-.5)*.35*nr;float ls=smoothstep(.34,.6,A.z+mx),gn=smoothstep(.32,.6,A.y+mx),sn=smoothstep(.36,.56,A.w+mx*.8),tr=smoothstep(.25,.7,B.y+mx*.5);
#ifdef STONE
float upy=smoothstep(.45,.8,N.y+mx*.4);ls=0.;gn=upy*uGrn*A.x*.0;sn=upy*A.x*smoothstep(0.,.5,(P.y-uSnL)/26.);tr=0.;
#endif
float sdy=max(wF.x,smoothstep(uSeaY+4.5,uSeaY+2.5,P.y+b.w*2.));vec3 lo=mix(wSo*(.6+.4*cw+.4*mix(.5,dw,nr)),wSd*(.86+.16*cw+.12*ew),max(sdy,.25+.3*a.w));float peb=smoothstep(.8,1.,CK(P,10.).w)*smoothstep(.45,.75,c.w)*(1.-sdy)*nc;vec3 pc=mix(wA,wB,c.w)*(.75+.5*d.w);lo=mix(lo,pc,peb*.32);
vec3 gl=c.xyz*.05*(1.-sdy)+d.xyz*.022*nr+e.xyz*.005*nc+f1.xyz*.0013*nf;if(wF.x>0.||sdy>.5){float w1=P.x*5.2+P.z*2.6+(b.w*9.+a.w*14.);float rp=cos(w1)*nr*(1.-smoothstep(.5,.9,Ng.y*-1.+1.6));gl+=vec3(.9,0.,.45)*rp*.09*max(wF.x,sdy*.5);lo*=1.+.07*sin(w1)*nr;}
if(wF.y>0.){vec4 hx=CK(vec3(P.x,0.,P.z),.42);float rg=1.-smoothstep(.0,.35,hx.w);lo=mix(wSd*(.93+.1*c.w),wSd*1.08,rg);gl=-hx.xyz*.05;lo*=mix(1.,.93,smoothstep(.3,.9,hx.w)*.4);}
al=mix(al,lo,ls);g=mix(g,gl,ls);ro=mix(ro,.95,ls);cav=mix(cav,1.,ls);
vec3 gc=mix(wGa,wGb,clamp(a.w*.7+c.w*.55-.15+(wF.w>0.?(b.w-.5)*1.6:0.),0.,1.))*(.42+.3*cw+.5*mix(.5,dw,nr)+.5*ew);gc=mix(gc,wSo,smoothstep(.62,.8,b.w*.6+c.w*.4)*.35);al=mix(al,gc,gn);g=mix(g,c.xyz*.07+d.xyz*.05*nr+e.xyz*.01*nc+f1.xyz*.002*nf,gn);ro=mix(ro,.97,gn);
vec3 tc=mix(wSo,wSd,.45)*(.7+.25*cw+.2*mix(.5,dw,nr)+.22*ew);tc=mix(tc,pc,smoothstep(.85,1.,CK(P,12.).w)*smoothstep(.5,.8,b.w*.5+c.w*.5)*nc*.3);al=mix(al,tc,tr*.85*(1.-A.w));g=mix(g,d.xyz*.014*nr+e.xyz*.005*nc+f1.xyz*.0012*nf,tr*.8);
if(wF.z>0.)al=mix(al,rk,wF.z*.5);
float wd=smoothstep(.15,.9,wet)*(1.-sn);al*=mix(1.,wK3.z,wd);ro=mix(ro,mix(.46,.24,ls*.5+E.w*.3),wd);g*=mix(1.,.6,wd);
al=mix(al,wSn*(.9+.14*cw),sn);{float dr=cos(P.x*1.9+P.z*.9+b.w*11.+a.w*16.);g=mix(g,c.xyz*.09+b.xyz*.16+d.xyz*.012*nr+vec3(.8,0.,.4)*dr*.045*nr,sn);}ro=mix(ro,.55,sn);cav=mix(cav,1.,sn);
// ice: blue where it is thick, with cracks deep inside
float ic=max(wK2.z*(1.-sn)*(1.-ls),B.w*(1.-sn*.5));if(ic>0.){vec3 V=normalize(uCam-P);vec4 in1=CK(P-V*.5,.5),in2=CK(P-V*1.2,.23);float dp=.5+.5*b.w;vec3 ib=mix(vec3(.62,.82,.9),vec3(.08,.36,.55),clamp(dp*.55+(1.-Ng.y)*.35,0.,1.));ib+=vec3(.35,.45,.5)*((1.-in1.w)*.35+(1.-in2.w)*.25);al=mix(al,ib,ic*.9);ro=mix(ro,.22,ic*(1.-sn));g=mix(g,b.xyz*.25+c.xyz*.05,ic*.8);if(B.w>.1){float cv=sin(dot(P.xz,vec2(.5,.31))*1.3+b.w*5.);al*=1.-.55*B.w*smoothstep(.8,.97,cv);}}
g-=Ng*dot(g,Ng);vec3 n=normalize(Ng-g);if(dot(n,uCam-P)<0.)n=normalize(mix(n,Ng,.7));
gSu=B.z;vec4 bk=vec4(A.x,E.xyz);vec3 bn=mix(mix(wA,wSd,A.z),wGb,A.y*.6)*uSunC*max(uSun.y,0.)*.085*A.x*(1.1-.6*n.y)*B.z;bk.yzw+=bn+vec3(.0035,.004,.005);
if(ic>0.)bk.yzw+=uAmU*.35*ic*A.x+vec3(.05,.16,.24)*ic*(1.-A.x)*.4;
vec3 cc=lit(al,ro,0.,n,Ng,P,bk,cav);if(sn>.5)cc+=uSunC*step(.9975,h21(floor(P.xz*130.)))*shadow(P,Ng,1.)*B.z*nc*.5;
if(wet>.98){float w=uUnd>.5?1.:.35;float k=pow(max(0.,1.-abs(vn(P.xz*1.5+uTime*.35)-vn(P.xz*1.9-uTime*.3))*1.9),7.);cc+=al*uSunC*k*.5*w*max(Ng.y,0.)*B.z*A.x*max(uSun.y,0.);}
o=vec4(fog(cc,P),1.);}`;
export const WATER_V = `in vec4 wa,wb; out vec3 P; out vec4 Wa,Wb; void main(){P=position;Wa=wa;Wb=wb;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const WATER_F = COM + `in vec3 P; in vec4 Wa,Wb; layout(location=0) out vec4 o; uniform vec3 wShal,wDeep; uniform float wClear,uSeaK;
float wv(vec2 p){vec4 a=texture(uNz,vec3(p*.07,uTime*.021)),b=texture(uNz,vec3(p.yx*.163+.4,uTime*.034+.3));return a.w*.62+b.w*.38;}
vec2 uvL(vec2 p){return (p-uLd.xy)*uLd.z;}
void main(){if(P.y<uClip-.02)discard;vec3 d=uCam-P;float D=length(d);vec3 V=d/D;bool und=V.y<0.;vec2 fl=Wa.yz;float sp=length(fl),kind=Wa.w;vec2 uv=uvL(P.xz);float dep=Wa.x;
if(uSeaK>.5){dep=(uv.x<.004||uv.y<.004||uv.x>.996||uv.y>.996)?40.:P.y-texture(uHt,uv).r;if(dep<-3.)discard;dep=max(dep,0.);}
// ripples, carried along by the current
vec2 g;float foam=0.;float fd=1./(1.+D*.012);if(sp>.05){float t=uTime*.5,p0=fract(t),p1=fract(t+.5);vec2 a=P.xz-fl*p0*2.,b=P.xz-fl*p1*2.+7.;float w=abs(p0*2.-1.);vec3 n0=texture(uNz,vec3(a*.11,.2)).xyz,n1=texture(uNz,vec3(b*.11,.6)).xyz;vec3 m0=texture(uNz,vec3(a*.37,.7)).xyz,m1=texture(uNz,vec3(b*.37,.1)).xyz;vec3 q=mix(n0,n1,w)+mix(m0,m1,w)*.7-.85;g=q.xy*(.25+sp*.55)*fd;float fn=mix(texture(uNz,vec3(a*.29,.3)).w,texture(uNz,vec3(b*.29,.3)).w,w);foam=smoothstep(.62,.9,fn+sp*.19)*smoothstep(.6,1.7,sp);}
else{vec2 e=vec2(.35,0.);float am=uSeaK>.5?1.5:kind>1.5?.16:.34;float a=wv(P.xz),b=wv(P.xz+e.xy),c=wv(P.xz+e.yx);g=vec2(b-a,c-a)*am/.35*.42*fd;if(uSeaK>.5){vec4 s1=texture(uNz,vec3(P.xz*.011+uTime*.004,uTime*.008));g+=(s1.xy-.5)*.5*fd*smoothstep(1.,8.,dep);}}
vec3 n=normalize(vec3(-g.x,1.,-g.y));if(und)n=-n;
vec3 R=reflect(-V,n);if(!und)R.y=abs(R.y)+.01;R=normalize(R);
vec3 rf;float rk=1.;if(kind>1.5&&uSeaK<.5){vec3 R9=reflect(-V,normalize(vec3(-g.x*.25,1.,-g.y*.25)));vec3 rq=P+R9*(4./max(abs(R9.y),.12));float rn=texture(uNz,rq*.06).w*.6+texture(uNz,rq*.21).w*.4;rf=(Wb.yzw*1.1+vec3(.012,.016,.022)+uHead.rgb*uHead.w*.10/(1.+D*.05))*mix(.45,1.25,smoothstep(.3,.75,rn));}else{rf=skyBase(R);float cl=smoothstep(.48,.78,fbm(R.xz/(R.y+.2)*1.5))*uCloud;rf=mix(rf,mix(vec3(1),uGlow,.3)*mix(1.,.5,uDusk),cl*.4);
if(!und){vec3 Rm=reflect(-V,normalize(vec3(-g.x*.22,1.,-g.y*.22)));Rm.y=abs(Rm.y)+.012;float t=1.;for(int i=0;i<15;i++){vec3 q=P+Rm*t;vec2 u=uvL(q.xz);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float h=texture(uHt,u).r;if(q.y<h){vec4 c=texture(uCo,u);vec3 k=c.rgb*c.rgb*(uAmU*.62+uSunC*c.a*.33);rf=mix(rf,fog(k,q),.82);break;}t*=1.42;if(t>420.)break;}}}
float nv=max(dot(n,V),0.);float F=.02+.98*pow(1.-nv,5.);if(und){float c2=1.-1.77*(1.-nv*nv);F=c2<0.?1.:mix(.04,1.,pow(1.-nv,4.));o=vec4(fog(mix(skyBase(normalize(vec3(-V.x,max(-V.y,.05),-V.z)))*.9,uHor*.6,F),P),1.);return;}
F*=mix(1.,.8,smoothstep(60.,600.,D)*uSeaK);float path=dep*(1.+1./max(V.y,.18))*.6;float Tr=exp(-path/wClear);vec3 wc=mix(wShal,wDeep,smoothstep(.0,wClear*2.2,dep));float sh=kind>1.5&&uSeaK<.5?0.:shadow(P,vec3(0,1,0),1.);vec3 lg=uSunC*max(uSun.y,.04)*.30*mix(.35,1.,sh)+uAmU*.62;
if(kind>.5&&kind<1.5){vec3 q=mix(vec3(.05,.45,.55),vec3(.1,.5,.25),Wb.x);vec3 rg=mix(vec3(.75,.3,.05),vec3(.7,.6,.15),smoothstep(.1,.5,dep));wc=mix(rg,q,smoothstep(.35,1.4,dep));Tr=exp(-path/1.4);}
if(kind>1.5&&uSeaK<.5)lg=Wb.yzw*2.+vec3(.02,.026,.032)+uHead.rgb*uHead.w*.22/(1.+D*D*.006);
vec3 H=normalize(V+uSun);float sg=pow(max(dot(n,H),0.),uSeaK>.5?220.:420.)*(1.-uSoft)*sh*(kind>1.5?0.:1.);
if(uSeaK>.5){float w=texture(uNz,vec3(P.xz*.03,uTime*.02)).w,ph=dep*1.15-uTime*.55+w*5.;float br=smoothstep(.55,1.,sin(ph))*smoothstep(3.2,.3,dep)*smoothstep(.0,.15,dep);float tx=texture(uNz,vec3(P.xz*.22,uTime*.05)).w*.6+texture(uNz,vec3(P.xz*.6,uTime*.09)).w*.4;foam=max(foam,smoothstep(.45,.75,tx)*(br+smoothstep(.55,.05,dep+w*.3)*.9));foam=max(foam,smoothstep(.77,.86,tx)*.3*smoothstep(8.,20.,dep));}
else foam=max(foam,smoothstep(.14,.0,dep)*.25*step(.2,sp));
foam=max(foam,Wb.x*step(kind,.5)*smoothstep(.35,.7,texture(uNz,vec3(P.xz*.3,uTime*.3)).w+Wb.x*.3));
vec3 col=wc*lg*(1.-Tr)*(1.-F)+rf*F+uSunC*sg*1.6;float al=1.-Tr*(1.-F);foam=clamp(foam,0.,.92);col=mix(col,vec3(.85,.9,.93)*lg*1.05,foam);al=mix(al,1.,foam);al*=smoothstep(.0,.05,dep+foam*.05);col*=smoothstep(.0,.05,dep+foam*.05);o=vec4(mix(col,fog(col/max(al,.01),P)*al,1.),al);}`;
export const LAVA_F = COM + `in vec3 P; in vec4 Wa,Wb; layout(location=0) out vec4 o; void main(){vec2 f=Wa.yz;float t=uTime*.12,p0=fract(t),p1=fract(t+.5),w=abs(p0*2.-1.);vec2 a=P.xz-f*p0*8.,b=P.xz-f*p1*8.+5.;float k=mix(texture(uVo,vec3(a*.06,.3)).w,texture(uVo,vec3(b*.06,.7)).w,w)*.65+.35*mix(texture(uVo,vec3(a*.19,.1)).w,texture(uVo,vec3(b*.19,.5)).w,w),n=texture(uNz,vec3(P.xz*.12,uTime*.02)).w;float hot=smoothstep(.85,.1,k-n*.35+.12);hot*=.75+.25*sin(uTime*.7+n*12.);vec3 c=mix(vec3(.035,.028,.026)*(uAmU+uSunC*.3),vec3(6.,1.15,.08),hot*hot);c=mix(c,vec3(9.,4.2,.7),pow(hot,7.));o=vec4(fog(c,P),1.);}`;
export const FALL_V = `in vec4 wa,wb; out vec3 P; out vec4 Wa,Wb; uniform float uTime; void main(){P=position;Wa=wa;Wb=wb;P.xz+=vec2(sin(uTime*2.+wa.y*1.7+wa.x*9.),cos(uTime*1.7+wa.y*1.3+wa.x*7.))*.05*min(wa.y,4.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`; // wa: across, metres fallen, sheet, seed; wb.x width
export const FALL_F = COM + `in vec3 P; in vec4 Wa,Wb; layout(location=0) out vec4 o; void main(){float u=(Wa.x-.5)*Wb.x,v=Wa.y,t=uTime,sd=Wa.w+Wa.z*3.7;float tv=sqrt(max(v,.02)*.204)-t;float a=texture(uNz,vec3(u*.075+sd,tv*.55,sd)).w,b=texture(uNz,vec3(u*.21+sd,tv*1.2,sd+.4)).w,c=texture(uNz,vec3(u*.6+sd,tv*2.6,sd+.7)).w;float n=a*.45+b*.35+c*.2;float ed=smoothstep(.0,.16,Wa.x+(a-.5)*.2)*smoothstep(1.,.84,Wa.x+(b-.5)*.2);float br=smoothstep(0.,14.,v);float al=smoothstep(mix(.1,.4,br)+Wa.z*.07,mix(.42,.66,br)+Wa.z*.07,n)*ed;al*=mix(.55,.95,smoothstep(0.,1.5,v));float sh=shadow(P,vec3(0,1,0),1.);vec3 V=normalize(uCam-P);float tr=pow(max(dot(-V,uSun),0.),3.);vec3 lg=uSunC*(.17+.25*tr)*mix(.2,1.,sh)+uAmU*.72;vec3 col=mix(vec3(.45,.62,.68),vec3(.95,.98,1.),smoothstep(.3,.75,n)*mix(.5,1.,smoothstep(0.,3.,v)))*lg;o=vec4(fog(col,P)*al,al*.97);}`;
export const PUFF_V = `in vec4 p0,p1,p2,p3,p4; uniform float uTime; uniform vec3 uCam; uniform vec3 uRt,uUp; out vec2 Q; out vec4 C; out vec3 P; out float R; void main(){float life=p2.z,ph=p2.w,t=fract(uTime/life+ph)*life,k=t/life,on=1.;if(p3.x>0.){float cy=mod(uTime+p1.w,p3.x);float start=cy-t;on=step(0.,start)*step(start,p3.x*p3.y);}vec3 p=p0.xyz+p1.xyz*t;if(p0.w<0.)p.y+=.5*p0.w*t*t;else p+=vec3(sin(t*1.3+ph*40.),0.,cos(t*1.1+ph*30.))*p0.w*k;float s=mix(p2.x,p2.y,sqrt(k));float a=ph*40.+t*.25;vec2 q=position.xy;Q=q;vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*s;P=p+uRt*r.x+uUp*r.y;C=vec4(p4.rgb,p4.a*on*smoothstep(0.,.12,k)*pow(1.-k,1.3));R=ph;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(on<.5)gl_Position=vec4(2.,2.,2.,1.);}`;
export const PUFF_F = COM + `in vec2 Q; in vec4 C; in vec3 P; in float R; layout(location=0) out vec4 o; void main(){float r=length(Q);if(r>1.)discard;float n=texture(uNz,vec3(Q*.1+R*7.,R*3.+uTime*.02)).w*.6+texture(uNz,vec3(Q*.24+R*3.,R+uTime*.03)).w*.4;float a=C.a*smoothstep(1.,.1,r+(n-.5)*.9)*clamp(length(uCam-P)*.5-.4,0.,1.);float sh=shadow(P,vec3(0,1,0),1.);vec3 V=normalize(uCam-P);vec3 c=C.rgb*(uSunC*(.16+.3*pow(max(dot(-V,uSun),0.),4.))*mix(.3,1.,sh)+uAmU*.75);o=vec4(fog(c,P)*a,a);}`;
export const CRYS_V = `in vec4 iL,iG; in vec3 iC; out vec3 P,N,C,O; out vec4 L; void main(){vec4 p=instanceMatrix*vec4(position,1.);P=p.xyz;N=normalize(mat3(instanceMatrix)*normal);O=position;C=iC;L=vec4(iL.xyz,0.);gl_Position=projectionMatrix*viewMatrix*p;}`;
export const CRYS_F = COM + `float h31c(vec3 p){p=fract(p*.1031+.5);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}in vec3 P,N,C,O; in vec4 L; layout(location=0) out vec4 o; void main(){vec3 n=normalize(N),V=normalize(uCam-P);float nv=max(dot(n,V),0.);vec4 a=texture(uVo,(O-V*.12)*.5),b=texture(uNz,(O*2.-V*.3)*.5);float in1=(1.-a.w)*.55+smoothstep(.55,.8,b.w)*.35;float F=.04+.96*pow(1.-nv,5.);vec3 R=reflect(-V,n);vec3 env=L.x>.4?skyBase(normalize(vec3(R.x,abs(R.y),R.z))):C*.25*(.5+.5*R.y)+.02;float sh=shadow(P,n,.6)*L.y;vec3 H=normalize(V+uSun);vec3 c=C*(.18+.5*in1)*(uAmU*L.x*1.2+uSunC*sh*(.12+.3*max(dot(n,uSun),0.)))+C*(.16+.85*in1*in1+.35*pow(1.-nv,2.))*L.w*0.;float fc=.45+.55*h31c(floor(n*3.1+.5));float gl=mix(.3,.14,L.x)*(.12+.8*in1+.5*(1.-nv)*(1.-nv))*fc;c+=mix(C,C*C*1.9,.75)*gl*mix(1.35,.45,clamp(O.y*1.1,0.,1.));c+=env*F*.9+uSunC*sh*pow(max(dot(n,H),0.),180.)*2.;c+=C*head(P,n)*(.35+in1)+head(P,n)*pow(nv,30.)*.8;o=vec4(fog(c,P),1.);}`;
export const BEAM_F = COM + `in vec3 P; in vec4 Wa,Wb; layout(location=0) out vec4 o; void main(){float n=texture(uNz,vec3(P.xz*.13,P.y*.02+uTime*.01)).w*.6+texture(uNz,vec3(P.xz*.5,P.y*.07-uTime*.02)).w*.4;float a=Wa.x*Wa.x*Wa.y*Wa.y*(.3+n)*.055*smoothstep(1.5,7.,length(uCam-P));o=vec4((uSunC*.5+uAmU*.6)*a,0.);}`;
// small living lights on a cave roof, each on its own fine thread
export const WORM_V = `in vec4 wa,wb; uniform vec3 uRt,uUp,uCam; uniform float uTime; out vec2 Q; out vec3 C; void main(){vec3 p=wa.xyz;float d=length(uCam-p);Q=position.xy;float s=wa.w*(1.6+d*.06);vec3 q=p+uRt*position.x*s+uUp*position.y*s;C=wb.rgb*(.72+.28*sin(uTime*(.4+fract(wb.w*7.)*.5)+wb.w*50.))*(1.-smoothstep(45.,80.,d));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
export const WORM_F = `precision highp float; in vec2 Q; in vec3 C; layout(location=0) out vec4 o; void main(){float r=length(Q);if(r>1.)discard;float a=pow(1.-r,3.)*.9+smoothstep(.3,.12,r)*1.6;o=vec4(C*a,0.);}`;
