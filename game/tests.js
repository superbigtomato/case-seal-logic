/**
 * Black-box replay. Only interacts through DOM buttons and canvas pointer events.
 * The expected coordinates and scan counts are fixed independently of the engine.
 */
const A='111 122 133 211 212 213 222 232 233 312 323 331'.split(' ');
const B='112 123 131 211 212 213 222 232 233 311 322 333'.split(' ');
const bad=A.map(x=>x==='222'?'221':x);
const expectedScans='121111131211120122111131121';
const frame=document.querySelector('iframe');
const read=s=>frame.contentDocument.querySelector(s);
const text=s=>read(s).textContent.trim();
const click=s=>read(s).click();
const select=(name,value)=>click('[data-'+name+'="'+value+'"]');
const state=()=>read('#status').dataset.state;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const row=document.querySelector('tbody');
let score=0;
function equal(actual,wanted,context){
  if(actual!==wanted) throw Error(context+'，应为 '+wanted+'，实际 '+actual);
}
function record(id,expect,run){
  const tr=row.insertRow();
  tr.insertCell().textContent=id;
  tr.insertCell().textContent=expect;
  const fact=tr.insertCell(), points=tr.insertCell();
  try { fact.textContent=run(); points.textContent='1 / 1';points.className='pass'; score++; }
  catch(e){ fact.textContent=e.message;points.textContent='0 / 1';points.className='fail'; }
}
function position(dx,dy){
  const area=read('canvas').getBoundingClientRect();
  const unit=Math.min(area.width,area.height)/3.7;
  return [area.left+area.width/2+dx*unit,area.top+area.height/2+dy*unit];
}
function pointer(kind,pos){
  read('canvas').dispatchEvent(new frame.contentWindow.PointerEvent(kind,{
    pointerId:29,pointerType:'mouse',isPrimary:true,bubbles:true,button:0,
    buttons:kind==='pointerup'?0:1,clientX:pos[0],clientY:pos[1]
  }));
}
function press(dx,dy){
  const pos=position(dx,dy);
  pointer('pointerdown',pos);pointer('pointerup',pos);
}
function validateMarks(ids){
  equal(text('#occupied'),ids.length?[...ids].sort().join(' '):'空架','占用格');
  equal(text('#count'),String(ids.length),'件数');
  equal(state(),'idle','操作不能触发核验');
}
function load(ids){
  click('#reset');select('view','front');
  const placed=[];
  for(const z of '123'){
    select('layer',z);
    for(const id of ids.filter(x=>x[2]===z)){
      press(Number(id[0])-2,2-Number(id[1]));
      placed.push(id);validateMarks(placed);
    }
  }
  select('view','free');
}
function check(wanted){
  click('#check');
  equal(state(),wanted,'核验');
  const key={uncertain:'未定',wrong:'不符|错置',win:'准予放行',conflict:'证据矛盾',short:'件数不足'};
  if(!new RegExp(key[wanted]).test(text('#verdict'))) throw Error('未显示预期提示');
  return text('#verdict');
}
function projections(actual){
  return Array.from(frame.contentDocument.querySelectorAll('.cell'),c=>actual?c.dataset.current:c.textContent).join('');
}

async function main(){
  frame.src='./index.html';
  for(let tick=0;tick<300 && frame.contentDocument?.body?.dataset.engine!=='180';tick++) await wait(50);
  if(frame.contentDocument?.body?.dataset.engine!=='180')throw Error('游戏未启动，请启用 WebGL2');
  await wait(100);
  record('R1','三面目标和实际读数吻合。拖动及点缝不落子，三个视角逐层命中 81 格次，含 222。可撤回，不自动核验。',()=>{
    click('#reset');
    equal(projections(false),expectedScans,'三面目标');
    pointer('pointerdown',position(0,0));pointer('pointermove',position(.75,.3));pointer('pointerup',position(.75,.3));
    validateMarks([]);
    let hits=0;
    for(const face of ['front','right','top']){
      select('view',face);
      for (const d of '123'){
        select('layer',d);
        press(.5,0);validateMarks([]);
        for(let r=0;r<3;r++)for(let c=0;c<3;c++){
          const id=face==='front'?''+(c+1)+(3-r)+d:face==='right'?d+(3-r)+(3-c):''+(c+1)+d+(r+1);
          press(c-1,r-1);validateMarks([id]);
          equal(text('#coord').slice(-3),id,'格号');
          click('#undo');validateMarks([]);hits++;
        }
      }
    }
    load(A);equal(projections(true),expectedScans,'A 扫描');
    load(B);equal(projections(true),expectedScans,'B 扫描');
    return '两案各 27 线相符。拖动和 9 次点缝无落子，'+hits+' 次定位与撤回正确。未自动核验。';
  });
  await wait(60);
  record('R2','无封签时 A、B 均未定。空架提示件数不足。',()=>{
    click('#reset');
    const short=check('short');
    load(A);const a=check('uncertain');
    load(B);const b=check('uncertain');
    return '空架'+short+'。A、B 分别为「'+a+'」「'+b+'」。';
  });
  await wait(60);
  record('R3','满件须主动核验。合计 2 只放行 B，合计 0 只放行 A。A 的 222 移到 221 判错。',()=>{
    const results=[];
    for(const [name,ids,k2,k0] of [['A',A,'wrong','win'],['B',B,'win','wrong']]){
      load(ids);
      select('seal',2);validateMarks(ids);const high=check(k2);
      select('seal',0);validateMarks(ids);const low=check(k0);
      results.push(name+' 在 2、0 下依次为'+high+'、'+low);
    }
    load(bad);check('wrong');select('seal',0);validateMarks(bad);
    return results.join('。')+'。移动一件后'+check('wrong')+'。';
  });
  await wait(60);
  record('R4','合计 1 时报告矛盾。重置清空货物、封签、历史与结论。',()=>{
    load(A);select('seal',1);const conflict=check('conflict');
    click('#reset');select('seal',1);check('conflict');
    click('#reset');validateMarks([]);
    equal(read('#undo').disabled,true,'历史应为空');
    equal(read('[data-seal=none]').getAttribute('aria-pressed'),'true','封签');
    equal(text('#coord').slice(-1),'—','格号');
    return '满件和空架均为'+conflict+'。重置后 0 件、无记录、撤回禁用、待核验。';
  });
  document.querySelector('#result').textContent=score+' / 4';
  document.body.dataset.score=score;
}
main().catch(error=>{
  document.querySelector('#result').textContent='未完成 · '+error.message;
  document.body.dataset.score='error';
});
