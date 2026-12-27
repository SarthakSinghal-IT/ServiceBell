function valid(o){
 return typeof o.title==='string'&&o.title.trim().length>0&&o.title.length<=100&&typeof o.chef==='string'&&o.chef.trim().length>0&&o.chef.length<=30&&['Rush','Normal','Low'].includes(o.priority)&&Number.isInteger(o.stage)&&o.stage>=0&&o.stage<3&&/^\d{4}-\d\d-\d\d$/.test(o.date)&&Number.isFinite(Date.parse(o.date))&&new Date(o.date).toISOString().slice(0,10)===o.date
}
function summary(items){
 let chefs=new Map(),served=0
 for(let o of items){if(o.stage===2)served++;let a=chefs.get(o.chef)||[0,0];a[0]++;a[1]+=o.stage===2?1:0;chefs.set(o.chef,a)}
 return {total:items.length,served,pending:items.length-served,chefs}
}
function chat(text){
 return text.split(/\r?\n/).map(l=>l.trim().replace(/^\[[^\]]+\]\s*/,'' )).filter(Boolean).map(line=>{
 let m=line.match(/^([^:]{1,30}):\s*(.+)$/)
 return {chef:m?m[1].trim():'',title:m?m[2]:line}
 })
}
if(typeof module!=='undefined')module.exports={valid,summary,chat}
