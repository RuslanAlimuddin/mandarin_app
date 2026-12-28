'use strict';
const assert = require('node:assert/strict');
const conversations = require('../../data/communication/conversations.json').items;
const drills = require('../../data/communication/drills.json').items;
require('../fruit-pricing.js');
const pricing = globalThis.MandarinFruitPricing;
const byId = items => new Map(items.map(item => [item.id, item]));
const drillById = byId(drills);
const normalize = value => String(value || '').normalize('NFKC')
  .replace(/[。！？!?，,、；;：:]/g, '').replace(/\\s/g, '').toLowerCase();
const formsOf = answer => [answer.hanzi, ...(answer.accepted_forms || [])].map(normalize);
const unique = values => new Set(values).size === values.length;

// Every dialogue has an explicit session-content revision.
for (const conversation of conversations) {
  assert.ok(Number.isInteger(conversation.session_revision) && conversation.session_revision >= 1,
    conversation.id + ' must declare a positive session_revision');
}

// Every dialogue reference must point to an existing drill.
for (const conversation of conversations) {
  for (const [turnIndex, turn] of conversation.turns.entries()) {
    for (const id of turn.expected_user_response_ids || []) {
      assert.ok(drillById.has(id), conversation.id + ' references missing drill ' + id);
    }
    for (const option of turn.response_options || []) {
      assert.ok(option.hanzi && option.pinyin && option.meaning,
        conversation.id + ' has an incomplete response option');
    }
    const answers = turn.response_input?.accepted_answers || [];
    const allForms = answers.flatMap(formsOf);
    assert.ok(unique(allForms), conversation.id + ' turn has duplicate accepted forms');
    for (const answer of answers) {
      assert.ok(answer.hanzi, conversation.id + ' answer is missing Hanzi');
      const nextTurn = conversation.turns[turnIndex + 1];
      assert.ok((answer.followup?.hanzi && answer.followup?.pinyin && answer.followup?.meaning) ||
        (nextTurn?.hanzi && nextTurn?.pinyin && nextTurn?.meaning),
        conversation.id + ' answer is missing a complete follow-up or next turn');
    }
  }
}

// The multi-language prompt and its independent drill must ask the same question.
const extended = conversations.find(item => item.id === 'c_extended_introduction');
const languageDrill = drillById.get('d_language_1');
assert.equal(extended.turns[1].hanzi, languageDrill.prompt_hanzi);
assert.equal(extended.turns[1].pinyin, languageDrill.prompt_pinyin);
assert.equal(extended.turns[1].meaning, languageDrill.prompt_meaning);

// Payment answers in the fruit dialogue and the standalone drill must stay in parity.
const paymentDrill = drillById.get('d_payment_1');
const fruit = conversations.find(item => item.id === 'c_shop_fruit');
const paymentTurn = fruit.turns.find(turn => turn.hanzi === '你怎么付款？');
const drillPaymentForms = new Set([
  ...paymentDrill.expected_answers, ...paymentDrill.accepted_answers
].map(item => normalize(item.text)));
const conversationPaymentForms = paymentTurn.response_input.accepted_answers.flatMap(formsOf);
for (const form of conversationPaymentForms) {
  assert.ok(drillPaymentForms.has(form), 'payment conversation has an unlisted drill answer: ' + form);
}
for (const form of drillPaymentForms) {
  assert.ok(conversationPaymentForms.includes(form), 'payment drill answer is absent from conversation: ' + form);
}

// Fruit purchase: all supported quantities and both settlement prices are calculable.
const quantityTurn = fruit.turns[2].response_input;
assert.equal(quantityTurn.accepted_answers.length, 3, 'one-, two- and three-jin choices remain available');
const bargainingTurn = fruit.turns[3].response_input;
const bargainForms = bargainingTurn.accepted_answers.flatMap(formsOf);
assert.ok(bargainForms.includes(normalize('可以便宜一点吗？')));
assert.ok(bargainForms.includes(normalize('好，就按这个价格买。')));
for (const answer of bargainingTurn.accepted_answers) {
  if (answer.hanzi === '好，就按这个价格买。') {
    assert.ok(answer.followup.hanzi.includes('十块钱一斤'), 'accepting initial price keeps 10 yuan/jin');
  } else {
    assert.ok(answer.followup.hanzi.includes('九块钱一斤'), 'bargaining leads to 9 yuan/jin counteroffer');
  }
}
// Runtime settlement routing: show the 9-yuan counteroffer first, then settle after acceptance.
const counteroffer = bargainingTurn.accepted_answers.find(answer => answer.hanzi === '可以便宜一点吗？').followup;
const preservedCounteroffer = pricing.resolveConversationFollowup(3, 2, counteroffer, null);
assert.deepEqual(preservedCounteroffer, counteroffer, 'turn 3 must preserve the 9-yuan counteroffer');
const afterAcceptance = pricing.resolveConversationFollowup(4, 2, {hanzi:'好的，我给你称。'}, counteroffer);
assert.equal(afterAcceptance.hanzi, '好的，两斤一共十八块。');
assert.equal(afterAcceptance.meaning, 'Baik, total 2 斤 adalah 18 yuan.');
const initialPrice = bargainingTurn.accepted_answers.find(answer => answer.hanzi === '好，就按这个价格买。').followup;
const directSettlement = pricing.resolveConversationFollowup(3, 2, initialPrice, null);
assert.ok(directSettlement.hanzi.includes('十块钱一斤'));
assert.ok(directSettlement.hanzi.includes('一共二十块'));
const confirmationTurn = fruit.turns[4].response_input;
assert.ok(confirmationTurn.accepted_answers.some(answer => formsOf(answer).includes(normalize('好，那我买'))));
assert.ok(confirmationTurn.accepted_answers.some(answer => formsOf(answer).includes(normalize('那我再看看'))));
assert.ok(confirmationTurn.accepted_answers.some(answer => formsOf(answer).includes(normalize('太贵了，我不买了'))));

const expectedTotals = [
  [1, 9, 9], [1, 10, 10], [2, 9, 18],
  [2, 10, 20], [3, 9, 27], [3, 10, 30]
];
for (const [quantity, unitPrice, total] of expectedTotals) {
  assert.equal(pricing.calculateTotal(quantity, unitPrice), total);
  const settlement = pricing.createSettlement(quantity, unitPrice);
  assert.ok(settlement.hanzi && settlement.pinyin && settlement.meaning);
}
assert.throws(() => pricing.calculateTotal(4, 10), /tidak didukung/);
assert.throws(() => pricing.calculateTotal(2, 8), /tidak didukung/);

console.log('PASS: conversation references, response completeness, language prompt parity, payment parity, fruit branches and settlement totals.');
