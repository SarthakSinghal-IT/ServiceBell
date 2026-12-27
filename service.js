const $=s=>document.getElementById(s),stages=['To Do','In Progress','Served']
function date(d=0){let t=new Date();t.setDate(t.getDate()+d);return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')}
let items=['Confirm the courtyard booking','Print 120 entry bands','Cut the teaser reel','Check the PA system','Book the food stalls'].map((title,i)=>({title,chef:['Aditi','Kabir','Ria'][i%3],priority:['Rush','Normal','Low'][i%3],date:date(1+i%3),stage:Math.floor(i/2)}))
try{let saved=JSON.parse(localStorage.getItem('service.v1'));if(Array.isArray(saved)&&saved.every(valid))items=saved}catch{$('notice').textContent='Storage unavailable. Session only.'}
function node(parent,tag,text='',cls=''){let e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e}
function save(){try{localStorage.setItem('service.v1',JSON.stringify(items))}catch{$('notice').textContent='Unable to save. Keep this tab open.'}render()}
function render(){
 let s=summary(items);$('counts').textContent=s.total+' total  /  '+s.pending+' pending  /  '+s.served+' served'
 $('chefs').replaceChildren();for(let [chef,[n,k]] of s.chefs)node($('chefs'),'span',chef+' '+k+'/'+n)
 $('rail').replaceChildren()
 stages.forEach((name,j)=>{
 let col=node($('rail'),'section'),list=items.filter(o=>o.stage===j&&(!$('filter').value||o.priority===$('filter').value)&&(o.title+' '+o.chef).toLowerCase().includes($('search').value.toLowerCase()))
 node(col,'h2',name+' · '+list.length)
 if(!list.length)node(col,'p','No tickets on this rail.')
 list.forEach(o=>{
 let a=node(col,'article'),row=node(a,'div','','row'),late=o.date<date()&&j!==2
 node(row,'b','#'+String(items.indexOf(o)+1).padStart(3,'0')+' / '+o.chef)
 node(row,'small',o.priority,o.priority==='Rush'?'red':'')
 node(a,'h3',o.title);node(a,'time',(late?'Overdue · ':'Due ')+o.date,late?'red':'')
 let foot=node(a,'footer'),select=node(foot,'select');select.setAttribute('aria-label','Move '+o.title)
 stages.forEach((st,i)=>select.add(new Option(st,i,false,i===j)))
 select.onchange=()=>{o.stage=+select.value;save()}
 node(foot,'button','Edit').onclick=()=>edit(o)
 node(foot,'button','Delete').onclick=()=>{if(confirm('Remove this order?')){items.splice(items.indexOf(o),1);save()}}
 })
 })
}
let current,queue=[],form=$('ticket'),fields=form.elements
function edit(o=null,draft={}){
 current=o;let a=o||draft;$('heading').textContent=o?'Edit ticket':'New ticket'
 fields.dish.value=a.title||'';fields.cook.value=a.chef||'';fields.due.value=a.date||date(1);fields.urgency.value=a.priority||'Normal'
 $('editor').showModal()
}
function next(){if(queue.length)edit(null,queue.shift())}
form.onsubmit=e=>{
 e.preventDefault()
 let obj={title:fields.dish.value.trim(),chef:fields.cook.value.trim(),priority:fields.urgency.value,date:fields.due.value,stage:current?.stage??0}
 if(!valid(obj))return alert('Enter a title (1–100 characters), chef (1–30) and valid date.')
 if(current)Object.assign(current,obj);else items.push(obj)
 save();$('editor').close();next()
}
$('editor').oncancel=()=>queue=[]
$('cancel').onclick=()=>{$('editor').close();next()}
$('add').onclick=()=>edit()
$('filter').onchange=$('search').oninput=render
$('paste').onclick=()=>$('intake').showModal()
$('closeChat').onclick=()=>$('intake').close()
$('lines').oninput=()=>{
 $('batch').replaceChildren()
 chat($('lines').value).forEach(o=>{let l=node($('batch'),'label'),c=node(l,'input');c.type='checkbox';c.draft=o;node(l,'span',(o.chef||'Unassigned')+' · '+o.title)})
}
$('approve').onclick=()=>{
 queue=Array.from(document.querySelectorAll('#batch input:checked'),c=>c.draft)
 if(!queue.length)return alert('Select at least one message.')
 $('intake').close();$('batch').replaceChildren();$('lines').value='';next()
}
async function forecast(){
 let el=$('weather');el.textContent='Checking Vellore rain…'
 try{
 let r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=79.16&daily=precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=2',{signal:AbortSignal.timeout(9000)})
 if(!r.ok)throw Error()
 let p=(await r.json()).daily.precipitation_probability_max[1]
 if(!Number.isFinite(p))throw Error()
 el.textContent='Tomorrow · '+p+'% rain · '+(p>=50?'Reserve indoor space':'Check before setup')
 }catch{el.textContent='Forecast unavailable ';node(el,'button','Retry').onclick=forecast}
}
render();forecast()
