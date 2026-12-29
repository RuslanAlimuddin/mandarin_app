'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../validator.js');

const source=fs.readFileSync(require.resolve('../engine.js'),'utf8');
const helperStart=source.indexOf('const evaluateSemanticResponse=');
const helperEnd=source.indexOf(';\nconst evaluateAnswer=',helperStart);
assert.ok(helperStart>=0&&helperEnd>helperStart,'shared semantic evaluator must exist');
const helperExpression=source.slice(helperStart+'const evaluateSemanticResponse='.length,helperEnd);
const S={data:{semantic_categories:{categories:[
{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'水'},{hanzi:'豆浆'}]},
{id:'drink_base_or_ingredient',status:'curated',terms:[{hanzi:'蜂蜜'}]},
{id:'food_not_drink',status:'curated',terms:[{hanzi:'米饭'}]},
{id:'ambiguous_food_drink',status:'review_required',terms:[{hanzi:'汤'}]}
]}}};
const evaluateSemanticResponse=new Function('window','S',`return (${helperExpression});`)(
 {MandarinSemanticValidator:globalThis.MandarinSemanticValidator},S);

const evaluatorStart=source.indexOf('const evaluateAnswer=');
const evaluatorEnd=source.indexOf(';const correct=',evaluatorStart);
assert.ok(evaluatorStart>=0&&evaluatorEnd>evaluatorStart,'production answer evaluator must exist');
const evaluatorExpression=source.slice(evaluatorStart+'const evaluateAnswer='.length,evaluatorEnd);
const normalizeAnswer=x=>String(x||'').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase();
const diagnoseStart=source.indexOf('const diagnoseRequiredElements=');
const diagnoseEnd=source.indexOf(';\nconst requiredElementsFeedback=',diagnoseStart);
const diagnoseRequiredElements=new Function('normalizeAnswer',`return (${source.slice(diagnoseStart+'const diagnoseRequiredElements='.length,diagnoseEnd)});`)(normalizeAnswer);
const requiredStart=source.indexOf('const requiredElementsFeedback=');
const requiredEnd=source.indexOf(';\nconst hintLevels=',requiredStart);
const requiredElementsFeedback=new Function('diagnoseRequiredElements',`return (${source.slice(requiredStart+'const requiredElementsFeedback='.length,requiredEnd)});`)(diagnoseRequiredElements);
const evaluateAnswer=new Function('normalizeAnswer','evaluateSemanticResponse','requiredElementsFeedback',`return (${evaluatorExpression});`)(normalizeAnswer,evaluateSemanticResponse,requiredElementsFeedback);

const cases=[
 ['exact accepted answer', {expected_answers:[{text:'你好'}]}, '你好', 'correct'],
 ['valid prefix slot', {validation:{type:'prefix',prefix:'我叫',suffix_pattern:'name'}}, '我叫小明', 'correct'],
 ['invalid prefix slot', {validation:{type:'prefix',prefix:'我叫',suffix_pattern:'name'},feedback_incorrect:'Periksa pola.'}, '你叫小明', 'incorrect'],
 ['valid semantic slot', {validation:{type:'semantic_slot',prefix:'我想喝',category_id:'drink_ready_to_consume',max_suffix_chars:8}}, '我想喝豆浆', 'correct'],
 ['wrong semantic category', {validation:{type:'semantic_slot',prefix:'我想喝',category_id:'drink_ready_to_consume',max_suffix_chars:8}}, '我想喝蜂蜜', 'incorrect'],
 ['unknown semantic term', {validation:{type:'semantic_slot',prefix:'我想喝',category_id:'drink_ready_to_consume',max_suffix_chars:8}}, '我想喝可乐', 'needs_review'],
 ['unmatched ordinary answer has safe fallback', {expected_answers:[{text:'你好'}],feedback_incorrect:'Belum cocok.'}, '再见', 'incorrect']
];
for(const [name,drill,answer,expected] of cases){
 const actual=evaluateAnswer(drill,answer);
 assert.ok(actual&&typeof actual==='object',name+': evaluator must always return a result object');
 assert.equal(actual.status,expected,name);
}
assert.match(source,/advance\(input\.value\.trim\(\),neutralFollowup,\{meaning:result\.meaning\|\|''\}\)/,'semantic fallback must advance with neutral follow-up');
console.log(`PASS: ${cases.length} production evaluator cases + conversation fallback contract.`);
