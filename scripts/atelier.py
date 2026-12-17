"""Blockus models. Blender 4.3 / Cycles, orthographic studio lighting.
Run using scripts/render.sh. Scene units are grid pitches, +Z is up.
"""
import bpy as b, sys, os, math, random
from math import sin, cos, pi, radians
from mathutils import Vector
D=b.data
S=b.context.scene
DIR=os.path.abspath(os.getenv('OUT','../renders'))
os.makedirs(DIR,exist_ok=True)
TAU=2*pi
def rgb(s):
    if not isinstance(s,str): return s
    return tuple(((int(s[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])
def material(name,color,met=.1,rough=.32,light=0,coat=.15,texture=None):
    m=D.materials.new(name);m.use_nodes=True
    nodes=m.node_tree.nodes;links=m.node_tree.links
    bs=nodes.get('Principled BSDF')
    def inp(key,val):bs.inputs[key].default_value=val
    inp('Base Color',(*rgb(color),1));inp('Metallic',met);inp('Roughness',rough);inp('Coat Weight',coat)
    if light:
        inp('Emission Color',(*rgb(color),1));inp('Emission Strength',light)
    if texture:
        alt,scale,stretch,bump=texture
        def node(kind):return nodes.new('ShaderNode'+kind)
        tc=node('TexCoord');vec=node('VectorMath');vec.operation='MULTIPLY';vec.inputs[1].default_value=stretch
        links.new(tc.outputs['Object'],vec.inputs[0]);n=node('TexNoise')
        n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=3.5;n.inputs['Distortion'].default_value=.55
        links.new(vec.outputs[0],n.inputs[0]); pal=node('ValToRGB')
        for q,col,p in zip(pal.color_ramp.elements,[color,alt],[.28,.72]):
            q.color=(*rgb(col),1);q.position=p
        links.new(n.outputs['Fac'],pal.inputs[0]);links.new(pal.outputs[0],bs.inputs['Base Color'])
        norm=node('Bump');norm.inputs['Strength'].default_value=bump;norm.inputs['Distance'].default_value=.012
        links.new(n.outputs['Fac'],norm.inputs['Height']);links.new(norm.outputs[0],bs.inputs['Normal'])
    return m
def reset():
    b.ops.wm.read_factory_settings(use_empty=True)
    global S,ink,steel,gold,white,ivory,black,blue,hot,teal,pink,purple
    S=b.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU'
    S.cycles.max_bounces=4;S.cycles.diffuse_bounces=1;S.cycles.glossy_bounces=3
    S.cycles.use_denoising=False;S.cycles.sample_clamp_indirect=3
    S.render.film_transparent=True;S.render.resolution_percentage=100
    S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.image_settings.compression=15
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    S.world=D.worlds.new('Studio');S.world.color=(.18,.23,.36)
    ink=material('Ink','101934',.44,.26)
    steel=material('Silver','a4c4e6',.81,.21)
    gold=material('Gilt','f4b354',.82,.21)
    ivory=material('Bisque','fff0c1',.1,.37)
    white=material('Porcelain','effbff',.26,.19,0,.4)
    black=material('Visor','060918',.27,.155,0,.45)
    blue=material('Royal','3226bd',.46,.24)
    purple=material('UV','9955ff',.36,.2,.39)
    teal=material('Aqua','00fee5',.25,.17,1.42)
    pink=material('Ruby','ff1958',.22,.21,1.3)
    hot=material('Spark','d5ffff',0,.17,3.8)
def link(o):
    S.collection.objects.link(o);return o
def aim(o,pos,target=(0,0,0)):
    o.location=pos;o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def camera(scale,tilt,az=0,z=0):
    c=link(D.objects.new('Orthographic',D.cameras.new('Lens')));S.camera=c
    c.data.type='ORTHO';c.data.ortho_scale=scale
    a,t=radians(az),radians(tilt)
    aim(c,(18*sin(a)*cos(t),-18*cos(a)*cos(t),z+18*sin(t)),(0,0,z))
    return c
def lamp(pos,power,size,col='ffffff',shape=1):
    d=D.lights.new('Softbox','AREA');o=link(D.objects.new('Softbox',d))
    d.energy=power;d.shape='RECTANGLE';d.size=size;d.size_y=size*shape;d.color=rgb(col);aim(o,pos);return o
def rig():
    lamp((-3,-4,5),188,3.6,'fff5dd',.48)
    lamp((3.5,-1,2),92,2.4,'98c6ff',.35)
    lamp((.5,2,2.6),198,2.1,'d2f6ff',.48)
    lamp((-2,.75,.7),51,1.4,'947bff',.19)
    lamp((1,-4,2.3),45,2,'8bffff',.12)
def finish(o,m,bevel=0,segments=4,smooth=False):
    o.data.materials.append(m)
    if smooth or bevel:
        for f in o.data.polygons:f.use_smooth=True
    if bevel:
        mod=o.modifiers.new('Rolled edge','BEVEL');mod.width=bevel;mod.segments=segments;mod.harden_normals=True
        mod=o.modifiers.new('Normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return o
def box(pos,sz,m,r=.02,seg=4):
    b.ops.mesh.primitive_cube_add(size=1,location=pos);o=b.context.object
    for v in o.data.vertices:
        for i in range(3):v.co[i]*=sz[i]
    return finish(o,m,r,seg)
def ball(pos,sz,m,n=40):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,location=pos);o=b.context.object
    o.scale=sz if isinstance(sz,tuple) else (sz,)*3
    return finish(o,m,smooth=True)
def cyl(pos,r,h,m,bv=.01,n=48,axis='z'):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=pos);o=b.context.object
    if axis=='x':o.rotation_euler.y=pi/2
    if axis=='y':o.rotation_euler.x=pi/2
    return finish(o,m,bv,3)
def ring(pos,r,w,m,axis='z'):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=56,minor_segments=10,location=pos)
    o=b.context.object
    if axis=='x':o.rotation_euler.y=pi/2
    if axis=='y':o.rotation_euler.x=pi/2
    return finish(o,m,smooth=True)
def lathe(profile,m,n=56,smooth=True):
    verts=[(r*cos(j*TAU/n),r*sin(j*TAU/n),z) for r,z in profile for j in range(n)]
    faces=[]
    for i in range(len(profile)-1):
        for j in range(n):
            k=i*n+j;l=i*n+(j+1)%n;faces.append((k,l,l+n,k+n))
    mesh=D.meshes.new('Profile');mesh.from_pydata(verts,[],faces);mesh.update()
    return finish(link(D.objects.new('Turned',mesh)),m,smooth=smooth)
def render(name,x,y,samples):
    S.render.resolution_x=x;S.render.resolution_y=y;S.cycles.samples=samples
    S.render.filepath=os.path.join(DIR,name+'.png');b.ops.render.render(write_still=True)
def bot(side,logo=False):
    # A split ear like a double barricade, with a matching power-cell backpack.
    shell=material('Candy','ed0854' if side else '00c5a5',.33,.205,0,.58)
    bright=pink if side else teal
    face=material('Inkglass','06051c',.23,.17,0,.14)
    for z,r,h,m in [(.048,.345,.09,ink),(.093,.337,.036,bright),(.125,.316,.044,steel),(.157,.286,.063,shell)]:
        cyl((0,0,z),r,h,m,.015)
    for i in range(12):
        a=TAU*i/12
        box((.338*sin(a),.338*cos(a),.058),(.046,.025,.052),steel,.008).rotation_euler.z=-a
    cyl((0,0,.209),.179,.092,ink,.028);ring((0,0,.212),.18,.024,bright)
    box((0,0,.583),(.827,.678,.681),shell,.224,9)
    box((0,.016,.562),(.838,.109,.568),ink,.054,6)
    box((0,-.268,.566),(.761,.252,.498),ink,.125,8)
    box((0,-.3,.57),(.724,.24,.452),steel,.119,8)
    box((0,-.322,.57),(.691,.232,.428),face,.113,9)
    for k in [-1,1]:
        # Upright pill LEDs with a reflection and an iris.
        ball((k*.13,-.436,.59),(.062,.028,.096),bright)
        ball((k*.129,-.456,.609),(.038,.012,.059),hot)
        for j in range(2):
            box((k*(.19+j*.035),-.439,.511),(.014,.009,.038),bright,.004).rotation_euler.y=.34
        for x,r,h,m in [(.418,.155,.086,ink),(.465,.129,.053,steel),(.494,.098,.039,shell),(.515,.073,.018,ink),(.527,.047,.016,bright)]:
            cyl((k*x,.012,.565),r,h,m,.012,40,'x')
        for j in range(2):
            b1=box((k*(.283-j*.088),.006,.927-j*.027),(.095,.18,.224-j*.042),shell if j==0 else ink,.044,6)
            b1.rotation_euler.y=k*.29
        box((k*.305,-.015,1.007),(.097,.154,.034),bright,.014).rotation_euler.y=k*.29
        box((k*.205,.33,.557),(.068,.054,.233),ink,.026)
        for j in range(3):
            box((k*.205,.36,.48+j*.073),(.046,.026,.026),bright,.01)
    for i in range(13):
        a=(i-6)*.108
        ball((.099*sin(a),-.438,.547-.092*cos(a)),.011,bright,16)
    cyl((0,.337,.566),.19,.079,ink,.019,48,'y')
    ring((0,.38,.566),.146,.016,steel,'y')
    ring((0,.39,.566),.116,.014,bright,'y')
    cyl((0,.396,.566),.081,.039,shell,.017,6,'y');ball((0,.416,.566),.046,hot)
    for j in range(3):box((0,.06+j*.056,.926),(.15,.021,.01),ink,.004)
    # Copper lightning insignia on the brow.
    for k in [-1,1]:
        a=box((k*.041,-.279,.872),(.093,.028,.035),gold if not logo else ivory,.012)
        a.rotation_euler=(.58,-k*.3,0)
def parent():
    root=link(D.objects.new('Piece',None))
    for o in S.objects:
        if o.type=='MESH' and not o.parent:o.parent=root
    return root
def neon(side,test=False):
    reset();bot(side);root=parent();rig();camera(1.315,23,0,.495)
    S.render.use_persistent_data=True
    for j in range(3 if test else 96):
        root.rotation_euler.z=(.25+TAU*j/96 if not test else [0,.5,2.88][j])*(-1 if side else 1)
        render(('check' if test else 'spin')+str(side)+'-%02d'%j,192,192,20 if test else 20)
def icon():
    reset();bot(0,True);o=parent();o.rotation_euler.z=.27
    rig();camera(1.26,20,0,.54)
    lamp((-1,1,1.1),120,1,'4fffff')
    lamp((1,.55,.72),95,.7,'ff38ba')
    render('mascot',640,640,48)
def piece(style,side):
    accent=material('Enamel','df1742' if side else '009d75',.32,.19,.04,.5)
    jewel=material('Jewel','cf073f' if side else '006a48',.36,.18,.012,.6)
    glow=pink if side else teal
    if style==1:
        # The citadel. Crenels, a suspended portcullis and miniature bond courses.
        stone=material('Ashlar','592438' if side else '104348',.19,.44,texture=('d04b52' if side else '2b9079',12,(1,1,1),.29))
        cyl((0,0,.066),.401,.128,ink,.034,12)
        ring((0,0,.114),.377,.031,gold)
        for i in range(5):
            r=.34-.013*i
            cyl((0,0,.188+.11*i),r,.108,stone,.009,14).rotation_euler.z=i*pi/14
        cyl((0,0,.717),.366,.155,accent,.024,14)
        for z,r in [(.256,.337),(.656,.352),(.788,.357)]:ring((0,0,z),r,.018,gold)
        cyl((0,0,.795),.255,.02,ink,.008,20)
        for j in range(8):
            a=TAU*(j+.5)/8
            for z,h,m in [(.866,.175,accent),(.955,.031,gold)]:
                box((.305*sin(a),-.305*cos(a),z),(.149,.125,h),m,.014).rotation_euler.z=a
        for sign in (-1,1):
            box((0,sign*.314,.404),(.225,.067,.317),gold,.033)
            box((0,sign*.342,.402),(.184,.046,.262),ink,.022)
            for x in [-.05,0,.05]:box((x,sign*.367,.4),(.021,.017,.19),glow,.008)
        cyl((0,0,.82),.12,.065,gold);ball((0,0,.9),.09,glow)
    if style==2:
        # Orrery with tilted orbital paths, moons and a striped gas giant.
        cyl((0,0,.073),.357,.132,ink,.034)
        ring((0,0,.068),.356,.016,steel);ring((0,0,.145),.272,.022,glow)
        cyl((0,0,.181),.184,.102,steel);cyl((0,0,.262),.093,.16,glow)
        gas=material('Cloud bands','930735' if side else '006686',.19,.27,.12,texture=('ff5272' if side else '21ffe2',2,(.9,.9,8),.07))
        planet=ball((0,0,.627),.341,gas,64);planet.rotation_euler.y=-.36
        for r,w,m in [(.405,.017,glow),(.449,.025,steel),(.492,.009,glow)]:
            orbit=ring((0,0,.62),r,w,m);orbit.rotation_euler=(.26,-.35,0)
        ball((-.305,.1,.91),.089,white);ball((.316,-.07,1.016),.056,glow)
        for j in range(8):
            a=TAU*j/8
            box((.286*sin(a),.286*cos(a),.137),(.06,.069,.023),steel,.008).rotation_euler.z=-a
    if style in (3,5):
        # Lacquer or faceted malachite, with bands of chased brass.
        lathe([(0,0),(.31,0),(.375,.035),(.384,.105),(.346,.157),(.28,.225),(.283,.273),(.19,.331),(.137,.508),(.169,.602),(.241,.653),(0,.66)],jewel)
        for r,z,w in [(.363,.049,.024),(.377,.109,.017),(.265,.257,.025),(.222,.608,.028),(.213,.658,.014)]:
            ring((0,0,z),r,w,gold)
        if style==3:
            ball((0,0,.807),.262,accent)
            ring((0,0,.817),.265,.019,gold)
            cyl((0,0,1.062),.102,.045,gold)
            ball((0,0,1.114),.061,gold)
        else:
            lathe([(.1,.624),(.272,.762),(.278,.86),(.172,1.021),(0,1.033)],accent,12,False)
            ring((0,0,1.018),.146,.025,gold)
            ball((0,0,1.055),.063,gold)
        for j in range(12):
            a=j*TAU/12
            ball((.217*sin(a),.217*cos(a),.631),.024,ivory,14)
            if style==5:ball((.349*sin(a),.349*cos(a),.161),(.012,.012,.024),gold,12)
    if style==4:
        # Nested light core in a cut crystal envelope.
        crystal=material('Glass','fb407a' if side else '1eeabc',.42,.105,.02,.37)
        bs=crystal.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Transmission Weight'].default_value=.6
        bs.inputs['IOR'].default_value=1.38
        cyl((0,0,.079),.369,.14,steel,.019,8)
        ring((0,0,.157),.306,.015,glow)
        cyl((0,0,.191),.244,.065,accent,.014,8)
        lathe([(0,.209),(.314,.51),(.359,.743),(.242,.936),(0,1.127)],crystal,8,False)
        lathe([(0,.248),(.211,.593),(.17,.79),(0,1)],accent,7,False)
        ring((0,0,.565),.337,.017,glow)
        ring((0,0,.737),.351,.009,steel)
        for a in range(8):
            t=a*pi/4
            ball((.318*sin(t),.318*cos(t),.737),.037,hot,16)
        for k in (-1,1):ball((k*.337,0,.481),(.04,.04,.106),glow,14)
    if style==6:
        moss=material('Moss','46812e',.02,.52)
        cyl((0,0,.048),.311,.092,moss,.033)
        for j in range(10):
            a=j*TAU/10
            ball((.276*sin(a),.276*cos(a),.081),(.068,.102,.069),moss if j%2 else accent,14)
        ball((0,0,.369),(.25,.232,.317),ivory)
        for k in (-1,1):
            ball((k*.124,-.1,.139),(.109,.148,.086),gold)
            ball((k*.088,-.22,.398),(.031,.024,.056),black)
            ball((k*.088-.005,-.242,.423),.01,white,16)
            ball((k*.157,-.186,.341),(.036,.015,.022),pink,20)
        lathe([(0,.525),(.276,.534),(.423,.565),(.464,.623),(.445,.681),(0,.692)],ivory)
        lathe([(.427,.594),(.474,.625),(.45,.761),(.392,.9),(.28,1.018),(.123,1.079),(0,1.085)],accent)
        for j in range(9):
            a=TAU*j/9
            ball((.395*sin(a),.395*cos(a),.817),(.059,.062,.059),ivory,20)
        ball((-.094,-.033,1.064),(.101,.096,.029),ivory)
        ball((.159,.062,1.028),(.055,.058,.031),ivory)
def figurines(style):
    for side in range(2):
        reset();piece(style,side);o=parent();rig();camera(1.33,23,0,.51)
        S.render.use_persistent_data=True
        for j in range(5):
            o.rotation_euler=(j*.045,0,(.26+j*.182)*(1 if not side else -1))
            render('piece%d-%d-%d'%(style,side,j),236 if not j else 152,236 if not j else 152,30 if not j else 13)
def finishes(i):
    # individual cloth, anodised, stone, lacquer, frost, ivory and foliage surfaces
    plain,vein,channel,edge,rail,high=[
        ('1b2451','2c4079','080d26','4264a1','852aff','dd9eff'),
        ('58504a','847773','211a1b','a97536','a14714','ffcf50'),
        ('11213b','2b3c58','060919','637ea0','1669ba','65eeff'),
        ('1c4339','0b2b25','071f18','a78346','a66a22','ffcf62'),
        ('384277','9cb5d3','0b1738','bdcdff','8f5cdf','fad4ff'),
        ('fff3d8','d3b88a','40251d','aa7137','884628','ffbf58'),
        ('546b38','304834','122718','986437','377827','97ca31')][i]
    tile=material('Tile',plain,[.28,.08,.54,.07,.38,.07,.02][i],[.32,.56,.27,.39,.18,.31,.52][i],
                  texture=(vein,[1.3,5,1.3,18,1,1.5,8][i],(1,1,1),[.04,.35,.08,.19,.04,.05,.22][i]))
    ch=material('Inlay',channel,.38,.36)
    edge=material('Binding',edge,.62,.22)
    rail=material('Rail',rail,.39,.26,.23 if i in (0,2,4) else 0)
    high=material('Light strip',high,.25,.19,1.55 if i in (0,2,4) else .14)
    if i in (3,5,6):
        base=material('Walnut','351508',.12,.33,texture=('a16533',2,(.55,9,3),.12))
    else:base=material('Rim','212444' if not i else '383232',.49,.21)
    return tile,ch,edge,rail,high,base
def wall(style,palette):
    tile,ch,edge,rail,high,base=palette
    if style==6:
        random.seed(312)
        box((0,0,.065),(1.85,.18,.16),ch,.065)
        leaf=[material('Leaf',c,.04,.52) for c in ('74b226','3a821b','489f26','9bc727')]
        for j in range(35):
            x=(j%12-5.5)*.148
            y=(j//12-1)*.067+random.uniform(-.021,.021)
            z=random.uniform(.148,.224)-abs(y)*.76
            ball((x,y,z),(.125,.088,.112),leaf[random.randrange(4)],14)
        for j in [-.74,-.29,.19,.69]:
            for n in range(5):
                a=TAU*n/5
                ball((j+.04*cos(a),.04*sin(a),.309),.03,ivory,10)
            ball((j,0,.335),.028,gold,10)
        return
    box((0,0,.087),(1.91,.158,.172),ch,.036)
    box((0,0,.169),(1.887,.144,.158),rail,.034)
    if style in (1,3,5):
        for j in range(8):
            x=(j-3.5)*.234
            box((x,0,.254),(.225,.151,.078 if style!=1 or j%2 else .157),gold if style!=1 else rail,.014)
        box((0,0,.3),(1.62,.043,.019),high,.007)
    else:
        for y in [-.058,.058]:
            box((0,y,.251),(1.782,.029,.026),edge,.011)
        box((0,0,.254),(1.84,.069,.037),high,.018)
        box((0,-.076,.178),(1.78,.01,.025),high,.004)
    for k in (-1,1):
        for j in [0,1]:
            x=k*(.87-j*.103)
            box((x,0,.183),(.069 if not j else .031,.179,.235),edge,.013)
        box((k*.87,0,.302),(.042,.101,.017),high,.006)
def barrier(style):
    reset();p=finishes(style);wall(style,p);rig()
    camera(2,78,z=.208)
    render('wall%d'%style,448,92,22)
def clone(objs,x,y,z,angle=0):
    for o in objs:
        dup=o.copy();link(dup)
        dx,dy,dz=o.location
        dup.location=(x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle),z+dz)
        dup.rotation_euler.z+=angle
def stage(i,show=False):
    reset();p=finishes(i)
    tile,ch,edge,rail,high,base=p
    n=5 if show else 9
    top=material('Mint gate','125b58' if i!=5 else '124533',.24,.32)
    bottom=material('Coral gate','6b243f' if i!=5 else '81273e',.24,.32)
    m=n/2
    if show:
        box((0,0,-.42),(5.37,5.37,.46),base,.171,7)
        box((0,0,-.48),(5.402,5.402,.058),edge,.024)
        box((0,0,-.316),(5.401,5.401,.06),high if i in (0,2,4) else gold,.025)
        box((0,0,-.213),(5.42,5.42,.156),base,.065)
        box((0,0,-.132),(5.3,5.3,.056),edge,.024)
        for k in [-1,1]:
            for j in [-1,1]:
                cyl((2.58*k,2.58*j,-.124),.047,.048,gold if i in (1,3,5) else steel,.012)
    box((0,0,-.146),(n+.12,n+.12,.126),ch,.045)
    def slab(mat):
        result=[box((0,0,-.037),(.917,.917,.125),edge if i in (0,2,4) else base,.052)]
        result.append(box((0,0,.037),(.902,.902,.135),mat,[.061,.034,.045,.045,.064,.043,.054][i],5))
        if i in (0,2,4):
            for k in [-1,1]:
                result.append(box((k*.314,.355,.105),(.081,.012,.006),edge,.002))
        return result
    groups=[slab(tile),slab(top),slab(bottom)]
    for x in range(n):
        for y in range(n):
            g=1 if (not show and y==n-1) or (show and x==y==1) else 2 if (not show and y==0) or (show and x==y==3) else 0
            clone(groups[g],x-(n-1)/2,y-(n-1)/2,0,((x*3+y*7)%4)*pi/2 if i in (1,3,5,6) else 0)
    for group in groups:
        for o in group:b.data.objects.remove(o,do_unlink=True)
    if show:
        old=set(S.objects);wall(i,p);parts=set(S.objects)-old
        for x,y,a in [(0,.5,0),(.5,0,pi/2),(0,-1.5,0)]:clone(parts,x,y,.095,a)
        for o in parts:D.objects.remove(o,do_unlink=True)
        for k,color in [(-1,teal),(1,pink)]:
            ring((k,k,.136),.377,.031,color if i in (0,2,4) else gold)
            cyl((k,k,.119),.347,.022,ch)
        camera(8.13,32,45,z=.06)
        lamp((-4,-5,8),755,5.3,'fff5e3',.52)
        lamp((5,1,5),426,5.3,'b5ceff',.68)
        lamp((0,6,3),432,3,'ff5693' if i in (0,2,4) else 'ffd79a')
        lamp((-2,-3,2),145,2,'36ffe8' if i in (0,2,4) else 'ffeac3')
        render('stage%d'%i,840,560,16)
    else:
        camera(9,89.999,0)
        warm=i in (1,3,5,6)
        lamp((-5,4,8),652 if i!=5 else 856,6,'fff5d8' if warm else 'cddfff',.74)
        lamp((5,-3,7),370 if warm else 310,6,'ffebce' if warm else 'a2baff',.5)
        lamp((0,6,2),178,8,'e8cb97' if warm else '50ceff',.25)
        lamp((1,-6,2),133,8,'ffc391' if warm else 'ee659b',.22)
        render('grid%d'%i,972,972,10)
if __name__=='__main__':
    exec(sys.argv[-1])
