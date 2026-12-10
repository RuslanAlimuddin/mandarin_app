'use strict';
const assert=require('node:assert/strict');require('../validator.js');
const check=globalThis.MandarinSemanticValidator.validateSemanticSlot;
const drill={validation:{prefix:'我想喝',category_id:'drink_ready_to_consume',max_suffix_chars:8}};
const categories={categories:[
{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'水'},{hanzi:'豆浆'}]},
{id:'drink_base_or_ingredient',status:'curated',terms:[{hanzi:'蜂蜜'}]},
{id:'food_not_drink',status:'curated',terms:[{hanzi:'米饭'}]},
{id:'ambiguous_food_drink',status:'review_required',terms:[{hanzi:'汤'}]}]};
const cases=[['我想喝水','correct','accepted_category'],['我想喝豆浆','correct','accepted_category'],['我想喝蜂蜜','incorrect','wrong_category'],['我想喝米饭','incorrect','wrong_category'],['我想喝汤','needs_review','ambiguous_category'],['我想喝可乐','needs_review','unknown_term'],['我喝水想','incorrect','prefix'],['我想喝','incorrect','slot_format'],['','incorrect','empty']];
for(const [answer,status,reason] of cases){const r=check({drill,answer,categories});assert.equal(r.status,status,answer);assert.equal(r.reason,reason,answer)}
const collision={categories:[{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'茶'}]},{id:'food_not_drink',status:'curated',terms:[{hanzi:'茶'}]}]};
assert.equal(check({drill,answer:'我想喝茶',categories:collision}).status,'needs_review');
console.log('PASS: 10 kasus validator semantik.');
