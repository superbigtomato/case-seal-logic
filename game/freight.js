import * as T from './vendor/three.module.js';
import {buildRack,assembly} from './rack.js';

const up=new T.Vector3(0,1,0);
const facePose={
  front:[new T.Vector3(0,0,1),up,2],
  right:[new T.Vector3(1,0,0),up,0],
  top:[new T.Vector3(0,1,0),new T.Vector3(0,0,-1),1]
};

// A reusable parcel with strapping, timber runners, label and stamped bar code.
function parcel() {
  const group=new T.Group();
  const {add,finish}=assembly(group);
  const wood=0xe3993e, bright=0xffbe5a, tape=0x283a46;
  add(wood,0,0,0,.766,.76,.766);
  add(bright,0,.378,0,.77,.024,.77);
  for(const sign of [-1,1]){
    for(const edge of [-1,1]){
      add(tape,edge*.225,0,sign*.389,.058,.763,.012);
      add(tape,sign*.389,0,edge*.225,.012,.763,.058);
      add(bright,0,edge*.315,sign*.393,.78,.045,.016);
      add(bright,sign*.393,edge*.315,0,.016,.045,.78);
    }
    add(tape,sign*.225,.393,0,.058,.014,.77);
    add(tape,0,.395,sign*.225,.77,.014,.058);
    add(0xffefcf,0,.066,sign*.39,.265,.151,.012);
    add(0xffefcf,sign*.39,.066,0,.012,.151,.265);
    for(let n=0;n<7;n++) {
      add(tape,.029*n-.09,.073,sign*.4,n%3===0?.019:.009,.085,.005);
      add(tape,sign*.4,.073,.029*n-.09,.005,.085,n%3===0?.019:.009);
    }
  }
  finish();
  return group;
}

export function freight(canvas,labels,onPick,onHover,onRotate) {
  const rack=buildRack(canvas);
  const {slots,camera,shell}=rack;
  const pattern=parcel();
  const empty=[...slots.values()][0].glass.material;
  const edge=[...slots.values()][0].border.material;
  const flat=new T.MeshBasicMaterial({color:0x67ccfc,transparent:true,opacity:.12,depthWrite:false});
  const thin=new T.LineBasicMaterial({color:0x7cb5d3,transparent:true,opacity:.86});
  const selected=new T.MeshBasicMaterial({color:0x73edff,transparent:true,opacity:.24,depthWrite:false});
  const highlight=new T.LineBasicMaterial({color:0xffce70});
  const caster=new T.Raycaster();
  let hovering=null, view='free', layer=0, boxes=new Set(), picks=[];
  let yaw=.588, pitch=.412;
  let queued=false;
  const paint=()=>{
    if(queued) return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;rack.render();});
  };
  for(const [id,slot] of slots){
    slot.box=pattern.clone();
    slot.cell.add(slot.box);
    slot.tag=document.createElement('span');
    slot.tag.textContent=id;
    labels.append(slot.tag);
  }
  function align(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    for(const slot of slots.values()){
      if(slot.tag.hidden) continue;
      const center=slot.cell.position.clone().project(camera);
      slot.tag.style.left=(1+center.x)*w/2+'px';
      slot.tag.style.top=(1-center.y)*h/2+'px';
    }
  }
  function shade(id,slot){
    slot.glass.material=hovering===id ? selected : layer ? flat : empty;
    slot.border.material=hovering===id ? highlight : layer ? thin : edge;
    slot.tag.classList.toggle('focus',hovering===id);
  }
  function hover(id){
    if(hovering===id) return;
    const old=hovering;
    hovering=id;
    if(old) shade(old,slots.get(old));
    if(id) shade(id,slots.get(id));
    onHover(id);
    paint();
  }
  function sync(next){
    boxes=next;
    for(const [id,slot] of slots){
      slot.box.visible=boxes.has(id);
      slot.tag.classList.toggle('filled',boxes.has(id));
    }
    paint();
  }
  function orient(nextView,nextLayer,reset=false){
    if(reset){yaw=.588;pitch=.412;}
    view=nextView;
    layer=nextLayer;
    hover(null);
    shell.visible=!layer;
    const pose=facePose[view];
    picks=[];
    for(const [id,slot] of slots){
      slot.cell.visible=!layer || Number(id[pose[2]])===layer;
      slot.tag.hidden=!(layer&&slot.cell.visible);
      if(slot.cell.visible) picks.push(slot.glass);
      shade(id,slot);
    }
    if(view==='free') {
      const horizontal=Math.cos(pitch);
      rack.view(new T.Vector3(horizontal*Math.sin(yaw),Math.sin(pitch),horizontal*Math.cos(yaw)),up,5.52);
    } else rack.view(pose[0],pose[1],layer?3.7:4.12);
    align();
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    caster.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
    return caster.intersectObjects(picks,false)[0]?.object.userData.id ?? null;
  }
  let press=null;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || press) return;
    if(e.isTrusted) canvas.setPointerCapture(e.pointerId);
    press={id:e.pointerId,x:e.clientX,y:e.clientY,start:point(e),moving:false,
      yaw:view==='right' ? Math.PI/2 : view==='free' ? yaw : 0,
      pitch:view==='top'?1.48:view==='free'?pitch:0};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!press){hover(point(e));return;}
    if(e.pointerId!==press.id) return;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    if(!press.moving && Math.hypot(dx,dy)<6) return;
    if(!press.moving) {press.moving=true;onRotate();}
    yaw=press.yaw-dx*.009;
    pitch=Math.max(-1.42,Math.min(1.42,press.pitch+dy*.009));
    orient('free',0);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!press || e.pointerId!==press.id) return;
    const p=press;
    press=null;
    if(p.moving || Math.hypot(e.clientX-p.x,e.clientY-p.y)>=6) return;
    const end=point(e);
    if(end && end===p.start) onPick(end);
    hover(e.pointerType==='touch'?null:end);
  });
  canvas.addEventListener('pointerleave',()=>hover(null));
  for(const kind of ['pointercancel','lostpointercapture']) canvas.addEventListener(kind,e=>{
    if(press?.id===e.pointerId) press=null;
  });
  new ResizeObserver(align).observe(canvas);
  sync(boxes);
  orient('free',0);
  return {sync,orient,clear:()=>hover(null)};
}
