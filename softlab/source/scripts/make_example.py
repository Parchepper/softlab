"""Generate the optional, original Mica GLB fixture using the Python standard library."""
import argparse, json, math, struct
from pathlib import Path

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--density',type=int,choices=range(1,7),default=1,help='Multiply tessellation for performance tests')
parser.add_argument('--out',type=Path,help='Alternate GLB output for performance tests')
args=parser.parse_args()
if args.density!=1 and not args.out:
    parser.error('Give --out when generating a benchmark instead of the default sample')
pi, cos, sin = math.pi, math.cos, math.sin
data = bytearray()
doc = dict(asset=dict(version="2.0",generator="SoftLab"),scene=0,scenes=[dict(nodes=[0])],
           nodes=[dict(name="Mica",children=[])],meshes=[],materials=[],skins=[],
           bufferViews=[],accessors=[],animations=[])

def accessor(rows, kind, code=5126, bounds=False):
    size = dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)[kind]
    fmt = "<" + str(size) + {5126:"f",5123:"H",5121:"B"}[code]
    while len(data)%4: data.append(0)
    i=len(data)
    for row in rows: data.extend(struct.pack(fmt, *row))
    item=dict(bufferView=len(doc["bufferViews"]),componentType=code,type=kind,count=len(rows))
    if bounds:
        item.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
    doc["bufferViews"].append(dict(buffer=0,byteOffset=i,byteLength=len(data)-i))
    doc["accessors"].append(item)
    return len(doc["accessors"])-1

def node(name,parent,**kwargs):
    i=len(doc["nodes"])
    doc["nodes"].append(dict(name=name,**kwargs))
    doc["nodes"][parent].setdefault("children",[]).append(i)
    return i

bones={}; pivots={}
def joint(name,parent,x,y,z=0):
    parent_id=bones.get(parent,0)
    base=pivots.get(parent,(0,0,0))
    p=(x,y,z)
    pivots[name]=p
    bones[name]=node(name,parent_id,translation=[a-b for a,b in zip(p,base)])

joint('Pelvis',None,0,1.06)
joint('Spine','Pelvis',0,1.26)
joint('Head','Spine',0,1.94)
joint('Antenna','Head',0,2.64)
for sign,side in [(1,'L'),(-1,'R')]:
    joint('UpperArm.'+side,'Spine',sign*.44,1.74)
    joint('Forearm.'+side,'UpperArm.'+side,sign*.65,1.39)
    joint('Hand.'+side,'Forearm.'+side,sign*.76,1.06)
    joint('Thigh.'+side,'Pelvis',sign*.25,1.06)
    joint('Shin.'+side,'Thigh.'+side,sign*.26,.57)
    joint('Foot.'+side,'Shin.'+side,sign*.27,.22)
inverse=[[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1] for x,y,z in pivots.values()]
doc["skins"].append(dict(name='Mica rig',joints=list(bones.values()),skeleton=1,
                          inverseBindMatrices=accessor(inverse,"MAT4")))
colors=dict(White='e5e9e6',Navy='26344d',Mint='50ebce',Glass='122334',
            Coral='ff674c',Amber='ffb35d',Aluminum='a5b7cd',Ink='08101c')

def srgb(x):
    x=x/255
    return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4

for label,color in colors.items():
    rgb=[srgb(int(color[i:i+2],16)) for i in (0,2,4)]
    doc["materials"].append(dict(name=label,pbrMetallicRoughness=dict(
        baseColorFactor=rgb+[1],roughnessFactor=.45,metallicFactor=.1)))

def power(x,p):return math.copysign(abs(x)**p,x)

def shape(name,bone,color,center,radii,spin=0,p=.84,res=20,blend=None):
    x,y,z=center
    a,b,c=radii
    pos=[]; sk=[]; weights=[]; faces=[]
    res*=args.density
    rows=max(8,int(res*.75))
    for j in range(rows+1):
        lat=pi*(j/rows-.5)
        for i in range(res):
            lon=2*pi*i/res
            u=a*power(cos(lat)*cos(lon),p)
            v=b*power(sin(lat),p)
            w=c*power(cos(lat)*sin(lon),p)
            pos.append([x+u*cos(spin)-v*sin(spin),y+v*cos(spin)+u*sin(spin),z+w])
            q=0 if not blend else .50*max(0,1-j/rows*2)
            sk.append([list(bones).index(bone),list(bones).index(blend) if blend else 0,0,0])
            weights.append([1-q,q,0,0])
            if j<rows:
                k=j*res+i
                m=j*res+(i+1)%res
                if j>0:faces.extend([k,k+res,m])
                if j<rows-1:faces.extend([m,k+res,m+res])
    attrib=dict(POSITION=accessor(pos,"VEC3",bounds=True),
                JOINTS_0=accessor(sk,"VEC4",5121),WEIGHTS_0=accessor(weights,"VEC4"))
    mesh=dict(name=name,primitives=[dict(attributes=attrib,
              indices=accessor([[k] for k in faces],"SCALAR",5123),material=list(colors).index(color))])
    node(name,0,mesh=len(doc["meshes"]),skin=0)
    doc["meshes"].append(mesh)

shape('Hips','Pelvis','Navy',(0,1.09,0),(.36,.185,.245),p=.78)
shape('Suit','Spine','Coral',(0,1.50,0),(.414,.455,.32),p=.89,res=40,blend='Pelvis')
shape('Belly','Spine','White',(0,1.45,.22),(.335,.31,.15),p=.86,res=36,blend='Pelvis')
shape('Chest module','Spine','Navy',(0,1.53,.36),(.155,.085,.029),p=.53)
shape('Power bar','Spine','Mint',(0,1.53,.389),(.093,.021,.014),p=.58,res=12)
shape('Pack','Spine','Navy',(0,1.56,-.26),(.35,.30,.20),p=.56)
shape('Collar','Spine','Navy',(0,1.89,0),(.34,.102,.325),p=.8)
shape('Helmet','Head','White',(0,2.31,0),(.61,.48,.455),p=.79,res=42)
shape('Visor rim','Head','Navy',(0,2.30,.28),(.526,.341,.259),p=.78,res=36)
shape('Faceplate','Head','Glass',(0,2.29,.309),(.49,.30,.26),p=.76,res=36)
shape('Aerial','Antenna','Aluminum',(.0,2.87,-.05),(.027,.16,.027),p=.85,res=12)
shape('Beacon','Antenna','Amber',(0,3.035,-.05),(.086,.086,.086),p=1,res=18)
for sign,side in [(1,'L'),(-1,'R')]:
    arm='UpperArm.'+side
    fore='Forearm.'+side
    leg='Thigh.'+side
    shape('Eye.'+side,'Head','Mint',(.190*sign,2.32,.551),(.048,.098,.036),p=.93)
    shape('Ear.'+side,'Head','Coral',(.589*sign,2.28,0),(.089,.196,.195),p=.75)
    shape('Shoulder.'+side,arm,'Navy',(.446*sign,1.735,0),(.16,.165,.16))
    shape('Sleeve.'+side,arm,'White',(.54*sign,1.57,0),(.171,.25,.167),.53*sign)
    shape('Elbow.'+side,fore,'Navy',(.65*sign,1.39,0),(.134,.134,.134))
    shape('Cuff.'+side,fore,'Coral',(.708*sign,1.22,0),(.173,.178,.166),.32*sign,p=.69)
    shape('Glove.'+side,'Hand.'+side,'Navy',(.77*sign,.978,.012),(.14,.159,.161),.25*sign)
    shape('Thumb.'+side,'Hand.'+side,'Navy',(.69*sign,1.012,.10),(.087,.098,.087),.1*sign,res=14)
    shape('Upper leg.'+side,leg,'White',(.239*sign,.81,0),(.181,.261,.19),.08*sign)
    shape('Knee.'+side,'Shin.'+side,'Navy',(.26*sign,.57,0),(.150,.158,.161))
    shape('Shin guard.'+side,'Shin.'+side,'White',(.26*sign,.39,0),(.177,.166,.20),p=.64)
    shape('Boot.'+side,'Foot.'+side,'Navy',(.27*sign,.177,.063),(.218,.16,.283),p=.62)
    shape('Sole.'+side,'Foot.'+side,'Coral',(.27*sign,.056,.073),(.224,.050,.285),p=.6)

def animate(name,length,tracks):
    anim=dict(name=name,samplers=[],channels=[])
    for bone,axis,values in tracks:
        frames=[]
        for angle in values:
            a=angle*pi/360
            if axis=='h': frames.append([0,1.06+angle,0])
            else: frames.append([sin(a) if i==int(axis) else 0 for i in range(3)]+[cos(a)])
        times=accessor([[length*i/(len(frames)-1)] for i in range(len(frames))],"SCALAR",bounds=True)
        output=accessor(frames,"VEC3" if axis=='h' else "VEC4")
        anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=bones[bone],path="translation" if axis=='h' else "rotation")))
        anim['samplers'].append(dict(input=times,output=output,interpolation="LINEAR"))
    doc['animations'].append(anim)

animate('Wave',2.6,[('UpperArm.L',2,[0,55,65,65,65,55,0]),('Forearm.L',2,[0,31,85,54,85,54,85,31,0]),
              ('Head',2,[0,6,-4,6,0]),('Spine',2,[0,4,-2,4,0]),('Antenna',2,[0,10,-10,10,0])])
animate('Hop',1.65,[('Pelvis','h',[0,0,-.11,.19,.34,.19,-.1,0,0]),('UpperArm.L',2,[0,12,45,11,0]),
                   ('UpperArm.R',2,[0,-12,-45,-11,0]),('Head',0,[0,8,-11,7,0])])
doc['buffers']=[dict(byteLength=len(data))]
head=json.dumps(doc,separators=(',',':')).encode()
head+=b' '*(-len(head)%4)
data+=b'\0'*(-len(data)%4)
out=struct.pack('<4sII',b'glTF',2,28+len(head)+len(data))
out+=struct.pack('<I4s',len(head),b'JSON')+head+struct.pack('<I4s',len(data),b'BIN\0')+data
(args.out or Path(__file__).resolve().parents[1]/'web'/'Mica.glb').write_bytes(out)
