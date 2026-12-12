'use strict';
const assert=require('node:assert/strict');require('../validator.js');
const check=globalThis.MandarinSemanticValidator.validateSemanticSlot;
const drill={validation:{prefixes:['我想喝','我要'],category_id:'drink_ready_to_consume',max_suffix_chars:8}};
const categories={categories:[
{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'水'},{hanzi:'豆浆'}]},
{id:'drink_base_or_ingredient',status:'curated',terms:[{hanzi:'蜂蜜'}]},
{id:'food_not_drink',status:'curated',terms:[{hanzi:'米饭'},{hanzi:'苹果'}]},
{id:'ambiguous_food_drink',status:'review_required',terms:[{hanzi:'汤'}]}]};
const cases=[['我想喝水','correct','accepted_category'],['我想喝豆浆','correct','accepted_category'],['我要水','correct','accepted_category'],['我要一杯水','correct','accepted_category'],['我要一瓶豆浆','correct','accepted_category'],['我想喝一杯水','correct','accepted_category'],['我想喝一瓶豆浆','correct','accepted_category'],['我想喝蜂蜜','incorrect','wrong_category'],['我想喝一杯蜂蜜','incorrect','wrong_category'],['我要蜂蜜','incorrect','wrong_category'],['我要一杯蜂蜜','incorrect','wrong_category'],['我想喝米饭','incorrect','wrong_category'],['我想喝汤','needs_review','ambiguous_category'],['我想喝一碗汤','needs_review','ambiguous_category'],['我想喝可乐','needs_review','unknown_term'],['我想喝一杯可乐','needs_review','unknown_term'],['我喝水想','incorrect','prefix'],['我想喝','incorrect','slot_format'],['','incorrect','empty']];
for(const [answer,status,reason] of cases){const r=check({drill,answer,categories});assert.equal(r.status,status,answer);assert.equal(r.reason,reason,answer)}
const collision={categories:[{id:'drink_ready_to_consume',status:'curated',terms:[{hanzi:'茶'}]},{id:'food_not_drink',status:'curated',terms:[{hanzi:'茶'}]}]};
assert.equal(check({drill,answer:'我想喝茶',categories:collision}).status,'needs_review');
const foodDrill={validation:{prefix:'我想吃',category_id:'food_not_drink',max_suffix_chars:8}};
assert.equal(check({drill:foodDrill,answer:'我想吃一个苹果',categories}).status,'correct');
assert.equal(check({drill:foodDrill,answer:'我想吃一碗米饭',categories}).status,'correct');
assert.equal(check({drill:foodDrill,answer:'我想吃一杯水',categories}).reason,'wrong_category');
assert.equal(check({drill:foodDrill,answer:'我想吃一个可乐',categories}).reason,'unknown_term');
const productionCategories=require('../../data/communication/semantic_categories.json');
const productionCases=[
 ['我想喝可乐','correct'],
 ['我想喝一杯柠檬水','correct'],
 ['我想喝果茶','correct'],
 ['我想喝菊花茶','correct'],
 ['我想喝蜂蜜','incorrect'],
 ['我想吃鸡蛋','correct'],
 ['我想吃面条','correct'],
 ['我想吃饺子','correct'],
 ['我想吃香蕉','correct'],
 ['我想吃鸡肉','correct'],
 ['我想吃鱼','correct']
];
for(const [answer,status] of productionCases){
 const selectedDrill=answer.startsWith('我想喝')?drill:foodDrill;
 assert.equal(check({drill:selectedDrill,answer,categories:productionCategories}).status,status,answer);
}

// Every curated food term must work in the basic 我想吃 + food pattern.
const productionFoodTerms=productionCategories.categories.find(c=>c.id==='food_not_drink').terms;
for(const term of productionFoodTerms){
 assert.equal(check({drill:foodDrill,answer:'我想吃'+term.hanzi,categories:productionCategories}).status,'correct','我想吃'+term.hanzi);
}
// Check classifier examples whose usage is natural for the selected food.
for(const answer of ['我想吃一个苹果','我想吃一碗米饭','我想吃一个包子','我想吃一份饺子','我想吃一根香蕉','我想吃一条鱼']){
 assert.equal(check({drill:foodDrill,answer,categories:productionCategories}).status,'correct',answer);
}

// Classifier compatibility: mismatches are rejected instead of silently accepted.
for(const answer of ['我想吃一杯苹果','我想吃一瓶米饭','我想吃一根包子','我想吃一条香蕉','我想吃一碗鸡蛋']){
 assert.equal(check({drill:foodDrill,answer,categories:productionCategories}).reason,'classifier_needs_review',answer);
}
// Omitting a classifier remains valid for basic beginner answers.
for(const answer of ['我想吃苹果','我想吃米饭','我想吃饺子']){
 assert.equal(check({drill:foodDrill,answer,categories:productionCategories}).status,'correct',answer);
}

const productionDrinkTerms=productionCategories.categories.find(c=>c.id==='drink_ready_to_consume').terms;
for(const term of productionDrinkTerms){
 for(const answer of ['我想喝'+term.hanzi,'我要一杯'+term.hanzi]){
  assert.equal(check({drill,answer,categories:productionCategories}).status,'correct',answer);
 }
}
const ingredientTerms=productionCategories.categories.find(c=>c.id==='drink_base_or_ingredient').terms;
for(const term of ingredientTerms){
 for(const answer of ['我想喝'+term.hanzi,'我要一杯'+term.hanzi]){
  assert.equal(check({drill,answer,categories:productionCategories}).status,'incorrect',answer);
 }
}
const productionAmbiguous=productionCategories.categories.find(c=>c.id==='ambiguous_food_drink').terms;
for(const term of productionAmbiguous){
 assert.equal(check({drill,answer:'我想喝'+term.hanzi,categories:productionCategories}).status,'needs_review','我想喝'+term.hanzi);
}
const nationalityDrill={validation:{prefix:'我是',category_id:'nationality_person',max_suffix_chars:8}};
const nationalityCases=[
 ['我是印度尼西亚人','correct'],
 ['我是中国人','correct'],
 ['我是美国人','correct'],
 ['我是日本人','correct'],
 ['我是新加坡人','correct'],
 ['我是马来西亚人','correct'],
 ['我是英国人','correct'],
 ['我是澳大利亚人','correct'],
 ['我是火星人','needs_review'],
 ['我是米饭','incorrect']
];
for(const [answer,status] of nationalityCases){
 assert.equal(check({drill:nationalityDrill,answer,categories:productionCategories}).status,status,answer);
}
console.log('PASS: 19 kasus fixture + 11 kategori produksi + 10 kebangsaan.');

const priceCases=[
 ['十块钱一斤','correct'],['苹果十块钱一斤','correct'],['十二块钱一斤','correct'],
 ['十五元每斤','correct'],['十块五毛一斤','correct'],['十块五一斤','correct'],
 ['10元一斤','correct'],['10.5元一斤','correct'],['零元一斤','incorrect'],
 ['十块钱','incorrect'],['十块钱一公斤','incorrect'],['十块钱一斤苹果一共','incorrect'],
 ['十块钱一斤半','incorrect'],['十十块钱一斤','incorrect'],['一二三元一斤','incorrect'],['苹果很好吃','incorrect'],['十块钱每个','incorrect']
];
for(const [answer,status] of priceCases){
 assert.equal(globalThis.MandarinSemanticValidator.validatePricePerUnit({answer}).status,status,answer);
}
console.log('PASS: price per-unit grammar ('+priceCases.length+' cases).');

const nameCases=[
 ['我叫安娜','correct'],['我的名字叫安娜','correct'],
 ['我叫鲁斯兰·阿利穆丁','correct'],['我的名字叫鲁斯兰·阿利穆丁','correct'],
 ['我叫Alexander','correct'],['我叫Mary-Jane','correct'],
 ['我叫苹果','correct'],['我叫张三','correct'],
 ['我叫','incorrect'],['我的名字叫','incorrect'],
 ['我叫123','incorrect'],['我叫😊','incorrect'],
 ['我叫·安娜','incorrect'],['我叫安娜·','incorrect'],
 ['我叫安娜-','incorrect'],
 ['我叫ABCDEFGHIJKLMNOPQRSTUVWXY','incorrect']
];
const nameDrill={validation:{type:'name_slot',prefixes:['我叫','我的名字叫'],max_suffix_chars:24}};
for(const [answer,status] of nameCases){
 assert.equal(globalThis.MandarinSemanticValidator.validateNameResponse({drill:nameDrill,answer}).status,status,answer);
}
console.log('PASS: name slot format ('+nameCases.length+' cases).');

const locationDrill={validation:{type:'location_slot',prefixes:['洗手间在','在'],locations:['前面','后面','左边','右边','楼上','楼下','里面','外面','旁边','那边','这边','这里','那里','这儿','那儿'],max_suffix_chars:8,unknown_policy:'needs_review'}};
const locationCases=[
 ['在前面','correct','accepted_location'],
 ['在后面','correct','accepted_location'],
 ['在左边','correct','accepted_location'],
 ['在右边','correct','accepted_location'],
 ['在楼上','correct','accepted_location'],
 ['在楼下','correct','accepted_location'],
 ['在里面','correct','accepted_location'],
 ['在外面','correct','accepted_location'],
 ['在旁边','correct','accepted_location'],
 ['在那边','correct','accepted_location'],
 ['在这边','correct','accepted_location'],
 ['在这里','correct','accepted_location'],
 ['在那里','correct','accepted_location'],
 ['在这儿','correct','accepted_location'],
 ['在那儿','correct','accepted_location'],
 ['洗手间在前面','correct','accepted_location'],
 ['洗手间在左边','correct','accepted_location'],
 ['在学校','needs_review','unknown_location'],
 ['洗手间在地铁站','needs_review','unknown_location'],
 ['前面','incorrect','prefix'],
 ['在','incorrect','location_format'],
 ['在😊','incorrect','location_format'],
 ['在前面学校','needs_review','unknown_location']
];
for(const [answer,status,reason] of locationCases){
 const result=globalThis.MandarinSemanticValidator.validateLocationResponse({drill:locationDrill,answer});
 assert.equal(result.status,status,answer);
 assert.equal(result.reason,reason,answer);
}
console.log('PASS: location slot ('+locationCases.length+' cases).');

const quantityDrill={validation:{type:'quantity_slot',prefixes:['我想要','我要','给我','我买','来'],min_quantity:1,max_quantity:99,unit:'斤',optional_item:'苹果'}};
const quantityCases=[
 ['我要一斤','correct','accepted_quantity',1],
 ['我要两斤','correct','accepted_quantity',2],
 ['我要二斤','incorrect','quantity_format'],
 ['我要三斤苹果','correct','accepted_quantity',3],
 ['给我四斤','correct','accepted_quantity',4],
 ['我买五斤苹果','correct','accepted_quantity',5],
 ['我想要十斤','correct','accepted_quantity',10],
 ['来二十斤苹果','correct','accepted_quantity',20],
 ['我要99斤','correct','accepted_quantity',99],
 ['我要100斤','incorrect','quantity_range'],
 ['我要零斤','incorrect','quantity_format'],
 ['我要零十斤','incorrect','quantity_format'],
 ['我要零一斤','incorrect','quantity_format'],
 ['我要二百斤','incorrect','quantity_range'],
 ['我要两公斤','incorrect','quantity_format'],
 ['两斤','incorrect','prefix'],
 ['我要斤','incorrect','quantity_format'],
 ['我要两斤苹果香蕉','incorrect','quantity_format'],
 ['我要两斤😊','incorrect','quantity_format'],
 ['我要零斤','incorrect','quantity_format']
];
for(const [answer,status,reason,amount] of quantityCases){
 const result=globalThis.MandarinSemanticValidator.validateQuantityResponse({drill:quantityDrill,answer});
 assert.equal(result.status,status,answer);
 assert.equal(result.reason,reason,answer);
 if(amount!==undefined)assert.equal(result.amount,amount,answer);
}
console.log('PASS: quantity slot ('+quantityCases.length+' cases).');


// Multi-language speaking slot: each language must independently belong to the curated language category.
const languageDrill={validation:{prefixes:['我会说一点儿','我会说'],category_id:'spoken_language',max_suffix_chars:16}};
const languageCases=[
 ['我会说印尼语','correct'],
 ['我会说一点儿中文','correct'],
 ['我会说印尼语和英语','correct'],
 ['我会说印尼语和一点儿中文','correct'],
 ['我会说一点儿中文和英语','correct'],
 ['我会说印尼语和马来语和英语','correct'],
 ['我会说米饭','incorrect'],
 ['我会说印尼语和米饭','incorrect'],
 ['我会说印尼语和火星语','needs_review'],
 ['我会说印尼语和','incorrect'],
 ['我会说印尼语和印尼语','incorrect'],
 ['我会说','incorrect'],
 ['我会说😊','incorrect']
];
for(const [answer,status] of languageCases){
 assert.equal(check({drill:languageDrill,answer,categories:productionCategories}).status,status,answer);
}
console.log('PASS: spoken-language multi-slot ('+languageCases.length+' cases).');
