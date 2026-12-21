import {estimate,capture} from './logic.mjs';
const el=id=>document.getElementById(id),form=el('enquiry'),records=new Map();
const read=()=>Object.fromEntries(['customer','service','vehicle','area'].map(id=>[id,el(id).value]));
const preview=()=>{
 const {service,vehicle,area}=read(),quote=estimate(service,vehicle,area);
 el('estimate').textContent=quote?(quote.amount===null?'Outside the usual area: the team checks availability before quoting.':'Sample estimate: from $'+quote.amount+' AUD. Final price would depend on vehicle condition.'):'Choose a service and location to see what happens next.';
 el('confirmation').textContent='';
};
form.hidden=false;el('reset').hidden=false;
form.addEventListener('change',preview);
el('fill').addEventListener('click',()=>{el('customer').value='jamie';el('service').value='inside';el('vehicle').value='suv';el('area').value='mawson';preview();});
function showSteps(lines){
  el('lead-steps').replaceChildren(...lines.map(line=>{const p=document.createElement('li');p.textContent=line;return p;}));
}
form.addEventListener('submit',event=>{
 event.preventDefault();
 const {status,lead}=capture(records,read());
 if(status==='invalid'){el('confirmation').textContent='Check the sample customer, service and location.';return;}
 const outside=lead.amount===null;
 el('confirmation').textContent=status==='duplicate'?'That sample enquiry is already in the tracker. No second entry was created.':outside?'Sample enquiry captured for a service area check. Nothing has been booked.':'Sample enquiry captured. The business would confirm availability before booking.';
 showSteps([
  lead.id+' · '+lead.name+' requested: '+lead.service+' ('+lead.vehicle+').',
  'Location: '+lead.area+'.',
  'Sent to the demo queue: '+lead.route+'.',
  outside?'Next step: check travel availability and quote manually.':'Next step: confirm a time and review the $'+lead.amount+' starting estimate.',
 ]);
 el('lead-count').textContent=records.size+' sample '+(records.size===1?'enquiry':'enquiries')+' · nothing sent';
 el('show-queue').hidden=false;
});
el('reset').addEventListener('click',()=>{
 form.reset();records.clear();preview();showSteps(['Fill in the form and send a demo enquiry.']);
 el('lead-count').textContent='0 sample enquiries · nothing sent';
 el('show-queue').hidden=true;
 el('customer').focus();
});
