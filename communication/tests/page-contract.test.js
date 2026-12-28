'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=p=>fs.readFileSync(require.resolve(p),'utf8');
const html=read('../../latihan.html');
const engine=read('../engine.js');
const conversations=JSON.parse(read('../../data/communication/conversations.json'));
const drills=JSON.parse(read('../../data/communication/drills.json'));
const semantic=JSON.parse(read('../../data/communication/semantic_categories.json'));

assert.match(html,/<div id="toast-wrap" class="toast-wrap"/,'latihan.html must provide toast container used by shared/core.js');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
assert.ok(scripts.indexOf('communication/validator.js')>=0,'validator script must be loaded');
assert.ok(scripts.indexOf('communication/validator.js')<scripts.indexOf('communication/engine.js'),'validator must load before engine');
for(const file of ['shared/core.js','shared/pinyin.js','shared/audio.js','communication/fruit-pricing.js','communication/engine.js'])assert.ok(scripts.includes(file),'missing local script '+file);
for(const name of ['chunks','patterns','drills','conversations','curriculum','semantic_categories'])assert.ok(engine.includes("'"+name+"'"),'engine data dependency missing '+name);

const drillIds=new Set(drills.items.map(x=>x.id));
const categoryIds=new Set(semantic.categories.map(x=>x.id));
for(const c of conversations.items){
 assert.ok(Array.isArray(c.turns)&&c.turns.length>0,c.id+': conversation must have turns');
 for(const [i,t] of c.turns.entries()){
  for(const id of t.expected_user_response_ids||[])assert.ok(drillIds.has(id),c.id+' turn '+i+': missing drill '+id);
  const cfg=t.response_input;
  if(!cfg)continue;
  assert.ok(Array.isArray(cfg.accepted_answers)&&cfg.accepted_answers.length,c.id+' turn '+i+': response input needs accepted answers');
  if(cfg.validation?.type==='semantic_slot'){
   assert.ok(categoryIds.has(cfg.validation.category_id),c.id+' turn '+i+': missing semantic category');
   const category=semantic.categories.find(x=>x.id===cfg.validation.category_id);
   for(const a of cfg.accepted_answers){
    const normalized=String(a.hanzi||'').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'');
    const prefixes=(cfg.validation.prefixes||[cfg.validation.prefix]).filter(Boolean);
    const prefix=prefixes.find(value=>normalized.startsWith(value));
    assert.ok(prefix,c.id+' turn '+i+': explicit answer violates semantic prefix: '+a.hanzi);
    const suffix=normalized.slice(prefix.length).replace(/^(?:一|两|三|四|五|六|七|八|九|十|几)(?:杯|瓶|碗|个|份|盒|罐|听|壶|盘|块|根|片|只|颗|袋|包|条|斤|两)/u,'');
    assert.ok(category.terms.some(x=>x.hanzi===suffix||(x.aliases||[]).includes(suffix)),c.id+' turn '+i+': explicit answer not in curated category: '+a.hanzi);
    assert.ok(a.followup?.hanzi||cfg.semantic_fallback_followup?.hanzi||i<c.turns.length-1,c.id+' turn '+i+': explicit answer lacks follow-up or next turn: '+a.hanzi);
   }
  }
 }
}
assert.match(engine,/const neutralFollowup=cfg\.semantic_fallback_followup\|\|\{hanzi:'好的。'/,'semantic fallback must remain neutral and configurable');
assert.ok(scripts.includes('shared/audio.js'),'speaking practice must retain shared local TTS');
assert.match(html,/data-mode="speaking"/,'practice navigation must expose speaking mode');
assert.match(engine,/function speaking\(\)/,'speaking mode must exist');
assert.match(engine,/navigator\.mediaDevices\?\.getUserMedia/,'microphone access must be feature-detected');
assert.match(engine,/new MediaRecorder\(/,'speaking mode must record locally through MediaRecorder');
assert.match(engine,/URL\.createObjectURL\(blob\)/,'recording preview must use a local object URL');
assert.match(engine,/URL\.revokeObjectURL\(speechObjectUrl\)/,'temporary recording URL must be released');
assert.match(engine,/getTracks\(\)\.forEach\(track=>track\.stop\(\)\)/,'microphone tracks must stop after recording');
assert.match(engine,/Batas rekaman 20 detik/,'recording duration must be bounded');
assert.match(engine,/clearTimeout\(speechRecordingTimer\)/,'recording timer must be cleared');
assert.match(engine,/if\(S\.mode==='speaking'&&m!=='speaking'\)releaseSpeechPractice\(\)/,'leaving speaking mode must release temporary recording resources');

assert.match(engine,/Catatan: penilaian di atas adalah refleksi mandiri/,'self-assessment must not be represented as automatic pronunciation scoring');


for(const [id,forms] of Object.entries({d_greet_1:['嗨'],d_thanks_1:['别客气'],d_farewell_1:['明天见','好的，明天见']})){
 const drill=drills.items.find(x=>x.id===id);
 assert.ok(drill,id+': drill must exist');
 const accepted=(drill.accepted_answers||[]).map(x=>x.text);
 for(const form of forms)assert.ok(accepted.includes(form),id+': natural response variant must be accepted: '+form);
}
assert.match(engine,/Pola nama sesuai\. Pastikan nama dan ejaannya benar\./,'name-slot feedback must clarify that it validates response shape, not the truth of the supplied name');


require('../validator.js');
const semanticValidator=globalThis.MandarinSemanticValidator;
require('../fruit-pricing.js');
const fruitPricing=globalThis.MandarinFruitPricing;
for(const quantity of [1,2,3]){
 for(const unitPrice of [9,10]){
  const total=quantity*unitPrice;
  assert.equal(fruitPricing.calculateTotal(quantity,unitPrice),total,'fruit total must match quantity × unit price');
  const settlement=fruitPricing.createSettlement(quantity,unitPrice);
  assert.ok(settlement.hanzi.includes(String({9:'九',10:'十',18:'十八',20:'二十',27:'二十七',30:'三十'}[total])),'settlement must state the calculated total in Hanzi');
 }
}
const originalPrice=fruitPricing.resolveConversationFollowup(3,2,{hanzi:'好的，就按十块钱一斤。'},null);
assert.match(originalPrice.hanzi,/两斤一共二十块/,'accepting original price must settle at 10 yuan per 斤');
const counterPrice=fruitPricing.resolveConversationFollowup(4,2,{hanzi:'好的，我给你称。'},{hanzi:'九块钱一斤，不能再便宜了。'});
assert.match(counterPrice.hanzi,/两斤一共十八块/,'accepting seller counteroffer must settle at 9 yuan per 斤');
assert.match(fruitPricing.resolveConversationFollowup(3,2,{hanzi:'九块钱一斤，不能再便宜了。'},null).hanzi,/九块钱一斤/,'counteroffer turn must preserve seller response without premature settlement');

const drinkCategory=semantic.categories.find(x=>x.id==='drink_ready_to_consume');
const drinkDrill={validation:{prefixes:['我想喝','我要'],category_id:'drink_ready_to_consume',max_suffix_chars:8,require_curated_classifiers:true}};
const drinkCategories={categories:[drinkCategory]};
assert.equal(semanticValidator.validateSemanticSlot({drill:drinkDrill,answer:'我想喝两杯水',categories:drinkCategories}).status,'correct','两杯水 must be accepted');
assert.notEqual(semanticValidator.validateSemanticSlot({drill:drinkDrill,answer:'我想喝二杯水',categories:drinkCategories}).status,'correct','二杯水 must not be accepted as a standard measure phrase');
const quantityDrill={validation:{prefixes:['我要','我想要','给我','我买','来'],min_quantity:1,max_quantity:99}};
assert.equal(semanticValidator.validateQuantityResponse({drill:quantityDrill,answer:'我要二十斤'}).status,'correct','二十斤 remains valid');
assert.notEqual(semanticValidator.validateQuantityResponse({drill:quantityDrill,answer:'我要二斤'}).status,'correct','二斤 must not be accepted for the number two before 斤');
assert.equal(semanticValidator.validateQuantityResponse({drill:quantityDrill,answer:'我要两斤'}).status,'correct','两斤 is the standard spoken form for two 斤');
assert.equal(semanticValidator.validateQuantityResponse({drill:quantityDrill,answer:'我要两斤苹果'}).status,'correct','两斤苹果 must be accepted');
const fruitQuantityDrill={validation:{prefixes:['我要','我想要','给我','我买','来'],min_quantity:1,max_quantity:3}};
assert.equal(semanticValidator.validateQuantityResponse({drill:fruitQuantityDrill,answer:'我要3斤'}).status,'correct','Arabic 3斤 is valid in the fruit dialogue');
assert.notEqual(semanticValidator.validateQuantityResponse({drill:fruitQuantityDrill,answer:'我要4斤'}).status,'correct','fruit dialogue must reject quantities outside its supported 1–3 斤 range');
assert.match(engine,/\(\[一两三123\]\)斤/,'fruit settlement must recognize both Chinese and Arabic numerals');
assert.match(engine,/S\.turn===2\?\{\.\.\.d,validation:\{\.\.\.d\.validation,max_quantity:3\}\}/,'fruit conversation must enforce its supported quantity range without narrowing general drills');
assert.match(engine,/\['那我再看看','我再看看','那我先看看','我先看看'/,'all accepted postponement variants must avoid purchase settlement');
assert.notEqual(semanticValidator.validateQuantityResponse({drill:quantityDrill,answer:'我要01斤'}).status,'correct','quantity numbers must not contain leading zeroes');
assert.equal(semanticValidator.validatePricePerUnit({drill:{},answer:'两块钱一斤'}).status,'correct','两块钱一斤 is a natural price expression');
assert.equal(semanticValidator.validatePricePerUnit({drill:{},answer:'两块一斤'}).status,'correct','两块一斤 is a natural price expression');
assert.notEqual(semanticValidator.validatePricePerUnit({drill:{},answer:'010元一斤'}).status,'correct','price numbers must not contain leading zeroes');
assert.equal(semanticValidator.validatePricePerUnit({drill:{},answer:'一百二块钱一斤'}).amount,120,'colloquial 一百二 in a price context means 120');
assert.equal(semanticValidator.validatePricePerUnit({drill:{},answer:'两百三元一斤'}).amount,230,'colloquial 两百三 in a price context means 230');
assert.equal(semanticValidator.validatePricePerUnit({drill:{},answer:'一百零二元一斤'}).amount,102,'explicit zero form preserves the exact value 102');



console.log('PASS: latihan page contract, local script order, 6 data dependencies, conversation references, semantic answers, and local speaking practice contract.');

assert.match(html,/data-mode=\"writing\"/,'practice navigation must expose writing progression');
assert.match(engine,/function writing\(\)/,'writing progression must exist');
assert.match(engine,/label:'1\. Salin'/,'writing must include copy stage');
assert.match(engine,/label:'2\. Lengkapi'/,'writing must include fill stage');
assert.match(engine,/label:'3\. Tulis jawaban'/,'writing must include composition stage');
assert.match(engine,/bukan latihan menulis tangan atau urutan guratan/,'typed writing scope must be explicit');
assert.match(engine,/bukan latihan menulis tangan atau urutan guratan/,'copy task must not claim handwriting stroke-order assessment');
assert.match(engine,/tulis jawaban sendiri/,'composition stage must be labeled as writing a response');
assert.match(engine,/const ds=items\('drills'\)\.filter\(d=>d\.id!=='d_name_2'\)/,'writing responses must follow drills available in the active curriculum stage, excluding the cloze-only item');
assert.match(engine,/jangan hanya menyalin contoh/,'writing prompts must ask learners to produce their own response');

assert.match(engine,/Latihan pendukung \(opsional\)/,'stage home must offer optional supporting skill practice');
assert.match(engine,/nav\('listening',true\)/,'stage listening must retain the active curriculum stage');
assert.match(engine,/nav\('speaking',true\)/,'stage speaking must retain the active curriculum stage');
assert.match(engine,/nav\('writing',true\)/,'stage writing must retain the active curriculum stage');
assert.match(engine,/graded-reader\.html/,'stage home must link to graded reading and comprehension');
assert.match(engine,/Tidak menjadi syarat kelulusan tahap/,'supporting skills must not become mandatory stage gates');


const foodConversation=conversations.items.find(x=>x.id==='c_order_food');
const foodQuestionIndex=foodConversation.turns.findIndex(x=>x.response_input);
const foodAnswers=foodConversation.turns[foodQuestionIndex].response_input.accepted_answers;
const foodServing=foodConversation.turns[foodQuestionIndex+1];
assert.ok(foodServing.response_by_previous_answer,'food seller response must adapt to the learner\'s selected food');
for(const answer of foodAnswers){
 const key=String(answer.hanzi).normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase();
 const reply=foodServing.response_by_previous_answer[key];
 assert.ok(reply&&reply.hanzi&&reply.pinyin&&reply.meaning&&reply.audio_text,'food choice must have a complete personalized seller response: '+answer.hanzi);
 assert.ok(reply.hanzi.includes(answer.hanzi.replace(/^我想吃/u,'').replace(/。$/u,'')),'seller response must echo the selected food: '+answer.hanzi);
}
assert.ok(engine.includes('response_by_previous_answer?.[normalizeAnswer(S.responses[i-1]?.hanzi)]'),'dialogue transcript must select the response matching the previous learner answer');
assert.ok(engine.includes('S.responses[S.turn-1]?.hanzi'),'audio playback must use the personalized seller response when available');



const helpConversation=conversations.items.find(x=>x.id==='c_ask_help');
const helpFirst=helpConversation.turns[1].response_input.accepted_answers;
const helpSecond=helpConversation.turns[2].response_input.accepted_answers;
assert.equal(helpConversation.turns.length,3,'help dialogue must add one meaningful follow-up request');
assert.ok(helpFirst.filter(x=>x.skip_next_turn).length===2,'polite refusal choices must skip the follow-up request');
assert.ok(helpFirst.filter(x=>!x.skip_next_turn).every(x=>x.followup?.hanzi==='太好了！'),'acceptance choices must lead naturally into the follow-up request');
assert.equal(helpSecond.length,3,'follow-up request must accept several natural helpful responses');
assert.ok(helpSecond.every(x=>x.followup?.hanzi),'each second-turn answer must receive a natural thanks response');
assert.ok(engine.includes('if(i>0&&S.responses[i-1]?.skip_next_turn)return;'),'transcript must hide a conditionally skipped turn');
assert.ok(engine.includes('||!!chosen.skip_next_turn'),'accepted answer metadata must support conditional branching');



assert.equal(helpConversation.completion_revision,2,'dialogue revision must invalidate earlier completion evidence');
assert.equal(helpConversation.session_revision,2,'dialogue session revision must invalidate stale in-progress sessions');
assert.ok(helpFirst.filter(x=>x.skip_next_turn).every(x=>x.followup?.hanzi==='没关系，那我问问别人。'),'refusal path must end with a coherent response');



const locationConversation=conversations.items.find(x=>x.id==='c_find_location');
assert.equal(locationConversation.turns.length,4,'location dialogue must include a direction-confirmation exchange');
const locationConfirmation=locationConversation.turns[2].response_input;
assert.ok(locationConfirmation,'the listener must confirm the directions before the dialogue closes');
assert.equal(locationConfirmation.accepted_answers.length,3,'direction confirmation must accept three natural beginner responses');
assert.ok(locationConfirmation.accepted_answers.every(x=>x.hanzi&&x.pinyin&&x.meaning),'each direction confirmation answer must include Hanzi, pinyin, and meaning');
assert.equal(locationConversation.turns[3].hanzi,'谢谢你！','the dialogue must close with a natural thank-you');
assert.equal(locationConversation.completion_revision,2,'dialogue revision must invalidate earlier completion evidence');
assert.equal(locationConversation.session_revision,2,'dialogue session revision must invalidate stale in-progress sessions');



const foodFollowup=foodConversation.turns[2];
assert.equal(foodConversation.turns.length,5,'food dialogue must include a follow-up offer and a natural closing');
assert.equal(foodFollowup.response_options.length,2,'learner must be able to decline or add another food');
assert.deepEqual(foodFollowup.response_options.map(x=>x.hanzi),['不用了，谢谢。','还要饺子。'],'food follow-up must offer a polite decline and a simple additional order');
const foodSellerFollowup=foodConversation.turns[3];
assert.ok(foodSellerFollowup.response_by_previous_answer,'seller response must adapt to whether the learner declines or adds dumplings');
assert.ok(foodSellerFollowup.response_by_previous_answer['不用了谢谢']?.hanzi,'polite decline must receive a coherent seller response');
assert.ok(foodSellerFollowup.response_by_previous_answer['还要饺子']?.hanzi.includes('饺子'),'additional dumpling order must be acknowledged by the seller');
assert.equal(foodSellerFollowup.response_options[0].hanzi,'谢谢！','learner must be able to thank the seller after the order is confirmed');
assert.equal(foodConversation.turns[4].response_options[0].hanzi,'再见！','dialogue must provide a natural farewell after the seller responds');
assert.equal(foodConversation.completion_revision,2,'food dialogue revision must invalidate earlier completion evidence');
assert.equal(foodConversation.session_revision,2,'food dialogue revision must invalidate stale in-progress sessions');



const firstMeeting=conversations.items.find(x=>x.id==='c_first_meeting');
const languageTurn=firstMeeting.turns.find(x=>(x.expected_user_response_ids||[]).includes('d_language_1'));
assert.ok(languageTurn,'first meeting must include a question about languages the learner can speak');
assert.equal(languageTurn.hanzi,'你会说哪些语言？','language question must match the existing beginner language drill');
assert.ok(firstMeeting.pattern_ids.includes('p_language'),'first meeting must reference the language ability pattern');
assert.ok(firstMeeting.chunk_ids.includes('intro_language'),'first meeting must reference the language introduction chunk');
assert.equal(firstMeeting.completion_revision,4,'expanded first meeting must invalidate earlier completion evidence');
assert.equal(firstMeeting.session_revision,2,'expanded first meeting must invalidate stale in-progress sessions');


const extendedIntroduction=conversations.items.find(x=>x.id==='c_extended_introduction');
assert.ok(extendedIntroduction.objective.includes('teman yang sedang bersama kamu'),'extended introduction must establish that the learner is accompanied by a friend');
assert.equal(extendedIntroduction.roles.find(x=>x.id==='B').label,'Kamu (sedang bersama teman)','learner role must make the friend context explicit before the friend-introduction question');
assert.equal(extendedIntroduction.turns.find(x=>(x.expected_user_response_ids||[]).includes('d_introduce_person_1')).hanzi,'这是谁？','friend introduction must continue to use the existing beginner drill prompt');
assert.ok(extendedIntroduction.completion_revision>=2,'clarified dialogue context must invalidate earlier completion evidence');
assert.ok(extendedIntroduction.session_revision>=2,'clarified dialogue context must invalidate stale in-progress sessions');


const friendIntroduction=drills.items.find(x=>x.id==='d_introduce_person_1');
assert.equal(friendIntroduction.validation.type,'name_slot','friend introduction must validate a learner-supplied name rather than only two fixed examples');
assert.deepEqual(friendIntroduction.validation.prefixes,['这是我的朋友她叫','这是我的朋友他叫'],'friend introduction must preserve the correct gendered pronoun patterns');
assert.equal(semanticValidator.validateNameResponse({drill:friendIntroduction,answer:'这是我的朋友。她叫莉娜。'}).status,'correct','learner must be able to introduce a friend using a different Chinese name');
assert.equal(semanticValidator.validateNameResponse({drill:friendIntroduction,answer:'这是我的朋友。他叫大卫。'}).status,'correct','the masculine friend-introduction pattern must remain valid');
assert.notEqual(semanticValidator.validateNameResponse({drill:friendIntroduction,answer:'这是我的朋友。她是莉娜。'}).status,'correct','friend introduction must not accept an untrained sentence structure');
assert.equal(conversations.items.find(x=>x.id==='c_extended_introduction').completion_revision,3,'friend name flexibility must invalidate previous completion evidence');
assert.equal(conversations.items.find(x=>x.id==='c_extended_introduction').session_revision,3,'friend name flexibility must invalidate stale in-progress sessions');

const workplaceStage=JSON.parse(read('../../data/communication/curriculum.json')).stages.find(x=>x.stage_id==='starter_05');
const workplacePatterns=JSON.parse(read('../../data/communication/patterns.json')).items;
const workplaceChunks=JSON.parse(read('../../data/communication/chunks.json')).items;
const workplaceConversation=conversations.items.find(x=>x.id==='c_work_instruction_basic');
const workplaceWords=JSON.parse(read('../../data/app_words.json'));
assert.ok(workplaceStage,'starter_05 workplace stage must exist');
assert.deepEqual(workplaceStage.prerequisites,['starter_04'],'workplace content must follow the four beginner foundation stages');
assert.equal(workplaceStage.drill_ids.length,6,'workplace stage must provide six focused drills');
assert.equal(workplaceStage.completion_criteria.minimum_drills_completed,6,'all focused drills must be required for this small stage');
for(const id of workplaceStage.pattern_ids)assert.ok(workplacePatterns.some(x=>x.id===id),'missing workplace pattern '+id);
for(const id of workplaceStage.chunk_ids)assert.ok(workplaceChunks.some(x=>x.id===id),'missing workplace chunk '+id);
for(const id of workplaceStage.drill_ids)assert.ok(drills.items.some(x=>x.id===id),'missing workplace drill '+id);
assert.ok(workplaceConversation,'workplace conversation must exist');
assert.equal(workplaceConversation.support_level,2,'workplace conversation must be identified as a step beyond beginner guided exchanges');
assert.equal(workplaceConversation.turns.length,4,'workplace conversation must include instruction, clarification, reporting and closing');
assert.equal(workplaceConversation.turns[1].response_input.accepted_answers.length,3,'learner must be able to confirm or request clarification in distinct ways');
assert.equal(workplaceConversation.turns[2].response_input.accepted_answers.length,3,'learner must be able to report completion or equipment problems');
assert.ok(workplaceConversation.turns[1].response_input.accepted_answers.every(x=>x.followup?.hanzi),'every workplace instruction response must receive a relevant reply');
assert.ok(workplaceConversation.turns[2].response_input.accepted_answers.every(x=>x.followup?.hanzi),'every workplace report must receive a relevant reply');
for(const word of ['设备','检查','明白','问题','经理','机器','说','慢','再','遍','先'])assert.ok(workplaceWords.some(x=>x.simplified===word),'workplace curriculum uses dictionary word '+word);
assert.ok(workplaceConversation.objective.includes('meminta pengulangan'),'workplace objective must include clarification as a communication skill');

assert.equal(workplaceConversation.turns[2].hanzi,'检查完了吗？有没有问题？','workplace report prompt must ask both about completion and findings');
assert.ok(workplaceConversation.turns[2].response_input.accepted_answers.some(x=>x.hanzi==='检查完了，没有问题。'),'learner must be able to report a completed check with no problem found');

assert.ok(!drills.items.find(x=>x.id==='d_work_check_1').prompt_hanzi.includes('主管'),'beginner workplace drill must not introduce an untaught HSK 5 job title');

const safetyStage=JSON.parse(read('../../data/communication/curriculum.json')).stages.find(x=>x.stage_id==='starter_06');
const safetyPatterns=JSON.parse(read('../../data/communication/patterns.json')).items;
const safetyChunks=JSON.parse(read('../../data/communication/chunks.json')).items;
const safetyWords=JSON.parse(read('../../data/app_words.json'));
const safetyConversation=conversations.items.find(x=>x.id==='c_workplace_safety_basic');
assert.ok(safetyStage,'starter_06 safety stage must exist');
assert.deepEqual(safetyStage.prerequisites,['starter_05'],'safety stage must follow foundational workplace communication');
assert.equal(safetyStage.drill_ids.length,6,'safety stage must provide six focused drills');
assert.equal(safetyStage.completion_criteria.minimum_drills_completed,6,'all six safety drills must be required');
for(const id of safetyStage.pattern_ids)assert.ok(safetyPatterns.some(x=>x.id===id),'missing safety pattern '+id);
for(const id of safetyStage.chunk_ids)assert.ok(safetyChunks.some(x=>x.id===id),'missing safety chunk '+id);
for(const id of safetyStage.drill_ids)assert.ok(drills.items.some(x=>x.id===id),'missing safety drill '+id);
assert.ok(safetyConversation,'safety conversation must exist');
assert.equal(safetyConversation.support_level,3,'safety dialogue must be marked as higher than basic workplace instructions');
assert.equal(safetyConversation.turns.length,4,'safety dialogue must cover warning, stop/leave, incident report and escalation');
assert.equal(safetyConversation.turns[1].response_input.accepted_answers.length,2,'safety response must acknowledge stop/leave instruction');
assert.equal(safetyConversation.turns[2].response_input.accepted_answers.length,2,'safety report must distinguish fire and injury');
for(const turn of safetyConversation.turns.filter(x=>x.response_input))assert.ok(turn.response_input.accepted_answers.every(x=>x.followup?.hanzi),'every accepted safety response must have a contextual follow-up');
for(const word of ['危险','小心','停止','不要','马上','离开','安全','事故','受伤','火','报告','经理','工作','这里'])assert.ok(safetyWords.some(x=>x.simplified===word),'safety content must use dictionary word '+word);
assert.ok(safetyChunks.find(x=>x.id==='safety_fire').context.includes('Jangan mendekati'),'fire chunk must not encourage untrained intervention');
assert.ok(safetyChunks.find(x=>x.id==='safety_injury').context.includes('Jangan memindahkan korban'),'injury chunk must not encourage unsafe victim movement');
assert.ok(safetyPatterns.find(x=>x.id==='p_safety_stop').common_mistakes.some(x=>x.includes('prosedur darurat resmi')),'safety language must remain subordinate to site emergency procedures');

assert.ok(!safetyConversation.turns.flatMap(x=>(x.response_input?.accepted_answers||[]).map(a=>a.followup?.hanzi||'')).join('').match(/指示|应急|急救|联系|现场/),'safety follow-ups must not introduce untaught advanced operational vocabulary');
assert.ok(safetyConversation.turns[2].response_input.accepted_answers.every(x=>x.followup.hanzi==='我知道了，请马上报告经理。'),'incident follow-up must remain understandable at this learning stage');

const machineStage=JSON.parse(read('../../data/communication/curriculum.json')).stages.find(x=>x.stage_id==='starter_07');
const machinePatterns=JSON.parse(read('../../data/communication/patterns.json')).items;
const machineChunks=JSON.parse(read('../../data/communication/chunks.json')).items;
const machineDrills=JSON.parse(read('../../data/communication/drills.json')).items;
const machineWords=JSON.parse(read('../../data/app_words.json'));
const machineConversation=conversations.items.find(x=>x.id==='c_machine_problem_basic');
assert.ok(machineStage,'starter_07 machine communication stage must exist');
assert.deepEqual(machineStage.prerequisites,['starter_06'],'machine communication must follow workplace safety basics');
assert.equal(machineStage.drill_ids.length,6,'machine stage must provide six focused drills');
assert.equal(machineStage.completion_criteria.minimum_drills_completed,6,'all six machine drills must be required');
for(const id of machineStage.pattern_ids)assert.ok(machinePatterns.some(x=>x.id===id),'missing machine pattern '+id);
for(const id of machineStage.chunk_ids)assert.ok(machineChunks.some(x=>x.id===id),'missing machine chunk '+id);
for(const id of machineStage.drill_ids)assert.ok(machineDrills.some(x=>x.id===id),'missing machine drill '+id);
assert.ok(machineConversation,'machine problem conversation must exist');
assert.equal(machineConversation.support_level,4,'machine problem dialogue must build on workplace and safety communication');
assert.equal(machineConversation.turns.length,3,'machine dialogue must cover symptom, help request and no-self-repair warning');
for(const turn of machineConversation.turns.filter(x=>x.response_input))assert.ok(turn.response_input.accepted_answers.every(x=>x.followup?.hanzi),'every accepted machine report/help answer must receive a contextual reply');
for(const word of ['机器','声音','正常','坏','了','请','帮助','我','需要','告诉','经理','不要','自己','修理','不'])assert.ok(machineWords.some(x=>x.simplified===word),'machine stage must use dictionary word '+word);
assert.ok(machineChunks.find(x=>x.id==='machine_no_self_repair').context.includes('terlatih, berwenang'),'machine repair caution must require training and authorization');
assert.ok(machineChunks.find(x=>x.id==='machine_sound_abnormal').context.includes('bukan diagnosis'),'machine symptom chunk must distinguish observation from diagnosis');
assert.ok(machineConversation.turns[0].response_input.accepted_answers.every(x=>x.hanzi.includes('机器')),'machine report answers must name the affected machine');
assert.ok(machineConversation.turns[2].hanzi.includes('不要自己修理'),'dialogue must explicitly discourage unauthorized self-repair');
assert.ok(!machineConversation.turns.flatMap(x=>(x.response_input?.accepted_answers||[]).map(a=>a.hanzi)).join('').match(/拆卸|电气|维修|复位/),'beginner machine dialogue must not teach technical repair or operating procedures');

const handoverStage=JSON.parse(read('../../data/communication/curriculum.json')).stages.find(x=>x.stage_id==='starter_08');
const handoverPatterns=JSON.parse(read('../../data/communication/patterns.json')).items;
const handoverChunks=JSON.parse(read('../../data/communication/chunks.json')).items;
const handoverDrills=JSON.parse(read('../../data/communication/drills.json')).items;
const handoverWords=JSON.parse(read('../../data/app_words.json'));
const handoverConversation=conversations.items.find(x=>x.id==='c_shift_handover_basic');
assert.ok(handoverStage,'starter_08 shift handover stage must exist');
assert.deepEqual(handoverStage.prerequisites,['starter_07'],'shift handover must follow machine reporting');
assert.equal(handoverStage.drill_ids.length,6,'shift handover stage must have six drills');
assert.equal(handoverStage.completion_criteria.minimum_drills_completed,6,'all six handover drills must be required');
for(const id of handoverStage.pattern_ids)assert.ok(handoverPatterns.some(x=>x.id===id),'missing handover pattern '+id);
for(const id of handoverStage.chunk_ids)assert.ok(handoverChunks.some(x=>x.id===id),'missing handover chunk '+id);
for(const id of handoverStage.drill_ids)assert.ok(handoverDrills.some(x=>x.id===id),'missing handover drill '+id);
assert.ok(handoverConversation,'shift handover dialogue must exist');
assert.equal(handoverConversation.turns.length,4,'handover dialogue must cover progress, records, quantity and next shift');
for(const turn of handoverConversation.turns.filter(x=>x.response_input))assert.ok(turn.response_input.accepted_answers.every(x=>x.followup?.hanzi),'every accepted handover response must have contextual follow-up');
for(const word of ["今天","工作","已经","完成","机器","检查","还","没有","正在","生产","多少","记录","结果","交给","班","下","一","同事","告诉","经理","好","我们","的","了","现在","先","看","知道","不","然后"])assert.ok(handoverWords.some(x=>x.simplified===word),'handover content must use dictionary word '+word);
assert.ok(handoverChunks.find(x=>x.id==='progress_not_completed').context.includes('Jangan menyatakan pekerjaan selesai'),'incomplete work must not be reported as completed');
assert.ok(handoverChunks.find(x=>x.id==='handover_next_shift').context.includes('prosedur serah-terima resmi'),'dialogue must reinforce formal shift handover records');
assert.ok(!handoverConversation.turns.flatMap(x=>(x.response_input?.accepted_answers||[]).map(a=>a.hanzi)).join('').match(/交接|产量|班长|设备维护/),'beginner dialogue must not introduce untaught specialist vocabulary');
