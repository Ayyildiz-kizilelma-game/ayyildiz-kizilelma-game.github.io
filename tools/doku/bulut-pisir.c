/* Görsel Paket 3 bulut dokusu (V3.49): 8 kümülüs parçasını 3B yoğunluk hacminden pişirir.
   Her voksele altı yönden (sağ, sol, üst, alt, ön, arka) gelen ışık hesaplanır; oyun güneşin yönüne göre bunları karıştırır.
   gcc -O3 -march=native -ffast-math bulut-pisir.c -o /tmp/bulut -lm && /tmp/bulut /tmp   →  bulut-a.ppm (sağ,sol,üst) bulut-b.ppm (saydamlık,ön,arka) */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define N 256
static float *D,*T;
static inline size_t I(int x,int y,int z){ return ((size_t)z*N+y)*N+x; }
static inline float h3(int x,int y,int z){ unsigned n=x*374761393u+y*668265263u+z*2147483647u*13u+z*1274126177u; n=(n^(n>>13))*1274126177u; n^=n>>16; return (n&0xffffff)/16777215.f; }
static float vn(float x,float y,float z){ int a=floorf(x),b=floorf(y),c=floorf(z); float u=x-a,v=y-b,w=z-c; u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 #define L(p,q,t) ((p)+((q)-(p))*(t))
 return L(L(L(h3(a,b,c),h3(a+1,b,c),u),L(h3(a,b+1,c),h3(a+1,b+1,c),u),v),L(L(h3(a,b,c+1),h3(a+1,b,c+1),u),L(h3(a,b+1,c+1),h3(a+1,b+1,c+1),u),v),w); }
static float wor(float x,float y,float z){ int a=floorf(x),b=floorf(y),c=floorf(z); float m=9; for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ int p=a+i,q=b+j,r=c+k; float dx=p+h3(p,q,r)-x,dy=q+h3(p+57,q,r)-y,dz=r+h3(p,q+91,r)-z; float d=dx*dx+dy*dy+dz*dz; if(d<m)m=d; } return sqrtf(m); }
static float R(int *s){ *s=(*s*16807LL)%2147483647; return *s/2147483647.f; }
int main(int c,char**v){ static unsigned char A[512][1024][3],B[512][1024][3]; D=malloc(sizeof(float)*N*N*N); T=malloc(sizeof(float)*N*N*N*0+sizeof(float)*N*N*N*6);
 for(int s=0;s<8;s++){ int sd=9173*(s+1)+77; int nb=7+(int)(R(&sd)*7); float bx[20],by[20],bz[20],br[20]; float wide=s%4==3?1.15f:0.85f, tall=s%3==0?1.0f:0.7f;
  for(int i=0;i<nb;i++){ float a=R(&sd)*6.283f,q=sqrtf(R(&sd)); bx[i]=cosf(a)*q*0.52f*wide; bz[i]=sinf(a)*q*0.45f; br[i]=0.17f+0.2f*R(&sd)*(1-q*0.5f); by[i]=-0.42f+br[i]*0.55f+R(&sd)*0.55f*tall*(1-q); }
  #pragma omp parallel for
  for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){ float X=((x+.5f)/N*2-1)*0.7f,Y=(y+.5f)/N*0.98f-0.56f,Z=((z+.5f)/N*2-1)*0.7f; float f=-1; for(int i=0;i<nb;i++){ float dx=X-bx[i],dy=(Y-by[i])*1.05f,dz=Z-bz[i]; float g=1-sqrtf(dx*dx+dy*dy+dz*dz)/br[i]; if(g>f)f=g; else f=f+0.05f*fmaxf(0,g+0.2f); }
   if(f<-0.55f){ D[I(x,y,z)]=0; continue; } float o=s*31.7f;
   float w1=1-wor(X*4+o,Y*4,Z*4),w2=1-wor(X*9+o,Y*9,Z*9),w3=1-wor(X*20+o,Y*20,Z*20); float n=vn(X*3+o,Y*3,Z*3);
   float e=f+(w1-0.55f)*0.75f+(w2-0.5f)*0.34f+(w3-0.5f)*0.15f+(n-0.5f)*0.35f; float base=(Y+0.46f+0.05f*(n-0.5f))/0.07f; base=base<0?0:base>1?1:base; float edge=fminf(fminf(0.7f-fabsf(X),0.42f-Y),0.7f-fabsf(Z)); edge=edge/0.07f; edge=edge<0?0:edge>1?1:edge;
   float d=e*3.2f; d=d<0?0:d>1?1:d; D[I(x,y,z)]=d*base*edge; }
  float st=1.4f/N, sy=0.98f/N; float *t[6]; for(int k=0;k<6;k++)t[k]=T+(size_t)k*N*N*N;
  #pragma omp parallel for
  for(int a=0;a<N;a++)for(int b=0;b<N;b++){ float s0=0; for(int i=N-1;i>=0;i--){ t[0][I(i,a,b)]=s0; s0+=D[I(i,a,b)]*st; } s0=0; for(int i=0;i<N;i++){ t[1][I(i,a,b)]=s0; s0+=D[I(i,a,b)]*st; }
   s0=0; for(int i=N-1;i>=0;i--){ t[2][I(a,i,b)]=s0; s0+=D[I(a,i,b)]*sy; } s0=0; for(int i=N-1;i>=0;i--){ t[4][I(a,b,i)]=s0; s0+=D[I(a,b,i)]*st; } s0=0; for(int i=0;i<N;i++){ t[5][I(a,b,i)]=s0; s0+=D[I(a,b,i)]*st; } }
  float K=26; int ox=(s%4)*256,oy=(s/4)*256;
  #pragma omp parallel for
  for(int y=0;y<N;y++)for(int x=0;x<N;x++){ float tr=1,c5[5]={0}; int ch[5]={0,1,2,4,5}; for(int z=N-1;z>=0;z--){ float d=D[I(x,y,z)]; if(d<=0) continue; float a=1-expf(-d*st*K*1.5f); for(int k=0;k<5;k++){ float tau=t[ch[k]][I(x,y,z)]*K; float l=0.55f*expf(-tau)+0.3f*expf(-tau*0.3f)+0.15f*expf(-tau*0.08f); l*=0.55f+0.45f*(1-expf(-tau*2-d*1.5f))*1.15f; c5[k]+=tr*a*l; } tr*=1-a; if(tr<0.004f)break; }
   float al=1-tr; int py=oy+(N-1-y),px=ox+x; float q=al>0.002f?1/al:0; 
   #define U(f) ({float _f=(f);(unsigned char)(255*(_f<0?0:_f>1?1:_f)+.5f);})
   A[py][px][0]=U(c5[0]*q*1.15f);A[py][px][1]=U(c5[1]*q*1.15f);A[py][px][2]=U(c5[2]*q*1.15f); B[py][px][0]=U(al);B[py][px][1]=U(c5[3]*q*1.15f);B[py][px][2]=U(c5[4]*q*1.3f); } }
 for(int k=0;k<2;k++){ char p[200]; sprintf(p,"%s/bulut-%c.ppm",v[1],'a'+k); FILE*f=fopen(p,"wb"); fprintf(f,"P6 1024 512 255\n"); fwrite(k?B:A,1,sizeof A,f); fclose(f);} }
