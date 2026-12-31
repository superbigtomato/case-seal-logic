/** Pure puzzle model. Player marks are never supplied to the solver. */
export function makePuzzle(data) {
  const axes='xyz';
  const coordinates=Array.from({length:27},(_,n)=>''+(1+Math.floor(n/9))+(1+Math.floor(n/3)%3)+(1+n%3));
  const lines=[];
  for(const [key,face] of Object.entries(data.faces)){
    const {rows,cols,target}=face;
    target.forEach((goal,i)=>{
      const along=coordinates.filter(id=>id[axes.indexOf(rows[0])]===rows[1+Math.floor(i/3)] &&
        id[axes.indexOf(cols[0])]===cols[1+i%3]);
      if(along.length!==3) throw Error('扫描坐标错误');
      lines.push({key,i,along,goal});
    });
  }
  const count=(cells,marks)=>cells.reduce((n,id)=>n+Number(marks.has(id)),0);
  const inspect=marks=>lines.map(line=>count(line.along,marks));
  // A branch is feasible only while every target fits between the current
  // occupancy and the maximum possible occupancy of that line.
  const byCell=coordinates.map(id=>lines.map((l,i)=>l.along.includes(id)?i:-1).filter(i=>i>=0));
  const remaining=lines.map(()=>3);
  const needed=lines.map(l=>l.goal);
  const answers=[];
  const trial=new Set();
  function search(pos) {
    if(trial.size>data.pieces || trial.size+coordinates.length-pos<data.pieces) return;
    if(pos===coordinates.length) { answers.push(new Set(trial)); return; }
    const id=coordinates[pos], indexes=byCell[pos];
    for (const fill of [0,1]){
      for(const j of indexes){remaining[j]--;needed[j]-=fill;}
      if(fill) trial.add(id);
      if(indexes.every(j=>needed[j]>=0 && needed[j]<=remaining[j])) search(pos+1);
      trial.delete(id);
      for(const j of indexes){remaining[j]++;needed[j]+=fill;}
    }
  }
  search(0);
  const fits=(marks,seal)=>seal===null || count(data.seal,marks)===seal;
  const candidates=seal=>answers.filter(solution=>fits(solution,seal)).length;
  function judge(marks,seal){
    const available=candidates(seal);
    if(!available) return ['conflict','证据矛盾','扫描与封签无法同时成立，请复查封签记录。'];
    if(marks.size!==data.pieces) return ['short','件数不足','还需放入 '+(data.pieces-marks.size)+' 件货物。'];
    const wrong=inspect(marks).filter((n,i)=>n!==lines[i].goal).length;
    if(wrong) return ['wrong','货位错置','有 '+wrong+' 条视线不符，请对照扫描表调整。'];
    if(!fits(marks,seal)) return ['wrong','封签不符','333 与 311 的实际合计为 '+count(data.seal,marks)+'，请复查。'];
    if(available>1) return ['uncertain','未定 · 证据不足','扫描允许 '+available+' 种摆法，需要封签才能确认唯一方案。'];
    return ['win','准予放行','12 件货物与全部扫描、封签相符。摆法唯一。'];
  }
  return {lines,inspect,judge,candidates};
}
