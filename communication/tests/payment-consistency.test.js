'use strict';
const assert = require('node:assert/strict');
const drills = require('../../data/communication/drills.json');
const conversations = require('../../data/communication/conversations.json');
const drill = drills.items.find(item => item.id === 'd_payment_1');
const fruit = conversations.items.find(item => item.id === 'c_shop_fruit');
assert.ok(drill && fruit, 'payment drill and fruit conversation exist');
const normalize = value => value.normalize('NFKC').replace(/[。！？!?，,、；;：:]/g, '').replace(/\\s/g, '').toLowerCase();
const drillForms = new Set([...drill.expected_answers, ...drill.accepted_answers].map(item => normalize(item.text)));
const payment = fruit.turns.find(turn => turn.hanzi === '你怎么付款？');
assert.ok(payment && payment.response_input, 'fruit conversation payment turn exists');
const conversationForms = payment.response_input.accepted_answers.flatMap(item => [item.hanzi, ...(item.accepted_forms || [])]).map(normalize);
for (const form of conversationForms) assert.ok(drillForms.has(form), 'conversation payment answer must also be accepted by drill: '+form);
for (const form of drillForms) assert.ok(conversationForms.includes(form), 'drill payment answer must also be available in conversation: '+form);
for (const rejected of ['微信', '支付宝', '银行卡', '现金', '我喜欢现金']) {
  assert.ok(!drillForms.has(normalize(rejected)), 'bare method or unrelated phrase is not a complete answer: '+rejected);
}
assert.equal(drillForms.size, drill.expected_answers.length + drill.accepted_answers.length, 'drill forms are unique after normalization');
console.log('PASS: payment drill and fruit conversation share the same curated response set; incomplete phrases remain excluded.');
