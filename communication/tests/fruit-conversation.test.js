'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../engine.js'),'utf8');
const start=source.indexOf('const resolveFruitSettlement=');
const end=source.indexOf(';\nconst el=',start);
assert.ok(start>=0&&end>start,'production settlement resolver must exist');
const expression=source.slice(start+'const resolveFruitSettlement='.length,end);
const resolve=new Function(`return (${expression});`)();
const pricing={
 createSettlement:(q,p)=>({hanzi:`SETTLEMENT:${q}x${p}`,meaning:`total ${q*p}`})
};
const cases=[
 [1,9,'一斤','九块钱一斤',9],
 [1,10,'一斤','十块钱一斤',10],
 [2,9,'两斤','九块钱一斤',18],
 [2,10,'两斤','十块钱一斤',20],
 [3,9,'三斤','九块钱一斤',27],
 [3,10,'三斤','十块钱一斤',30]
];
for(const [q,p,qText,pText,total] of cases){
 const responses={2:{hanzi:'我要'+qText+'。'},3:{followup:{hanzi:'好吧，'+pText+'。'}}};
 const result=resolve('c_shop_fruit',4,responses,{hanzi:'好的，谢谢！'},pricing);
 assert.equal(result.hanzi,`SETTLEMENT:${q}x${p}`);
 assert.equal(result.meaning,`total ${total}`);
}
const unchanged={hanzi:'好的，谢谢！'};
assert.equal(resolve('c_shop_fruit',4,{2:{hanzi:'我要两斤。'}},unchanged,pricing),unchanged,'missing price must preserve existing follow-up');
assert.equal(resolve('c_order_drink',4,{},unchanged,pricing),unchanged,'other conversations must not be affected');
const callIndex=source.indexOf('followup=resolveFruitSettlement(c.id,S.turn,S.responses,followup,window.MandarinFruitPricing)');
const storeIndex=source.indexOf('if(response)S.responses[S.turn]=',callIndex);
assert.ok(callIndex>=0&&storeIndex>callIndex,'settlement must be resolved before the response is saved for display');
console.log('PASS: six fruit settlements are returned before dialog response storage; missing data and other conversations remain unchanged.');
