"""Run blender -b -t 2 -P tools/danfo.py from the project root."""
import bpy, json
bpy.ops.wm.read_factory_settings(use_empty=True)
vertices,colors=[],[]
yellow,ink,glass,ivory=0xffb600,0x232340,0x17506c,0xfff3da
def part(color,x,y,z,w,h,d,r=.025,wheel=False):
    if wheel:
        bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=w/2,depth=d)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.dimensions=(w,h,d)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if r:
        bevel=obj.modifiers.new('Rounded corners','BEVEL')
        bevel.width=r
        bevel.segments=2
        bpy.ops.object.modifier_apply(modifier=bevel.name)
    mesh=obj.data
    mesh.calc_loop_triangles()
    for tri in mesh.loop_triangles:
        colors.append(color)
        for i in tri.vertices:
            vertices.extend(round(a+b,3) for a,b in zip(mesh.vertices[i].co,(x,y,z)))
part(yellow,0,.8,0,3.48,1.29,1.32,.14)
part(ivory,0,1.45,0,3.42,.12,1.32,.055)
for side in (-1,1):
    for i in range(-2,3):
        part(ink,.64*i,1.06,.652*side,.599,.55,.055,.025)
        part(glass,.64*i,1.06,.682*side,.53,.48,.023,.008)
        part(0x87d0dd,.64*i,1.236,.697*side,.48,.055,.01,0)
    for y in (.48,.59):
        part(ink,0,y,.66*side,3.35,.062,.02,0)
    for end in (-1,1):
        for c,z,d in [(ink,.66,.66),(ivory,.746,.35),(ink,.77,.17)]:
            part(c,end*1.05,.32,z*side,d,d,.13,.018,True)
        part(ivory,1.735*side,.55,end*.45,.05,.19,.2,.015)
    part(ink,1.72*side,.31,0,.16,.15,1.33)
    part(glass,1.74*side,1.06,0,.04,.58,1.12,.017)
    part(ink,1.74*side,1.06,0,.055,.6,.04,0)
    part(ink,1.57*side,.81,.78,.12,.17,.24)
    part(ink,.43,.77,.68*side,.23,.045,.04,.01)
    part(ink,1.04,.77,.68*side,.23,.045,.04,.01)
with open('src/game/danfo.json','w') as f:
    json.dump(dict(vertices=vertices,colors=colors),f,separators=(',',':'))
