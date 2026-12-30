import sys; TALL='tall' in sys.argv; sys.argv=['x']
exec(open('obj.py').read().split('# ---------- Hi-Fi Den')[0])
fresh(); S=lib.S; HZ=.60
rs=np.random.RandomState(4)
n,m=760,1300; t=np.linspace(0,1,n); Y=3*(420/3)**t; u=np.linspace(-1,1,m); yy=np.repeat(Y[:,None],m,1); xx=u[None]*yy*.86
from scipy.ndimage import map_coordinates
def fb(x,y,o,seed):
    z=0;w=1
    for k in range(o):
        g=np.random.RandomState(seed+k).rand(256,256); z=z+w*(map_coordinates(g,[np.ravel(y*2**k)%256,np.ravel(x*2**k)%256],order=1,mode='grid-wrap').reshape(x.shape)-.5); w*=.5
    return z
Z=fb(xx*.12,yy*.12,5,1)*.5*np.clip((np.abs(xx)-3.4)/5,0,1); cliff=np.zeros_like(Z)
B=[(-118,250,40,22,44),(-62,190,11,11,37),(-41,205,5,6,31),(120,240,46,24,38),(66,180,12,12,42),(44,215,6,6,30),(-190,330,60,20,56),(210,350,60,20,50),(-22,390,34,14,24),(38,400,40,14,20),(165,170,18,14,30),(-150,150,14,12,20)]
for i,(bx,by,rx,ry,h) in enumerate(B):
    dx,dy=(xx-bx)/rx,(yy-by)/ry; a=np.arctan2(dy,dx); r=np.hypot(dx,dy)*(1+.10*np.sin(a*7+i)+.05*np.sin(a*17+2*i)+.35*fb(xx*.13,yy*.13,4,20+i)+.03*np.sin(a*41))
    top=np.clip((1.04-r)/.10,0,1); lo=np.clip((1.22-r)/.12,0,1); c=h*(.52*np.clip((2.0-r)/1.0,0,1)**1.7*.85+.10*lo+.46*top); c=c*(1+.05*fb(xx*.1,yy*.1,3,60+i)); k=c>Z; Z=np.where(k,c,Z); cliff=np.maximum(cliff,np.clip(c/3,0,1))
strata=.5+.5*np.sin(Z*1.15+1.2*fb(xx*.03,yy*.03,3,90)); st2=.5+.5*np.sin(Z*3.1); n2=fb(xx*.4,yy*.4,4,33)
sand=mix(C('#8a4a34'),C('#d08a5c'),.5+n2); scrub=step(.02,.2,fb(xx*.55,yy*.55,3,50))*np.clip((np.abs(xx)-4)/3,0,1); sand=mix(sand,C('#3f3a2c'),scrub*.55)
rock=mix(mix(C('#8f3320'),C('#e08a55'),strata),C('#6a2418'),st2*.35); col=mix(sand,rock,cliff)
V=np.stack([xx,yy,Z],-1).reshape(-1,3); i=np.arange(n*m).reshape(n,m); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1)
me=bpy.data.meshes.new('r'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype('i')); me.polygons.add(F.size//4); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',[True]*(F.size//4))
a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([np.clip(col,0,1),np.ones((n,m,1))],-1).astype('f').ravel())
def haze(ma,colsock=None,k=.0032):
    N=ma.node_tree.nodes; L=ma.node_tree.links; b=N['Principled BSDF']; o=N['Material Output']; cd=N.new('ShaderNodeCameraData'); mt=N.new('ShaderNodeMath'); mt.operation='MULTIPLY'; mt.inputs[1].default_value=-k; ex=N.new('ShaderNodeMath'); ex.operation='EXPONENT'; em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb('#e8707a'); em.inputs[1].default_value=.62; mx=N.new('ShaderNodeMixShader'); L.new(cd.outputs['View Distance'],mt.inputs[0]); L.new(mt.outputs[0],ex.inputs[0]); L.new(ex.outputs[0],mx.inputs[0]); L.new(em.outputs[0],mx.inputs[1]); L.new(b.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return ma
g=mat('ground','#ffffff',.95); vc=g.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name='c'; g.node_tree.links.new(vc.outputs[0],g.node_tree.nodes['Principled BSDF'].inputs['Base Color']); haze(g); me.materials.append(g); link(bpy.data.objects.new('land',me))
RD=haze(mat('road','#2a2028',.5,bump=.25,scale=9,vary=.18)); LN=haze(mat('line','#f0dcc0',.7,vary=.15,scale=6))
mesh([(-3.7,1,.06),(3.7,1,.06),(3.7,420,.06),(-3.7,420,.06)],[(0,1,2,3)],RD)
for s in (-1,1): mesh([(s*3.3-.07,1,.075),(s*3.3+.07,1,.075),(s*3.3+.07,420,.075),(s*3.3-.07,420,.075)],[(0,1,2,3)],LN)
# joshua trees and brush
JT=haze(mat('jt','#4a3024',.9)); JL=haze(mat('jl','#5d6a35',.8,vary=.3,scale=5)); BR=haze(mat('br','#7a6a3a',.9,vary=.3,scale=4)); R=random.Random(8)
def tuft(p,d,s):
    V=[];F=[]; d=Vector(d).normalized()
    for k in range(46):
        v=(d*R.uniform(.1,1)+Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized()*.9).normalized(); q=v.cross(Vector((R.random(),R.random(),R.random()))).normalized()*s*.055; e=Vector(p)+v*s; b=len(V); V+=[Vector(p)-q,Vector(p)+q,e]; F.append((b,b+1,b+2))
    mesh(V,F,JL)
def tree(x,y,s):
    def br(p,d,l,r,k):
        d=Vector(d).normalized(); pts=[p]; q=Vector(p)
        for i in range(5): d=(d+Vector((R.uniform(-.2,.2),R.uniform(-.2,.2),.09))).normalized(); q=q+d*l/5; pts.append(tuple(q))
        tube(pts,r,JT,rad=[1-.06*i for i in range(6)])
        if k==0: tuft(tuple(q),d,s*.62); return
        for j in range(R.choice([2,2,3])): a=R.uniform(0,TAU); br(tuple(q),(d.x+.95*math.cos(a),d.y+.95*math.sin(a),d.z*.7+.25),l*R.uniform(.55,.8),r*.78,k-1)
    br((x,y,-.1),(R.uniform(-.1,.1),0,1),s*1.6,s*.17,3)
TR=((-9.8,13.5,1.25),(-17,27,1.3),(12.6,19,1.35),(-24,46,1.4),(22,40,1.3),(30,60,1.4),(-13,60,1.2),(-46,80,1.5),(17,78,1.3))
if TALL: TR=((-6.2,18,1.1),(8.6,25,1.2),(-11,34,1.3),(-9,55,1.2),(14.5,47,1.4),(21,70,1.4),(-20,72,1.4))
for x,y,s in TR: tree(x,y,s)
YL=haze(mat('yl','#f0c050',.6,vary=.2,scale=7))
for i in range(40): a=5+i*8; mesh([(-.085,a,.08),(.085,a,.08),(.085,a+3.2,.08),(-.085,a+3.2,.08)],[(0,1,2,3)],YL)
for k in range(420):
    y=4+75*R.random()**1.6; x=R.choice([-1,1])*(4.6+R.random()*y*(.4 if TALL else .8)); s=R.uniform(.18,.42); V=[];F=[]
    for j in range(26):
        a=R.uniform(0,TAU); e=R.uniform(.25,1.2); w=.035*s*3; p=Vector((x,y,0)); v=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))*s*R.uniform(.7,1.2); q=Vector((-math.sin(a),math.cos(a),0))*w; b=len(V); V+=[p-q*.3+v*.1,p+q*.3+v*.1,p+v*.6+q,p+v,p+v*.6-q]; F.append((b,b+1,b+2,b+3,b+4))
    mesh(V,F,BR)
ambient('#8a62a8',.75); sun((.86,.30,.24),'#ff9a52',5.2,2); sun((-.3,-.8,.6),'#c070b0',.5,30)
persp((0,0,2.2),(0,10,2.2),36 if TALL else 62); lib.CAM.data.shift_y=(HZ-.5)*(16/9 if TALL else 9/16)
lib.CAM.rotation_mode='XYZ'; lib.CAM.rotation_euler=(math.pi/2,0,0)
if TALL: render('land-tall',1152,2048,72,True,exp=.1)
else: render('land',2048,1152,72,True,exp=.1)
