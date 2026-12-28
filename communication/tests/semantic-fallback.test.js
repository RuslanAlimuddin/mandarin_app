'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../validator.js');
const source=fs.readFileSync(require.resolve('../engine.js'),'utf8');
const start=source.indexOf('const normalizeAnswer=');
const end=source.indexOf('\nconst evaluateAnswer=',start);
assert.ok(start>=0&&end>start,'production answer helpers must exist');
const helpers=source.slice(start,end);
const S={data:{semantic_categories:{categories:[
{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'茶',meaning_id:'teh',classifiers:['杯','壶']},{hanzi:'水',meaning_id:'air',classifiers:['杯','瓶']},{hanzi:'柠檬水',meaning_id:'air lemon',classifiers:['杯','瓶']},{hanzi:'牛奶',meaning_id:'susu',classifiers:['杯','瓶']}]},
{id:'drink_base_or_ingredient',status:'curated',terms:[{hanzi:'蜂蜜'}]},
{id:'ambiguous_food_drink',status:'review_required',terms:[{hanzi:'汤'}]},
{id:'food_not_drink',status:'curated',terms:[{hanzi:'米饭',meaning_id:'nasi',classifiers:['碗','份']},{hanzi:'香蕉',meaning_id:'pisang',classifiers:['根','个']},{hanzi:'苹果',meaning_id:'apel',classifiers:['个','颗']}]}
]}}};
const api=new Function('window','S',`const normalizeAnswer=undefined; return (function(){${helpers}; return {normalizeAnswer,findAcceptedAnswer,evaluateSemanticResponse};})();`)(
 {MandarinSemanticValidator:globalThis.MandarinSemanticValidator},S);
const cfg={
 accepted_answers:[
 {hanzi:'我想喝茶。',followup:{hanzi:'好的，一杯茶。'}},
 {hanzi:'我想喝水。',followup:{hanzi:'好的，一杯水。'}}
 ],
 semantic_meaning_template:'Saya ingin minum {meaning}.',
 validation:{type:'semantic_slot',prefix:'我想喝',category_id:'drink_ready_to_consume',max_suffix_chars:8,require_curated_classifiers:true}
};
const neutral={hanzi:'好的。',pinyin:'Hǎo de.',meaning:'Baik.'};
function submit(value){
 const chosen=api.findAcceptedAnswer(cfg,value);
 if(chosen)return {advanced:true,followup:chosen.followup,source:'explicit'};
 const result=api.evaluateSemanticResponse(cfg,value);
 if(result.status==='correct')return {advanced:true,followup:neutral,source:'semantic'};
 return {advanced:false,status:result.status,reason:result.reason};
}
const explicit=submit('我想喝茶。');
assert.equal(explicit.advanced,true);
assert.equal(explicit.source,'explicit');
assert.equal(explicit.followup.hanzi,'好的，一杯茶。','curated follow-up must be preserved');
const measuredSemantic=submit('我想喝一杯柠檬水。');
assert.equal(measuredSemantic.advanced,true,'new curated semantic term with a measure phrase should advance through engine integration');
assert.equal(measuredSemantic.source,'semantic');
assert.equal(measuredSemantic.followup.hanzi,'好的。','measured semantic answer must use neutral fallback');
const invalidMeasure=submit('我想喝一罐柠檬水。');
assert.equal(invalidMeasure.advanced,false,'a classifier not curated for the beverage must not be accepted');
assert.equal(invalidMeasure.status,'needs_review');
assert.equal(invalidMeasure.reason,'classifier_needs_review');
const semantic=submit('我想喝柠檬水。');
assert.equal(semantic.advanced,true,'new but curated category term should advance');
assert.equal(semantic.source,'semantic');
assert.equal(semantic.followup.hanzi,'好的。','new semantic answer must use neutral fallback');
assert.equal(api.evaluateSemanticResponse(cfg,'我想喝柠檬水').meaning,'Saya ingin minum air lemon.','semantic answer meaning must use the matched curated term');
assert.equal(api.evaluateSemanticResponse(cfg,'我想喝可乐').meaning,'','unknown terms must not receive an invented meaning');
assert.equal(submit('我想喝蜂蜜').advanced,false,'ingredient is not a ready-to-drink beverage');
const unknown=submit('我想喝可乐');
assert.equal(unknown.advanced,false);
assert.equal(unknown.status,'needs_review');
assert.equal(unknown.reason,'unknown_term');
const ambiguous=submit('我想喝汤');
assert.equal(ambiguous.advanced,false);
assert.equal(ambiguous.status,'needs_review');
assert.equal(ambiguous.reason,'ambiguous_category');
assert.equal(submit('我想喝米饭').advanced,false);
const foodCfg={semantic_meaning_template:'Saya ingin makan {meaning}.',validation:{type:'semantic_slot',prefix:'我想吃',category_id:'food_not_drink',max_suffix_chars:8,require_curated_classifiers:true}};
const conversations=JSON.parse(fs.readFileSync(require.resolve('../../data/communication/conversations.json'),'utf8'));
const foodConversation=conversations.items.find(c=>c.id==='c_order_food');
const foodTurn=foodConversation.turns.find(t=>t.response_input&&t.response_input.validation&&t.response_input.validation.category_id==='food_not_drink');
assert.equal(foodTurn.response_input.validation.require_curated_classifiers,true,'food conversation must enforce curated classifiers too');
const banana=api.evaluateSemanticResponse(foodCfg,'我想吃香蕉');
assert.equal(banana.status,'correct');
assert.equal(banana.meaning,'Saya ingin makan pisang.');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃苹果').meaning,'Saya ingin makan apel.');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃可乐').meaning,'');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃牛奶').status,'incorrect');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃一个苹果').status,'correct','a curated apple classifier should be accepted');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃一碗米饭').status,'correct','a curated rice classifier should be accepted');
const invalidFoodClassifier=api.evaluateSemanticResponse(foodCfg,'我想吃一瓶苹果');
assert.equal(invalidFoodClassifier.status,'needs_review','an uncurated classifier must not be accepted');
assert.equal(invalidFoodClassifier.reason,'classifier_needs_review');
assert.equal(api.evaluateSemanticResponse(foodCfg,'我想吃苹果').status,'correct','classifier remains optional');

console.log('PASS: explicit follow-up, new curated semantic term + neutral follow-up, wrong category, unknown, ambiguous; only valid answers advance.');
