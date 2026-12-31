import * as T from './vendor/three.module.js';

export const engine = T.REVISION;
export const ids = Array.from({length:27},(_,i)=>''+(1+Math.floor(i/9))+(1+Math.floor(i/3)%3)+(1+i%3));
export const vector = id => new T.Vector3(...Array.from(id,c=>Number(c)-2));

/** Static geometry batched by paint and shape. */
export function assembly(scene) {
  const data = new Map();
  const box = new T.BoxGeometry(1,1,1);
  const pose = new T.Object3D();
  function add(color,x,y,z,w,h,d,angle=0,flat=false) {
    const key = color + '/' + flat;
    if(!data.has(key)) data.set(key,{color,flat,items:[]});
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.z=angle;
    pose.updateMatrix();
    data.get(key).items.push(pose.matrix.clone());
  }
  function finish() {
    for (const {color,flat,items} of data.values()) {
      const paint=flat ? new T.MeshBasicMaterial({color}) :
        new T.MeshStandardMaterial({color,metalness:.13,roughness:.65});
      const mesh = new T.InstancedMesh(box,paint,items.length);
      items.forEach((m,i)=>mesh.setMatrixAt(i,m));
      scene.add(mesh);
    }
  }
  return {add,finish};
}

export function buildRack(canvas) {
  if(engine!=='180') throw Error('需要 Three.js r180');
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3,3,3,-3,.1,60);
  const shell = new T.Group();
  scene.add(shell);
  const {add,finish} = assembly(shell);
  const steel=0x49657e, alloy=0x97bccc, base=0x1c354d, amber=0xffb538;
  // Pallet, fork pockets and corner posts.
  add(base,0,-1.51,0,3.14,.16,3.14);
  add(steel,0,-1.61,0,3.04,.05,3.04);
  for(const a of [-1,1]) {
    for(const b of [-1,1]) {
      add(steel,1.51*a,0,1.51*b,.086,3.18,.086);
      add(alloy,1.555*a,0,1.51*b,.006,2.81,.056);
      add(alloy,1.51*a,0,1.555*b,.056,2.81,.006);
      for (const h of [-1.45,1.45]) {
        add(amber,1.51*a,h,1.51*b,.132,.22,.132);
        add(base,1.51*a,h,1.58*b,.048,.048,.012);
        add(base,1.58*a,h,1.51*b,.012,.048,.048);
      }
      add(0x081b2a,.73*a,-1.52,1.576*b,.52,.096,.014);
      add(0x081b2a,1.576*a,-1.52,.73*b,.014,.096,.52);
    }
    for(let i=-3;i<=3;i++) add(amber,i*.075,-1.52,1.581*a,.038,.105,.015,-.4);
    for (const h of [1.505,-1.42,-.45,.55]) {
      add(steel,0,h,1.51*a,3.01,.055,.064);
      add(steel,1.51*a,h,0,.064,.055,3.01);
      add(alloy,0,h+.022,1.545*a,2.88,.011,.007);
      add(alloy,1.545*a,h+.022,0,.007,.011,2.88);
    }
    for(const x of [-1,0,1]) {
      add(0x8fe8ff,x,1.51,1.544*a,.22,.023,.01,0,true);
      add(0x8fe8ff,1.544*a,1.51,x,.01,.023,.22,0,true);
    }
  }
  finish();
  const line = new T.EdgesGeometry(new T.BoxGeometry(.81,.81,.81));
  const edge = new T.LineBasicMaterial({color:0x91ddf3,transparent:true,opacity:.39});
  const glow = new T.MeshBasicMaterial({color:0x81c7fb,transparent:true,opacity:.05,depthWrite:false});
  const solid = new T.BoxGeometry(.8,.8,.8);
  const slots = new Map();
  for (const id of ids) {
    const cell = new T.Group();
    cell.position.copy(vector(id));
    scene.add(cell);
    const glass = new T.Mesh(solid,glow);
    glass.userData.id=id;
    const border = new T.LineSegments(line,edge);
    cell.add(glass,border);
    slots.set(id,{cell,glass,border});
  }
  const key = new T.DirectionalLight(0xfff0cd,2.3);
  key.position.set(3,6,5);
  const rim = new T.DirectionalLight(0x8cddff,2.3);
  rim.position.set(-3,2,-4);
  scene.add(new T.HemisphereLight(0xddefff,0x637a9e,1.8),key,rim);
  let extent=5.42;
  function render() { renderer.render(scene,camera); }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const half=extent/Math.min(w,h)/2;
    Object.assign(camera,{left:-w*half,right:w*half,top:h*half,bottom:-h*half});
    camera.updateProjectionMatrix();
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio()) || canvas.height!==Math.floor(h*renderer.getPixelRatio()))
      renderer.setSize(w,h,false);
    render();
  }
  function view(pos,up,size) {
    extent=size;
    camera.position.copy(pos).normalize().multiplyScalar(12);
    camera.up.copy(up);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    resize();
  }
  view(new T.Vector3(5.4,4.25,8.1),new T.Vector3(0,1,0),5.48);
  new ResizeObserver(resize).observe(canvas);
  return {slots,scene,camera,shell,render,view};
}
