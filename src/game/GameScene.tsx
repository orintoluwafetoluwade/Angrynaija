import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { GLView } from "expo-gl";
import { Renderer } from "expo-three";
import * as THREE from "three";
import * as CANNON from "cannon-es";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import fontData from "three/examples/fonts/helvetiker_bold.typeface.json";
import { COLORS, Level, TargetBlock } from "../data/levels";

export type GameSceneHandle = { pull: (dx:number,dy:number)=>void; camera: (dx:number,dy:number)=>void; release: (dx:number,dy:number)=>void; reset: ()=>void };
type Props = { level: Level; paused: boolean; onBalls: (n:number)=>void; onClear: ()=>void; onImpact: ()=>void };
type Piece = { body:CANNON.Body; mesh:THREE.Group; block:TargetBlock; homeX:number; };
const font = new FontLoader().parse(fontData as any);

const GameScene = forwardRef<GameSceneHandle,Props>(function GameScene({level,paused,onBalls,onClear,onImpact},ref){
  const sceneRef=useRef<{world:CANNON.World;pieces:Piece[];balls:number;renderer:any;scene:THREE.Scene;camera:THREE.PerspectiveCamera;gl:any;projectiles:CANNON.Body[];projectileMeshes:{body:CANNON.Body;mesh:THREE.Mesh}[];raf:number;tick:number;cleared:boolean;band:THREE.Mesh;aimLine:THREE.Line;pullX:number;pullY:number;cameraYaw:number;cameraPitch:number;clouds:THREE.Group[];sparkles:THREE.Mesh[]}|null>(null);
  const callbacks=useRef({onBalls,onClear,onImpact}); callbacks.current={onBalls,onClear,onImpact};const pausedRef=useRef(paused);pausedRef.current=paused;
  const resetRef=useRef<()=>void>(()=>{});
  useImperativeHandle(ref,()=>({pull:(dx,dy)=>{const s=sceneRef.current;if(!s)return;s.pullX=THREE.MathUtils.clamp(dx/110,-1.2,1.2);s.pullY=THREE.MathUtils.clamp(-dy/110,0,1.2);s.band.scale.set(1,1+Math.hypot(s.pullX,s.pullY)*.45,1);const pts:THREE.Vector3[]=[];const vx=Math.max(3,Math.abs(dx)*.105),vy=Math.max(1,-dy*.07);for(let i=0;i<28;i++){const t=i*.055;pts.push(new THREE.Vector3(-5.3+vx*t,2.1+vy*t-4.91*t*t,.05));}s.aimLine.geometry.setFromPoints(pts);s.aimLine.computeLineDistances();s.aimLine.visible=true;},camera:(dx,dy)=>{const s=sceneRef.current;if(!s)return;s.cameraYaw=THREE.MathUtils.clamp(s.cameraYaw-dx*.004,-1.12,1.12);s.cameraPitch=THREE.MathUtils.clamp(s.cameraPitch+dy*.003,.12,.72);const distance=20.5,targetY=3.2;s.camera.position.set(Math.sin(s.cameraYaw)*distance,targetY+Math.sin(s.cameraPitch)*distance,Math.cos(s.cameraYaw)*distance);s.camera.lookAt(0,targetY,0);},release:(dx,dy)=>{const s=sceneRef.current;if(!s||s.balls<=0)return;const power=Math.min(18,Math.hypot(dx,dy)*.12);if(power<1)return;const b=new CANNON.Body({mass:1,shape:new CANNON.Sphere(.38),material:new CANNON.Material("projectile"),position:new CANNON.Vec3(-5.3,2.1,0)});b.linearDamping=.12;b.angularDamping=.2;b.velocity.set(Math.min(17,Math.max(3,Math.abs(dx)*.105)),Math.min(11,Math.max(1,-dy*.07)),0);s.world.addBody(b);s.projectiles.push(b);const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.38,24,18),new THREE.MeshStandardMaterial({color:"#F5B83D",roughness:.32,metalness:.08}));ballMesh.castShadow=true;ballMesh.position.set(-5.3,2.1,0);s.scene.add(ballMesh);s.projectileMeshes.push({body:b,mesh:ballMesh});s.balls--;callbacks.current.onBalls(s.balls);s.pullX=0;s.pullY=0;s.band.scale.set(1,1,1);s.aimLine.visible=false;},reset:()=>resetRef.current()}),[]);
  const create=(gl:any)=>{
    const renderer:any=new Renderer({gl,antialias:true});renderer.setSize(gl.drawingBufferWidth,gl.drawingBufferHeight);renderer.setClearColor(level.sky,1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    const scene=new THREE.Scene();scene.background=new THREE.Color(level.sky);scene.fog=new THREE.Fog(level.sky,19,38);
    const camera=new THREE.PerspectiveCamera(42,gl.drawingBufferWidth/gl.drawingBufferHeight,.1,100);camera.position.set(0,8.2,19);camera.lookAt(0,3.2,0);
    scene.add(new THREE.HemisphereLight(0xeaf7ff,0x806044,2.1));
    const sun=new THREE.DirectionalLight(0xffedc9,3.1);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-18;sun.shadow.camera.right=18;sun.shadow.camera.top=16;sun.shadow.camera.bottom=-8;scene.add(sun);
    const world=new CANNON.World({gravity:new CANNON.Vec3(0,-9.82,0)});world.allowSleep=true;world.broadphase=new CANNON.SAPBroadphase(world);
    const groundMat=new CANNON.Material("ground"),blockMat=new CANNON.Material("blocks");
    world.addContactMaterial(new CANNON.ContactMaterial(groundMat,blockMat,{friction:.72,restitution:.08}));
    world.addContactMaterial(new CANNON.ContactMaterial(blockMat,blockMat,{friction:.6,restitution:.12}));
    const ground=new CANNON.Body({mass:0,material:groundMat,shape:new CANNON.Box(new CANNON.Vec3(16,.35,4)),position:new CANNON.Vec3(0,-.35,0)});world.addBody(ground);
    const floor=new THREE.Mesh(new THREE.BoxGeometry(34,.7,9),new THREE.MeshStandardMaterial({color:"#D9B67A",roughness:.92}));floor.position.set(0,-.35,0);floor.receiveShadow=true;scene.add(floor);
    const grass=new THREE.Mesh(new THREE.BoxGeometry(34,.12,9.2),new THREE.MeshStandardMaterial({color:"#5E9B5C",roughness:1}));grass.position.set(0,.02,0);scene.add(grass);
    // Warm low-poly landscape: distant hills, stylised palms and layered clouds.
    for(let i=0;i<7;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:i%2?"#78AA79":"#6E9C78",roughness:1}));hill.scale.set(3.3,1.25,1.1);hill.position.set(-13+i*4.5,1.15,-5);scene.add(hill);}
    const clouds:THREE.Group[]=[];for(let i=0;i<5;i++){const cloud=new THREE.Group();for(let j=0;j<4;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),new THREE.MeshStandardMaterial({color:"#FFFFFF",roughness:1}));puff.position.set(j*.55,Math.sin(j)*.12,0);cloud.add(puff);}cloud.position.set(-10+i*5,9+(i%2),-4);cloud.scale.setScalar(.85);scene.add(cloud);clouds.push(cloud);}
    // A real 3D wooden catapult with metal pins and a flexible sling.
    const wood=new THREE.MeshStandardMaterial({color:"#85512F",roughness:.72});const metal=new THREE.MeshStandardMaterial({color:"#59636B",metalness:.72,roughness:.3});
    const post=(x:number,y:number,z:number,rx:number)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.13,.19,2.8,10),wood);m.position.set(x,y,z);m.rotation.z=rx;scene.add(m);};
    post(-5.55,1.35,.2,-.12);post(-4.65,1.35,.2,.12);
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.7,.35,.7),wood);base.position.set(-5.1,.35,.2);scene.add(base);
    const band=new THREE.Mesh(new THREE.TorusGeometry(.44,.055,8,24,Math.PI),new THREE.MeshStandardMaterial({color:"#E5B94F",roughness:.4}));band.position.set(-5.1,2.55,.2);band.rotation.z=Math.PI;scene.add(band);
    // Tower layout uses actual box bodies and bevel-like layered geometry.
    const pieces:Piece[]=[];const blocks=level.targets;const startX=6.15;let idx=0;let capacity=Math.ceil(Math.sqrt(blocks.length));let row=0;
    while(idx<blocks.length){const count=Math.min(capacity,blocks.length-idx);for(let col=0;col<count;col++){const block=blocks[idx++];const w=1.65,h=.88,d=1.15;const x=startX+(col-(count-1)/2)*1.78;const y=.48+row*.94;
      const body=new CANNON.Body({mass:block.material==="steel"?3:1.35,material:blockMat,position:new CANNON.Vec3(x,y,0),shape:new CANNON.Box(new CANNON.Vec3(w/2,h/2,d/2))});body.linearDamping=.08;body.angularDamping=.12;world.addBody(body);
      const group=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:COLORS[block.kind],roughness:block.material==="steel"?.28:.78,metalness:block.material==="steel"?.65:.05});const box=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);box.castShadow=true;box.receiveShadow=true;group.add(box);
      const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,d)),new THREE.LineBasicMaterial({color:"#2B3038",transparent:true,opacity:.38}));group.add(edge);
      const label=block.label.length>13?block.label.slice(0,13):block.label;const text=new THREE.Mesh(new TextGeometry(label,{font,size:.16,depth:.025,curveSegments:2}),new THREE.MeshStandardMaterial({color:"#FFF8E8",roughness:.65}));const tw=text.geometry.boundingBox?.max.x??1;text.geometry.computeBoundingBox();const width=text.geometry.boundingBox!.max.x-text.geometry.boundingBox!.min.x;text.position.set(-width/2,-.07,d/2+.012);group.add(text);
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(w,.075,d+.015),new THREE.MeshStandardMaterial({color:"#FFFFFF",transparent:true,opacity:.13}));stripe.position.y=.29;group.add(stripe);
      group.position.set(x,y,0);scene.add(group);pieces.push({body,mesh:group,block,homeX:x});
    }capacity=Math.max(1,capacity-1);row++;}
    const sparkles:THREE.Mesh[]=[];for(let i=0;i<26;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),new THREE.MeshBasicMaterial({color:i%2?"#FFF1C2":"#E8F7FF",transparent:true,opacity:.55}));dot.position.set(-13+Math.random()*26,1+Math.random()*8,-3-Math.random()*5);scene.add(dot);sparkles.push(dot);}const aimGeometry=new THREE.BufferGeometry().setFromPoints(Array.from({length:28},()=>new THREE.Vector3()));const aimLine=new THREE.Line(aimGeometry,new THREE.LineDashedMaterial({color:"#FFF1C7",dashSize:.18,gapSize:.13,transparent:true,opacity:.9}));aimLine.computeLineDistances();aimLine.visible=false;scene.add(aimLine);const state={world,pieces,balls:level.balls,renderer,scene,camera,gl,projectiles:[] as CANNON.Body[],projectileMeshes:[] as {body:CANNON.Body;mesh:THREE.Mesh}[],raf:0,tick:0,cleared:false,band,aimLine,pullX:0,pullY:0,cameraYaw:0,cameraPitch:Math.asin((8.2-3.2)/20.5),clouds,sparkles};sceneRef.current=state;callbacks.current.onBalls(level.balls);
    const animate=()=>{const s=sceneRef.current;if(!s)return;s.raf=requestAnimationFrame(animate);if(!pausedRef.current)s.world.step(1/60,1/60,3);for(let i=0;i<s.clouds.length;i++){s.clouds[i].position.x+=.0018*(i%2?1:-1);if(s.clouds[i].position.x>14)s.clouds[i].position.x=-14;if(s.clouds[i].position.x< -14)s.clouds[i].position.x=14;}for(let i=0;i<s.sparkles.length;i++){const d=s.sparkles[i];d.position.y+=Math.sin(s.tick*.025+i)*.0018;const m=d.material as THREE.MeshBasicMaterial;m.opacity=.28+.32*(.5+.5*Math.sin(s.tick*.045+i));}for(const p of s.pieces){p.mesh.position.set(p.body.position.x,p.body.position.y,p.body.position.z);p.mesh.quaternion.set(p.body.quaternion.x,p.body.quaternion.y,p.body.quaternion.z,p.body.quaternion.w);}for(let i=s.projectileMeshes.length-1;i>=0;i--){const p=s.projectileMeshes[i];p.mesh.position.set(p.body.position.x,p.body.position.y,p.body.position.z);p.mesh.quaternion.set(p.body.quaternion.x,p.body.quaternion.y,p.body.quaternion.z,p.body.quaternion.w);if(p.body.position.y< -4){s.world.removeBody(p.body);s.scene.remove(p.mesh);s.projectileMeshes.splice(i,1);}}
      if(++s.tick%22===0){const toppled=s.pieces.filter(p=>{const e=new CANNON.Vec3();p.body.quaternion.toEuler(e);return p.body.position.y<-.1||Math.abs(p.body.position.x-p.homeX)>.92||Math.abs(e.x)>.72||Math.abs(e.y)>.72||Math.abs(e.z)>.72;}).length;if(toppled>=Math.ceil(s.pieces.length*.6)&&!s.cleared){s.cleared=true;callbacks.current.onClear();}if(s.projectileMeshes.some(p=>p.body.velocity.length()>3))callbacks.current.onImpact();}
      s.renderer.render(s.scene,s.camera);s.gl.endFrameEXP();};animate();
    resetRef.current=()=>{const s=sceneRef.current;if(!s)return;cancelAnimationFrame(s.raf);sceneRef.current=null;create(gl);};
  };
  useEffect(()=>()=>{const s=sceneRef.current;if(s){cancelAnimationFrame(s.raf);s.world.bodies.slice().forEach(b=>s.world.removeBody(b));s.renderer.dispose();sceneRef.current=null;}},[]);
  return <GLView style={{flex:1}} onContextCreate={create} />;
});
export default GameScene;
