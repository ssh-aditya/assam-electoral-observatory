export function aggregate(csv) {
  const expected={parts:31486,total:24958139};
  let header, row=[], field="", quoted=false, closed=false;
  const groups=new Map(),seen=new Set();
  function integer(x){if(!/^\d+$/.test(x)||!Number.isSafeInteger(Number(x)))throw Error("Invalid numeric value");return Number(x)}
  function accept(r){
    if(r.length===1&&r[0]==="")return;
    if(!header){
      header=r;const required=["ac_no_file","part_no_file","electors_total","electors_male","electors_female","electors_third_gender","roll_year","roll_type","state_code","ac_name"];
      if(new Set(r).size!==r.length||required.some(k=>!r.includes(k)))throw Error("Invalid aggregate header");
      if(r.some(k=>/^(name|relation_name|house_no|epic_no|age|sex|voter_name|voter_id|epic)$/i.test(k)))throw Error("Individual records prohibited");
      return;
    }
    if(r.length!==header.length)throw Error("Invalid row width");
    const get=k=>r[header.indexOf(k)],id=integer(get("ac_no_file")),part=integer(get("part_no_file")),total=integer(get("electors_total"));
    if(id<1||id>126||part<1||get("roll_year")!=="2026"||get("roll_type")!=="FinalRoll"||get("state_code")!=="S03")throw Error("Unexpected roll identity");
    const key=id+":"+part;if(seen.has(key))throw Error("Duplicate part");seen.add(key);
    if(["electors_male","electors_female","electors_third_gender"].reduce((a,k)=>a+integer(get(k)),0)!==total)throw Error("Part totals do not reconcile");
    const name=["ac_name_roman","ac_name_canonical","ac_name"].map(k=>(get(k)||"").trim()).find(v=>v&&v!=="NA");
    if(!name||name.length>160||/[\u0000-\u001f\u007f]/.test(name))throw Error("Invalid constituency label");
    if(!groups.has(id))groups.set(id,{id,parts:0,total:0,names:new Map()});
    const g=groups.get(id);g.parts++;g.total+=total;if(!Number.isSafeInteger(g.total))throw Error("Overflow");g.names.set(name,(g.names.get(name)||0)+1);
  }
  csv=csv.replace(/^\uFEFF/,"");
  for(let i=0;i<csv.length;i++){
    const c=csv[i];
    if(quoted){if(c==='"'&&csv[i+1]==='"'){field+='"';i++}else if(c==='"'){quoted=false;closed=true}else field+=c;continue}
    if(c==='"'&&!field&&!closed){quoted=true;continue}
    if(c===","||c==="\n"||c==="\r"){
      row.push(field);field="";closed=false;
      if(c!==","){if(c==="\r"&&csv[i+1]==="\n")i++;accept(row);row=[]}
    }else{if(closed||c==='"')throw Error("Malformed CSV");field+=c}
  }
  if(quoted)throw Error("Unclosed quote");if(row.length||field||closed)accept([...row,field]);
  const out=[...groups.values()].sort((a,b)=>a.id-b.id).map(g=>({id:g.id,name:[...g.names].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0))[0][0],parts:g.parts,total:g.total}));
  if(out.length!==126||seen.size!==expected.parts||out.reduce((s,g)=>s+g.total,0)!==expected.total)throw Error("Statewide coverage or totals mismatch");
  return out;
}
