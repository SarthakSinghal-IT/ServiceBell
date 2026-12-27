const {valid,summary,chat}=require('./board'),assert=require('node:assert/strict')
let o={title:'Reserve hall',date:'2027-01-01',priority:'Rush',chef:'Ria',stage:0}
assert(valid(o))
for(let part of [{date:'2027-02-30'},{title:' '},{chef:''},{stage:3},{priority:'x'}])assert(!valid({...o,...part}))
let a=summary([o,{...o,stage:2}])
assert.deepEqual(a.chefs.get('Ria'),[2,1]);assert.equal(a.pending,1)
assert.equal(chat('[09:12] Ria: Book hall\n\nDev: Posters')[1].title,'Posters')
console.log('Validation, summary and chat tests passed')
