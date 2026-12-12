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
const skipStart=source.indexOf('const shouldSkipFruitConfirmation=');
const skipEnd=source.indexOf(';\nconst resolveFruitSettlement=',skipStart);
assert.ok(skipStart>=0&&skipEnd>skipStart,'production branch selector must exist');
const shouldSkip=new Function(`return (${source.slice(skipStart+'const shouldSkipFruitConfirmation='.length,skipEnd)});`)();
assert.equal(shouldSkip('c_shop_fruit',3,{hanzi:'好，就按这个价格买。'}),true,'accepting the initial price skips the redundant buy-confirmation turn');
assert.equal(shouldSkip('c_shop_fruit',3,{hanzi:'可以便宜一点吗？'}),false,'bargaining still requires a later purchase decision');
assert.equal(shouldSkip('c_shop_fruit',4,{hanzi:'好的。'}),false,'negotiated-price confirmation is not skipped');
assert.equal(shouldSkip('c_order_drink',3,{hanzi:'好，就按这个价格买。'}),false,'other conversations are unaffected');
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
for(const [q,qText,total] of [[1,'一斤',10],[2,'两斤',20],[3,'三斤',30]]){
 const responses={2:{hanzi:'我要'+qText+'。'}};
 const result=resolve('c_shop_fruit',3,responses,{hanzi:'好的，就按十块钱一斤。'},pricing);
 const totalText={10:'十',20:'二十',30:'三十'}[total];
 assert.equal(result.hanzi,`好的，十块钱一斤。${qText}一共${totalText}块。`,'accepted initial price must confirm price and show the calculated total');
 assert.match(result.pinyin,/shí kuài qián yì jīn/u,'accepted-price settlement must include the unit-price pinyin');
 assert.match(result.meaning,/10 yuan per 斤/u,'accepted-price settlement must explain the agreed unit price');
 assert.doesNotMatch(result.meaning,/Baik, total/u,'accepted-price settlement explanation must not repeat the opening acknowledgement');
}
const unchanged={hanzi:'好的，谢谢！'};
assert.equal(resolve('c_shop_fruit',4,{2:{hanzi:'我要两斤。'}},unchanged,pricing),unchanged,'missing price must preserve existing follow-up');
assert.equal(resolve('c_order_drink',4,{},unchanged,pricing),unchanged,'other conversations must not be affected');
const callIndex=source.indexOf('followup=resolveFruitSettlement(c.id,S.turn,S.responses,followup,window.MandarinFruitPricing)');
const storeIndex=source.indexOf('if(response)S.responses[S.turn]=',callIndex);
assert.ok(callIndex>=0&&storeIndex>callIndex,'settlement must be resolved before the response is saved for display');
assert.ok(source.includes('skip_next_turn:skipFruitConfirmation'),'branch choice must persist in the saved response for resume');
assert.ok(source.includes('if(i===4&&S.responses[3]&&S.responses[3].skip_next_turn)return'),'skipped confirmation must not reappear in conversation history');
assert.ok(source.includes('S.turn+=skipFruitConfirmation?2:1'),'accepted initial price must move directly to payment turn');
console.log('PASS: six negotiated-price settlements and three accepted-price settlements are returned before dialog response storage; missing data and other conversations remain unchanged.');
