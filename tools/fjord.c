// Paints the Northern Lights view: Arctic peaks, skerries and red cabins on a fjord, with their reflections.
// The sky and the open water are left see-through, so the live aurora and its reflection show there.
// gcc -O3 -ffast-math -fopenmp fjord.c -lm -o fjord && ./fjord W SPP > out.rgba   (view 2160 x 930 units, horizon at 330)
// public/themes/art/fjord.webp is this at W = 2700, with the open water made clearer so the lights show in it (alpha below the
// horizon, row 412: under .71 times .35; above it .25 to .96). fjord-ridge.webp is rows 60 to 432 of the same picture, 1500 wide.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{double x,y,z;}V;
static V v(double x,double y,double z){V r={x,y,z};return r;}
static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static V mul(V a,double k){return v(a.x*k,a.y*k,a.z*k);} static V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V nrm(V a){return mul(a,1/sqrt(dot(a,a)));}
static V mix(V a,V b,double t){return add(mul(a,1-t),mul(b,t));}
static double cl(double x){return x<0?0:x>1?1:x;} static double ss(double a,double b,double x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static double hsh(int x,int y){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u;n=(n^(n>>13))*1274126177u;n^=n>>16;return n/4294967296.0;}
static double ns(double x,double y){int ix=floor(x),iy=floor(y);double fx=x-ix,fy=y-iy;fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10);
 double a=hsh(ix,iy),b=hsh(ix+1,iy),c=hsh(ix,iy+1),d=hsh(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;}
static double fbm(double x,double y,int o){double s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(x,y);a*=.5;double X=1.6*x+1.2*y+7.3;y=-1.2*x+1.6*y+3.1;x=X;}return s;}
static double ridged(double x,double y,int o){double s=0,a=.5,w=1;for(int i=0;i<o;i++){double n=1-fabs(2*ns(x,y)-1);n*=n;s+=a*n*w;w=cl(n*1.7);a*=.52;double X=1.62*x+1.18*y+5.1;y=-1.18*x+1.62*y+9.7;x=X;}return s;}
// peaks: x, z, height, radius
static const double PK[][4]={{-3.15,4.6,1.02,1.75},{-2.05,5.2,1.22,1.55},{-1.2,5.9,.86,1.2},{-.62,6.9,.66,1.0},{1.35,6.3,.74,1.0},{1.95,5.1,1.0,1.3},{2.75,5.0,.98,1.5},{3.75,4.6,.9,1.5},
 {-.1,12.2,.72,1.7},{.75,13.2,.95,1.8},{1.9,12.5,.9,2.0},{-1.6,12.5,.9,2.2}};
static double far_h(double x,double z,int o){
  double wx=x+.24*(fbm(x*1.7+3,z*1.7,4)-.5),wz=z+.24*(fbm(x*1.7+31,z*1.7+9,4)-.5),e=0;
  for(int i=0;i<12;i++){double dx=wx-PK[i][0],dz=wz-PK[i][1],d=sqrt(dx*dx+dz*dz)/PK[i][3];if(d<1){double k=1-d;k=PK[i][2]*(.42*k+.58*k*k*k*1.0)*1.05;double m=e>k?e:k,n=e>k?k:e;e=m+n*n*.12;}}
  if(e<=0)return -.02;
  double r=ridged(wx*1.15+2.2,wz*1.15+8.4,o);
  return e*(.42+1.02*r)-.035+.02*(fbm(x*9,z*9,4)-.5);
}
// skerries: x, z, rx, rz, height (km), seed
static const double SK[][6]={{.150,.352,.074,.026,.0060,1},{.262,.385,.075,.035,.0120,2},{-.16,.62,.06,.02,.0045,3},{-.075,.235,.021,.011,.0030,4},{-.104,.215,.009,.006,.0016,5},{-.0405,.094,.0088,.0046,.0019,6},{.047,.120,.0052,.0036,.0012,7},{-.0515,.0885,.0030,.002,.0007,9},{-.30,.42,.08,.03,.0085,10},{.0165,.0565,.0036,.0021,.0008,11}};
#define NS 10
// cabins: x, z, half length, half depth, wall, roof, angle
static const double CB[][7]={{.112,.338,.0050,.0030,.0036,.0030,.30},{.1285,.343,.0043,.0028,.0033,.0029,-.42},{.1480,.337,.0060,.0033,.0040,.0034,.10},{.1720,.342,.0045,.0028,.0034,.0028,-.25},{.1905,.345,.0050,.0031,.0037,.0031,.35}};
#define NC 5
static double near_h(double x,double z,int *cab){
  double h=-.01;*cab=-1;
  for(int i=0;i<NS;i++){double dx=(x-SK[i][0])/SK[i][2],dz=(z-SK[i][1])/SK[i][3],d=dx*dx+dz*dz;if(d>1.7)continue;
    double q=SK[i][2],s=SK[i][5]*17.3,n=fbm(x/q*2.1+s,z/q*3.6+s,6),b=ridged(x/q*2.4+s,z/q*4+s,5);double k=SK[i][4]*(1.25*(1-d)*(.55+.9*n)+.55*(b-.42)*cl(1.7-d));if(i==0)k=.0019*ss(0,.0016,k)+.12*k;if(k>h)h=k;}
  for(int i=0;i<NC;i++){double dx=x-CB[i][0],dz=z-CB[i][1],c=cos(CB[i][6]),s=sin(CB[i][6]),u=dx*c-dz*s,w=dx*s+dz*c;
    double eh=CB[i][3]*1.16;if(fabs(u)<CB[i][2]*1.05&&fabs(w)<eh){double base=.0018,H=base+CB[i][4]+CB[i][5]*(1-fabs(w)/eh);if(H>h){h=H;*cab=i;}}}
  return h;
}
static const V MOON={-.80,.44,-.41};
static int hit(V o,V d,double *T,int *cab,int o1){
  *cab=-1;
  // near water world
  double t0=.03,t1=.75; if(d.y>0&&o.y+t0*d.y>.03)t1=0;
  double pt=t0;int dummy;
  for(double t=t0;t<t1;){ V p=add(o,mul(d,t)); if(p.y<0)break; double st=t*.004+.0002; if(p.y<.0145){int nr=0;for(int i=0;i<NS&&!nr;i++){double dx=(p.x-SK[i][0])/SK[i][2],dz=(p.z-SK[i][1])/SK[i][3];double q=dx*dx+dz*dz;if(q<2.6)nr=1;}
      if(nr){double h=near_h(p.x,p.z,&dummy);if(p.y<h){double a=pt,b=t;for(int k=0;k<9;k++){double m=(a+b)/2;V q=add(o,mul(d,m));if(q.y<near_h(q.x,q.z,cab))b=m;else a=m;}*T=b;V q=add(o,mul(d,b));near_h(q.x,q.z,cab);return 1;}st=fmin(st,fmax(.00025,fabs(p.y-h)*.6+t*.0006));}else st*=2;}
    else if(d.y>=0)break; pt=t;t+=st; }
  pt=2.2;
  for(double t=2.2;t<17;){V p=add(o,mul(d,t));if(p.y<0)return 0;if(p.y>1.75&&d.y>0)return 0;double h=far_h(p.x,p.z,7);if(p.y<h){double a=pt,b=t;for(int k=0;k<8;k++){double m=(a+b)/2;V q=add(o,mul(d,m));if(q.y<far_h(q.x,q.z,o1))b=m;else a=m;}*T=b;return 2;}pt=t;t+=fmax(.006,(p.y-h)*.38);}
  return 0;
}
static V sky(double u){return mix(v(.030,.085,.095),v(.010,.022,.045),cl(u*2.2));}
static V shade(V o,V d,double t,int kind,int cab,int refl){
  V p=add(o,mul(d,t)),n,c;
  if(kind==1){
    int k;double e=cab>=0?.00012:fmax(.00006,t*.0006),h=near_h(p.x,p.z,&k);
    n=nrm(v(near_h(p.x-e,p.z,&k)-near_h(p.x+e,p.z,&k),2*e,near_h(p.x,p.z-e,&k)-near_h(p.x,p.z+e,&k)));(void)h;
    double mo=cl(dot(n,MOON));
    if(cab>=0){
      double cs=cos(CB[cab][6]),sn=sin(CB[cab][6]),dx=p.x-CB[cab][0],dz=p.z-CB[cab][1],u=dx*cs-dz*sn,w=dx*sn+dz*cs,y=p.y-.0018,eh=CB[cab][3]*1.16,rh=CB[cab][4]+CB[cab][5]*(1-fabs(w)/eh);
      if(rh-y<.00055){double lit=w<0?1:.6;c=mul(v(.24,.38,.44),.62*lit+.45*mo);if(rh-y>.00038)c=mul(c,.6);}
      else{ double bd=fabs(sin(u*5200));c=mul(v(.52,.045,.035),.42+.6*mo+.12*bd); if(fabs(fabs(u)-CB[cab][2])<.00055&&fabs(fabs(w)-CB[cab][3])<.0006)c=v(.30,.37,.40);
        int win=0;double L=CB[cab][2];for(int i=-1;i<=1;i++){double q=u-i*L*.62;if(i==0&&cab%2){if(fabs(q)<.0008&&y<.0031){c=v(.30,.36,.38);}continue;}double fx=fabs(q),fy=fabs(y-CB[cab][4]*.52);if(fx<.00098&&fy<.00100){c=v(.62,.62,.58);if(fx<.00072&&fy<.00074&&fx>.0001&&fabs(y-CB[cab][4]*.52-.0002)>.0001){win=1;}}}
        if(win)c=v(3.2,1.75,.55); }
      return c; }
    double sn=ss(.62,.80,n.y+.22*(fbm(p.x*900,p.z*900,3)-.45))*ss(.0003,.0009,p.y+.0005*(fbm(p.x*700,p.z*700,2)-.5));
    double g=fbm(p.x*2600,p.z*2600+p.y*4000,4);
    V rock=mul(v(.050,.066,.080),.35+1.1*g),snow=v(.27,.42,.48);
    c=had(mix(rock,snow,sn),add(mul(v(.80,.95,1.1),.95*mo),add(mul(v(.04,.30,.24),.30+.70*n.y),v(.05,.07,.14))));
    if(p.y<.0007)c=mul(c,.45);
    // window light on the snow in front of the cabins
    for(int i=0;i<NC;i++){double dx=p.x-CB[i][0],dz=p.z-(CB[i][1]-.007),q=(dx*dx+dz*dz)/(.007*.007);c=add(c,mul(had(mix(rock,snow,sn),v(2.6,1.2,.36)),.8*exp(-q)));}
    return c;
  }
  double e=fmax(.0025,t*.0009);
  n=nrm(v(far_h(p.x-e,p.z,9)-far_h(p.x+e,p.z,9),2*e,far_h(p.x,p.z-e,9)-far_h(p.x,p.z+e,9)));
  double E2=.05;V N=nrm(v(far_h(p.x-E2,p.z,5)-far_h(p.x+E2,p.z,5),2*E2,far_h(p.x,p.z-E2,5)-far_h(p.x,p.z+E2,5)));
  double sh=1;if(!refl)for(double s=.02;s<1.2;s*=1.32){V q=add(p,mul(MOON,s));double hh=far_h(q.x,q.z,6);sh=fmin(sh,cl(1+(q.y-hh)/s*9));if(sh<=0)break;}
  double E3=.07,av=(far_h(p.x-E3,p.z,5)+far_h(p.x+E3,p.z,5)+far_h(p.x,p.z-E3,5)+far_h(p.x,p.z+E3,5))/4,ao=cl(.72-(av-p.y)*5.5);
  double sl=n.y*.6+N.y*.4+.16*(fbm(p.x*26,p.z*26+p.y*9,5)-.48),sn=ss(.47,.63,sl);
  double st=fbm(p.x*14,p.y*70+p.z*12,4);
  V rock=mul(v(.060,.078,.098),.45+1.0*st),snow=v(.34,.50,.58);
  double mo=cl(dot(n,MOON))*sh;
  c=had(mix(rock,snow,sn),add(mul(v(.72,.90,1.10),1.25*mo),mul(add(mul(v(.03,.25,.20),.25+.75*n.y),v(.028,.045,.10)),.35+.75*ao)));
  double f=1-exp(-pow(t/10.5,2.0)*1.35),low=exp(-p.y*7.5)*cl((t-1.5)/5);f=cl(f+low*.8);
  return mix(c,v(.022,.085,.098),f*.94);
}
int main(int ac,char**av){
  int W=atoi(av[1]),S=atoi(av[2]);double k=W/2160.0;int H=(int)(930*k);
  unsigned char*im=malloc((size_t)W*H*4);const double F=1400,CH=.02;
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){V C=v(0,0,0);double A=0;
    for(int s=0;s<S*S;s++){double jx=(s%S+hsh(i*7+s,j*3))/S,jy=(s/S+hsh(i*5+3,j*11+s))/S,x=(i+jx)/k-1080,y=330-(j+jy)/k;
      V o=v(0,CH,0),d=nrm(v(x/F,y/F,1)),c;double a=1,t;int cb,h=hit(o,d,&t,&cb,8);
      if(h)c=shade(o,d,t,h,cb,0);
      else if(d.y>=0){c=v(0,0,0);a=0;}
      else{ t=-CH/d.y;V p=add(o,mul(d,t));double q=fmin(1,.16/t),amp=.020*(.35+.65*q);
        double sx=(fbm(p.x*380,p.z*210,3)-.44)*amp*1.1,sz=(fbm(p.x*300+40,p.z*620,3)-.44)*amp*1.6+(hsh(i+s*13,j*7+s)-.5)*.006;
        V n=nrm(v(sx,1,sz)),r=add(d,mul(n,-2*dot(d,n)));if(r.y<.0005)r.y=.0005;r=nrm(r);
        double t2,fr=.30+.62*pow(1-cl(-d.y),6);int c2;p.y=.00002;int h2=hit(p,r,&t2,&c2,7);V deep=v(.006,.020,.030);
        if(h2){c=add(mul(shade(p,r,t2,h2,c2,1),fr),deep);a=.96;}
        else{c=deep;a=1-fr;} }
      C=add(C,mul(c,a));A+=a;}
    C=mul(C,1.0/fmax(A,1e-6));A/=S*S;unsigned char*o=im+4*((size_t)j*W+i);double r[3]={C.x,C.y,C.z};
    for(int q=0;q<3;q++){double g=r[q]*.66;g=g/(1+g*.30);o[q]=255*pow(cl(g),1/2.2);}o[3]=255*cl(A);}
  fwrite(im,1,(size_t)W*H*4,stdout);return 0;}
