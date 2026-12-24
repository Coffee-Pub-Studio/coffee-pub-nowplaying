// The mountains of the Mountains theme: one ring of twelve peaks (the tall ones at 12, 3, 6 and 9 o'clock), worn down by
// running water, then drawn twice: at dusk, and in the last light of the sun (alpenglow). The ring joins up with itself.
// gcc -O3 -ffast-math -fopenmp tools/mountains.c -lm -o /tmp/mountains && /tmp/mountains /tmp/out
// writes dusk.rgba and glow.rgba (6144 x 700, see-through sky), skyline.f32 (6144), height.f32 (6144 x 1280, seen from above).
// tools/mountains.py turns them into public/themes/art/mountains-*.webp.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define NX 6144
#define NZ 1280
#define PH 700
#define U 512.0
static float H[NZ][NX], S[NZ][NX], A[2][NZ][NX][3]; static unsigned char out[PH][NX][4];
static double cl(double x){return x<0?0:x>1?1:x;} static double ss(double a,double b,double x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static double hsh(int x,int y){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u;n=(n^(n>>13))*1274126177u;n^=n>>16;return n/4294967296.0;}
// noise that repeats every 12 units of x (f = whole cells per unit)
static double ns(double x,double y,int f,int seed){x*=f;y*=f;int P=12*f,ix=floor(x),iy=floor(y);double a=x-ix,b=y-iy;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);
 int i0=((ix%P)+P)%P,i1=(i0+1)%P;iy+=seed*977;double p=hsh(i0,iy),q=hsh(i1,iy),r=hsh(i0,iy+1),s=hsh(i1,iy+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b;}
static double fbm(double x,double y,int f,int o,int sd){double s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(x+i*.37,y+i*.71,f,sd+i);a*=.5;f*=2;}return s;}
static double ridged(double x,double y,int f,int o,int sd){double s=0,a=.5,w=1;for(int i=0;i<o;i++){double n=1-fabs(2*ns(x+i*.43,y+i*.19,f,sd+i)-1);n*=n;s+=a*n*w;w=cl(n*1.8);a*=.5;f*=2;}return s;}
static double wrap(double d){d=fmod(d,12);if(d>6)d-=12;if(d<-6)d+=12;return d;}
// one mountain: a sharp cone with ridges running down from the summit
static double peak(double x,double z,double px,double pz,double h,double r,double ph){double dx=wrap(x-px),dz=z-pz,d=sqrt(dx*dx+dz*dz)/r,t=atan2(dz,dx);
 d*=1+cl(d*4)*(.15*cos(3*t+ph)+.10*cos(5*t+ph*2.3)+.05*cos(9*t+ph*4));if(d>1)return 0;double k=1-d;return h*(.62*k+.38*k*k*k);}
static double height(double x,double z){
  double wx=x+.13*(fbm(x,z,4,5,1)-.48),wz=z+.17*(fbm(x,z,4,5,7)-.48),e=0;
  for(int i=0;i<24;i++){int m=i<12;double j=hsh(i,99)-.5,k=hsh(i,55)-.5;
    double p=m?peak(wx,wz,i+j*.05,.92+k*.14,(i%3?.92:1.24)*(1+.08*k),i%3?.78:.95,6*j):peak(wx,wz,i-12+.5+j*.3,1.80+k*.2,.50+.14*j,.85,6*j);
    double a=e>p?e:p,b=e>p?p:e;e=a+b*b*.12;}
  double r=ridged(wx,wz,3,7,20);
  return e*(.74+.50*r)*ss(-.05,.36,z)+.05*fbm(x,z,4,5,40)*ss(0,.5,z)-.03;
}
static double rnd(unsigned long long*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (double)(*s>>11)/9007199254740992.0;}
static void erode(int n){   // drops of water that carry soil downhill
  #pragma omp parallel
  { unsigned long long sd=88172645463325252ULL;
    #ifdef _OPENMP
    extern int omp_get_thread_num(void); sd+=omp_get_thread_num()*7919131ULL;
    #endif
    #pragma omp for schedule(static)
    for(int q=0;q<n;q++){double x=rnd(&sd)*NX,z=3+rnd(&sd)*(NZ-8),dx=0,dz=0,v=1,w=1,c=0;
      for(int t=0;t<90;t++){int i=(int)x,j=(int)z,i1=(i+1)%NX;double a=x-i,b=z-j;if(j<2||j>NZ-4)break;
        double h0=H[j][i],h1=H[j][i1],h2=H[j+1][i],h3=H[j+1][i1],gx=(h1-h0)*(1-b)+(h3-h2)*b,gz=(h2-h0)*(1-a)+(h3-h1)*a,h=h0*(1-a)*(1-b)+h1*a*(1-b)+h2*(1-a)*b+h3*a*b;
        dx=dx*.06-gx*.94;dz=dz*.06-gz*.94;double L=sqrt(dx*dx+dz*dz);if(L<1e-9)break;dx/=L;dz/=L;double X=x+dx,Z=z+dz;X=fmod(X+NX,NX);if(Z<2||Z>NZ-4)break;
        int I=(int)X,J=(int)Z,I1=(I+1)%NX;double A1=X-I,B1=Z-J,nh=H[J][I]*(1-A1)*(1-B1)+H[J][I1]*A1*(1-B1)+H[J+1][I]*(1-A1)*B1+H[J+1][I1]*A1*B1,dh=nh-h;
        double cap=fmax(-dh,.00004)*v*w*5;
        if(c>cap||dh>0){double dp=dh>0?fmin(dh,c):(c-cap)*.25;c-=dp;H[j][i]+=dp*(1-a)*(1-b);H[j][i1]+=dp*a*(1-b);H[j+1][i]+=dp*(1-a)*b;H[j+1][i1]+=dp*a*b;}
        else{double er=fmin((cap-c)*.28,-dh);c+=er;for(int k=-2;k<=2;k++)for(int l=-2;l<=2;l++){double g=3-sqrt(k*k+l*l);if(g<=0)continue;int zz=j+k;if(zz<0||zz>=NZ)continue;H[zz][(i+l+NX)%NX]-=er*g/28.6;}}
        v=sqrt(fmax(0,v*v-dh*60));w*=.985;x=X;z=Z;}}
  }
}
int main(int c,char**v){
  char fn[512];const char*D=c>1?v[1]:".";
  #pragma omp parallel for
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)H[j][i]=height(i/U,j/U);
  erode(2600000);
  double L[3]={-.70,.42,-.58};{double k=sqrt(L[0]*L[0]+L[1]*L[1]+L[2]*L[2]);for(int i=0;i<3;i++)L[i]/=k;}
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){double h=H[j][i],sh=1;   // shadows, soft at the edge
    for(double t=2;t<700;t*=1.045){double x=i+L[0]*t,z=j+L[2]*t,y=h+L[1]*t/U;if(y>1.5||z<0)break;int a=((int)floor(x)%NX+NX)%NX;double d=(y-H[(int)z][a])*U/t;sh=fmin(sh,cl(.5+d*14));if(sh<=0)break;}
    S[j][i]=sh;}
  #pragma omp parallel for
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){
    int a=(i+1)%NX,b=(i+NX-1)%NX,f=j<NZ-1?j+1:j,g=j?j-1:0;double nx=(H[j][b]-H[j][a])*U*.5,nz=(H[g][i]-H[f][i])*U/(f-g),k=1/sqrt(nx*nx+nz*nz+1),h=H[j][i];nx*=k;nz*=k;double ny=k;
    double x=i/U,z=j/U,n=fbm(x,z,24,4,60),sn=ss(.24,.46,h+.18*(n-.47)+.05*(ny-.6))*ss(.27,.46,ny+.34*(n-.47)),tr=(1-ss(.10,.21,h+.12*(n-.47)))*ss(.35,.6,ny);
    double rk[3]={.24+.22*n,.19+.18*n,.25+.19*n},fo[3]={.10+.08*n,.12+.09*n,.17+.09*n},sw[3]={.95,.95,.98},al[3];
    for(int q=0;q<3;q++){al[q]=rk[q]+(fo[q]-rk[q])*tr;al[q]+=(sw[q]-al[q])*sn;}
    double d=cl(nx*L[0]+ny*L[1]+nz*L[2]),sun=d*S[j][i],face=cl(.5+.5*(nx*-.62+ny*.3+nz*-.72)),amb=.22+.78*face*face*face,up=.55+.45*ny,hz=ss(.7,2.4,z)*.55,hi=ss(.02,.34,h);
    double am[3]={.30,.28,.55},w1[3]={.50,.30,.32},w2[3]={2.0,.92,.46},hc[2][3]={{.33,.25,.42},{.62,.36,.44}};
    for(int m=0;m<2;m++)for(int q=0;q<3;q++){double lt=am[q]*amb*up*(m?1.0:1.02)+(m?w2[q]*hi:w1[q]*.9)*sun,o=al[q]*lt;o+=(hc[m][q]*.62-o)*hz;A[m][j][i][q]=o;}
  }
  snprintf(fn,512,"%s/height.f32",D);FILE*F=fopen(fn,"wb");fwrite(H,4,(size_t)NX*NZ,F);fclose(F);
  static float sky[NX];const char*nm[2]={"dusk","glow"};
  for(int m=0;m<2;m++){memset(out,0,sizeof out);
    #pragma omp parallel for
    for(int i=0;i<NX;i++){static __thread double col[PH][4];memset(col,0,sizeof col);double top=0;
      for(int j=0;j<NZ;j++){double y=fmax(0,H[j][i]*.60*U+j*.12);if(y<=top)continue;if(y>PH-1)y=PH-1;
        for(int r=(int)top;r<=(int)y;r++){double k=fmin(y,r+1)-fmax(top,r);if(k<=0)continue;for(int q=0;q<3;q++)col[r][q]+=k*A[m][j][i][q];col[r][3]+=k;}top=y;}
      sky[i]=top;
      for(int r=0;r<PH;r++){double a=col[r][3];if(a<=0)continue;unsigned char*p=out[PH-1-r][i];for(int q=0;q<3;q++){double o=col[r][q]/a;o=o/(1+.28*o)*1.12;p[q]=(unsigned char)(255*pow(cl(o),1/1.9)+.5);}p[3]=(unsigned char)(255*cl(a)+.5);}}
    snprintf(fn,512,"%s/%s.rgba",D,nm[m]);F=fopen(fn,"wb");fwrite(out,4,(size_t)NX*PH,F);fclose(F);}
  snprintf(fn,512,"%s/skyline.f32",D);F=fopen(fn,"wb");fwrite(sky,4,NX,F);fclose(F);return 0;
}
