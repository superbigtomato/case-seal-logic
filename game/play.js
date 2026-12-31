import {freight} from './freight.js';
import {makePuzzle} from './reason.js';
import {engine} from './rack.js';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const data=await fetch('./scans.json').then(r=>r.json());
const puzzle=makePuzzle(data);
const scans=[];
const history=[];
let marks=new Set(), seal=null, view='free', layer=0, last=null, current=null;
let zone, timer;
const initial=['idle','待核验','还原 12 件货物，证据唯一才能放行。'];
function make(container,tag,text=''){
  const node=document.createElement(tag);
  node.textContent=text;
  container.append(node);
  return node;
}
for(const face of Object.values(data.faces)){
  const panel=make($('#scans'),'div');
  panel.className='scan';
  const title=make(panel,'h3',face.name);
  make(title,'small',' ↓'+face.rows[0]+' →'+face.cols[0]);
  make(panel,'em','');
  for(const digit of face.cols.slice(1)) make(panel,'em',digit);
  face.target.forEach((goal,i)=>{
    if(i%3===0) make(panel,'em',face.rows[i/3+1]);
    const node=make(panel,'div',goal);
    node.className='cell';
    const dots=make(node,'span');
    dots.className='pips';
    scans.push({node,dots});
  });
  panel.setAttribute('aria-label',face.name+'，行 '+face.rows+'，列 '+face.cols);
}
const progress=Array.from({length:data.pieces},()=>make($('.progress'),'i'));
function flash(text) {
  clearTimeout(timer);
  $('#toast').textContent=text;
  timer=setTimeout(()=>$('#toast').textContent='',2400);
}
function notice([state,title,message]){
  $('#status').dataset.state=state;
  $('#verdict').textContent=title;
  $('#message').textContent=message;
}
function pressed(key,value) {
  for(const button of $$('button[data-'+key+']'))
    button.setAttribute('aria-pressed',String(button.dataset[key]===String(value)));
}
function hover(id){
  current=id;
  const focus=current||last;
  $('#coord').textContent='xyz　'+(focus||'—');
  scans.forEach(({node},i)=>node.classList.toggle('lit',Boolean(current&&puzzle.lines[i].along.includes(current))));
}
function camera(nextView,nextLayer,render=true,reset=false){
  view=nextView;layer=nextLayer;
  const face=data.faces[view];
  const axis=face?.depth||'z';
  pressed('view',view);
  pressed('layer',layer);
  $('#slice-label').textContent='切层 · '+axis+' 轴';
  $('#orientation').textContent=face ? face.name+'　'+(layer ? axis+' = '+layer : '全架') : '立体全览';
  $('#guide').textContent=layer ? '格号按 xyz 排列　·　点击放入或移除' :
    face ? '当前选取最近一层　·　切层可看内侧' : '拖动旋转　·　点格放货　·　选层查看内部';
  if(render) zone.orient(view,layer,reset);
}
function update(){
  zone.sync(marks);
  pressed('seal',seal===null?'none':seal);
  $('#undo').disabled=!history.length;
  $('#count').textContent=marks.size;
  $('#occupied').textContent=marks.size?[...marks].sort().join(' '):'空架';
  progress.forEach((p,i)=>p.classList.toggle('active',i<marks.size));
  let matched=0;
  puzzle.inspect(marks).forEach((n,i)=>{
    const {node,dots}=scans[i];
    const {goal}=puzzle.lines[i];
    node.classList.toggle('done',n===goal);
    node.classList.toggle('excess',n>goal);
    if(n===goal) matched++;
    node.dataset.current=n;
    node.title='目标 '+goal+' 件，已放 '+n+' 件';
    node.setAttribute('aria-label',node.title);
    dots.replaceChildren();
    for(let k=0;k<n;k++) make(dots,'i');
  });
  $('#matches').textContent=matched;
  hover(current);
  notice(initial);
  flash('');
}
function snapshot() {
  history.push({marks:new Set(marks),seal,last});
}
function toggle(id){
  if(!marks.has(id) && marks.size===data.pieces) {flash('已放满 12 件，请先移除一件。');return;}
  snapshot();
  if(marks.has(id)) marks.delete(id);else marks.add(id);
  last=id;
  update();
}
try {
  zone=freight($('#rack'),$('#labels'),toggle,hover,()=>camera('free',0,false));
} catch(error) {
  notice(['error','货架加载失败','请使用启用 WebGL2 的浏览器，从本地静态服务打开。']);
  $('#check').disabled=true;
  throw error;
}
for(const btn of $$('[data-view]')) btn.addEventListener('click',()=>camera(btn.dataset.view,0,true,true));
for(const btn of $$('[data-layer]')) btn.addEventListener('click',()=>{
  const depth=Number(btn.dataset.layer);
  camera(view==='free'&&depth ? 'front':view,depth);
});
for(const btn of $$('[data-seal]')) btn.addEventListener('click',()=>{
  const next=btn.dataset.seal==='none'?null:Number(btn.dataset.seal);
  if(next===seal)return;
  snapshot();seal=next;update();
});
$('#undo').addEventListener('click',()=>{
  if(!history.length)return;
  ({marks,seal,last}=history.pop());
  zone.clear();update();
});
$('#reset').addEventListener('click',()=>{
  marks.clear();seal=null;history.length=0;last=null;
  zone.clear();camera('free',0,true,true);
  $('#address').value='';
  update();
});
$('#manual').addEventListener('submit',e=>{
  e.preventDefault();
  const input=$('#address');
  if(!/^[123]{3}$/.test(input.value)){flash('每一位只能填写 1、2 或 3。');input.select();return;}
  zone.clear();
  toggle(input.value);
  input.value='';
  input.focus({preventScroll:true});
});
$('#check').addEventListener('click',()=>notice(puzzle.judge(marks,seal)));
$('#help').addEventListener('click',()=>$('dialog').showModal());
$('#close').addEventListener('click',()=>$('dialog').close());
update();
document.body.dataset.engine=engine;
