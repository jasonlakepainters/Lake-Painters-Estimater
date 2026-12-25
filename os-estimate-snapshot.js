// Test-only versioned numeric snapshot. Nothing here sends a quote, edits a customer,
// or contains identity, address, notes, photos, or access codes.
export function buildOSSnapshot(record, calculated, profit) {
  if (!record || !/^job-[A-Za-z0-9-]+$/.test(record.jobId || "")) throw Error("Missing shared job ID.");
  // Until both apps are validated, only deliberately labelled fictional jobs qualify.
  if (!/^sample(?:\s|$)/i.test((record.customer || "").trim()) ||
      [record.phone,record.email,record.address,record.gateCode,record.doorCode].some(v=>String(v||"").trim())) return null;
  const finite=(value, label, max=1e9)=>{if(typeof value!=="number"||!Number.isFinite(value)||value<0||value>max)throw Error("Invalid "+label);return value;};
  const money=(v,label)=>Math.round(finite(v,label)*100)/100;
  const materials=money(calculated.materialsCost,"material cost");
  const equipment=money(calculated.equipmentCostTotal,"equipment cost");
  const sellingPrice=money(profit.selling,"selling price");
  const laborHours=Math.round(finite(calculated.totalJobHours,"job labor hours",1e6)*100)/100;
  const directCost=profit.hasCost?money(profit.cost,"direct cost"):null;
  if(directCost!==null&&directCost+0.01<materials+equipment) throw Error("Direct cost does not reconcile.");
  return {schema:"lake-painters.os.sample-estimate.v1",sourceJobId:record.jobId,sourceEstimator:"2.9.32",project:["Interior","Exterior","Deck","Other"].includes(record.project)?record.project:"Other",sellingPrice,laborHours,materials,equipment,directCost,reviewRequired:Array.isArray(calculated.unpriced)&&calculated.unpriced.length>0,ownerOverride:profit.override===true,approval:false};
}
