import {buildRack} from './rack.js';
const data=await fetch('./scans.json').then(r=>r.json());
document.querySelector('#info').textContent=data.label+'　'+data.pieces+' 件';
for(const {name,rows,cols,target} of Object.values(data.faces)){
  const block=document.createElement('article');
  const title=document.createElement('h2');
  title.textContent=name;
  block.append(title);
  const table=document.createElement('table');
  for(let r=0;r<=3;r++){
    const row=table.insertRow();
    for(let c=0;c<=3;c++){
      const cell=document.createElement(!r||!c?'th':'td');
      cell.textContent=r===0&&c===0 ? rows[0]+' / '+cols[0] :
        r===0 ? cols[c] : c===0 ? rows[r] : target[3*(r-1)+c-1];
      row.append(cell);
    }
  }
  block.append(table);
  document.querySelector('#panels').append(block);
}
try { buildRack(document.querySelector('canvas')); }
catch(e) { document.querySelector('#info').textContent='请启用 WebGL2 后刷新页面'; throw e; }
