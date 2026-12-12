'use strict';
const assert = require('node:assert/strict');
const chunks = require('../../data/communication/chunks.json');
const patterns = require('../../data/communication/patterns.json');
const drills = require('../../data/communication/drills.json');
const conversations = require('../../data/communication/conversations.json');
const curriculum = require('../../data/communication/curriculum.json');
const categories = require('../../data/communication/semantic_categories.json');
require('../validator.js');

const ids = (items) => new Set(items.map(item => item.id));
const chunkIds = ids(chunks.items), patternIds = ids(patterns.items), drillIds = ids(drills.items);
const conversation = conversations.items.find(item => item.id === 'c_extended_introduction');
const stage = curriculum.stages.find(item => item.stage_id === 'starter_04');
assert.ok(conversation && stage);
assert.deepEqual(stage.conversation_ids, ['c_extended_introduction']);
for (const id of stage.chunk_ids) assert.ok(chunkIds.has(id), 'stage chunk exists: ' + id);
for (const id of stage.pattern_ids) assert.ok(patternIds.has(id), 'stage pattern exists: ' + id);
for (const id of stage.drill_ids) assert.ok(drillIds.has(id), 'stage drill exists: ' + id);
for (const id of conversation.pattern_ids) assert.ok(patternIds.has(id), 'conversation pattern exists: ' + id);
for (const id of conversation.chunk_ids) assert.ok(chunkIds.has(id), 'conversation chunk exists: ' + id);
for (const turn of conversation.turns) {
  for (const id of turn.expected_user_response_ids || []) assert.ok(drillIds.has(id), 'turn drill exists: ' + id);
  for (const option of turn.response_options || []) assert.ok(option.hanzi && option.pinyin && option.meaning);
}
const validate = (id, answer) => {
  const drill = drills.items.find(item => item.id === id);
  return globalThis.MandarinSemanticValidator.validateSemanticSlot({
    drill, answer, categories
  });
};
assert.equal(validate('d_residence_1', '我住在雅加达').status, 'correct');
assert.equal(validate('d_residence_1', '我住在泗水').status, 'correct');
assert.equal(validate('d_residence_1', '我住在未知城市').status, 'needs_review');
assert.equal(validate('d_residence_1', '我住在印尼语').status, 'incorrect');
assert.equal(validate('d_language_1', '我会说印尼语').status, 'correct');
assert.equal(validate('d_language_1', '我会说一点儿中文').status, 'correct');
assert.equal(validate('d_language_1', '我会说英语').status, 'correct');
assert.equal(validate('d_language_1', '我会说未知语言').status, 'needs_review');
assert.equal(validate('d_language_1', '我会说雅加达').status, 'incorrect');
const languageDrill = drills.items.find(item => item.id === 'd_language_1');
assert.ok(languageDrill.expected_answers.some(item => item.normalized === '我会说印尼语和一点儿中文'));
const introDrill = drills.items.find(item => item.id === 'd_introduce_person_1');
assert.equal(introDrill.expected_answers.length, 2);
assert.ok(introDrill.expected_answers.some(item => item.text.includes('她叫')));
assert.ok(introDrill.expected_answers.some(item => item.text.includes('他叫')));
assert.equal(new Set(stage.chunk_ids).size, stage.chunk_ids.length);
assert.equal(new Set(stage.pattern_ids).size, stage.pattern_ids.length);
assert.equal(new Set(stage.drill_ids).size, stage.drill_ids.length);
console.log('PASS: extended introduction links, residence/language semantic validation, gendered introductions.');
