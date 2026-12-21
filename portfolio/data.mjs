/** Fictional client-style samples. Each function runs locally; no network/tool access. */
const sample = (id,title,category,description,input,expected,run) => ({id,title,category,description,input,exampleInput:input,expected,run});
function csv(s) {
  const rows=[]; let row=[], field='', quoted=false, after=false;
  for (let i=0;i<s.length;i++) {
    const c=s[i];
    if (quoted) {
      if(c==='"' && s[i+1]==='"') { field+='"'; i++; }
      else if(c==='"') { quoted=false; after=true; }
      else field+=c;
    } else if(c===',' || c==='\n' || c==='\r') {
      row.push(field); field=''; after=false;
      if(c!==',') { if(c==='\r' && s[i+1]==='\n') i++; rows.push(row); row=[]; }
    } else if(c==='"' && !field && !after) quoted=true;
    else if(c==='"' || after) throw Error('Unexpected character in CSV near offset '+i);
    else field+=c;
  }
  if(quoted) throw Error('Unclosed quoted CSV field');
  if(field||row.length||after) { row.push(field); rows.push(row); }
  return rows.filter(r=>r.some(c=>c.trim()));
}
const group=(a,fn)=>{const m=new Map();for(const x of a){const k=fn(x);m.set(k,[...(m.get(k)||[]),x]);}return m;};
const cents=(n)=>{if(!Number.isSafeInteger(n)||n<0) throw Error('Amounts must be nonnegative integer cents');return n;};
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
export const samples = [
sample('csv-clean','Clean a messy customer CSV','Data cleanup','Preserve customer IDs, normalise whitespace and email case, and separate invalid and duplicate rows instead of silently dropping them.',
'customer_id,name,email\n001," Lee, Jo ",JO@EXAMPLE.TEST\n001,"Lee, Jo",jo@example.test\n002,Alex,bad',
{clean:[{customer_id:'001',name:'Lee, Jo',email:'jo@example.test'}],exceptions:[{record:3,reason:'duplicate'},{record:4,reason:'invalid email'}]},
s=>{
  const [h,...rows]=csv(s);
  if(h?.join(',')!=='customer_id,name,email') throw Error('Expected customer_id,name,email headers');
  const clean=[],exceptions=[], seen=new Map();
  rows.forEach((row,i)=>{
    const [customer_id,name,raw]=row.map(v=>v.trim());
    const email=raw?.toLowerCase();
    let reason= row.length!==3 || !customer_id || !name?'invalid columns':!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?'invalid email':null;
    if(!reason && seen.has(customer_id)) reason=seen.get(customer_id)===JSON.stringify([name,email])?'duplicate':'conflicting ID';
    if(reason) exceptions.push({record:i+2,reason});else{seen.set(customer_id,JSON.stringify([name,email]));clean.push({customer_id,name,email});}
  });
  return {clean,exceptions};
}),
sample('invoice-match','Match jobs to invoices','Invoice reconciliation','Match on job ID, report missing or multiple invoices, and retain unknown invoice references for review.',
{jobs:[{id:'J-01',expected:7200},{id:'J-02',expected:12500},{id:'J-03',expected:9000}],invoices:[{id:'I-11',job:'J-01',amount:7200},{id:'I-12',job:'J-03',amount:9000},{id:'I-13',job:'J-03',amount:9000},{id:'I-14',job:'J-99',amount:3200}]},
{matched:[{job:'J-01',invoice:'I-11'}],exceptions:[{job:'J-02',reason:'missing'},{job:'J-03',reason:'multiple',invoices:['I-12','I-13']},{job:'J-99',invoice:'I-14',reason:'unknown job'}]},
({jobs,invoices})=>{
const ids=new Set(jobs.map(j=>j.id));if(ids.size!==jobs.length)throw Error('Repeated job ID');
const byJob=group(invoices,i=>i.job), matched=[],exceptions=[];
for(const j of jobs){cents(j.expected); const a=byJob.get(j.id)||[];
if(!a.length)exceptions.push({job:j.id,reason:'missing'});
else if(a.length>1)exceptions.push({job:j.id,reason:'multiple',invoices:a.map(i=>i.id)});
else if(cents(a[0].amount)!==j.expected)exceptions.push({job:j.id,invoice:a[0].id,reason:'amount mismatch',difference:a[0].amount-j.expected});
else matched.push({job:j.id,invoice:a[0].id});}
for(const i of invoices){cents(i.amount); if(!ids.has(i.job))exceptions.push({job:i.job,invoice:i.id,reason:'unknown job'});}
return {matched,exceptions};}),
sample('stock-reconcile','Compare stock counts','Inventory & listings','Compare system and counted stock by exact SKU, flag duplicate or missing counts, and expose unexpected stock.',
{system:[{sku:'0007',qty:8},{sku:'0008',qty:1},{sku:'0009',qty:2}],counted:[{sku:'0007',qty:5},{sku:'0008',qty:1},{sku:'0010',qty:4}]},
{variances:[{sku:'0007',system:8,counted:5,delta:-3}],matched:1,exceptions:[{sku:'0009',reason:'not counted'},{sku:'0010',reason:'not in system'}]},
({system,counted})=>{
const expected=group(system,x=>x.sku), actual=group(counted,x=>x.sku),variances=[],exceptions=[];let matched=0;
for(const x of [...system,...counted])cents(x.qty);
for(const [sku,s] of expected){const a=actual.get(sku)||[];
if(s.length!==1||a.length>1)exceptions.push({sku,reason:'duplicate SKU'});
else if(!a.length)exceptions.push({sku,reason:'not counted'});
else if(s[0].qty===a[0].qty)matched++;
else variances.push({sku,system:s[0].qty,counted:a[0].qty,delta:a[0].qty-s[0].qty});}
for(const [sku] of actual)if(!expected.has(sku))exceptions.push({sku,reason:'not in system'});
return {variances,matched,exceptions};}),
sample('spreadsheet-pivot','Build a weekly sales pivot','Spreadsheet reporting','Aggregate fictional order rows by branch and service using exact cents, with branch totals.',
[{branch:'North',service:'Install',cents:5100},{branch:'North',service:'Repair',cents:2400},{branch:'North',service:'Install',cents:900},{branch:'South',service:'Repair',cents:6000}],
{columns:['Install','Repair'],rows:[{branch:'North',amounts:[6000,2400],total:8400},{branch:'South',amounts:[0,6000],total:6000}],total:14400},
rows=>{
const columns=[...new Set(rows.map(x=>x.service))].sort();const g=group(rows,x=>x.branch);
return {columns,rows:[...g].sort(([a],[b])=>a.localeCompare(b)).map(([branch,list])=>({
branch,amounts:columns.map(k=>sum(list.filter(x=>x.service===k),x=>cents(x.cents))),total:sum(list,x=>cents(x.cents))})),total:sum(rows,x=>cents(x.cents))};}),
sample('pdf-text-table','Turn transcribed invoice lines into a table','Document processing','Parse a supplied fictional PDF transcription, convert amounts to cents, and preserve unreadable or unsupported rows for review. This does not read the PDF itself or perform OCR.',
'0042 | Fasteners | $12.40\n0043 | Brackets | unreadable\n0044 | Seal | $7.90',
{rows:[{code:'0042',item:'Fasteners',cents:1240},{code:'0044',item:'Seal',cents:790}],exceptions:[{line:2,reason:'unreadable or unsupported row'}],total:2030},
s=>{
const rows=[],exceptions=[];
s.split(/\r?\n/).forEach((line,i)=>{if(!line.trim())return;
const m=line.match(/^\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*\$(\d+)\.(\d{2})\s*$/);
if(!m){exceptions.push({line:i+1,reason:'unreadable or unsupported row'});return;}
rows.push({code:m[1],item:m[2],cents:cents(Number(m[3])*100+Number(m[4]))});
});return {rows,exceptions,total:sum(rows,x=>x.cents)};}),
sample('kpi-summary','Create a quote-to-invoice KPI snapshot','Dashboards & KPI reports','Calculate acceptance and payment collection using explicit denominators; return null when the rate cannot be computed.',
[{quote:'accepted',invoiced:17000,paid:9000},{quote:'accepted',invoiced:3000,paid:3000},{quote:'declined',invoiced:0,paid:0},{quote:'open',invoiced:0,paid:0}],
{quotes:4,decided:3,accepted:2,acceptancePct:66.7,invoicedCents:20000,paidCents:12000,outstandingCents:8000,collectionPct:60},
rows=>{
for(const x of rows){if(!['accepted','declined','open'].includes(x.quote))throw Error('Unknown quote status');
if(cents(x.paid)>cents(x.invoiced))throw Error('Paid exceeds invoice amount');}
const decided=rows.filter(x=>x.quote!=='open').length,accepted=rows.filter(x=>x.quote==='accepted').length;
const invoicedCents=sum(rows,x=>x.invoiced),paidCents=sum(rows,x=>x.paid);
const pct=(n,d)=>d?Math.round(1000*n/d)/10:null;
return {quotes:rows.length,decided,accepted,acceptancePct:pct(accepted,decided),invoicedCents,paidCents,outstandingCents:invoicedCents-paidCents,collectionPct:pct(paidCents,invoicedCents)};})
];
export default samples;
