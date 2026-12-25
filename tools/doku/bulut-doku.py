"""bulut-pisir.c çıktısını assets/gorsel/bulut-a.webp ve bulut-b.webp yapar (bkz. bulut-pisir.c)."""
import cv2,numpy as np,pathlib
D=str(pathlib.Path(__file__).resolve().parents[2]/'assets'/'gorsel')+'/'
a=cv2.imread('/tmp/bulut-a.ppm');b=cv2.imread('/tmp/bulut-b.ppm'); al=b[:,:,2]
def yay(im,m):   # rengi saydam bölgeye yayar: kenarda koyu halka olmaz
    im=im.astype(np.float32); w=(m>6).astype(np.float32); acc=im*w[...,None]
    g=lambda s:(cv2.GaussianBlur(acc,(0,0),s),cv2.GaussianBlur(w,(0,0),s)[...,None])
    B,W=g(9);B2,W2=g(40); f=np.where(W>.02,B/np.maximum(W,1e-4),B2/np.maximum(W2,1e-4)); return np.clip(np.where(w[...,None]>0,im,f),0,255).astype(np.uint8)
a2=yay(a,al); b2=yay(b,al); b2[:,:,2]=al
cv2.imwrite(D+'bulut-a.webp',a2,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(D+'bulut-b.webp',b2,[cv2.IMWRITE_WEBP_QUALITY,92])
