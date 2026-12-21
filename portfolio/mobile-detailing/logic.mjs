export const customers=Object.freeze({jamie:'Jamie',casey:'Casey'});
export const services=Object.freeze({wash:['Exterior wash',69],inside:['Interior clean',99],full:['Full detail',179]});
export const areas=Object.freeze({mawson:'Mawson Lakes',pooraka:'Pooraka',outside:'Outside service area'});
export function estimate(service,vehicle,area){
  if(!Object.hasOwn(services,service)||!Object.hasOwn(areas,area)||!['car','suv'].includes(vehicle))return null;
  return {service:services[service][0],area:areas[area],amount:area==='outside'?null:services[service][1]+(vehicle==='suv'?25:0),route:area==='outside'?'Service area check':'Booking enquiries'};
}
export function capture(records,input){
  const quote=estimate(input.service,input.vehicle,input.area);
  if(!quote||!Object.hasOwn(customers,input.customer))return {status:'invalid'};
  const key=[input.customer,input.service,input.vehicle,input.area].join(':');
  if(records.has(key))return {status:'duplicate',lead:records.get(key)};
  const lead={...quote,name:customers[input.customer],vehicle:input.vehicle==='suv'?'SUV or ute':'Small car',id:'DEMO-'+String(records.size+1).padStart(3,'0')};
  records.set(key,lead);
  return {status:'captured',lead};
}
