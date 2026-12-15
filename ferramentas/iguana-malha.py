import numpy as np, json, struct, sys, time
from skimage import measure
import fast_simplification as fs
from scipy.interpolate import RegularGridInterpolator as RGI
t0=time.time()
h=.04
X=np.arange(-6.2,4.75,h,dtype=np.float32);Y=np.arange(-.35,3.95,h,dtype=np.float32);Z=np.arange(-1.75,1.75+h,h,dtype=np.float32)
gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij'); print(gx.shape)
def smin(a,b,k): q=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*q-k*q*(1-q)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(c,r,x=None,y=None,z=None):
    x=gx if x is None else x;y=gy if y is None else y;z=gz if z is None else z
    px=(x-c[0])/r[0];py=(y-c[1])/r[1];pz=(z-c[2])/r[2]; k0=np.sqrt(px*px+py*py+pz*pz); k1=np.sqrt((px/r[0])**2+(py/r[1])**2+(pz/r[2])**2)+1e-6
    return k0*(k0-1)/k1
def cone(a,b,ra,rb,sz=1.):  # capsula conica; sz>1 achata em z
    a=np.array(a,float);b=np.array(b,float);d=b-a; L2=(d*d).sum()
    px=gx-a[0];py=gy-a[1];pz=(gz-a[2]); t=np.clip((px*d[0]+py*d[1]+pz*d[2])/L2,0,1)
    return np.sqrt((px-t*d[0])**2+(py-t*d[1])**2+((pz-t*d[2])*sz)**2).astype(np.float32)-(ra+(rb-ra)*t).astype(np.float32)
# --- linha central
def chain(P,k=.35,sz=1.):
    d=None
    for (a,ra),(b,rb) in zip(P[:-1],P[1:]):
        c=cone(a,b,ra,rb,sz); d=c if d is None else smin(d,c,k)
    return d
corpo=chain([((-1.25,1.12,0),.60),((-.55,1.18,0),.76),((.35,1.22,0),.82),((1.15,1.36,0),.70),((1.85,1.80,0),.56)],.4,1.04)
barriga=ell((.15,.95,0),(1.15,.62,.74)); corpo=smin(corpo,barriga,.3)
TAIL=[((-1.25,1.12,0),.58),((-2.0,.86,0),.46),((-2.8,.58,0),.345),((-3.6,.37,0),.25),((-4.4,.24,0),.17),((-5.2,.15,0),.105),((-5.85,.10,0),.055)]
cauda=chain(TAIL,.03)
# --- cabeca
cran=ell((2.62,2.40,0),(.86,.76,.74)); foc=ell((3.34,2.16,0),(.80,.50,.56)); mand=ell((3.02,1.94,0),(.92,.40,.56))
cab=smin(smin(cran,foc,.42),mand,.25)
boch=np.minimum(ell((2.42,2.02,.50),(.46,.42,.30)),ell((2.42,2.02,-.50),(.46,.42,.30))); cab=smin(cab,boch,.22)
sobr=np.minimum(ell((2.86,2.80,.44),(.46,.24,.26)),ell((2.86,2.80,-.44),(.46,.24,.26))); cab=smin(cab,sobr,.2)
nar=np.minimum(ell((3.92,2.36,.20),(.16,.13,.12)),ell((3.92,2.36,-.20),(.16,.13,.12))); cab=smin(cab,nar,.12)
# orbita
for s in (1,-1): cab=smax(cab,-(np.sqrt((gx-2.93)**2+(gy-2.54)**2+(gz-s*.66)**2)-.33),.08)
# boca: sulco sorridente
ym=2.04+.30*np.clip((3.25-gx)/.9,0,1)**2-.03*np.clip(gx-3.2,0,1)
sulco=np.abs(gy-ym)-.022; sulco=np.maximum(sulco,2.36-gx); sulco=np.maximum(sulco,-(cab+.085)); cab=smax(cab,-sulco,.035)
for s in (1,-1): cab=smax(cab,-(np.sqrt((gx-4.03)**2+(gy-2.39)**2+(gz-s*.235)**2)-.05),.03)
papo=ell((2.50,1.36,0),(.56,.60,.15)); papo=smin(papo,ell((2.86,1.60,0),(.46,.34,.17)),.2)
pontas=None
for (x,y) in ((2.98,1.40),(2.90,1.16),(2.74,.96),(2.52,.83)):
    d=np.array([x-2.45,y-1.45]); d/=np.hypot(*d); c=cone((x,y,0),(x+d[0]*.17,y+d[1]*.17,0),.075,.028,1.2); pontas=c if pontas is None else np.minimum(pontas,c)
# --- crista
sp=[(2.30,3.08),(1.98,2.88),(1.70,2.58),(1.42,2.28),(1.10,2.06),(.76,2.00),(.40,2.01),(.04,1.99),(-.32,1.95),(-.68,1.88),(-1.04,1.74),(-1.38,1.60),(-1.70,1.42),(-2.02,1.27)]
hs=[.40,.58,.66,.64,.60,.55,.50,.46,.42,.38,.33,.28,.23,.18]
crista=None
for (x,y),H in zip(sp,hs):
    a=np.array([x,y-.10]); m=a+np.array([-.16,.62])*H*1.15; e=a+np.array([-.62,1.0])*H*1.2
    c=smin(cone((*a,0),(*m,0),.15*(.6+H*.6),.10*(.6+H*.6),1.9),cone((*m,0),(*e,0),.10*(.6+H*.6),.03,1.7),.08)
    crista=c if crista is None else np.minimum(crista,c)
# --- pernas (lado +z; espelha)
LEGS={'f':dict(q=(1.18,1.06,.52),j=(1.02,.62,1.04),p=(1.42,.17,1.02)),'t':dict(q=(-.92,1.02,.50),j=(-.48,.66,1.12),p=(-1.02,.17,1.06))}
def perna(L,s,rs):
    q,j,p=[np.array(v)*[1,1,s] for v in (L['q'],L['j'],L['p'])]
    d=smin(cone(q,j,rs[0],rs[1]),cone(j,p,rs[1],rs[2]),.12)
    pe=ell(p+[.10,-.03,0],(.25,.14,.20)); d=smin(d,pe,.12)
    for an in (-.62,-.2,.22,.66):
        dr=np.array([np.cos(an),0,np.sin(an)]); a=p+[.08,-.06,0]+dr*.12; b=a+dr*.30+[0,-.02,0]; d=smin(d,cone(a,b,.085,.062),.06)
    return d
pern={}
for n,L in LEGS.items():
    for s in (1,-1): pern[n+('e' if s>0 else 'd')]=perna(L,s,(.34,.235,.165) if n=='f' else (.42,.26,.17))
allp=None
for d in pern.values(): allp=d if allp is None else np.minimum(allp,d)
# --- uniao
tronco=smin(smin(corpo,cauda,.25),cab,.28); tronco=smin(tronco,papo,.14); base=smin(tronco,allp,.16)
cr=np.minimum(crista,pontas); tot=smin(base,cr,.05)
print('sdf',time.time()-t0)
V,F,_,_=measure.marching_cubes(tot,0,spacing=(h,h,h)); V+=[X[0],Y[0],Z[0]]; F=F[:,::-1]
N=int(sys.argv[1]) if len(sys.argv)>1 else 13000
V2,F2=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=N,agg=3); print('tri',len(F),'->',len(F2),'v',len(V2))
# --- normais pelo campo
G=np.gradient(tot,h); pts=V2.astype(np.float64)
def smp(f): return RGI((X,Y,Z),f,bounds_error=False,fill_value=None)(pts)
nm=np.stack([smp(g) for g in G],1); nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
# orientacao das faces coerente com o campo
fn=np.cross(V2[F2[:,1]]-V2[F2[:,0]],V2[F2[:,2]]-V2[F2[:,0]]); flip=(fn*nm[F2[:,0]]).sum(1).mean()<0
if flip: F2=F2[:,::-1]
D={k:smp(v) for k,v in dict(tronco=tronco,cr=cr,base=base,cab=cab,papo=papo,corpo=corpo,cauda=cauda,**pern).items()}
x,y,z=pts.T
# ---------- cores (sRGB)
def hx(s): return np.array([int(s[i:i+2],16) for i in (0,2,4)],float)/255
def mix(a,b,t): t=np.clip(t,0,1)[:,None]; return a*(1-t)+b*t
def ss(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
n=len(pts); dorso=hx('2f5f3b'); lado=hx('649752'); claro=hx('a9c982'); ventre=hx('e6ebc4'); ouro=hx('d9ab57'); ouroc=hx('f0d493'); esc=hx('23502f'); bordo=hx('7a2a2c')
up=nm[:,1]
axis=np.interp(x,[-5.85,-5.2,-4.4,-3.6,-2.8,-2.0,-1.25,-.55,.35,1.15,1.85,2.62,3.4,4.2],[.10,.15,.24,.37,.58,.86,1.12,1.18,1.2,1.36,1.8,2.3,2.15,2.1])
hgt=y-axis
col=mix(np.tile(lado,(n,1)),np.tile(dorso,(n,1)),ss(.12,.62,hgt+up*.16))
col=mix(col,np.tile(claro,(n,1)),ss(-.02,-.34,hgt+up*.12))
col=mix(col,np.tile(ventre,(n,1)),ss(-.28,-.62,hgt+up*.22))
# manchas do dorso
man=np.sin(x*3.1+np.sin(z*3)*.6)*.5+.5; col=mix(col,np.tile(esc,(n,1)),ss(.72,.98,man)*ss(.1,.55,hgt)*.55*(x<1.6)*(x>-1.6))
# aneis da cauda
an=np.sin((x+1.3)*5.6)*.5+.5; col=mix(col,np.tile(esc,(n,1)),ss(.55,.75,an)*(x<-1.55)*ss(-1.5,-2.0,x)*.85)
col=mix(col,np.tile(claro,(n,1)),ss(.45,.2,an)*(x<-1.75)*.55)
# cabeca
H=ss(1.95,2.35,x+ (y-2.1)*.25); hc=mix(np.tile(lado,(n,1)),np.tile(claro,(n,1)),ss(2.45,2.0,y)); hc=mix(hc,np.tile(dorso,(n,1)),ss(2.72,3.1,y)*.8); hc=mix(hc,np.tile(ventre,(n,1)),ss(2.02,1.80,y)*.8)
col=mix(col,hc,H*(D['cab']<.12))
for s in (1,-1):
    de=np.sqrt((x-2.93)**2+(y-2.54)**2+(z-s*.66)**2); col=mix(col,np.tile(esc,(n,1)),ss(.40,.33,de)*.9)
    dj=np.sqrt((x-2.20)**2+(y-1.96)**2)+np.where(z*s>0,0,9); col=mix(col,np.tile(ouroc,(n,1)),ss(.235,.195,dj)*ss(.35,.5,np.abs(z))); col=mix(col,np.tile(esc,(n,1)),ss(.045,.02,np.abs(dj-.25))*.75*ss(.35,.5,np.abs(z)))
bo=np.abs(y-(2.04+.30*np.clip((3.25-x)/.9,0,1)**2-.03*np.clip(x-3.2,0,1))); col=mix(col,np.tile(hx('1c3a24'),(n,1)),ss(.05,.02,bo)*(x>2.34)*(D['cab']<.02)*(D['papo']>.0)*.9)
for s in (1,-1): col=mix(col,np.tile(hx('1c3a24'),(n,1)),ss(.085,.05,np.sqrt((x-4.03)**2+(y-2.39)**2+(z-s*.235)**2)))
pc=mix(np.tile(claro,(n,1)),np.tile(ouro,(n,1)),ss(1.5,.95,y)*.75); col=mix(col,pc,ss(.04,-.02,D['papo']-D['cab']*.0)*(D['papo']<.05)*ss(.0,.08,D['cab']))
# pernas
pl=np.min([D[k] for k in pern],axis=0); lc=mix(np.tile(lado,(n,1)),np.tile(dorso,(n,1)),ss(.35,.05,y)*.9); lc=mix(lc,np.tile(claro,(n,1)),ss(.2,-.6,up)*.5); col=mix(col,lc,ss(.10,.0,pl-np.minimum(D['tronco'],.3)*.0)*ss(.0,.12,D['tronco']))
# crista e pontas
tip=ss(.05,.45,D['base']); cc=mix(np.tile(ouro,(n,1)),np.tile(ouroc,(n,1)),tip); col=mix(col,cc,ss(.05,.0,D['cr'])*ss(.005,.05,D['base']))
col=np.clip(col,0,1)
# ---------- esqueleto
B=[]; 
def bone(nm_,p,par): B.append((nm_,list(map(float,p)),par)); return len(B)-1
b_quad=bone('quadril',(-.9,1.14,0),-1); b_mei=bone('meio',(.1,1.2,0),b_quad); b_omb=bone('ombro',(1.0,1.32,0),b_mei); b_pes=bone('pescoco',(1.75,1.75,0),b_omb); b_cab=bone('cabeca',(2.3,2.1,0),b_pes)
tb=[]; tx=[-1.45,-2.05,-2.65,-3.25,-3.85,-4.45,-5.05]; par=b_quad
for i,xx in enumerate(tx): par=bone('cauda%d'%i,(xx,np.interp(-xx,[1.25,2,2.8,3.6,4.4,5.2,5.85],[1.12,.86,.58,.37,.24,.15,.10]),0),par); tb.append(par)
lb={}
for n_,L in LEGS.items():
    for s,sn in ((1,'e'),(-1,'d')):
        pa=b_omb if n_=='f' else b_quad; m=np.array([1,1,s]); a=bone('coxa_'+n_+sn,np.array(L['q'])*m,pa); b=bone('canela_'+n_+sn,np.array(L['j'])*m,a); c=bone('pe_'+n_+sn,np.array(L['p'])*m,b); lb[n_+sn]=(a,b,c)
nb=len(B); W=np.zeros((n,nb))
# tronco: coordenada ao longo da linha central
s=x.copy(); hd=(D['cab']<.10)|(D['papo']<.06)
order=tb[::-1]+[b_quad,b_mei,b_omb,b_pes,b_cab]; xs=[B[i][1][0] for i in order]
cen=[ (xs[i]+(xs[i+1] if i+1<len(xs) else xs[i]+.8))/2 for i in range(len(xs))]
u=x+np.clip(y-1.7,0,1.2)*.35*(x>1.0) # pescoço inclinado
for i in range(n):
    c=np.interp(u[i],cen,np.arange(len(cen))); a=int(np.floor(c)); f=c-a; f=f*f*(3-2*f); W[i,order[a]]+=1-f
    if f>0: W[i,order[min(a+1,len(order)-1)]]+=f
w_h=ss(.16,.02,np.minimum(D['cab'],D['papo']+.02))*ss(1.85,2.25,x+.25*(y-2)); W*= (1-w_h)[:,None]; W[:,b_cab]+=w_h
for k,(a,b,c) in lb.items():
    L=LEGS[k[0]]; sg=1 if k[1]=='e' else -1; q,j,p=[np.array(L[e])*[1,1,sg] for e in 'qjp']
    w=ss(.10,-.0,D[k])*ss(-.16,.14,D['tronco']); 
    d1=j-q; t1=np.clip(((pts-q)@d1)/(d1@d1),0,1); d2=p-j; t2=np.clip(((pts-j)@d2)/(d2@d2),0,1)
    dd1=np.linalg.norm(pts-(q+t1[:,None]*d1),axis=1); dd2=np.linalg.norm(pts-(j+t2[:,None]*d2),axis=1)
    e=ss(-.12,.12,dd1-dd2+ (t1-.8)*.1); ft=ss(.72,1.0,t2)*(y<.36)
    W*=(1-w)[:,None]; W[:,a]+=w*(1-e); W[:,b]+=w*e*(1-ft); W[:,c]+=w*e*ft
I4=np.argsort(-W,axis=1)[:,:4]; W4=np.take_along_axis(W,I4,1); W4/=W4.sum(1,keepdims=True)
w8=np.round(W4*255).astype(int); w8[:,0]+=255-w8.sum(1)
# ---------- binario: int16 pos, int8 normal, u8 cor, u8 idx, u8 peso, u16 faces
lo=V2.min(0);hi=V2.max(0); q=np.round((V2-lo)/(hi-lo)*65535).astype('<u2')
buf=q.tobytes()+np.round(nm*127).astype('i1').tobytes()+np.round(col*255).astype('u1').tobytes()+I4.astype('u1').tobytes()+w8.astype('u1').tobytes()+F2.astype('<u2').tobytes()
meta=dict(nv=n,nf=len(F2),lo=[round(float(v),4) for v in lo],hi=[round(float(v),4) for v in hi],bones=[[b[0],[round(v,3) for v in b[1]],b[2]] for b in B])
open('ig/iguana.bin','wb').write(buf); json.dump(meta,open('ig/iguana.json','w'),separators=(',',':'))
print('bytes',len(buf),'t',round(time.time()-t0,1),'lo',lo,'hi',hi)
