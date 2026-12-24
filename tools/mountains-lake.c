// The "Mountains at Last Light" view (public/scenes/mountains-lake.js): a range worn down by running water, with a forest
// on its feet, over a still lake that gives it back. The sky and its reflection are left see-through and drawn live.
// gcc -O3 -ffast-math -fopenmp tools/mountains-lake.c -lm -o /tmp/lake && /tmp/lake /tmp/out
// writes dusk.rgba and glow.rgba (3000 x 1312: 2400 x 1050 units at 1.25, horizon 470 units down). glow is the last sun on the snow.
// tools/mountains-lake.py turns them into public/themes/art/mountains-lake-*.webp, with the near pines and the clouds.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define NX 5040
#define NZ 2760
#define U 360.0
#define X0 -7.0
#define Z0 2.0
#define K 2.5            // pixels per unit while drawing; halved at the end
#define W 6000
#define UP 1176          // rows above the horizon (470.4 units)
#define DN 1448          // and below
#define OFF 100        // the far shore lies a little below the horizon
#define F 1400.0
#define CH .052
static float H[NZ][NX],S[NZ][NX],AO[NZ][NX],T[NZ][NX],A[2][NZ][NX][3];
typedef struct{float c[2][3],a,z;}P; static P *im,*rf; static unsigned char *out;
static double cl(double x){return x<0?0:x>1?1:x;} static double ss(double a,double b,double x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static double hsh(int x,int y){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u;n=(n^(n>>13))*1274126177u;n^=n>>16;return n/4294967296.0;}
static double ns(double x,double y){int ix=floor(x),iy=floor(y);double a=x-ix,b=y-iy;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);double p=hsh(ix,iy),q=hsh(ix+1,iy),r=hsh(ix,iy+1),s=hsh(ix+1,iy+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b;}
static double fbm(double x,double y,int o){double s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(x,y);a*=.5;double X=1.6*x+1.2*y+7.3;y=-1.2*x+1.6*y+3.1;x=X;}return s;}
static double ridged(double x,double y,int o){double s=0,a=.5,w=1;for(int i=0;i<o;i++){double n=1-fabs(2*ns(x,y)-1);n*=n;s+=a*n*w;w=cl(n*1.8);a*=.5;double X=1.62*x+1.18*y+5.1;y=-1.18*x+1.62*y+9.7;x=X;}return s;}
// summits: x, z, height, radius, how the ridges are turned
static const double PK[][5]={{.62,5.9,1.60,2.05,.5},{-.25,6.5,1.18,1.3,2.1},{1.55,6.2,1.22,1.4,4.0},{-1.75,5.7,1.18,1.5,1.2},{-2.75,5.3,1.42,1.7,3.3},{-3.9,5.5,1.10,1.5,5.1},{2.75,5.5,1.34,1.6,.9},{3.7,5.1,1.12,1.5,2.7},{4.9,5.6,1.3,1.7,1.9},{-5.2,5.9,1.35,1.8,.2},
 {-1.0,8.0,1.3,1.7,1.0},{.2,8.6,1.2,1.6,3.0},{2.1,8.2,1.25,1.8,5.0},{-2.2,8.3,1.2,1.6,2.2},{4.0,8.4,1.4,1.9,.7},{-4.3,8.3,1.45,1.9,4.4},{6.2,8.0,1.3,1.8,3.1},{-6.2,8.1,1.3,1.8,1.4}};
static double peak(double x,double z,const double*p){double dx=x-p[0],dz=z-p[1],d=sqrt(dx*dx+dz*dz)/p[3],t=atan2(dz,dx),h=p[4];d*=1+cl(d*4)*(.16*cos(3*t+h)+.11*cos(5*t+h*2.3)+.05*cos(9*t+h*4));if(d>1)return 0;double k=1-d;return p[2]*(.60*k+.40*k*k*k);}
static double shore(double x){return 3.0+3.6*(fbm(x*.55+1.7,3.3,3)-.45)+.55*(fbm(x*2.2,9.1,4)-.5);}
static double height(double x,double z){
  double wx=x+.26*(fbm(x*2,z*2,5)-.48),wz=z+.30*(fbm(x*2+31,z*2+9,5)-.48),e=0,s=z-shore(x);
  for(int i=0;i<18;i++){double p=peak(wx,wz,PK[i]),a=e>p?e:p,b=e>p?p:e;e=a+b*b*.12;}
  double r=ridged(wx*1.25+2,wz*1.25+5,8);
  double foot=.40*ss(.30,.66,fbm(wx*.75+11.3,wz*.55+2,5))*ss(0,1.1,s)*(1-ss(1.1,2.8,s));
  double h=e*(.70+.55*r)*ss(.15,1.6,s); h=h>foot?h+foot*.22:foot+h*.22;
  h+=.05*(fbm(x*9,z*9,5)-.48)*ss(.02,.3,h)*(1-ss(.5,.9,h));
  return s<0?-.04*ss(0,.12,-s):h+.035*ss(0,.10,s)*(.4+fbm(x*5,z*5,4))*.8+.012*s;
}
static double rnd(unsigned long long*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (double)(*s>>11)/9007199254740992.0;}
extern int omp_get_thread_num(void);
static void erode(int n){   // drops of water that carry soil downhill
  #pragma omp parallel
  { unsigned long long sd=88172645463325252ULL+omp_get_thread_num()*7919131ULL;
    #pragma omp for schedule(static)
    for(int q=0;q<n;q++){double x=4+rnd(&sd)*(NX-9),z=4+rnd(&sd)*(NZ-9),dx=0,dz=0,v=1,w=1,c=0;
      for(int t=0;t<90;t++){int i=(int)x,j=(int)z;double a=x-i,b=z-j;
        double h0=H[j][i],h1=H[j][i+1],h2=H[j+1][i],h3=H[j+1][i+1],gx=(h1-h0)*(1-b)+(h3-h2)*b,gz=(h2-h0)*(1-a)+(h3-h1)*a,h=h0*(1-a)*(1-b)+h1*a*(1-b)+h2*(1-a)*b+h3*a*b;if(h<.004)break;
        dx=dx*.06-gx*.94;dz=dz*.06-gz*.94;double L=sqrt(dx*dx+dz*dz);if(L<1e-9)break;dx/=L;dz/=L;double X=x+dx,Z=z+dz;if(X<4||Z<4||X>NX-5||Z>NZ-5)break;
        int I=(int)X,J=(int)Z;double A1=X-I,B1=Z-J,nh=H[J][I]*(1-A1)*(1-B1)+H[J][I+1]*A1*(1-B1)+H[J+1][I]*(1-A1)*B1+H[J+1][I+1]*A1*B1,dh=nh-h;
        double cap=fmax(-dh,.00005)*v*w*5;
        if(c>cap||dh>0){double dp=dh>0?fmin(dh,c):(c-cap)*.25;c-=dp;H[j][i]+=dp*(1-a)*(1-b);H[j][i+1]+=dp*a*(1-b);H[j+1][i]+=dp*(1-a)*b;H[j+1][i+1]+=dp*a*b;}
        else{double er=fmin((cap-c)*.28,-dh);c+=er;for(int k=-2;k<=2;k++)for(int l=-2;l<=2;l++){double g=3-sqrt(k*k+l*l);if(g>0)H[j+k][i+l]-=er*g/28.6;}}
        v=sqrt(fmax(0,v*v-dh*60));w*=.985;x=X;z=Z;}}
  }
}
static double smp(float M[NZ][NX],double gx,double gz){if(gx<0)gx=0;if(gz<0)gz=0;if(gx>NX-1.01)gx=NX-1.01;if(gz>NZ-1.01)gz=NZ-1.01;int i=gx,j=gz;double a=gx-i,b=gz-j;return (M[j][i]*(1-a)+M[j][i+1]*a)*(1-b)+(M[j+1][i]*(1-a)+M[j+1][i+1]*a)*b;}
// the air between: how much of it, and its colour, by distance and height
static void air(double z,double y,int m,float*c){static const double lo[2][3]={{.105,.100,.205},{.170,.125,.235}},hi[2][3]={{.135,.120,.245},{.36,.205,.270}};
  double f=1-exp(-pow(z/11.5,2.2)*.95),l=exp(-fmax(0,y)*7.5)*cl((z-3.6)/3.4)*.40;f=1-(1-f)*(1-l);double u=cl(y*.9);for(int q=0;q<3;q++)c[q]+=(lo[m][q]+(hi[m][q]-lo[m][q])*u-c[q])*f;}
static void view(P*b,double ch,int R,int off){   // looks along +z from the lake; b has R rows, row 0 at the horizon, going up
  for(long i=0;i<(long)W*R;i++){b[i].a=0;b[i].z=99;}
  #pragma omp parallel for schedule(dynamic,16)
  for(int i=0;i<W;i++){double sx=((i+.5)/K-1200)/F,top=-1;
    for(int pass=0;pass<2;pass++){   // the range, then the same range turned round and far away
      double z0=pass?11.5:2.05,z1=pass?19:9.62,pz=z0,py=0;
      for(double z=z0;z<z1;){double x=sx*z,gx=((pass?-x*.62+1.1:x)-X0)*U,gz=(pass?(z-11.5)+Z0:z-Z0)*U,h=smp(H,gx,gz);if(pass)h=h*1.05;
        double y=(h-ch)/z*F*K+off;
        if(h<=0&&ch>0){double e=-ch/z*F*K+off;if(e>top)top=e;}   // open water in front of the shore
        if(h>0&&y>top){int r0=(int)floor(top+1),r1=(int)floor(y);if(r0<0)r0=0;for(int r=r0;r<=r1&&r<R;r++){double k=y>py?cl((r-py)/(y-py)):1,zz=pz+(z-pz)*k,xx=sx*zz,g=((pass?-xx*.62+1.1:xx)-X0)*U,e=(pass?(zz-11.5)+Z0:zz-Z0)*U;P*p=b+(long)r*W+i;p->a=1;p->z=zz;int I=g<0?0:g>NX-2?NX-2:g,J=e<0?0:e>NZ-2?NZ-2:e;double a=cl(g-I),bb=cl(e-J),hh=ch+(double)(r-off)/K/F*zz;
              for(int m=0;m<2;m++){for(int q=0;q<3;q++)p->c[m][q]=(A[m][J][I][q]*(1-a)+A[m][J][I+1][q]*a)*(1-bb)+(A[m][J+1][I][q]*(1-a)+A[m][J+1][I+1][q]*a)*bb;air(zz,hh,m,p->c[m]);}}
          top=y;}
        py=y;pz=z;z+=pass?.004:fmax(.0014,z*.00045);}
    }}
}
typedef struct{float x,z,h,s,l;int k;}Tr; static Tr*tr;static int nt;
static int byz(const void*a,const void*b){float d=((Tr*)b)->z-((Tr*)a)->z;return d>0?1:d<0?-1:0;}
static void forest(P*b,double ch,int R,int off){   // firs, far ones first, hidden where the land is in front
  #pragma omp parallel for schedule(static,1)
  for(int th=0;th<48;th++){int x0=th*W/48,x1=(th+1)*W/48;
   for(int n=0;n<nt;n++){Tr*t=tr+n;double s=F*K/t->z,cx=(1200*K)+t->x*s,by=(t->h-ch)*s+off,ht=t->s*s,wd=ht*(.17+.05*hsh(t->k,3));if(cx+wd<x0||cx-wd>x1||by>R)continue;
    int a=(int)fmax(x0,cx-wd-1),e=(int)fmin(x1-1,cx+wd+1),r0=(int)fmax(0,by-ht*.10),r1=(int)fmin(R-1,by+ht);
    float cc[2][3];double tone=.75+.5*hsh(t->k,7);
    for(int r=r0;r<=r1;r++){double v=cl((r-by)/ht),tier=v*(8+5*hsh(t->k,11)),f=tier-floor(tier),w=wd*pow(1-v,.92)*(1.12-.52*f)*(.86+.3*hsh(t->k,(int)tier+20));
      for(int i=a;i<=e;i++){double u=(i+.5-cx)/fmax(.3,w),j=hsh(i*3+t->k,r*7)*.34;double d=(1-fabs(u)-j*.6)*w+.5;double al=cl(d);if(al<=0)continue;P*p=b+(long)r*W+i;if(p->z<t->z-.012)continue;
        double side=cl(.5-.62*u),lit=t->l*side*(.35+.65*v)*(.5+.9*hsh(i,r)),dk=.45+.55*(1-f);
        for(int m=0;m<2;m++){double B[3]={.010,.016,.030},G[2][3]={{.020,.022,.040},{.13,.058,.050}};for(int q=0;q<3;q++)cc[m][q]=B[q]*tone*dk*(1+.5*v)+G[m][q]*lit;air(t->z,t->h+t->s*v,m,cc[m]);}
        for(int m=0;m<2;m++)for(int q=0;q<3;q++)p->c[m][q]=p->a>0?p->c[m][q]+(cc[m][q]-p->c[m][q])*al:cc[m][q];
        p->a=p->a+(1-p->a)*al;if(al>.5)p->z=t->z;}}}}
}
int main(int c,char**v){
  char fn[512];const char*D=c>1?v[1]:".";
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)H[j][i]=height(X0+i/U,Z0+j/U);
  erode(3600000);
  double L[3]={-.86,.25,-.40};{double k=sqrt(L[0]*L[0]+L[1]*L[1]+L[2]*L[2]);for(int i=0;i<3;i++)L[i]/=k;}
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){double h=H[j][i],sh=1,oc=0;
    if(h>0)for(double t=2;t<1500;t*=1.05){double x=i+L[0]*t,z=j+L[2]*t,y=h+L[1]*t/U;if(y>1.9||z<0||x<0)break;double d=(y-H[(int)z][(int)x])*U/t;sh=fmin(sh,cl(.5+d*16));if(sh<=0)break;}
    S[j][i]=sh;for(int k=0;k<8;k++){double g=k*.785;for(int s=0;s<2;s++){int q=s?34:11,x=i+cos(g)*q,z=j+sin(g)*q;if(x<0||z<0||x>=NX||z>=NZ)continue;oc+=cl((H[z][x]-h)*U/q);}}AO[j][i]=1-.75*cl(oc/11);}
  #pragma omp parallel for
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){int a=i<NX-1?i+1:i,b=i?i-1:0,f=j<NZ-1?j+1:j,g=j?j-1:0;double nx=(H[j][b]-H[j][a])*U*.5,nz=(H[g][i]-H[f][i])*U*.5,k=1/sqrt(nx*nx+nz*nz+1),h=H[j][i],ny=k;nx*=k;nz*=k;
    double x=X0+i/U,z=Z0+j/U,n=fbm(x*22,z*22,5),n2=fbm(x*5,z*5,3),sn=ss(.40,.66,h+.30*(n2-.45)+.12*(n-.47))*ss(.42,.62,ny+.34*(n-.47)),tr1=1-ss(.30,.46,h+.22*(n2-.47)+.1*(n-.47));
    T[j][i]=tr1*ss(.45,.62,ny);
    double rk[3]={.17+.20*n,.145+.17*n,.19+.18*n},fo[3]={.030+.03*n,.040+.035*n,.060+.04*n},sw[3]={.86,.88,.96},al[3];
    for(int q=0;q<3;q++){al[q]=rk[q]+(fo[q]-rk[q])*tr1;al[q]+=(sw[q]-al[q])*sn;}
    double sun=cl(nx*L[0]+ny*L[1]+nz*L[2])*S[j][i],face=cl(.5+.5*(nx*-.55+ny*.5+nz*-.66)),am=(.14+.86*face*face)*AO[j][i],hi=ss(.16,.80,h+.10*(n2-.47));
    double sky[2][3]={{.17,.175,.37},{.155,.145,.34}},w[2][3]={{.30,.20,.27},{2.5,.98,.46}};
    for(int m=0;m<2;m++)for(int q=0;q<3;q++)A[m][j][i][q]=al[q]*(sky[m][q]*am+w[m][q]*sun*(m?hi:.5+.5*hi));}
  // plant the trees
  tr=malloc(sizeof(Tr)*400000);unsigned long long sd=977;
  for(int q=0;q<900000&&nt<400000;q++){double z=2.2+rnd(&sd)*4.2,x=(rnd(&sd)-.5)*2*z*.9;if(x<-6.9||x>6.9)continue;double gx=(x-X0)*U,gz=(z-Z0)*U,h=smp(H,gx,gz);if(h<.010)continue;
    double t=smp(T,gx,gz),cl1=fbm(x*3+5,z*3,4);if(rnd(&sd)>t*ss(.34,.48,cl1)*(h<.02?.35:1))continue;
    Tr*o=tr+nt;o->x=x;o->z=z;o->h=h-.002;o->s=(.028+.044*pow(rnd(&sd),1.6))*(1-.45*ss(.18,.42,h))*(z<3?1.12:1);o->l=smp(S,gx,gz)*ss(.02,.30,h);o->k=nt;nt++;}
  qsort(tr,nt,sizeof(Tr),byz);fprintf(stderr,"%d trees\n",nt);
  im=malloc(sizeof(P)*(long)W*(UP+OFF));rf=malloc(sizeof(P)*(long)W*UP);out=malloc((long)W/2*((UP+DN)/2)*4);
  view(im,CH,UP+OFF,OFF);forest(im,CH,UP+OFF,OFF);view(rf,-CH,UP,0);forest(rf,-CH,UP,0);
  const char*nm[2]={"dusk","glow"};
  for(int m=0;m<2;m++){int w=W/2,h=(UP+DN)/2;
    #pragma omp parallel for schedule(dynamic,4)
    for(int r=0;r<h;r++)for(int i=0;i<w;i++){double C[3]={0,0,0},al=0;
      for(int s=0;s<4;s++){int x=i*2+(s&1),y=r*2+(s>>1);
        P*p=im+(long)(UP+OFF-1-y)*W+x;double la=y<UP+OFF?p->a:0;if(y<UP||la>.98){for(int q=0;q<3;q++)C[q]+=p->c[m][q]*p->a;al+=p->a;continue;}
        double d=y-UP+.5,u=d/K;
        // still water: the picture upside down, broken up a little more the nearer it is, with a breeze in a few long streaks
        double wz=CH*F/u,wx=((x+.5)/K-1200)/F*wz,near=cl(u/560),br=ss(.52,.66,fbm(wx*2.2+3,wz*9+1,4))*ss(8,60,u),amp=(.8+u*.030)*(1+2.6*br);
        double a1=(fbm(x*.010/(.4+near),y*.055/(.3+near)+3,4)-.47)*amp*2.6,b1=(fbm(x*.012/(.4+near)+40,y*.075/(.3+near),4)-.47)*amp*7,g[3]={0,0,0},ga=0;
        for(int k=0;k<9;k++){double kk=(k-4)/4.0,yy=d+b1+kk*amp*4.6+(hsh(x*5+k,y)-.5)*amp*.7,xx=x+a1+kk*amp*.4;int I=xx,J=yy;if(I<0)I=0;if(I>W-1)I=W-1;if(J<0)J=0;if(J>=UP)continue;P*p=rf+(long)J*W+I;ga+=p->a/9;for(int q=0;q<3;q++)g[q]+=p->c[m][q]*p->a/9;}
        double fr=.74-.34*near;double deep[3]={.012,.016,.036},a=ga+(1-ga)*(.16+.44*near);
        for(int q=0;q<3;q++)C[q]+=(g[q]*fr+deep[q]*(a-ga*.3))*(1-la)+(la>0?p->c[m][q]*la:0);al+=a+(1-a)*la;}
      unsigned char*o=out+4*((long)r*w+i);for(int q=0;q<3;q++){double g=al>0?C[q]/al:0;g*=1.55;g=g/(1+.34*g);o[q]=255*pow(cl(g),1/2.1)+.5;}o[3]=255*cl(al/4)+.5;}
    snprintf(fn,512,"%s/%s.rgba",D,nm[m]);FILE*f=fopen(fn,"wb");fwrite(out,4,(long)w*h,f);fclose(f);}
  return 0;
}
