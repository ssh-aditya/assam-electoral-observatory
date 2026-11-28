import {aggregate} from "./aggregate.mjs";
function runTests(aggregate){
  const header="ac_no_file,part_no_file,electors_total,electors_male,electors_female,electors_third_gender,roll_year,roll_type,state_code,ac_name";
  const rows=[];for(let i=0;i<31486;i++){const id=i%126+1,p=Math.floor(i/126)+1,t=792+(i<21227?1:0);rows.push([id,p,t,t,0,0,2026,"FinalRoll","S03",'"Synthetic, '+id+'"'].join(","))}
  // Correct the artificial total to match the known snapshot.
  const delta=24958139-rows.reduce((s,r)=>s+Number(r.split(",")[2]),0);
  const first=rows[0].split(",");first[2]=first[3]=String(Number(first[2])+delta);if(Number(first[2])<0)throw Error("Invalid test fixture");rows[0]=first.join(",");
  const csv=header+"\r\n"+rows.join("\r\n");
  const out=aggregate(csv);if(out.length!==126||out[0].name!=="Synthetic, 1"||Object.keys(out[0]).sort().join()!=="id,name,parts,total")throw Error("Valid fixture failed");
  const negatives=[csv+"\n"+rows[0],csv.replace(",FinalRoll,",",DraftRoll,"),csv.replace(",S03,",",S04,"),csv.replace(header,header+",voter_id"),csv.slice(0,csv.lastIndexOf("\r\n")),csv.replace(/,(\d+),(\d+),0,0,2026/,",1,2,0,0,2026"),csv+'"'];
  for(const bad of negatives){let rejected=false;try{aggregate(bad)}catch{rejected=true}if(!rejected)throw Error("Negative fixture accepted")}
  return {valid:1,rejected:negatives.length,syntheticParts:31486};
}
console.log(runTests(aggregate));
