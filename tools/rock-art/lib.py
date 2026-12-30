import bpy, math, json, random, os
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
TAU=math.tau; OUT=os.path.abspath(os.environ.get('O','out')); os.makedirs(OUT,exist_ok=True)
def srgb(h,k=1):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [k*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c]+[1]
S=COL=None
def fresh():
    global S,COL
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; COL=S.collection; S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True
def link(o): COL.objects.link(o); return o
def mat(name,col,rough=.5,metal=0,emit=0,bump=0,scale=9,stretch=(1,1,1),vary=.0,col2=None,coat=0,trans=0,obj=False,sss=0,contrast=.2,aniso=0,dist=.03):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Base Color'].default_value=srgb(col)
    if emit: b.inputs['Emission Color'].default_value=srgb(col); b.inputs['Emission Strength'].default_value=emit
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.3,.15,.08)
    if bump or vary or col2:
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=8; nz.inputs['Roughness'].default_value=.62
        g=N.new('ShaderNodeNewGeometry'); L.new(tc.outputs['Object'] if obj else g.outputs['Position'],mp.inputs[0]); L.new(mp.outputs[0],nz.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.5-contrast; e[1].position=.5+contrast
        a=srgb(col); c2=srgb(col2) if col2 else [min(1,x*(1+vary)) for x in a[:3]]+[1]; c1=a if col2 else [x*(1-vary) for x in a[:3]]+[1]; e[0].color=c1; e[1].color=c2; L.new(nz.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
        if bump: bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=dist; L.new(nz.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def mesh(V,F,m,smooth=False,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1)):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]); me.materials.append(m); me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons)); me.update()
    o=link(bpy.data.objects.new('o',me)); o.location=loc; o.rotation_euler=rot; o.scale=sc; return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.03,seg=3):
    V=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; o=mesh(V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.harden_normals=False
    return o
def lathe(P,m,loc=(0,0,0),rot=(0,0,0),n=64,sc=1,rf=None,smooth=True):
    a=[TAU*i/n for i in range(n)]; V=[((r*(rf(t,z) if rf else 1))*math.cos(t),(r*(rf(t,z) if rf else 1))*math.sin(t),z) for r,z in P for t in a]; F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)]
    o=mesh(V,F,m,smooth,loc,rot,(sc,)*3)
    if smooth: e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.6
    return o
def tube(pts,r,m,closed=False,rad=None):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=closed; s.use_smooth=True
    for i,(p,q) in enumerate(zip(s.points,pts)):
        p.co=(*map(float,q),1)
        if rad is not None: p.radius=float(rad[i])
    c.use_fill_caps=True; c.materials.append(m); return link(bpy.data.objects.new('t',c))
def pt(loc,col,e,r=.1): l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=srgb(col)[:3]; l.shadow_soft_size=r; o=link(bpy.data.objects.new('p',l)); o.location=loc; return o
def area(loc,to,size,col,e,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=srgb(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(loc)-Vector(to)).to_track_quat('Z','Y'); return o
def spot(loc,to,col,e,ang=30,blend=.5,r=.1):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.color=srgb(col)[:3]; l.spot_size=math.radians(ang); l.spot_blend=blend; l.shadow_soft_size=r; o=link(bpy.data.objects.new('s',l)); o.location=loc; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(loc)-Vector(to)).to_track_quat('Z','Y'); return o
def ambient(col,k): b=S.world.node_tree.nodes['Background']; b.inputs[0].default_value=srgb(col); b.inputs[1].default_value=k
def gradworld(stops,k=1):   # reflections for top-down objects: colour by direction Y
    nt=S.world.node_tree; n=nt.nodes; n.clear(); tc,sep,mr,ramp,bg,out=[n.new('ShaderNode'+x) for x in ('TexCoord','SeparateXYZ','MapRange','ValToRGB','Background','OutputWorld')]; mr.inputs['From Min'].default_value=-1; L=nt.links
    L.new(tc.outputs['Generated'],sep.inputs[0]); L.new(sep.outputs['Y'],mr.inputs['Value']); L.new(mr.outputs[0],ramp.inputs[0]); L.new(ramp.outputs[0],bg.inputs[0]); L.new(bg.outputs[0],out.inputs[0]); r=ramp.color_ramp
    while len(r.elements)<len(stops): r.elements.new(.5)
    for e,(p,c) in zip(r.elements,stops): e.position=p; e.color=srgb(c)
    bg.inputs[1].default_value=k
CAM=None
def persp(loc,to,fov):
    global CAM
    cam=bpy.data.cameras.new('c'); CAM=link(bpy.data.objects.new('c',cam)); S.camera=CAM; CAM.location=loc; CAM.rotation_mode='QUATERNION'; CAM.rotation_quaternion=(Vector(loc)-Vector(to)).to_track_quat('Z','Y'); cam.sensor_fit='HORIZONTAL'; cam.angle=math.radians(fov); cam.clip_end=500
def ortho(w):
    global CAM
    cam=bpy.data.cameras.new('c'); CAM=link(bpy.data.objects.new('c',cam)); S.camera=CAM; cam.type='ORTHO'; cam.sensor_fit='HORIZONTAL'; cam.ortho_scale=w; CAM.location=(0,0,60); cam.clip_end=200
def uv(p): bpy.context.view_layer.update(); v=world_to_camera_view(S,CAM,Vector(p)); return [round(v.x,4),round(1-v.y,4)]
def render(name,w,h,samples=64,clear=False,exp=0,look='AgX - Medium High Contrast',bounce=5):
    k=float(os.environ.get("K","1")); samples*=float(os.environ.get("SM","1")); c=S.cycles; S.render.engine='CYCLES'; c.device='CPU'; c.samples=max(8,int(samples*min(1,k*1.2))); c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=bounce; c.diffuse_bounces=3; c.sample_clamp_indirect=4
    r=S.render; r.resolution_x,r.resolution_y=round(w*k),round(h*k); r.film_transparent=clear; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; S.view_settings.view_transform='AgX'; S.view_settings.look=look; S.view_settings.exposure=exp
    r.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('done',name,flush=True)
def rbox(w,h,r,n=8):   # rounded rectangle outline
    P=[]
    for cx,cy,a0 in ((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)): P+=[(cx+r*math.cos(math.radians(a0+90*i/n)),cy+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return P
def sweep(path,prof,m,smooth=True):   # prof [(inset,z)] swept round closed rounded rectangle maker path(inset)->points
    rows=[path(i) for i,_ in prof]; n=len(rows[0]); V=[(x,y,z) for row,(_,z) in zip(rows,prof) for x,y in row]; F=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(len(prof)-1) for j in range(n)]
    o=mesh(V,[f[::-1] for f in F],m,smooth); e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.6; return o
