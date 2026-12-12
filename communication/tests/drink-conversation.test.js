'use strict';
const assert = require('node:assert/strict');
const conversations = require('../../data/communication/conversations.json');
const drills = require('../../data/communication/drills.json');
const categories = require('../../data/communication/semantic_categories.json');
require('../validator.js');

const conversation = conversations.items.find(item => item.id === 'c_order_drink');
const drill = drills.items.find(item => item.id === 'd_want_1');
assert.ok(conversation, 'drink-order conversation exists');
assert.ok(drill, 'drink-order drill exists');

const drinkCategory = categories.categories.find(item => item.id === 'drink_ready_to_consume');
assert.equal(drinkCategory.terms.length, 21, 'all curated drink terms remain available');
assert.equal(drill.validation.require_curated_classifiers, true);
assert.equal(conversation.turns[1].response_input.validation.require_curated_classifiers, true);
assert.deepEqual(conversation.turns[1].response_input.validation.prefixes, ['我想喝', '我要']);

const validate = (answer, validation = drill.validation) =>
  globalThis.MandarinSemanticValidator.validateSemanticSlot({
    drill: { validation }, answer, categories
  });

for (const term of drinkCategory.terms) {
  assert.ok(Array.isArray(term.classifiers) && term.classifiers.length, term.hanzi + ' has curated classifiers');
  assert.equal(validate('我想喝' + term.hanzi).status, 'correct', 'bare drink: ' + term.hanzi);
  assert.equal(validate('我要一杯' + term.hanzi).status, 'correct', 'cup form: ' + term.hanzi);
  assert.equal(validate('我想喝一杯' + term.hanzi).status, 'correct', 'want + cup form: ' + term.hanzi);
  for (const classifier of term.classifiers) {
    assert.equal(validate('我要一' + classifier + term.hanzi).status, 'correct',
      'curated classifier ' + classifier + ' for ' + term.hanzi);
  }
}
assert.equal(validate('我要一碗咖啡').status, 'needs_review', 'uncurated classifier is not auto-accepted');
assert.equal(validate('我想喝蜂蜜').status, 'incorrect', 'ingredient is not a ready-to-drink beverage');
assert.equal(validate('我想喝汤').status, 'needs_review', 'ambiguous drink/food remains review-needed');
assert.equal(validate('我想喝新饮料').status, 'needs_review', 'unknown drink term remains review-needed');

const orderTurn = conversation.turns[1].response_input;
assert.ok(orderTurn.semantic_fallback_followup.hanzi);
assert.ok(orderTurn.semantic_fallback_followup.pinyin);
const accepted = orderTurn.accepted_answers;
const normalized = value => value.normalize('NFKC').replace(/[。！？!?，,、；;：:]/g, '').replace(/\s/g, '');
const forms = accepted.flatMap(item => [item.hanzi, ...(item.accepted_forms || [])]).map(normalized);
assert.equal(new Set(forms).size, forms.length, 'no duplicate drink-order answer forms');
for (const item of accepted) {
  assert.ok(item.pinyin, 'buyer response has pinyin: ' + item.hanzi);
  assert.ok(item.followup && item.followup.hanzi && item.followup.pinyin,
    'seller reply and pinyin exist: ' + item.hanzi);
}
for (const term of drinkCategory.terms) {
  const answer = '我想喝' + term.hanzi;
  const explicit = accepted.some(item => [item.hanzi, ...(item.accepted_forms || [])].some(form => normalized(form) === normalized(answer)));
  if (!explicit) {
    const result = validate(answer, orderTurn.validation);
    assert.equal(result.status, 'correct', 'dynamic conversation accepts ' + answer);
    assert.equal(orderTurn.semantic_fallback_followup.hanzi, '好的，我给你准备。');
  }
}

const sugarTurn = conversation.turns[2].response_input;
assert.equal(sugarTurn.accepted_answers.length, 2, 'both sugar choices exist');
for (const item of sugarTurn.accepted_answers) {
  assert.ok(item.pinyin && item.followup && item.followup.hanzi && item.followup.pinyin);
}
const sugarForms = sugarTurn.accepted_answers.flatMap(item => [item.hanzi, ...(item.accepted_forms || [])]).map(normalized);
assert.equal(new Set(sugarForms).size, sugarForms.length, 'no duplicate sugar responses');
assert.ok(sugarTurn.accepted_answers.some(item => [item.hanzi, ...(item.accepted_forms || [])].some(form => normalized(form) === normalized('要加糖'))));
assert.ok(sugarTurn.accepted_answers.some(item => [item.hanzi, ...(item.accepted_forms || [])].some(form => normalized(form) === normalized('不加糖'))));

assert.ok(conversation.turns[3].hanzi && conversation.turns[3].response_options?.some(item => item.hanzi === '谢谢！'),
  'conversation closes naturally after the seller asks the learner to wait');
console.log('PASS: drink-order semantic coverage, classifiers, sugar branches, pinyin and closing.');
