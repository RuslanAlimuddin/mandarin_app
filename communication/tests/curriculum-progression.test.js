'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data/communication', name + '.json'), 'utf8'));
const curriculum = read('curriculum');
const chunks = read('chunks').items;
const patterns = read('patterns').items;
const drills = read('drills').items;
const conversations = read('conversations').items;
const engine = fs.readFileSync(path.join(root, 'communication/engine.js'), 'utf8');
const byId = items => new Map(items.map(item => [item.id, item]));
const maps = {
  chunks: byId(chunks),
  patterns: byId(patterns),
  drills: byId(drills),
  conversations: byId(conversations)
};
const stage = id => curriculum.stages.find(item => item.stage_id === id);
const normalize = value => value.normalize('NFKC').replace(/[。！？!?，,、；;：:]/g, '').replace(/\s/g, '').toLowerCase();

for (const item of curriculum.stages) {
  for (const [field, map] of Object.entries(maps)) {
    const key = ({ chunks: 'chunk_ids', patterns: 'pattern_ids', drills: 'drill_ids', conversations: 'conversation_ids' })[field];
    for (const id of item[key] || []) assert.ok(map.has(id), item.stage_id + ' references missing ' + field + ': ' + id);
  }
  const criteria = item.completion_criteria || {};
  assert.ok(criteria.minimum_drills_completed >= item.drill_ids.length,
    item.stage_id + ' must require every listed core drill');
  for (const id of criteria.required_conversation_ids || []) {
    assert.ok((item.conversation_ids || []).includes(id), item.stage_id + ' requires a conversation not listed in the stage: ' + id);
    assert.ok(maps.conversations.has(id), item.stage_id + ' requires a missing conversation: ' + id);
  }
}
assert.ok(engine.includes('requiredConversationIds.every(id=>{const conversation='),
  'engine must enforce every required conversation before stage completion');
assert.ok(engine.includes("progress['conversation_revision:'+id]===conversation.completion_revision"),
  'revised conversations must invalidate old completion records');
assert.ok(engine.includes("else delete progress['stage:'+stage.stage_id]"),
  'stage completion flags must be recalculated after criteria change');

const thanks = stage('starter_01');
assert.ok(thanks.pattern_ids.includes('p_thanks'));
assert.ok(thanks.drill_ids.includes('d_thanks_1'));
assert.ok(thanks.chunk_ids.includes('thanks_response'));
const firstMeeting = maps.conversations.get('c_first_meeting');
assert.ok(firstMeeting.turns.some(turn => turn.expected_user_response_ids?.includes('d_thanks_1')),
  'first meeting must practice responding to thanks');
assert.ok(firstMeeting.completion_revision >= 3, 'revised first-meeting dialogue must require fresh completion');
assert.equal(firstMeeting.turns.find(turn => turn.expected_user_response_ids?.includes('d_thanks_1')).hanzi, '谢谢你告诉我！',
  'gratitude response must follow a clear reason for saying thanks');
assert.ok(firstMeeting.turns.findIndex(turn => turn.expected_user_response_ids?.includes('d_thanks_1')) <
  firstMeeting.turns.findIndex(turn => turn.hanzi === '很高兴认识你！'),
  'gratitude exchange must precede the mutual pleased-to-meet-you exchange');
assert.ok(maps.chunks.get('polite_help').pattern_ids.includes('p_help'),
  'polite-help chunk must link to its teaching pattern');
assert.equal(maps.chunks.get('polite_help').variants[0].hanzi, '不好意思，可以帮我一下吗？');
assert.equal(maps.drills.get('d_buy_item_1').prompt_hanzi, '你想买什么？',
  'buy-item drill prompt must remain a natural conversational question');
assert.equal(maps.conversations.get('c_extended_introduction').turns[3].hanzi, '谢谢你介绍你的朋友！');
assert.ok(maps.conversations.get('c_extended_introduction').turns[3].response_options.some(option => option.hanzi === '不客气！'),
  'response to thanks for introducing a friend must be natural');

const needs = stage('starter_02');
for (const id of ['c_order_drink', 'c_ask_help', 'c_find_location']) {
  assert.ok(needs.completion_criteria.required_conversation_ids.includes(id),
    'starter_02 must require ' + id);
}
for (const id of ['d_want_1', 'd_want_2', 'd_help_1', 'd_where_1']) {
  assert.ok(needs.drill_ids.includes(id), 'starter_02 must retain core drill ' + id);
}
const helpTurn = maps.conversations.get('c_ask_help').turns.find(turn => turn.hanzi === maps.drills.get('d_help_1').prompt_hanzi);
assert.ok(helpTurn?.response_input?.accepted_answers?.some(answer => answer.hanzi === '当然可以'),
  'help conversation must practice the core help drill responses');
assert.ok(maps.conversations.get('c_find_location').turns.some(turn => turn.expected_user_response_ids?.includes('d_where_1')));
assert.ok(maps.conversations.get('c_ask_help').turns.length >= 2, 'help practice must be a short dialogue, not a lone isolated prompt');
assert.ok(maps.conversations.get('c_find_location').turns.length >= 3, 'location practice must include greeting, location answer, and thanks');
for (const conversation of conversations) {
  for (const id of conversation.pattern_ids || []) assert.ok(maps.patterns.has(id), conversation.id + ' references missing pattern ' + id);
  for (const id of conversation.chunk_ids || []) assert.ok(maps.chunks.has(id), conversation.id + ' references missing chunk ' + id);
  for (const turn of conversation.turns) {
    for (const id of turn.expected_user_response_ids || []) assert.ok(maps.drills.has(id), conversation.id + ' references missing drill ' + id);
  }
}

const shopping = stage('starter_03');
assert.ok(shopping.pattern_ids.includes('p_buy_item'));
assert.ok(shopping.drill_ids.includes('d_buy_item_1'));
assert.ok(maps.chunks.get('buy_apple').pattern_ids.includes('p_buy_item'));
const buyDrill = maps.drills.get('d_buy_item_1');
const buyTurn = maps.conversations.get('c_shop_fruit').turns.find(turn => turn.hanzi === '你想买什么？');
assert.ok(buyTurn && buyTurn.expected_user_response_ids?.includes('d_buy_item_1'));
const drillForms = new Set([...buyDrill.expected_answers, ...buyDrill.accepted_answers].map(item => normalize(item.text)));
const conversationForms = buyTurn.response_input.accepted_answers
  .flatMap(item => [item.hanzi, ...(item.accepted_forms || [])]).map(normalize);
assert.deepEqual(new Set(conversationForms), drillForms,
  'buy-item drill and fruit conversation must accept exactly the same curated answers');

const extended = stage('starter_04');
assert.ok(extended.completion_criteria.required_conversation_ids.includes('c_extended_introduction'));
for (const answer of ['我住在泗水', '我住在万隆', '我会说英语', '我会说中文', '我会说印尼语和英语']) {
  const present = drills.some(item => [...(item.expected_answers || []), ...(item.accepted_answers || [])]
    .some(candidate => normalize(candidate.text) === normalize(answer)));
  assert.ok(present, 'starter_04 must include curated variation: ' + answer);
}
console.log('PASS: curriculum links, mandatory core drills/conversations, gratitude, help/location practice, buying-item parity, and extended-introduction variants.');


const coordination = stage('starter_09');
assert.ok(coordination && coordination.prerequisites.includes('starter_08'), 'starter_09 must follow shift-handover practice');
assert.equal(coordination.drill_ids.length, 6, 'starter_09 must contain six core drills');
assert.equal(coordination.completion_criteria.minimum_drills_completed, 6, 'all six coordination drills must be mandatory');
assert.ok(coordination.completion_criteria.required_conversation_ids.includes('c_work_task_coordination'));
const taskConversation = maps.conversations.get('c_work_task_coordination');
assert.equal(taskConversation.turns.length, 4, 'task coordination must be a multi-turn adaptive dialogue');
assert.ok(taskConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi === '先做哪个任务？'), 'learner must ask which task comes first');
assert.ok(taskConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('先检查机器，然后记录结果')), 'learner must confirm task sequence');
assert.ok(taskConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('我不太明白')), 'learner must be able to request repetition');
assert.ok(taskConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi === '这个任务需要更多时间。'), 'learner must report a realistic time constraint');
assert.ok(taskConversation.safety_note && /SOP|prosedur keselamatan/i.test(taskConversation.safety_note), 'unclear safety-critical work must defer to site procedures');
for (const id of ['task_goal_question','task_priority_question','task_sequence','task_confirm_order','task_need_more_time','task_request_direction']) assert.ok(maps.chunks.has(id) || coordination.chunk_ids.includes(id));
for (const id of ['d_task_goal_1','d_task_priority_1','d_task_sequence_1','d_task_confirm_1','d_task_time_1','d_task_direction_1']) assert.ok(maps.drills.has(id) || coordination.drill_ids.includes(id));
console.log('PASS: starter_09 task goals, priority clarification, sequence confirmation, adaptive dialogue, and safety guardrail.');


const conditionChange = stage('starter_10');
assert.ok(conditionChange && conditionChange.prerequisites.includes('starter_09'), 'starter_10 must follow task coordination');
assert.equal(conditionChange.pattern_ids.length, 3);
assert.equal(conditionChange.chunk_ids.length, 6);
assert.equal(conditionChange.drill_ids.length, 6);
assert.equal(conditionChange.completion_criteria.minimum_drills_completed, 6);
assert.ok(conditionChange.completion_criteria.required_conversation_ids.includes('c_work_condition_change'));
const changeConversation = maps.conversations.get('c_work_condition_change');
assert.equal(changeConversation.turns.length, 4, 'condition-change practice must be a multi-turn dialogue');
assert.ok(changeConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('机器停止工作了')), 'learner must report an observed event');
assert.ok(changeConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('影响生产')), 'learner must report operational impact');
assert.ok(changeConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('不知道原因')), 'learner must distinguish unknown cause from fact');
assert.ok(changeConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('请告诉我现在怎么办')), 'learner must request next-step direction');
assert.ok(changeConversation.safety_note && /SOP|prosedur keselamatan/i.test(changeConversation.safety_note), 'condition changes must defer to site safety procedures');
console.log('PASS: starter_10 observed changes, operational impact, unknown causes, and safe escalation.');


const delayStage = stage('starter_11');
assert.ok(delayStage && delayStage.prerequisites.includes('starter_10'), 'starter_11 must follow condition-change reporting');
assert.equal(delayStage.pattern_ids.length, 3);
assert.equal(delayStage.chunk_ids.length, 6);
assert.equal(delayStage.drill_ids.length, 6);
assert.equal(delayStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(delayStage.completion_criteria.required_conversation_ids.includes('c_work_delay_reporting'));
const delayConversation = maps.conversations.get('c_work_delay_reporting');
assert.equal(delayConversation.turns.length, 4, 'delay reporting must be a multi-turn dialogue');
assert.ok(delayConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('还没完成')), 'learner must report unfinished work honestly');
assert.ok(delayConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('因为') && x.hanzi.includes('所以')), 'learner must explain a factual reason');
assert.ok(delayConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('预计明天')) &&
  delayConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('不知道需要多少时间')), 'learner must estimate only when justified or state uncertainty');
assert.ok(delayConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('请问明天可以完成吗')), 'learner must request approval for a revised deadline');
assert.ok(delayConversation.safety_note && /disetujui|SOP/i.test(delayConversation.safety_note), 'new deadlines and safety procedures must be respected');
for (const id of delayStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_11 chunk missing: ' + id);
for (const id of delayStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_11 pattern missing: ' + id);
for (const id of delayStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_11 drill missing: ' + id);
console.log('PASS: starter_11 honest delay reporting, factual reasons, grounded estimates, uncertainty, and deadline approval.');


const meetingStage = stage('starter_12');
assert.ok(meetingStage && meetingStage.prerequisites.includes('starter_11'), 'starter_12 must follow delay reporting');
assert.equal(meetingStage.pattern_ids.length, 3);
assert.equal(meetingStage.chunk_ids.length, 6);
assert.equal(meetingStage.drill_ids.length, 6);
assert.equal(meetingStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(meetingStage.completion_criteria.required_conversation_ids.includes('c_work_meeting_opinions'));
const meetingConversation = maps.conversations.get('c_work_meeting_opinions');
assert.equal(meetingConversation.turns.length, 4, 'meeting practice must be a multi-turn dialogue');
assert.ok(meetingConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('我觉得')), 'learner must express a personal opinion');
assert.ok(meetingConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('我建议')), 'learner must make a suggestion');
assert.ok(meetingConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('我同意')), 'learner must express agreement');
assert.ok(meetingConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('我明白了')) && meetingConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('请再说一遍')), 'learner must confirm understanding or ask for repetition');
assert.ok(meetingConversation.safety_note && /SOP|prosedur keselamatan/i.test(meetingConversation.safety_note), 'meeting decisions must respect authority and safety procedures');
for (const id of meetingStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_12 chunk missing: ' + id);
for (const id of meetingStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_12 pattern missing: ' + id);
for (const id of meetingStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_12 drill missing: ' + id);
console.log('PASS: starter_12 opinions, reasoned suggestions, agreement, and decision confirmation.');

const supplyStage = stage('starter_13');
assert.ok(supplyStage && supplyStage.prerequisites.includes('starter_12'), 'starter_13 must follow meeting communication');
assert.equal(supplyStage.pattern_ids.length, 3);
assert.equal(supplyStage.chunk_ids.length, 6);
assert.equal(supplyStage.drill_ids.length, 6);
assert.equal(supplyStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(supplyStage.completion_criteria.required_conversation_ids.includes('c_work_material_supply'));
const supplyConversation = maps.conversations.get('c_work_material_supply');
assert.equal(supplyConversation.turns.length, 5, 'material supply practice must cover the complete coordination sequence');
assert.ok(supplyConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('不知道材料还有多少')), 'learner must not invent stock quantities');
assert.ok(supplyConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('材料不够')), 'learner must report verified shortage');
assert.ok(supplyConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('还需要一些材料')), 'learner must state additional material needs');
assert.ok(supplyConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('订单还没有确认')), 'learner must report order status accurately');
assert.ok(supplyConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('确认材料什么时候到')), 'learner must request confirmed arrival timing');
assert.ok(supplyConversation.safety_note && /catatan|berwenang|prosedur/i.test(supplyConversation.safety_note), 'stock and delivery claims must be grounded in records or authorized sources');
for (const id of supplyStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_13 chunk missing: ' + id);
for (const id of supplyStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_13 pattern missing: ' + id);
for (const id of supplyStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_13 drill missing: ' + id);
console.log('PASS: starter_13 stock accuracy, material shortage, additional needs, order status, and arrival confirmation.');

const supplierStage = stage('starter_14');
assert.ok(supplierStage && supplierStage.prerequisites.includes('starter_13'));
assert.equal(supplierStage.pattern_ids.length, 3);
assert.equal(supplierStage.chunk_ids.length, 6);
assert.equal(supplierStage.drill_ids.length, 6);
assert.equal(supplierStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(supplierStage.completion_criteria.required_conversation_ids.includes('c_supplier_spec_quality'));
const supplierConversation = maps.conversations.get('c_supplier_spec_quality');
assert.equal(supplierConversation.turns.length, 4);
assert.ok(supplierConversation.turns.some(turn => turn.response_input.accepted_answers.some(answer => answer.hanzi.includes('型号和订单不一样'))), 'must report observable model mismatch');
assert.ok(supplierConversation.turns.some(turn => turn.response_input.accepted_answers.some(answer => answer.hanzi.includes('提供照片'))), 'must request supporting evidence');
assert.ok(supplierConversation.safety_note && /pemeriksaan|berwenang|prosedur/i.test(supplierConversation.safety_note), 'must defer acceptance to authorized quality process');
for (const id of supplierStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of supplierStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of supplierStage.drill_ids) assert.ok(maps.drills.has(id));
console.log('PASS: starter_14 supplier specification and mismatch communication.');


const negotiationStage = stage('starter_15');
assert.ok(negotiationStage && negotiationStage.prerequisites.includes('starter_14'), 'starter_15 must follow supplier specification checks');
assert.equal(negotiationStage.pattern_ids.length, 3);
assert.equal(negotiationStage.chunk_ids.length, 7);
assert.equal(negotiationStage.drill_ids.length, 7);
assert.equal(negotiationStage.completion_criteria.minimum_drills_completed, 7, 'all negotiation drills must be mandatory');
assert.ok(negotiationStage.completion_criteria.required_conversation_ids.includes('c_supplier_price_negotiation'));
const priceConversation = maps.conversations.get('c_supplier_price_negotiation');
assert.equal(priceConversation.turns.length, 5, 'supplier price negotiation must include bargaining through final confirmation');
assert.ok(priceConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('价格可以便宜一点吗')), 'learner must request a quantity-based price adjustment');
assert.ok(priceConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('同意这个价格')), 'learner must explicitly accept the counteroffer');
assert.ok(priceConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('现金支付吗')), 'learner must ask whether the proposed payment method is accepted');
assert.ok(priceConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('数量是十个') && x.hanzi.includes('九十块钱一个')), 'learner must confirm quantity and unit price separately');
assert.ok(priceConversation.safety_note && /mata uang|per unit|metode pembayaran|kedua pihak/i.test(priceConversation.safety_note), 'transaction examples must distinguish unit price, payment method, and actual agreement');
for (const id of negotiationStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_15 chunk missing: ' + id);
for (const id of negotiationStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_15 pattern missing: ' + id);
for (const id of negotiationStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_15 drill missing: ' + id);
console.log('PASS: starter_15 supplier pricing, quantity-based negotiation, explicit agreement, payment-method clarification, and final term confirmation.');


const deliveryStage = stage('starter_16');
assert.ok(deliveryStage && deliveryStage.prerequisites.includes('starter_15'), 'starter_16 must follow supplier price agreement');
assert.equal(deliveryStage.pattern_ids.length, 3);
assert.equal(deliveryStage.chunk_ids.length, 6);
assert.equal(deliveryStage.drill_ids.length, 6);
assert.equal(deliveryStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(deliveryStage.completion_criteria.required_conversation_ids.includes('c_supplier_delivery_schedule'));
const deliveryConversation = maps.conversations.get('c_supplier_delivery_schedule');
assert.equal(deliveryConversation.turns.length, 5, 'delivery practice must cover status, revised estimate, and update request');
assert.ok(deliveryConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('已经送到了吗')), 'learner must ask about actual delivery status');
assert.ok(deliveryConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('预计后天到吗')), 'learner must request a revised estimate');
assert.ok(deliveryConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('时间改变') && x.hanzi.includes('通知我')), 'learner must request updates if schedule changes');
assert.ok(deliveryConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('预计后天到')), 'learner must understand that the new date is an estimate');
assert.ok(deliveryConversation.safety_note && /perkiraan|bukan jaminan|jangan mengarang/i.test(deliveryConversation.safety_note), 'delivery status and estimated dates must not be presented as guaranteed facts');
for (const id of deliveryStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_16 chunk missing: ' + id);
for (const id of deliveryStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_16 pattern missing: ' + id);
for (const id of deliveryStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_16 drill missing: ' + id);
console.log('PASS: starter_16 delivery status, delay explanation, revised arrival estimate, and schedule updates.');


const receiptStage = stage('starter_17');
assert.ok(receiptStage && receiptStage.prerequisites.includes('starter_16'), 'starter_17 must follow delivery scheduling');
assert.equal(receiptStage.pattern_ids.length, 3);
assert.equal(receiptStage.chunk_ids.length, 6);
assert.equal(receiptStage.drill_ids.length, 6);
assert.equal(receiptStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(receiptStage.completion_criteria.required_conversation_ids.includes('c_supplier_receipt_quantity'));
const receiptConversation = maps.conversations.get('c_supplier_receipt_quantity');
assert.equal(receiptConversation.turns.length, 4, 'receipt discrepancy dialogue must cover receipt, comparison, verification, and follow-up');
assert.ok(receiptConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('收到十件')), 'learner must report actual received quantity');
assert.ok(receiptConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('少了两件')), 'learner must report a verified shortage');
assert.ok(receiptConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('已经检查了') && x.hanzi.includes('确认数量')), 'learner must confirm inspection and request quantity verification');
assert.ok(receiptConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('处理这个问题') && x.hanzi.includes('告诉我结果')), 'learner must request follow-up and its result');
assert.ok(receiptConversation.safety_note && /jumlah fisik|prosedur penerimaan|pihak berwenang/i.test(receiptConversation.safety_note), 'receipt discrepancies must be checked against records and escalated under company procedure');
assert.ok(maps.drills.get('d_receipt_short_1').expected_answers[0].text.includes('少了'), 'shortage drill must use the shortage expression');
assert.ok(maps.drills.get('d_receipt_excess_1').expected_answers[0].text.includes('多了'), 'excess drill must use the excess expression');
for (const id of receiptStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_17 chunk missing: ' + id);
for (const id of receiptStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_17 pattern missing: ' + id);
for (const id of receiptStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_17 drill missing: ' + id);
console.log('PASS: starter_17 received quantity, shortage/excess distinction, inspection, and supplier follow-up.');


const damageStage = stage('starter_18');
assert.ok(damageStage && damageStage.prerequisites.includes('starter_17'), 'starter_18 must follow receipt quantity verification');
assert.equal(damageStage.pattern_ids.length, 3);
assert.equal(damageStage.chunk_ids.length, 6);
assert.equal(damageStage.drill_ids.length, 6);
assert.equal(damageStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(damageStage.completion_criteria.required_conversation_ids.includes('c_supplier_damaged_goods'));
const damageConversation = maps.conversations.get('c_supplier_damaged_goods');
assert.equal(damageConversation.turns.length, 4, 'damage dialogue must cover observation, photo evidence, review, and hold status');
assert.ok(damageConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('箱子坏了')), 'learner must report visible packaging damage');
assert.ok(damageConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('里面的东西坏了') && x.hanzi.includes('拍照')), 'learner must report item damage and photo documentation');
assert.ok(damageConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('发照片给你了') && x.hanzi.includes('确认怎么处理')), 'learner must request photo review and handling confirmation');
assert.ok(damageConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('不能使用')), 'learner must state that damaged goods are not to be used before clearance');
assert.ok(damageConversation.safety_note && /jangan menebak penyebab|bukan pengganti pemeriksaan fisik|jangan gunakan/i.test(damageConversation.safety_note), 'damage reports must distinguish observation, evidence, and authorized disposition');
assert.ok(maps.drills.get('d_damage_photo_1').expected_answers[0].text.includes('拍照'), 'photo evidence drill must cover documentation');
assert.ok(maps.drills.get('d_damage_action_1').expected_answers[0].text.includes('确认怎么处理'), 'damage follow-up drill must request authorized handling');
for (const id of damageStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_18 chunk missing: ' + id);
for (const id of damageStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_18 pattern missing: ' + id);
for (const id of damageStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_18 drill missing: ' + id);
console.log('PASS: starter_18 physical damage reporting, photo evidence, inspection request, and hold-before-use safeguards.');

const documentStage = stage('starter_19');
assert.ok(documentStage && documentStage.prerequisites.includes('starter_18'), 'starter_19 must follow damaged-goods receipt handling');
assert.equal(documentStage.pattern_ids.length, 3);
assert.equal(documentStage.chunk_ids.length, 6);
assert.equal(documentStage.drill_ids.length, 6);
assert.equal(documentStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(documentStage.completion_criteria.required_conversation_ids.includes('c_supplier_delivery_document'));
const documentConversation = maps.conversations.get('c_supplier_delivery_document');
assert.equal(documentConversation.turns.length, 4, 'delivery-document dialogue must cover request, receipt, review, and conditional signature');
assert.ok(documentConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('还没有收到送货单') && x.hanzi.includes('发给我')), 'learner must request a delivery note that has not been received');
assert.ok(documentConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('收到了送货单')), 'learner must confirm actual document receipt');
assert.ok(documentConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('资料不完整') && x.hanzi.includes('确认')), 'learner must report incomplete document information');
assert.ok(documentConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('确认后再签字')), 'learner must condition signature on prior verification');
assert.ok(documentConversation.safety_note && /jangan menandatangani dokumen kosong|orang yang berwenang|belum diverifikasi/i.test(documentConversation.safety_note), 'signature must be limited to authorized signers after verification');
for (const id of documentStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_19 chunk missing: ' + id);
for (const id of documentStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_19 pattern missing: ' + id);
for (const id of documentStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_19 drill missing: ' + id);
const appWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
assert.ok(appWords.some(word => word.id === '资料'), 'stage 19 document vocabulary must be available in the app dictionary');
assert.ok(appWords.some(word => word.id === '确认'), 'stage 19 verification vocabulary must be available in the app dictionary');
assert.ok(appWords.some(word => word.id === '签字'), 'stage 19 signature vocabulary must be available in the app dictionary');
assert.ok(documentConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)), 'all stage 19 conversation lines need pinyin');
console.log('PASS: starter_19 delivery-note request, actual receipt, document review, incomplete-information reporting, and authorized conditional signature.');

const invoiceStage = stage('starter_20');
assert.ok(invoiceStage && invoiceStage.prerequisites.includes('starter_19'), 'starter_20 must follow delivery-document handling');
assert.equal(invoiceStage.pattern_ids.length, 3);
assert.equal(invoiceStage.chunk_ids.length, 6);
assert.equal(invoiceStage.drill_ids.length, 6);
assert.equal(invoiceStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(invoiceStage.completion_criteria.required_conversation_ids.includes('c_supplier_invoice_payment'));
const invoiceConversation = maps.conversations.get('c_supplier_invoice_payment');
assert.equal(invoiceConversation.turns.length, 4, 'invoice dialogue must cover request, receipt, amount mismatch, and payment schedule');
assert.ok(invoiceConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('还没有收到发票') && x.hanzi.includes('发给我')), 'learner must request an invoice not yet received');
assert.ok(invoiceConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('收到了发票')), 'learner must confirm actual invoice receipt');
assert.ok(invoiceConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('金额不对') && x.hanzi.includes('请确认')), 'learner must report invoice amount mismatch');
assert.ok(invoiceConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('付款时间还没有确认')), 'learner must not promise an unconfirmed payment date');
assert.ok(invoiceConversation.safety_note && /jangan mengubah nominal|tanpa persetujuan pihak berwenang/i.test(invoiceConversation.safety_note), 'invoice and payment safeguards must be explicit');
for (const id of invoiceStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_20 chunk missing: ' + id);
for (const id of invoiceStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_20 pattern missing: ' + id);
for (const id of invoiceStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_20 drill missing: ' + id);
const invoiceWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['发票','金额','付款','确认']) assert.ok(invoiceWords.some(word => word.id === term), 'starter_20 dictionary term missing: ' + term);
assert.ok(invoiceConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)), 'all stage 20 conversation lines need pinyin');
console.log('PASS: starter_20 invoice receipt, amount review, discrepancy reporting, and unconfirmed payment schedule safeguards.');

const complaintStage = stage('starter_21');
assert.ok(complaintStage && complaintStage.prerequisites.includes('starter_20'), 'starter_21 must follow invoice and payment communication');
assert.equal(complaintStage.pattern_ids.length, 3);
assert.equal(complaintStage.chunk_ids.length, 6);
assert.equal(complaintStage.drill_ids.length, 6);
assert.equal(complaintStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(complaintStage.completion_criteria.required_conversation_ids.includes('c_business_complaint_response'));
const complaintConversation = maps.conversations.get('c_business_complaint_response');
assert.equal(complaintConversation.turns.length, 4, 'complaint dialogue must cover empathy, clarification, review, and follow-up');
assert.ok(complaintConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('很抱歉') && x.hanzi.includes('我理解')), 'learner must acknowledge discomfort and show empathy');
assert.ok(complaintConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('具体情况')), 'learner must ask for specific complaint details');
assert.ok(complaintConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('先了解情况') && x.hanzi.includes('确认后')), 'learner must investigate before giving an answer');
assert.ok(complaintConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('确认情况后') && x.hanzi.includes('联系你')), 'learner must confirm follow-up after verification');
assert.ok(complaintConversation.safety_note && /tidak otomatis berarti mengakui kesalahan|sebelum menyimpulkan penyebab|kewenangan perusahaan/i.test(complaintConversation.safety_note), 'complaint handling must distinguish empathy from admitting unverified fault or unauthorized commitments');
for (const id of complaintStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_21 chunk missing: ' + id);
for (const id of complaintStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_21 pattern missing: ' + id);
for (const id of complaintStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_21 drill missing: ' + id);
const complaintWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['抱歉','理解','具体','情况','处理','确认','联系','投诉','不满','合作']) assert.ok(complaintWords.some(word => word.id === term), 'starter_21 dictionary term missing: ' + term);
assert.ok(complaintConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)), 'all stage 21 conversation lines need pinyin');
console.log('PASS: starter_21 professional complaint response, empathy, fact clarification, and authorized follow-up.');

const evaluationStage = stage('starter_22');
assert.ok(evaluationStage && evaluationStage.prerequisites.includes('starter_21'), 'starter_22 must follow complaint handling');
assert.equal(evaluationStage.pattern_ids.length, 3);
assert.equal(evaluationStage.chunk_ids.length, 6);
assert.equal(evaluationStage.drill_ids.length, 6);
assert.equal(evaluationStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(evaluationStage.completion_criteria.required_conversation_ids.includes('c_business_meeting_evaluation'));
const evaluationConversation = maps.conversations.get('c_business_meeting_evaluation');
assert.equal(evaluationConversation.turns.length, 6);
assert.ok(evaluationConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('比较一下')));
assert.ok(evaluationConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('根据数据')));
assert.ok(evaluationConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('评估风险')));
assert.ok(evaluationConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('负责人') && x.hanzi.includes('完成期限')));
assert.ok(evaluationConversation.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('记录下来')));
assert.ok(/data yang dapat diverifikasi|risiko penting diperiksa/i.test(evaluationConversation.safety_note));
for (const id of evaluationStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of evaluationStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of evaluationStage.drill_ids) assert.ok(maps.drills.has(id));
const evaluationWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['风险','成本','效果','负责人','期限','数据','比较','评估','根据','记录','决定','完成']) assert.ok(evaluationWords.some(word => word.id === term), 'starter_22 dictionary term missing: ' + term);
assert.ok(evaluationConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)));
console.log('PASS: starter_22 meeting evaluation, risk prioritization, ownership, deadlines, and decision records.');

const performanceStage = stage('starter_23');
assert.ok(performanceStage && performanceStage.prerequisites.includes('starter_22'), 'starter_23 must follow meeting evaluation');
assert.equal(performanceStage.pattern_ids.length, 3);
assert.equal(performanceStage.chunk_ids.length, 6);
assert.equal(performanceStage.drill_ids.length, 6);
assert.equal(performanceStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(performanceStage.completion_criteria.required_conversation_ids.includes('c_operational_performance_report'));
const performanceConversation = maps.conversations.get('c_operational_performance_report');
assert.equal(performanceConversation.turns.length, 5, 'performance report dialogue must cover target, gap, cause, recommendation, and follow-up');
assert.ok(performanceConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('目标') && x.hanzi.includes('实际完成')));
assert.ok(performanceConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('低于目标') && x.hanzi.includes('差距')));
assert.ok(performanceConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('原因还需要分析')));
assert.ok(performanceConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('分析数据') && x.hanzi.includes('改进措施')));
assert.ok(performanceConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('检查结果') && x.hanzi.includes('报告')));
assert.ok(/fiktif|contoh/i.test(performanceConversation.safety_note), 'sample operating figures must be identified as fictional');
for (const id of performanceStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of performanceStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of performanceStage.drill_ids) assert.ok(maps.drills.has(id));
const performanceWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['目标','实际','产量','低于','差距','原因','分析','建议','数据','措施','结果','报告','完成','件','经理','达到','检查']) assert.ok(performanceWords.some(word => word.id === term), 'starter_23 dictionary term missing: ' + term);
assert.ok(performanceConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)));
console.log('PASS: starter_23 structured operational performance reporting, gap analysis, recommendations, and follow-up.');



const crossDeptStage = stage('starter_24');
assert.ok(crossDeptStage && crossDeptStage.prerequisites.includes('starter_23'), 'starter_24 must follow operational performance reporting');
assert.equal(crossDeptStage.pattern_ids.length, 3);
assert.equal(crossDeptStage.chunk_ids.length, 6);
assert.equal(crossDeptStage.drill_ids.length, 6);
assert.equal(crossDeptStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(crossDeptStage.completion_criteria.required_conversation_ids.includes('c_cross_department_coordination'));
const crossDeptConversation = maps.conversations.get('c_cross_department_coordination');
assert.equal(crossDeptConversation.turns.length, 5, 'cross-department dialogue must cover information mismatch, responsibility, contact, joint plan, and follow-up');
assert.ok(crossDeptConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('信息不一样')), 'learner must state the information mismatch neutrally');
assert.ok(crossDeptConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('哪个部门负责')), 'learner must clarify responsibility');
assert.ok(crossDeptConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('联系仓库') && x.hanzi.includes('采购部门')), 'learner must coordinate with relevant departments');
assert.ok(crossDeptConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('先确认问题') && x.hanzi.includes('一起安排处理')), 'learner must propose verification before joint handling');
assert.ok(crossDeptConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('预计完成时间')), 'learner must request a confirmed estimate');
assert.ok(/jangan menyimpulkan siapa yang salah|bagian yang berwenang|SOP/i.test(crossDeptConversation.safety_note), 'cross-department coordination must preserve authority and procedure boundaries');
for (const id of crossDeptStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_24 chunk missing: ' + id);
for (const id of crossDeptStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_24 pattern missing: ' + id);
for (const id of crossDeptStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_24 drill missing: ' + id);
const crossDeptWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['部门','生产','仓库','采购','负责','联系','确认','信息','不同','问题','一起','安排','材料','预计','完成']) assert.ok(crossDeptWords.some(word => word.id === term), 'starter_24 dictionary term missing: ' + term);
assert.ok(crossDeptConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)), 'all stage 24 conversation lines need pinyin');
console.log('PASS: starter_24 cross-department information clarification, responsibility, coordination, and follow-up.');



const resourceStage = stage('starter_25');
assert.ok(resourceStage && resourceStage.prerequisites.includes('starter_24'), 'starter_25 must follow cross-department coordination');
assert.equal(resourceStage.pattern_ids.length, 3);
assert.equal(resourceStage.chunk_ids.length, 6);
assert.equal(resourceStage.drill_ids.length, 6);
assert.equal(resourceStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(resourceStage.completion_criteria.required_conversation_ids.includes('c_resource_priority_negotiation'));
const resourceConversation = maps.conversations.get('c_resource_priority_negotiation');
assert.equal(resourceConversation.turns.length, 5, 'resource negotiation must cover competing needs, impact, recommendation, approval, and notification');
assert.ok(resourceConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('各部门都需要资源')), 'learner must acknowledge competing needs');
assert.ok(resourceConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('比较工作的影响')), 'learner must compare operational impact');
assert.ok(resourceConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('再安排资源')), 'learner must propose a reasoned allocation process');
assert.ok(resourceConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('请经理确认')), 'final allocation must require manager confirmation');
assert.ok(resourceConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('通知各部门')), 'learner must notify departments after confirmation');
assert.ok(/keputusan alokasi akhir harus dibuat oleh pejabat berwenang|persetujuan/i.test(resourceConversation.safety_note), 'resource allocation must preserve authority boundaries');
for (const id of resourceStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_25 chunk missing: ' + id);
for (const id of resourceStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_25 pattern missing: ' + id);
for (const id of resourceStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_25 drill missing: ' + id);
const resourceWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['资源','人员','设备','不足','影响','比较','工作','建议','安排','经理','确认','通知','部门']) assert.ok(resourceWords.some(word => word.id === term), 'starter_25 dictionary term missing: ' + term);
assert.ok(resourceConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin)), 'all stage 25 conversation lines need pinyin');
console.log('PASS: starter_25 competing resource needs, impact-based priority, approval, and notification.');

const planChangeStage = stage('starter_26');
assert.ok(planChangeStage && planChangeStage.prerequisites.includes('starter_25'), 'starter_26 must follow resource coordination');
assert.equal(planChangeStage.pattern_ids.length, 3);
assert.equal(planChangeStage.chunk_ids.length, 6);
assert.equal(planChangeStage.drill_ids.length, 6);
assert.equal(planChangeStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(planChangeStage.completion_criteria.required_conversation_ids.includes('c_operational_plan_change'));
const planChangeConversation = maps.conversations.get('c_operational_plan_change');
assert.equal(planChangeConversation.turns.length, 5);
assert.ok(planChangeConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('调整后的工作顺序')));
assert.ok(planChangeConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('先完成设备检查') && x.hanzi.includes('再开始生产')));
assert.ok(planChangeConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('通知各部门')));
assert.ok(planChangeConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('确认的计划执行')));
assert.ok(planChangeConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('确认开始时间')));
assert.ok(/pihak yang berwenang|SOP lokasi kerja|jangan melewati pemeriksaan/i.test(planChangeConversation.safety_note));
for (const id of planChangeStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_26 chunk missing: ' + id);
for (const id of planChangeStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_26 pattern missing: ' + id);
for (const id of planChangeStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_26 drill missing: ' + id);
const planChangeWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['计划','变化','生产','调整','确认','顺序','工作','完成','设备','检查','开始','目前','安排','可能','影响','部门','通知','按照','执行','时间']) assert.ok(planChangeWords.some(word => word.id === term), 'starter_26 dictionary term missing: ' + term);
assert.ok(planChangeConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
console.log('PASS: starter_26 operational plan changes, revised sequence, confirmed execution, and cross-department notification.');

const productionQualityStage = stage('starter_27');
assert.ok(productionQualityStage && productionQualityStage.prerequisites.includes('starter_26'));
assert.equal(productionQualityStage.pattern_ids.length, 3);
assert.equal(productionQualityStage.chunk_ids.length, 6);
assert.equal(productionQualityStage.drill_ids.length, 6);
assert.ok(productionQualityStage.completion_criteria.required_conversation_ids.includes('c_production_quality_corrective'));
const productionQualityConversation = maps.conversations.get('c_production_quality_corrective');
assert.equal(productionQualityConversation.turns.length, 5);
assert.ok(productionQualityConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('不符合要求')));
assert.ok(productionQualityConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('质量问题')));
assert.ok(productionQualityConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('记录检查结果')));
assert.ok(productionQualityConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('改进措施')));
assert.ok(productionQualityConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('处理结果')));
assert.ok(/personel berwenang|SOP perusahaan|jangan menyatakan masalah selesai/i.test(productionQualityConversation.safety_note));
for (const id of productionQualityStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_27 chunk missing: ' + id);
for (const id of productionQualityStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_27 pattern missing: ' + id);
for (const id of productionQualityStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_27 drill missing: ' + id);
const productionQualityWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['检查','结果','符合','要求','发现','质量','问题','再','记录','改进','措施','确认','处理']) assert.ok(productionQualityWords.some(word => word.id === term), 'starter_27 dictionary term missing: ' + term);
assert.ok(productionQualityConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
console.log('PASS: starter_27 production quality findings and corrective follow-up.');


const auditStage = stage('starter_28');
assert.ok(auditStage && auditStage.prerequisites.includes('starter_27'), 'starter_28 must follow production quality corrective follow-up');
assert.equal(auditStage.pattern_ids.length, 3);
assert.equal(auditStage.chunk_ids.length, 6);
assert.equal(auditStage.drill_ids.length, 6);
assert.equal(auditStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(auditStage.completion_criteria.required_conversation_ids.includes('c_operational_record_traceability'));
const auditConversation = maps.conversations.get('c_operational_record_traceability');
assert.equal(auditConversation.turns.length, 5, 'audit dialogue must cover record search, identity/version, responsibility/evidence, and controlled revision');
assert.ok(auditConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('查一下记录')));
assert.ok(auditConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('文件版本')));
assert.ok(auditConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('提供相关资料')));
assert.ok(auditConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('保存原来的记录')));
assert.ok(auditConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('修改时间') && x.hanzi.includes('负责人')));
assert.ok(/jangan mengarang|jangan menimpa|catatan historis/i.test(auditConversation.safety_note));
for (const id of auditStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_28 chunk missing: ' + id);
for (const id of auditStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_28 pattern missing: ' + id);
for (const id of auditStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_28 drill missing: ' + id);
const auditWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['记录','文件','日期','编号','版本','确认','检查','资料','保存','修改','时间','负责','部门','提供','来源','审核','查']) assert.ok(auditWords.some(word => word.id === term), 'starter_28 dictionary term missing: ' + term);
assert.ok(auditConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 28 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_28 audit records, document identity/version, traceability, supporting evidence, and controlled revision.');


const riskStage = stage('starter_29');
assert.ok(riskStage && riskStage.prerequisites.includes('starter_28'), 'starter_29 must follow audit and traceability');
assert.equal(riskStage.pattern_ids.length, 3);
assert.equal(riskStage.chunk_ids.length, 6);
assert.equal(riskStage.drill_ids.length, 6);
assert.equal(riskStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(riskStage.completion_criteria.required_conversation_ids.includes('c_operational_risk_escalation'));
const riskConversation = maps.conversations.get('c_operational_risk_escalation');
assert.equal(riskConversation.turns.length, 5);
assert.ok(riskConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('可能有风险')));
assert.ok(riskConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('影响生产')));
assert.ok(riskConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('原因还不清楚')));
assert.ok(riskConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('评估')));
assert.ok(riskConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('下一步怎么做')));
assert.ok(/bahaya langsung|prosedur darurat|matriks risiko/i.test(riskConversation.safety_note));
for (const id of riskStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_29 chunk missing: ' + id);
for (const id of riskStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_29 pattern missing: ' + id);
for (const id of riskStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_29 drill missing: ' + id);
const riskWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['风险','影响','可能','原因','报告','通知','负责人','确认','情况','评估','生产','下','步']) assert.ok(riskWords.some(word => word.id === term), 'starter_29 dictionary term missing: ' + term);
assert.ok(riskConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 29 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_29 risk reporting, impact, uncertainty, assessment, and escalation.');

const incidentStage = stage('starter_30');
assert.ok(incidentStage && incidentStage.prerequisites.includes('starter_29'), 'starter_30 must follow operational risk escalation');
assert.equal(incidentStage.pattern_ids.length, 3);
assert.equal(incidentStage.chunk_ids.length, 6);
assert.equal(incidentStage.drill_ids.length, 6);
assert.equal(incidentStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(incidentStage.completion_criteria.required_conversation_ids.includes('c_incident_conflict_alignment'));
const incidentConversation = maps.conversations.get('c_incident_conflict_alignment');
assert.equal(incidentConversation.turns.length, 5, 'incident dialogue must cover neutral accounts, unconfirmed facts, verification, unified update, and communication ownership');
assert.ok(incidentConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('双方分别说明')));
assert.ok(incidentConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('还不能确认事实')));
assert.ok(incidentConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('核实相关信息')));
assert.ok(incidentConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('统一说明已经确认')));
assert.ok(incidentConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('确认负责人')));
assert.ok(/jangan menyalahkan|fakta terverifikasi|SOP/i.test(incidentConversation.safety_note));
for (const id of incidentStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_30 chunk missing: ' + id);
for (const id of incidentStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_30 pattern missing: ' + id);
for (const id of incidentStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_30 drill missing: ' + id);
const incidentWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['事件','双方','说法','分别','说明','目前','事实','确认','核实','相关','信息','统一','通知','负责人','沟通','进展','情况','经过']) assert.ok(incidentWords.some(word => word.id === term), 'starter_30 dictionary term missing: ' + term);
assert.ok(incidentConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 30 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_30 neutral incident communication, fact verification, unified updates, and follow-up ownership.');

const customerIncidentStage = stage('starter_31');
assert.ok(customerIncidentStage && customerIncidentStage.prerequisites.includes('starter_30'), 'starter_31 must follow internal incident communication');
assert.equal(customerIncidentStage.pattern_ids.length, 3);
assert.equal(customerIncidentStage.chunk_ids.length, 6);
assert.equal(customerIncidentStage.drill_ids.length, 6);
assert.equal(customerIncidentStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(customerIncidentStage.completion_criteria.required_conversation_ids.includes('c_external_customer_incident_update'));
const customerIncident = maps.conversations.get('c_external_customer_incident_update');
assert.equal(customerIncident.turns.length, 5);
assert.ok(customerIncident.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('生产受到影响')));
assert.ok(customerIncident.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('原因还没有确认')));
assert.ok(customerIncident.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('恢复时间还没有确定')));
assert.ok(customerIncident.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('已经收到您的要求')));
assert.ok(customerIncident.turns[3].response_input.accepted_answers.some(x => x.followup.hanzi.includes('尽快答复')));
assert.ok(/jangan menebak|tidak berarti persetujuan|prosedur perusahaan/i.test(customerIncident.safety_note));
for (const id of customerIncidentStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_31 chunk missing: ' + id);
for (const id of customerIncidentStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_31 pattern missing: ' + id);
for (const id of customerIncidentStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_31 drill missing: ' + id);
const customerWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['客户','生产','影响','目前','已经','确认','原因','没有','相关','信息','恢复','时间','确定','以后','联系','您','收到','要求','尽快','答复','问题','正常','告诉','处理','结果','如果','消息','通知']) assert.ok(customerWords.some(word => word.id === term), 'starter_31 dictionary term missing: ' + term);
assert.ok(customerIncident.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 31 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_31 external customer updates, uncertainty, expectation management, and request follow-up.');


const customerResolutionStage = stage('starter_32');
assert.ok(customerResolutionStage && customerResolutionStage.prerequisites.includes('starter_31'), 'starter_32 must follow external customer incident updates');
assert.equal(customerResolutionStage.pattern_ids.length, 3);
assert.equal(customerResolutionStage.chunk_ids.length, 6);
assert.equal(customerResolutionStage.drill_ids.length, 6);
assert.equal(customerResolutionStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(customerResolutionStage.completion_criteria.required_conversation_ids.includes('c_customer_resolution_agreement'));
const customerResolution = maps.conversations.get('c_customer_resolution_agreement');
assert.equal(customerResolution.turns.length, 6, 'customer resolution must cover needs, options, priority, terms, internal approval, and mutual agreement');
assert.ok(customerResolution.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('了解您的需要')));
assert.ok(customerResolution.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('提供两个方案')));
assert.ok(customerResolution.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('选择方案')));
assert.ok(customerResolution.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('费用和条件')));
assert.ok(customerResolution.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('经理批准')));
assert.ok(customerResolution.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('双方同意') && x.hanzi.includes('安排处理')));
assert.ok(/jangan mengarang biaya|persetujuan internal|kedua pihak menyepakati/i.test(customerResolution.safety_note));
for (const id of customerResolutionStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_32 chunk missing: ' + id);
for (const id of customerResolutionStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_32 pattern missing: ' + id);
for (const id of customerResolutionStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_32 drill missing: ' + id);
const customerResolutionWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['客户','处理','结果','意见','解决','方案','提供','我们','可以','先','需要','选择','费用','条件','确认','经理','批准','以后','安排','双方','同意','时间','问题','如果','开始','想','还有']) assert.ok(customerResolutionWords.some(word => word.id === term), 'starter_32 dictionary term missing: ' + term);
assert.ok(customerResolution.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 32 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_32 customer needs, resolution options, terms, approval, and mutual agreement.');


const customerOutcomeStage = stage('starter_33');
assert.ok(customerOutcomeStage && customerOutcomeStage.prerequisites.includes('starter_32'), 'starter_33 must follow customer resolution agreement');
assert.equal(customerOutcomeStage.pattern_ids.length, 3);
assert.equal(customerOutcomeStage.chunk_ids.length, 6);
assert.equal(customerOutcomeStage.drill_ids.length, 6);
assert.equal(customerOutcomeStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(customerOutcomeStage.completion_criteria.required_conversation_ids.includes('c_customer_outcome_followup'));
const customerOutcome = maps.conversations.get('c_customer_outcome_followup');
assert.equal(customerOutcome.turns.length, 5, 'customer outcome follow-up must verify completion, inspection, remaining issues, feedback, and conditional closure');
assert.ok(customerOutcome.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('已经完成了处理')));
assert.ok(customerOutcome.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('检查结果')));
assert.ok(customerOutcome.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('还有问题')));
assert.ok(customerOutcome.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('记录您的意见')));
assert.ok(customerOutcome.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('没有其他问题') && x.hanzi.includes('结束处理')));
assert.ok(/jangan menyatakan|diverifikasi|masalah tersisa|jangan menekan/i.test(customerOutcome.safety_note));
for (const id of customerOutcomeStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_33 chunk missing: ' + id);
for (const id of customerOutcomeStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_33 pattern missing: ' + id);
for (const id of customerOutcomeStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_33 drill missing: ' + id);
const customerOutcomeWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["我们","已经","完成","处理","请","您","确认","结果","检查","如果","还有","问题","告诉","记录","意见","继续","改进","满意","对","根据","反馈","没有","其他","结束","感谢","理解","合作","客户","发现","怎么","可以"]) assert.ok(customerOutcomeWords.some(word => word.id === term), 'starter_33 dictionary term missing: ' + term);
assert.ok(customerOutcome.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 33 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_33 verified outcomes, customer feedback, remaining issues, and conditional closure.');



const customerReviewStage = stage('starter_34');
assert.ok(customerReviewStage && customerReviewStage.prerequisites.includes('starter_33'), 'starter_34 must follow customer outcome closure');
assert.equal(customerReviewStage.pattern_ids.length, 3);
assert.equal(customerReviewStage.chunk_ids.length, 6);
assert.equal(customerReviewStage.drill_ids.length, 6);
assert.equal(customerReviewStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(customerReviewStage.completion_criteria.required_conversation_ids.includes('c_customer_relationship_review'));
const customerReview = maps.conversations.get('c_customer_relationship_review');
assert.equal(customerReview.turns.length, 5, 'stage 34 must review feedback, recurrence, cause, improvement plan, and accountability');
assert.ok(customerReview.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('回顾客户的反馈')));
assert.ok(customerReview.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('再次出现')));
assert.ok(customerReview.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('确认问题的原因')));
assert.ok(customerReview.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('制定改进计划')));
assert.ok(customerReview.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('负责人') && x.hanzi.includes('完成时间')));
assert.ok(/jangan menyimpulkan|diverifikasi|persetujuan internal|jangan menjanjikan/i.test(customerReview.safety_note));
for (const id of customerReviewStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_34 chunk missing: ' + id);
for (const id of customerReviewStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_34 pattern missing: ' + id);
for (const id of customerReviewStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_34 drill missing: ' + id);
const customerReviewWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['客户','反馈','问题','再次','出现','需要','确认','原因','可以','制定','改进','计划','负责人','完成','时间','以后','我们','向','您','更新','进展']) assert.ok(customerReviewWords.some(word => word.id === term), 'starter_34 dictionary term missing: ' + term);
assert.ok(customerReview.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 34 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_34 customer feedback review, recurrence checks, improvement planning, and accountable follow-up.');



const managementEvaluationStage = stage('starter_35');
assert.ok(managementEvaluationStage && managementEvaluationStage.prerequisites.includes('starter_34'), 'starter_35 must follow continuous customer improvement');
assert.equal(managementEvaluationStage.pattern_ids.length, 3);
assert.equal(managementEvaluationStage.chunk_ids.length, 6);
assert.equal(managementEvaluationStage.drill_ids.length, 6);
assert.equal(managementEvaluationStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(managementEvaluationStage.completion_criteria.required_conversation_ids.includes('c_management_service_evaluation'));
const managementEvaluation = maps.conversations.get('c_management_service_evaluation');
assert.equal(managementEvaluation.turns.length, 5, 'stage 35 must present evidence, comparison, gaps, recommendation, and management decision');
assert.ok(managementEvaluation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('根据数据') && x.hanzi.includes('实际结果')));
assert.ok(managementEvaluation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('上个月') && x.hanzi.includes('问题减少')));
assert.ok(managementEvaluation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('还没有完成') && x.hanzi.includes('分析')));
assert.ok(managementEvaluation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('建议') && x.hanzi.includes('措施')));
assert.ok(managementEvaluation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('管理层') && x.hanzi.includes('负责人')));
assert.ok(/jangan menyatakan target tercapai|data yang sebanding|rekomendasi bukan keputusan/i.test(managementEvaluation.safety_note));
for (const id of managementEvaluationStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_35 chunk missing: ' + id);
for (const id of managementEvaluationStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_35 pattern missing: ' + id);
for (const id of managementEvaluationStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_35 drill missing: ' + id);
const managementWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['根据','数据','实际','结果','达到','目标','与','上个月','相比','问题','减少','我们','建议','继续','执行','这','项','措施','部分','还','没有','完成','需要','分析','目前','不','能','确认','全部','原因','请','管理','层','计划','和','负责人','以后','会','记录']) assert.ok(managementWords.some(word => word.id === term), 'starter_35 dictionary term missing: ' + term);
assert.ok(managementEvaluation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 35 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_35 evidence-based management presentation, gaps, recommendations, and decisions.');


const criticalReviewStage = stage('starter_36');
assert.ok(criticalReviewStage && criticalReviewStage.prerequisites.includes('starter_35'), 'starter_36 must follow evidence-based management presentation');
assert.equal(criticalReviewStage.pattern_ids.length, 3);
assert.equal(criticalReviewStage.chunk_ids.length, 6);
assert.equal(criticalReviewStage.drill_ids.length, 6);
assert.equal(criticalReviewStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(criticalReviewStage.completion_criteria.required_conversation_ids.includes('c_management_critical_review'));
const criticalReview = maps.conversations.get('c_management_critical_review');
assert.equal(criticalReview.turns.length, 6, 'stage 36 must cover evidence challenge, data limits, objections, resource tradeoffs, uncertain commitments, and a bounded trial');
assert.ok(criticalReview.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('现有资料') && x.hanzi.includes('一定效果')));
assert.ok(criticalReview.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('样本还不够') && x.hanzi.includes('核实')));
assert.ok(criticalReview.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('理解') && x.hanzi.includes('成本')));
assert.ok(criticalReview.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('人员没有增加') && x.hanzi.includes('调整时间或目标')));
assert.ok(criticalReview.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('不能保证')));
assert.ok(criticalReview.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('试行一个月') && x.hanzi.includes('根据结果决定')));
assert.ok(/jangan menyatakan data cukup|kompromi antara sumber daya|keputusan akhir berada pada manajemen/i.test(criticalReview.safety_note));
for (const id of criticalReviewStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_36 chunk missing: ' + id);
for (const id of criticalReviewStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_36 pattern missing: ' + id);
for (const id of criticalReviewStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_36 drill missing: ' + id);
const criticalWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ['现有','资料','说明','措施','效果','样本','不','够','需要','进一步','核实','理解','您','对','成本','担心','人员','没有','增加','调整','时间','或','目标','目前','能','保证','结果','我们','可以','先','试行','一','个','月','再','根据','决定','请','确认','范围','负责','人','评估']) assert.ok(criticalWords.some(word => word.id === term), 'starter_36 dictionary term missing: ' + term);
assert.ok(criticalReview.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)), 'all stage 36 dialogue and follow-up lines need pinyin');
console.log('PASS: starter_36 critical management Q&A, evidence limits, objections, resource tradeoffs, and bounded trial.');


const crossCulturalStage = stage('starter_37');
assert.ok(crossCulturalStage && crossCulturalStage.prerequisites.includes('starter_36'), 'starter_37 must follow critical management communication');
assert.equal(crossCulturalStage.pattern_ids.length, 3);
assert.equal(crossCulturalStage.chunk_ids.length, 6);
assert.equal(crossCulturalStage.drill_ids.length, 6);
assert.equal(crossCulturalStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(crossCulturalStage.completion_criteria.required_conversation_ids.includes('c_crosscultural_workplace_misunderstanding'));
const crossCultural = maps.conversations.get('c_crosscultural_workplace_misunderstanding');
assert.equal(crossCultural.turns.length, 6);
assert.ok(crossCultural.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('确认你的意思')));
assert.ok(crossCultural.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('沟通方式不同')));
assert.ok(crossCultural.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('表达得不够清楚')));
assert.ok(crossCultural.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('工作要求说得更明确')));
assert.ok(crossCultural.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
assert.ok(/jangan menganggap perbedaan nada|jangan menggeneralisasi budaya|instruksi resmi/i.test(crossCultural.safety_note));
for (const id of crossCulturalStage.chunk_ids) assert.ok(maps.chunks.has(id), 'starter_37 chunk missing: ' + id);
for (const id of crossCulturalStage.pattern_ids) assert.ok(maps.patterns.has(id), 'starter_37 pattern missing: ' + id);
for (const id of crossCulturalStage.drill_ids) assert.ok(maps.drills.has(id), 'starter_37 drill missing: ' + id);
const crossWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["我","想","确认","你","的","意思","请","再","说","一次","听","完","解释","可能","沟通","方式","不同","不","一定","是","谁","做","错","了","刚才","表达","得","够","清楚","抱歉","我们","可以","先","对方","看法","讨论","解决","办法","以后","把","时间","和","工作","要求","更","明确","如果","有","问题","及时","提醒","没有","了解","具体","情况","一起","尊重","觉得","只是","安排","开始"]) assert.ok(crossWords.some(word => word.id === term), 'starter_37 dictionary term missing: ' + term);
console.log('PASS: starter_37 cross-cultural clarification, misunderstanding repair, and explicit coordination.');


const professionalConflictStage = stage('starter_38');
assert.ok(professionalConflictStage && professionalConflictStage.prerequisites.includes('starter_37'));
assert.equal(professionalConflictStage.pattern_ids.length, 3);
assert.equal(professionalConflictStage.chunk_ids.length, 6);
assert.equal(professionalConflictStage.drill_ids.length, 6);
assert.equal(professionalConflictStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(professionalConflictStage.completion_criteria.required_conversation_ids.includes('c_professional_workplace_disagreement'));
const professionalConflict = maps.conversations.get('c_professional_workplace_disagreement');
assert.equal(professionalConflict.turns.length, 6);
assert.ok(professionalConflict.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('检查结果还没有确认')));
assert.ok(professionalConflict.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('确认事实和风险')));
assert.ok(professionalConflict.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('已经确认安全的工作')));
assert.ok(professionalConflict.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('负责人评估') && x.hanzi.includes('现场程序')));
assert.ok(professionalConflict.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('记录决定') && x.hanzi.includes('负责人')));
assert.ok(/bukan pengganti SOP|jangan menganggap diri sendiri berwenang|bahaya langsung/i.test(professionalConflict.safety_note));
for (const id of professionalConflictStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of professionalConflictStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of professionalConflictStage.drill_ids) assert.ok(maps.drills.has(id));
const professionalConflictWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["目前","检查","结果","还","没有","确认","根据","情况","继续","工作","可能","有","风险","我","担心","现在","安全","建议","先","安排","已经","同时","联系","负责人","评估","请","由","哪","位","并","按照","现场","程序","处理","记录","决定","时间","再","向","您","汇报","理解","今天","要","完成","任务","提出","问题","是","希望","事实","也","能够","顺利","其他","如果","发现","危险","立即","报告","谢谢","具体","做","什么","谁","应该","来","件","事","告诉","对","反","方","的","很","紧","必须","原","计划","那","怎么","好","吗","主管","意见","不同","同意","说明","清楚","请问","是否","可以","信息","合作","执行","调整","优先","部分","人员","需要","这","项","按","想","把","等","到","之前","负责","目标","收到","影响","尊重","沟通","原因","明确","不","反对"]) assert.ok(professionalConflictWords.some(word => word.id === term), 'starter_38 dictionary term missing: ' + term);
assert.ok(professionalConflict.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
console.log('PASS: starter_38 respectful disagreement, evidence-based concerns, authority-aware escalation, and documented follow-up.');


const capacityStage = stage('starter_39');
assert.ok(capacityStage && capacityStage.prerequisites.includes('starter_38'));
assert.equal(capacityStage.pattern_ids.length, 3);
assert.equal(capacityStage.chunk_ids.length, 6);
assert.equal(capacityStage.drill_ids.length, 6);
assert.equal(capacityStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(capacityStage.completion_criteria.required_conversation_ids.includes('c_negotiate_unrealistic_work_target'));
const capacityConversation = maps.conversations.get('c_negotiate_unrealistic_work_target');
assert.equal(capacityConversation.turns.length, 6);
assert.ok(capacityConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('已经完成了六项任务')));
assert.ok(capacityConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('可能无法全部完成')));
assert.ok(capacityConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('预计还需要四个小时')));
assert.ok(capacityConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('最重要的任务')));
assert.ok(capacityConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('调整交付时间') && x.hanzi.includes('增加人员')));
assert.ok(capacityConversation.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('确认后的优先顺序')));
assert.ok(/bukan standar produktivitas|estimasi bukan jaminan|jangan mengurangi pemeriksaan mutu/i.test(capacityConversation.safety_note));
for (const id of capacityStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of capacityStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of capacityStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(capacityConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
console.log('PASS: starter_39 realistic target negotiation, progress reporting, estimates, and priority confirmation.');


const workplanChangeStage = stage('starter_40');
assert.ok(workplanChangeStage && workplanChangeStage.prerequisites.includes('starter_39'));
assert.equal(workplanChangeStage.pattern_ids.length, 3);
assert.equal(workplanChangeStage.chunk_ids.length, 6);
assert.equal(workplanChangeStage.drill_ids.length, 6);
assert.equal(workplanChangeStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(workplanChangeStage.completion_criteria.required_conversation_ids.includes('c_coordinate_sudden_workplan_change'));
const workplanChange = maps.conversations.get('c_coordinate_sudden_workplan_change');
assert.equal(workplanChange.turns.length, 6);
assert.ok(workplanChange.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('具体调整哪些工作')));
assert.ok(workplanChange.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('可能影响交付时间')));
assert.ok(workplanChange.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('新的工作顺序和完成时间')));
assert.ok(workplanChange.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('通知相关部门')));
assert.ok(workplanChange.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('记录这次调整')));
assert.ok(workplanChange.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('核对现场情况') && x.followup.hanzi.includes('安全或质量问题')));
assert.ok(/SOP|prosedur keselamatan|izin kerja/i.test(workplanChange.safety_note));
for (const id of workplanChangeStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of workplanChangeStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of workplanChangeStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(workplanChange.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const workplanChangeWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["计划","变化","现在","工作","已经","开始","任务","需要","调整","顺序","影响","时间","材料","设备","人员","客户","确认","要求","原来","安排","继续","暂停","检查","风险","质量","安全","负责人","通知","相关","部门","说明","原因","决定","记录","完成","以后","根据","信息","请","问","是否","可以","今天","明天","先","再","然后","如果","可能","按照","执行","收到","理解","具体","什么","哪些","部分","全部","剩余","日期","预计","负责","谁","何时","地点","交付","生产","现场","报告","更新","会议","讨论","建议","方案","结果","工作量","优先","联系","大家","一起","重新","分配","资源","尚未","处理","之前","之后","同时","明确","内容","主管","实施","避免","误解","错误","操作","程序","标准","必须","遵守","改变","立即","停止","恢复","实际","状态","项目","步骤","同意","正在","取消","增加","减少","机器","沟通","清楚","哪里","为什么","怎么","出现","延误","向","来","等","到","告诉","做","要","有","问题","及时"]) assert.ok(workplanChangeWords.some(word => word.id === term), 'starter_40 dictionary term missing: ' + term);
console.log('PASS: starter_40 clarify changes, assess impact, coordinate stakeholders, and confirm updated workplan.');


const crossDepartmentStage = stage('starter_41');
assert.ok(crossDepartmentStage && crossDepartmentStage.prerequisites.includes('starter_40'));
assert.equal(crossDepartmentStage.pattern_ids.length, 3);
assert.equal(crossDepartmentStage.chunk_ids.length, 6);
assert.equal(crossDepartmentStage.drill_ids.length, 6);
assert.equal(crossDepartmentStage.completion_criteria.minimum_drills_completed, 6);
assert.ok(crossDepartmentStage.completion_criteria.required_conversation_ids.includes('c_cross_department_blocker_coordination'));
const crossDepartmentConversation = maps.conversations.get('c_cross_department_blocker_coordination');
assert.equal(crossDepartmentConversation.turns.length, 6);
assert.ok(crossDepartmentConversation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('材料还没有到现场')));
assert.ok(crossDepartmentConversation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('设备检查的情况怎么样')));
assert.ok(crossDepartmentConversation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('由谁负责')));
assert.ok(crossDepartmentConversation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('确定完成时间')));
assert.ok(crossDepartmentConversation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('提供必要的支持')));
assert.ok(crossDepartmentConversation.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('有情况')));
assert.ok(/jangan menyalahkan|jangan menjanjikan waktu|SOP/i.test(crossDepartmentConversation.safety_note));
for (const id of crossDepartmentStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of crossDepartmentStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of crossDepartmentStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(crossDepartmentConversation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const crossDepartmentWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["部门","进度","问题","影响","材料","设备","人员","确认","负责","联系","安排","时间","报告","需要","帮助","提供","信息","等待","完成","工作","客户","交付","原因","解决","一起","讨论","决定","计划","会议","参加","回复","收到","更新","情况","目前","已经","还","没有","可以","是否","请","谁","先","再","然后","相关","同事","主管","支持","检查","记录","结果","及时","通知","延误","生产","质量","安全","现场","任务","优先","资源","部分","全部","剩余","请求","建议","说明","明确","今天","明天","之前","之后","根据","实际","如果","可能","我们","你们","他们","双方","意见","同意","处理","责任","项目","各自","现在","准备","开始","继续","暂停","停止","结束","具体","内容","方案","困难","正在","尚未","告诉","请问","能否","给","我","把","和","向","等","到","因为","所以","但是","那么","这","那","所有","由","合作","沟通","反馈","进行","尽快","马上","同时","以后","昨天","上午","下午","小时","天","先后","一些","或","与","及","并","也","都","会","能","要","应该","必须","希望","谢谢","明白","知道","理解","哪","项","其他"]) assert.ok(crossDepartmentWords.some(word => word.id === term), 'starter_41 dictionary term missing: ' + term);
console.log('PASS: starter_41 cross-department blocker coordination, ownership, deadlines, and feedback.');

const dataReconciliationStage = stage('starter_42');
assert.ok(dataReconciliationStage && dataReconciliationStage.prerequisites.includes('starter_41'));
assert.equal(dataReconciliationStage.pattern_ids.length, 3);
assert.equal(dataReconciliationStage.chunk_ids.length, 6);
assert.equal(dataReconciliationStage.drill_ids.length, 6);
assert.equal(dataReconciliationStage.completion_criteria.minimum_drills_completed, 6);
const dataReconciliation = maps.conversations.get('c_reconcile_department_reports');
assert.equal(dataReconciliation.turns.length, 6);
assert.ok(dataReconciliation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('报告数据不一致')));
assert.ok(dataReconciliation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('原始记录和数据来源')));
assert.ok(dataReconciliation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('日期、期间和单位')));
assert.ok(dataReconciliation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('负责部门核实')));
assert.ok(dataReconciliation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('暂时不要采用')));
assert.ok(dataReconciliation.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('更正记录') && x.hanzi.includes('最新版本')));
assert.ok(/sumber asli|data yang belum terverifikasi|tata kelola data/i.test(dataReconciliation.safety_note));
for (const id of dataReconciliationStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of dataReconciliationStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of dataReconciliationStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(dataReconciliation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const dataReconciliationWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["部门","报告","数据","不","一致","数字","什么","不同","请","确认","来源","日期","统计","口径","提供","原始","记录","单位","是否","负责","核实","期间","准确","仓库","生产","可能","还","没有","暂时","采用","更正","发送","版本","应该","先","检查","比较","要","如果","怎么办","以后","怎样","更新","内容","会","说明","目前","我们","不要","需要"]) assert.ok(dataReconciliationWords.some(word => word.id === term), 'starter_42 dictionary term missing: ' + term);
console.log('PASS: starter_42 reconcile department reports using source, period, unit, verification, and approved revisions.');

const operationalTrendStage = stage('starter_43');
assert.ok(operationalTrendStage && operationalTrendStage.prerequisites.includes('starter_42'));
assert.equal(operationalTrendStage.pattern_ids.length, 3);
assert.equal(operationalTrendStage.chunk_ids.length, 6);
assert.equal(operationalTrendStage.drill_ids.length, 6);
assert.equal(operationalTrendStage.completion_criteria.minimum_drills_completed, 6);
const operationalTrend = maps.conversations.get('c_present_operational_trend_analysis');
assert.equal(operationalTrend.turns.length, 6);
assert.ok(operationalTrend.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('上个月') && x.hanzi.includes('产量')));
assert.ok(operationalTrend.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('原因还需要进一步检查')));
assert.ok(operationalTrend.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('不能确定最终原因')));
assert.ok(/sebab-akibat|bukti belum cukup|keputusan manajemen/i.test(operationalTrend.safety_note));
for (const id of operationalTrendStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of operationalTrendStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of operationalTrendStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(operationalTrend.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const operationalTrendWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["趋势","变化","增加","减少","原因","影响","结果","比较","数据","报告","分析","说明","事实","解释","结论","建议","证据","支持","可能","因为","所以","与","比","上升","下降","稳定","明显","主要","期间","同期","上个月","确认","需要","进一步","检查","来源","记录","不同","相同","单位","数量","生产","质量","成本","效率","部门","管理","会议","请","根据","目前","发现","但是","还","确定","预计","实际","目标","差异","比例","平均","整体","部分","问题","措施","改善","计划","负责","时间","风险","合理","是否","如果","请问","为什么","如何","告诉","大家","我们","可以","先","再","提供","综合","评价","达到","未","完成","超出","低于","高于","保持","持续","显示","表明","证明","推测","判断","详细","简要","重点","对比"]) assert.ok(operationalTrendWords.some(word => word.id === term), 'starter_43 dictionary term missing: ' + term);
console.log('PASS: starter_43 operational trend analysis separates evidence, inference, impact, and recommendations.');


const operationalImprovementStage = stage('starter_44');
assert.ok(operationalImprovementStage && operationalImprovementStage.prerequisites.includes('starter_43'));
assert.equal(operationalImprovementStage.pattern_ids.length, 3);
assert.equal(operationalImprovementStage.chunk_ids.length, 6);
assert.equal(operationalImprovementStage.drill_ids.length, 6);
assert.equal(operationalImprovementStage.completion_criteria.minimum_drills_completed, 6);
const operationalImprovement = maps.conversations.get('c_operational_improvement_plan');
assert.equal(operationalImprovement.turns.length, 6);
assert.ok(operationalImprovement.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('目前的基准')));
assert.ok(operationalImprovement.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('目标') && x.hanzi.includes('月底前')));
assert.ok(operationalImprovement.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('最重要的问题')));
assert.ok(operationalImprovement.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('负责人') && x.hanzi.includes('完成期限')));
assert.ok(operationalImprovement.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('资源') && x.hanzi.includes('风险')));
assert.ok(operationalImprovement.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('根据结果评估效果')));
assert.ok(/ilustrasi|disetujui|SOP|keselamatan/i.test(operationalImprovement.safety_note));
for (const id of operationalImprovementStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of operationalImprovementStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of operationalImprovementStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(operationalImprovement.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const operationalImprovementWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["基准","优先","目标","负责人","期限","资源","风险","计划","检查","结果","改善","措施","完成","确认","安排","数据","成本","生产","质量","安全","批准","报告","变化","时间","需要","影响","进一步","目前","根据","可能","如果","先","再","是否","我们","请","说明","负责","具体","之前","之后","评估","阶段","行动","步骤","标准","实际","记录","比较","减少","增加","效果","支持","决定","管理","预算","申请","提出","建议","调整","定期","验证"]) assert.ok(operationalImprovementWords.some(word => word.id === term), 'starter_44 dictionary term missing: ' + term);
console.log('PASS: starter_44 converts evidence-based analysis into measurable, approved, risk-aware improvement plans and outcome reviews.');


const actionMonitoringStage = stage('starter_45');
assert.ok(actionMonitoringStage && actionMonitoringStage.prerequisites.includes('starter_44'));
assert.equal(actionMonitoringStage.pattern_ids.length, 3);
assert.equal(actionMonitoringStage.chunk_ids.length, 6);
assert.equal(actionMonitoringStage.drill_ids.length, 6);
assert.equal(actionMonitoringStage.completion_criteria.minimum_drills_completed, 6);
const actionMonitoring = maps.conversations.get('c_monitor_corrective_actions');
assert.equal(actionMonitoring.turns.length, 6);
assert.ok(actionMonitoring.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('执行记录') && x.hanzi.includes('数据')));
assert.ok(actionMonitoring.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('实际结果与目标有差异')));
assert.ok(actionMonitoring.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('核实原因') && x.hanzi.includes('纠正措施')));
assert.ok(actionMonitoring.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('检查结果是否有效')));
assert.ok(/verifikasi|SOP|keselamatan|efektivitas/i.test(actionMonitoring.safety_note));
for (const id of actionMonitoringStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of actionMonitoringStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of actionMonitoringStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(actionMonitoring.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const actionMonitoringWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["进度","执行","偏差","报告","原因","措施","纠正","跟踪","检查","证据","记录","状态","完成","计划","目标","实际","比较","确认","责任","负责人","期限","风险","安全","质量","影响","调整","更新","通知","部门","支持","资源","申请","批准","结果","评估","有效","改善","问题","发现","处理","解决","重新","核实","说明","及时","已经","尚未","正在","由于","因此","可能","必须","需要","安排","下次","日期","标准","数据","现场","设备","生产","成本","会议","主管","联系","反馈","持续","审查","变化","恢复","正常","如果","那么","是否","为什么","怎么办","先","再","之后","同时","目前","按照","差异","超过","低于","符合","暂停","提交","采取","行动"]) assert.ok(actionMonitoringWords.some(word => word.id === term), 'starter_45 dictionary term missing: ' + term);
console.log('PASS: starter_45 monitors evidence-based progress, verifies deviations, tracks corrective action, and checks effectiveness.');



const failedActionEscalationStage = stage('starter_46');
assert.ok(failedActionEscalationStage && failedActionEscalationStage.prerequisites.includes('starter_45'));
assert.equal(failedActionEscalationStage.pattern_ids.length, 3);
assert.equal(failedActionEscalationStage.chunk_ids.length, 6);
assert.equal(failedActionEscalationStage.drill_ids.length, 6);
assert.equal(failedActionEscalationStage.completion_criteria.minimum_drills_completed, 6);
const failedActionEscalation = maps.conversations.get('c_escalate_failed_corrective_action');
assert.equal(failedActionEscalation.turns.length, 6);
assert.ok(failedActionEscalation.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('问题仍然存在')));
assert.ok(failedActionEscalation.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('重新检查原因')));
assert.ok(failedActionEscalation.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('安全风险')));
assert.ok(failedActionEscalation.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('请主管决定')));
assert.ok(failedActionEscalation.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('按照程序批准')));
assert.ok(failedActionEscalation.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('负责人') && x.hanzi.includes('完成时间')));
assert.ok(/kewenangan|persetujuan|SOP|keselamatan|eskalasi/i.test(failedActionEscalation.safety_note));
for (const id of failedActionEscalationStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of failedActionEscalationStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of failedActionEscalationStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(failedActionEscalation.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const failedActionEscalationWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["失败","无效","仍然","再次","重复","问题","原因","证据","风险","影响","升级","报告","主管","管理","部门","负责人","决定","批准","方案","选择","调整","重新","计划","措施","行动","检查","验证","结果","目标","数据","记录","现场","安全","质量","生产","设备","时间","资源","成本","需要","申请","支持","协助","联系","会议","说明","提出","建议","继续","跟踪","确认","解决","完成","之前","之后","如果","那么","可能","必须","按照","程序","规定","紧急","立即","暂停","范围","评估","比较","改善","效果","复发","状态","当前","期限","责任","分配","沟通","反馈","总结","补充","调查","不足","无法","达到","一致","相关","已经","尚未","因为","所以","我们","请","是否","如何","先","再","同时","进一步","备用","恢复","关闭","开放","案例","审查","遗留","持续","存在","提供","资料","讨论","确定","执行","负责","必要","正式","条件","控制","处理","更新","版本","依据","判断","潜在","后续","复查","安排","授权","同样","消除"]) assert.ok(failedActionEscalationWords.some(word => word.id === term), 'starter_46 dictionary term missing: ' + term);
console.log('PASS: starter_46 reopens ineffective corrective actions, assesses residual risk, and escalates decisions through authorized channels.');


const caseClosureStage = stage('starter_47');
assert.ok(caseClosureStage && caseClosureStage.prerequisites.includes('starter_46'));
assert.equal(caseClosureStage.pattern_ids.length, 3);
assert.equal(caseClosureStage.chunk_ids.length, 6);
assert.equal(caseClosureStage.drill_ids.length, 6);
assert.equal(caseClosureStage.completion_criteria.minimum_drills_completed, 6);
const caseClosure = maps.conversations.get('c_close_case_prevent_recurrence');
assert.equal(caseClosure.turns.length, 6);
assert.ok(caseClosure.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('检查结果有记录')));
assert.ok(caseClosure.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('符合要求') && x.hanzi.includes('关闭问题')));
assert.ok(caseClosure.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('暂时不能关闭')));
assert.ok(caseClosure.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('核实的事实')));
assert.ok(caseClosure.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('更新操作程序')));
assert.ok(caseClosure.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('负责人') && x.hanzi.includes('检查日期')));
assert.ok(/kriteria penerimaan|bukti|risiko|persetujuan|SOP/i.test(caseClosure.safety_note));
for (const id of caseClosureStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of caseClosureStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of caseClosureStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(caseClosure.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const caseClosureWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["问题","处理","结果","检查","记录","报告","说明","实际","相关","证据","只有","符合","要求","才能","关闭","还有","完成","事项","暂时","为了","避免","同样","再次","发生","需要","更新","操作","程序","改进","措施","负责人","日期","最终","验收","风险","剩余","期限","总结","经验","事实","已经","核实","不要","未经","证实","原因","结论","防止","安排","培训","定期","是否","有效","后续","工作","可以","确认","真的","解决","如果","我们","怎么","怎样","谁","负责","和","附","在","中","把","成","要","根据","必须","提交","批准","安全","质量","生产","现场","数据","目标","计划","责任","部门","主管","决定","反馈","持续","预防","评估","资源","时间","支持","复查","跟踪","之前","之后","同时","可能","按照","规定","执行","必要","行动","审查","变化","通知","交接","教训","过程","标准","指标","合格","项目","客户","员工","管理","文件","签字","保持","监测","频率","周期","稳定","控制","沟通","清楚","准确","完整","保存","依据","条件","改善","流程","版本","发布","生效","所有","人员","参加","会议","分享","验证","确定","学习"]) assert.ok(caseClosureWords.some(word => word.id === term), 'starter_47 dictionary term missing: ' + term);
console.log('PASS: starter_47 requires evidence-based acceptance, transparent open items, and assigned recurrence-prevention actions.');


const executiveBriefingStage = stage('starter_48');
assert.ok(executiveBriefingStage && executiveBriefingStage.prerequisites.includes('starter_47'));
assert.equal(executiveBriefingStage.pattern_ids.length, 3);
assert.equal(executiveBriefingStage.chunk_ids.length, 6);
assert.equal(executiveBriefingStage.drill_ids.length, 6);
assert.equal(executiveBriefingStage.completion_criteria.minimum_drills_completed, 6);
const executiveBriefing = maps.conversations.get('c_present_briefing_defend_recommendation');
assert.equal(executiveBriefing.turns.length, 6);
assert.ok(executiveBriefing.turns[0].response_input.accepted_answers.some(x => x.hanzi.includes('结论') && x.hanzi.includes('主要风险')));
assert.ok(executiveBriefing.turns[1].response_input.accepted_answers.some(x => x.hanzi.includes('目前的数据') && x.hanzi.includes('成本')));
assert.ok(executiveBriefing.turns[2].response_input.accepted_answers.some(x => x.hanzi.includes('还需要进一步核实')));
assert.ok(executiveBriefing.turns[3].response_input.accepted_answers.some(x => x.hanzi.includes('依据和限制')));
assert.ok(executiveBriefing.turns[4].response_input.accepted_answers.some(x => x.hanzi.includes('补充具体数据')));
assert.ok(executiveBriefing.turns[5].response_input.accepted_answers.some(x => x.hanzi.includes('比较两个方案') && x.hanzi.includes('管理层决定')));
assert.ok(/bukti|asumsi|estimasi|kewenangan|rahasia|persetujuan/i.test(executiveBriefing.safety_note));
for (const id of executiveBriefingStage.chunk_ids) assert.ok(maps.chunks.has(id));
for (const id of executiveBriefingStage.pattern_ids) assert.ok(maps.patterns.has(id));
for (const id of executiveBriefingStage.drill_ids) assert.ok(maps.drills.has(id));
assert.ok(executiveBriefing.turns.every(turn => turn.pinyin && turn.response_input.accepted_answers.every(answer => answer.pinyin && answer.followup.pinyin)));
const executiveBriefingWords = JSON.parse(fs.readFileSync(path.join(root, 'data/app_words.json'), 'utf8'));
for (const term of ["汇报","重点","听众","观点","依据","数据","事实","假设","估计","建议","反对","问题","解释","补充","决定","批准","管理","风险","资源","方案","结论","影响","确认","时间","目标","目前","可能","支持","说明","我们","如果","但是","因此","根据","实际","结果","比较","不同","需要","可以","负责","会议","项目","成本","生产","质量","效率","合同","合作","部门","主管","报告","分析","证明","显示","预计","确定","提供","材料","要求","计划","回应","理解","简要","详细","调整","安全","同意","理由","考虑","限制","预算","您","先","再","什么","主要","已经","没有","还","两","个","请","写","进","中"]) assert.ok(executiveBriefingWords.some(word => word.id === term), 'starter_48 dictionary term missing: ' + term);
console.log('PASS: starter_48 tailors professional briefings, distinguishes evidence from assumptions, answers critical questions, and requests authorized decisions.');
