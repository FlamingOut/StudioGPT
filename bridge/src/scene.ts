// Only literals from this schema reach the fixed Edit-mode Luau program.
const vector={type:'array',items:{type:'number'},minItems:3,maxItems:3};
const classes=['Folder','Model','Part','SpawnLocation','PointLight','SpotLight','SurfaceLight'];
const materials=['Plastic','SmoothPlastic','Neon','Metal','Wood','WoodPlanks','Grass','Concrete','Brick','Slate','Glass','Sand','Rock','Ground','Fabric','Marble','Granite','Cobblestone','CorrodedMetal','DiamondPlate','Ice','Snow','Asphalt'];
export const sceneTool={type:'function',name:'edit_scene_objects',description:'Create or update named objects below Workspace, in order. parent is a slash-separated path relative to Workspace (empty for Workspace). Reuse names to edit. Position, orientation (degrees), size and RGB (0..255) are triples. Parts default to anchored when created. Prefer this tool for building scenery.',inputSchema:{
  type:'object',additionalProperties:false,required:['objects'],properties:{objects:{type:'array',minItems:1,maxItems:64,items:{
    type:'object',additionalProperties:false,required:['name','className','parent'],properties:{
      name:{type:'string'},parent:{type:'string'},className:{type:'string',enum:classes},
      position:vector,orientation:vector,size:vector,color:vector,material:{type:'string',enum:materials},
      shape:{type:'string',enum:['Block','Ball','Cylinder','Wedge','CornerWedge']},anchored:{type:'boolean'},
      brightness:{type:'number'},range:{type:'number'},transparency:{type:'number'}
    }}}}
}};
const fields=Object.keys(sceneTool.inputSchema.properties.objects.items.properties);
const validName=(v:any)=>typeof v==='string' && /^[\p{L}\p{N}_ .-]{1,96}$/u.test(v);
function triple(value:any,min:number,max:number){
  if(!Array.isArray(value)||value.length!==3||!value.every(n=>Number.isFinite(n)&&n>=min&&n<=max))throw Error('Недопустимые координаты, размер или цвет');
  return value.join(',');
}
export function sceneCode(args:any){
  if(!Array.isArray(args?.objects)||!args.objects.length||args.objects.length>64)throw Error('Допускается от 1 до 64 объектов');
  const lines=['local results={}'];
  for(const obj of args.objects){
    if(!obj||typeof obj!=='object'||Object.keys(obj).some(k=>!fields.includes(k))||!validName(obj.name)||!classes.includes(obj.className)||typeof obj.parent!=='string')throw Error('Недопустимое описание объекта');
    const part=['Part','SpawnLocation'].includes(obj.className);
    const light=obj.className.endsWith('Light');
    if((!part && ['size','position','orientation','material','anchored','transparency'].some(k=>k in obj)) ||
       (!light && ('range' in obj || 'brightness' in obj)) || (!part && !light && 'color' in obj) ||
       ('shape' in obj && obj.className!=='Part'))throw Error('Свойство недоступно для '+obj.className);
    const parents=obj.parent===''?[]:obj.parent.split('/');
    if(parents.length>16||!parents.every(validName))throw Error('Недопустимый путь внутри Workspace');
    lines.push('do','local parent=workspace');
    for(const part of parents)lines.push('parent=assert(parent:FindFirstChild('+JSON.stringify(part)+'),"Parent missing")');
    const name=JSON.stringify(obj.name), cls=JSON.stringify(obj.className);
    lines.push('local obj=parent:FindFirstChild('+name+')','if obj then assert(obj.ClassName=='+cls+',"Class mismatch") else obj=Instance.new('+cls+'); obj.Name='+name+'; if obj:IsA("BasePart") then obj.Anchored=true end end');
    for(const [key,prop] of [['size','Size'],['position','Position'],['orientation','Orientation']]){
      if(obj[key]!==undefined)lines.push('obj.'+prop+'=Vector3.new('+triple(obj[key],key==='size'?0.001:-1e6,1e6)+')');
    }
    if(obj.color!==undefined)lines.push('obj.Color=Color3.fromRGB('+triple(obj.color,0,255)+')');
    if(obj.material!==undefined){
      if(!materials.includes(obj.material))throw Error('Неизвестный материал');
      lines.push('obj.Material=Enum.Material.'+obj.material);
    }
    if(obj.shape!==undefined){
      if(!sceneTool.inputSchema.properties.objects.items.properties.shape.enum.includes(obj.shape))throw Error('Неизвестная форма');
      lines.push('obj.Shape=Enum.PartType.'+obj.shape);
    }
    if(obj.anchored!==undefined){
      if(typeof obj.anchored!=='boolean')throw Error('Некорректное значение Anchored');
      lines.push('obj.Anchored='+obj.anchored);
    }
    for(const [key,prop,max] of [['brightness','Brightness',100],['range','Range',60],['transparency','Transparency',1]] as const){
      if(obj[key]===undefined)continue;
      if(!Number.isFinite(obj[key])||obj[key]<0||obj[key]>max)throw Error('Недопустимое значение '+prop);
      lines.push('obj.'+prop+'='+obj[key]);
    }
    lines.push('obj.Parent=parent','table.insert(results,obj:GetFullName())','end');
  }
  return lines.concat('return table.concat(results," | ")').join('\n');
}
