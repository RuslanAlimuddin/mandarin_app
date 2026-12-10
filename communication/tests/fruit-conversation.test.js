'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../fruit-pricing.js');
const pricing=globalThis.MandarinFruitPricing;
const source=fs.readFileSync(require.resolve('../engine.js'),'utf8');
const start=source.indexOf('const resolveFruitSettlement=');
const end=source.indexOf(';\nconst el=',start);
assert.ok(start>=0&&end>start,'production settlement resolver must exist');
const expression=source.slice(start+'const resolveFruitSettlement='.length,end);
const resolve=new Function(`return (${expression});`)();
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
 assert.equal(result.hanzi,`好的，${q===1?'一斤':q===2?'两斤':'三斤'}一共${total===9?'九':total===10?'十':total===18?'十八':total===20?'二十':total===27?'二十七':'三十'}块。`);
 assert.equal(result.meaning,`Baik, total ${q} 斤 adalah ${total} yuan.`);
}
const unchanged={hanzi:'好的，谢谢！'};
assert.equal(resolve('c_shop_fruit',4,{2:{hanzi:'我要两斤。'}},unchanged,pricing),unchanged,'missing price must preserve existing follow-up');
assert.equal(resolve('c_order_drink',4,{},unchanged,pricing),unchanged,'other conversations must not be affected');
const callIndex=source.indexOf('followup=resolveFruitSettlement(c.id,S.turn,S.responses,followup,window.MandarinFruitPricing)');
const storeIndex=source.indexOf('if(response)S.responses[S.turn]=',callIndex);
assert.ok(callIndex>=0&&storeIndex>callIndex,'settlement must be resolved before the response is saved for display');
console.log('PASS: six fruit settlements are returned before dialog response storage; missing data and other conversations remain unchanged.');
