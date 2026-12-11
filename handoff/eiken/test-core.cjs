const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('node:path');
const p=path.join(__dirname,'preview')+'/'; let html='';
const app={set innerHTML(s){html=s;},querySelectorAll(){return [];}};
const el=()=>({addEventListener(){},remove(){},classList:{add(){},remove(){}}});
const cache={};const ctx={console,window:null,scrollTo(){},document:{querySelector:s=>s==='#app'?app:el()},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},setTimeout:()=>1};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['data.js','exp.js','expansion.js','expansion2.js'])vm.runInContext(fs.readFileSync(p+f,'utf8'),ctx,{filename:f});
let test=fs.readFileSync(p+'index.html','utf8').split('<script>')[1].split('</script>')[0];
test=test.replace('else home();','else { globalThis.qa={planRounds,rounds,candidates,result,COURSES,set: data=>S=data}; }');
vm.runInContext(test,ctx);
const q=ctx.qa, levels=['5','4','3','p2','2'];const nums={};
for(const course of q.COURSES)for(const l of levels){
 const rr=q.planRounds(course.id,l), ids=rr.flat().map(x=>x.unique);
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(rr.every(s=>s.length===10));
 nums[course.id+' '+l]=rr.length;
}
assert.deepEqual(Array.from(q.planRounds('R1','2')[0],x=>x.actual),['3','p2','p2','p2','2','2','2','2','2','2']);
q.rounds('L2','2');assert.ok(html.includes('2級のリスニングは準備中です'));
assert.equal((html.match(/disabled/g)||[]).length,10);
cache.tt_kyu_v1=JSON.stringify({target:'5',seen:{keep:1},readReview:{keep:{ok:true}},stats:{R1_5:{n:2,ok:2,sets:1,best:3}}});
for(const n of [8,10,3]){
 q.set({cid:'R1',lv:'5',no:1,n:10,ok:n,newQ:10});q.result();
 assert.ok(html.includes(n===8?'8割で合格':n===10?'完璧':'また挑戦'));
 q.rounds('R1','5');assert.match(html,new RegExp('data-round="1" data-state="'+(n===8?'pass':'perfect')+'"'));
}
let r=JSON.parse(cache.tt_kyu_v1);assert.equal(r.roundBest.R1_5_1,10);assert.equal(r.seen.keep,1);assert.equal(r.readReview.keep.ok,true);assert.equal(r.stats.R1_5.best,3);
console.log(JSON.stringify(nums));console.log('PASS: unique 10-question rounds, grade mix, pending, thresholds, saved highest result and previous records');
