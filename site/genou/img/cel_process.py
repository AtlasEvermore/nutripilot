import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
R="/home/claude/adsmedia/site/genou/img/cellsius/"; O="/home/claude/adsmedia/site/genou/img/atlas/"
IF="/usr/share/fonts/opentype/inter/"
def F(w,s): return ImageFont.truetype(IF+f"Inter-{w}.otf",s)
def load(i): return cv2.cvtColor(cv2.imread(R+f"{i:02d}.jpg"),cv2.COLOR_BGR2RGB)
def texfill(a, mask, off=None):
    ys,xs=np.where(mask>0)
    if len(xs)==0: return a
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    dx,dy=off if off else (0,(y1-y0)+10)
    src=np.roll(np.roll(a,-dy,axis=0),-dx,axis=1)
    m=cv2.dilate(mask,np.ones((5,5),np.uint8)); m[:4,:]=0; m[-4:,:]=0; m[:,:4]=0; m[:,-4:]=0
    ys2,xs2=np.where(m>0); x0,x1,y0,y1=xs2.min(),xs2.max(),ys2.min(),ys2.max()
    center=((x0+x1+1)//2,(y0+y1+1)//2)
    return cv2.seamlessClone(src,a,m,center,cv2.NORMAL_CLONE)
def tilefill(a,mask,src):
    base=cv2.inpaint(a,mask,9,cv2.INPAINT_TELEA).astype(np.float32)
    x0,y0,x1,y1=src; p=a[y0:y1,x0:x1].astype(np.float32)
    hp=p-cv2.GaussianBlur(p,(0,0),4)
    H,W=a.shape[:2]; reps=(H//hp.shape[0]+2,W//hp.shape[1]+2,1)
    tile=np.tile(hp,reps)[:H,:W]
    m=cv2.GaussianBlur((mask>0).astype(np.float32),(0,0),3)[...,None]
    return np.clip(base+tile*m,0,255).astype(np.uint8)
def rectfill(a,box,off,poisson=True):
    x0,y0,x1,y1=box; dx,dy=off
    H,W=a.shape[:2]
    if poisson:
        m=np.zeros(a.shape[:2],np.uint8); m[y0:y1,x0:x1]=255
        src=np.roll(np.roll(a,-dy,axis=0),-dx,axis=1)
        return cv2.seamlessClone(src,a,m,((x0+x1)//2,(y0+y1)//2),cv2.NORMAL_CLONE)
    out=a.astype(np.float32); src=np.roll(np.roll(a,-dy,axis=0),-dx,axis=1).astype(np.float32)
    m=np.zeros(a.shape[:2],np.float32); m[y0:y1,x0:x1]=1; m=cv2.GaussianBlur(m,(0,0),6)[...,None]
    # match mean brightness
    tgt=a[max(0,y0-20):y1+20,max(0,x0-20):x1].astype(np.float32).mean((0,1)); sm=src[max(0,y0-20):y1+20,max(0,x0-20):x1].mean((0,1))
    src=src+(tgt-sm)*0.5
    return np.clip(out*(1-m)+src*m,0,255).astype(np.uint8)
def hybfill(a,box,off,lmask=None):
    x0,y0,x1,y1=box; dx,dy=off
    m=np.zeros(a.shape[:2],np.uint8); m[y0:y1,x0:x1]=255
    im_mask = lmask if lmask is not None else m
    base=cv2.inpaint(a,im_mask,15,cv2.INPAINT_TELEA).astype(np.float32)
    lo=cv2.GaussianBlur(base,(0,0),8)
    src=np.roll(np.roll(a,-dy,axis=0),-dx,axis=1).astype(np.float32)
    hp=src-cv2.GaussianBlur(src,(0,0),3)
    f=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),5)[...,None]
    out=a.astype(np.float32)*(1-f)+(lo+hp)*f
    return np.clip(out,0,255).astype(np.uint8)
def hybtile(a,box,src):
    x0,y0,x1,y1=box
    m=np.zeros(a.shape[:2],np.uint8); m[y0:y1,x0:x1]=255
    base=cv2.inpaint(a,m,15,cv2.INPAINT_TELEA).astype(np.float32)
    lo=cv2.GaussianBlur(base,(0,0),8)
    sx0,sy0,sx1,sy1=src; p=a[sy0:sy1,sx0:sx1].astype(np.float32); hp=p-cv2.GaussianBlur(p,(0,0),3)
    H,W=a.shape[:2]; tile=np.tile(hp,(H//hp.shape[0]+2,W//hp.shape[1]+2,1))[:H,:W]
    f=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),5)[...,None]
    return np.clip(a.astype(np.float32)*(1-f)+(lo+tile)*f,0,255).astype(np.uint8)
def logomask(a,box,thr=150,dil=9):
    x0,y0,x1,y1=box
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY).astype(np.int16)
    b=a[...,2].astype(np.int16); r=a[...,0].astype(np.int16)
    m=np.zeros(g.shape,np.uint8)
    sub=((g[y0:y1,x0:x1]<thr)&(b[y0:y1,x0:x1]-r[y0:y1,x0:x1]>8)).astype(np.uint8)*255
    m[y0:y1,x0:x1]=sub
    near=cv2.blur(g.astype(np.uint8),(61,61))>120
    m=(m>0)&near
    m=m.astype(np.uint8)*255
    return cv2.dilate(m,np.ones((dil,dil),np.uint8),iterations=1)
def textclean(a,box,thr=150,bright=True,dil=9):
    x0,y0,x1,y1=box; g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    m=np.zeros(g.shape,np.uint8)
    sub=(g[y0:y1,x0:x1]>thr) if bright else (g[y0:y1,x0:x1]<thr)
    m[y0:y1,x0:x1]=sub.astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((dil,dil),np.uint8),iterations=1)
    return cv2.inpaint(a,m,9,cv2.INPAINT_TELEA)
def save(a,name): Image.fromarray(a).save(O+name,quality=88)

# 01 hero
a=load(1); a=hybfill(a,(605,583,826,690),(0,104))
im=Image.fromarray(a); d=ImageDraw.Draw(im)
box=np.array(im)[880:990,90:900]; 
a2=np.array(im); a2=textclean(a2,(90,890,1120,985),thr=170); im=Image.fromarray(a2); d=ImageDraw.Draw(im)
d.text((96,905),"Le secret d'un sommeil sans douleur",font=F("SemiBold",46),fill=(245,246,250))
save(np.array(im),"01-coussin.jpg")

# 02 sans/avec
a=load(2); a=textclean(a,(55,60,480,140),thr=170); a=textclean(a,(55,660,480,740),thr=170)
im=Image.fromarray(a); d=ImageDraw.Draw(im)
d.text((64,66),"Sans coussin",font=F("Bold",62),fill="white"); d.text((64,664),"Avec le coussin",font=F("Bold",62),fill="white")
save(np.array(im),"02-sans-avec.jpg")

# 03 avant/apres
a=load(3); a=texfill(a,logomask(a,(555,895,705,1000))); save(a,"03-avant-apres.jpg")
# 04 sangle (no brand)
save(load(4),"04-sangle.jpg")
# 05 pour qui
im=Image.open(R+"05.jpg").convert("RGB").resize((1200,1200),Image.LANCZOS); im.save(O+"05-pour-qui.jpg",quality=88)
# 06 matin
a=load(6); a=hybtile(a,(336,898,474,968),(380,975,440,1015)); save(a,"06-matin.jpg")
# 07 comparaison
a=load(7); a=texfill(a,logomask(a,(830,490,1010,590))); a=textclean(a,(660,790,1060,850),thr=170)
im=Image.fromarray(a); d=ImageDraw.Draw(im); d.text((676,796),"Coussin Atlas Evermore",font=F("Bold",40),fill="white"); save(np.array(im),"07-comparaison.jpg")
# 08 respirer
a=load(8); a=rectfill(a,(385,592,594,728),(0,150)); save(a,"08-respirer.jpg")
# 09 entretien
a=load(9); a=tilefill(a,logomask(a,(450,165,675,315),thr=170,dil=13),(330,250,450,330)); save(a,"09-entretien.jpg")
# 13 60 nuits
a=load(13); a=rectfill(a,(1005,480,1200,705),(0,-235),poisson=False); a=textclean(a,(85,755,720,935),thr=170)
im=Image.fromarray(a); d=ImageDraw.Draw(im)
for k,l in enumerate(["Si le coussin genou Atlas Evermore","n'est pas le bon pour vous,","nous vous remboursons","intégralement."]):
    d.text((96,762+k*44),l,font=F("Regular",31),fill=(235,236,242))
save(np.array(im),"13-60-nuits.jpg")
# 14 lifestyle
save(load(14),"14-jambes.jpg")
print("ok")
