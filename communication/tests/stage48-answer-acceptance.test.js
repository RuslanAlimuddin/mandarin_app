'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data/communication', name + '.json'), 'utf8'));
const drills = read('drills').items.filter(item => item.id.startsWith('d_briefing_'));
const conversation = read('conversations').items.find(item => item.id === 'c_present_briefing_defend_recommendation');
const source = fs.readFileSync(path.join(root, 'communication/engine.js'), 'utf8');
const normalizeAnswer = x => String(x || '').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g, '').replace(/\s/g, '').toLowerCase();
const extract = (startMarker, endMarker) => {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, startMarker + ' must exist');
  return source.slice(start + startMarker.length, end);
};
const findAcceptedAnswer = new Function('normalizeAnswer',
  'return (' + extract('const findAcceptedAnswer=', ';\nconst diagnoseRequiredElements=') + ');')(normalizeAnswer);
const diagnoseRequiredElements = new Function('normalizeAnswer',
  'return (' + extract('const diagnoseRequiredElements=', ';\nconst requiredElementsFeedback=') + ');')(normalizeAnswer);
const requiredElementsFeedback = new Function('diagnoseRequiredElements', 'normalizeAnswer',
  'return (' + extract('const requiredElementsFeedback=', ';\nconst hintLevels=') + ');')(diagnoseRequiredElements, normalizeAnswer);
const hintLevels = new Function(
  'return (' + extract('const hintLevels=', ';\nconst evaluateSemanticResponse=') + ');')();
const evaluateAnswer = new Function('normalizeAnswer', 'evaluateSemanticResponse', 'requiredElementsFeedback',
  'return (' + extract('const evaluateAnswer=', ';const correct=') + ');')(
  normalizeAnswer, () => ({ status: 'incorrect', message: 'unused in this test' }), requiredElementsFeedback);

assert.equal(drills.length, 6, 'Stage 48 must have six briefing drills');
for (const drill of drills) {
  assert.ok(drill.accepted_answers?.length >= 2, drill.id + ' must accept reasonable variants');
  for (const answer of drill.accepted_answers) {
    assert.equal(evaluateAnswer(drill, answer.text).status, 'correct', drill.id + ' variant must be accepted: ' + answer.text);
  }
  assert.equal(evaluateAnswer(drill, '我不知道。').status, 'incorrect', drill.id + ' must reject a clearly wrong answer');
  assert.ok(drill.hint_guide?.pattern, drill.id + ' must define a hint pattern');
  assert.ok(drill.hint_guide.required_elements.length >= 2, drill.id + ' must define required elements');
  assert.ok(drill.hint_guide.required_elements.every(element => element.label && element.keywords.length && element.constraint),
    drill.id + ' required elements must include labels, keywords, and constraints');
  const levels = hintLevels(drill, drill.expected_answers[0].text);
  assert.equal(levels.length, 3, drill.id + ' must have three hint levels');
  assert.match(levels[0], /^Pola: /);
  assert.match(levels[1], /^Unsur wajib: /);
  assert.match(levels[2], /^Contoh jawaban: /);
}
const partialDrill = evaluateAnswer(drills[0], '结论和风险都很重要。');
assert.equal(partialDrill.status, 'needs_review',
  'partially correct drill answer must need review, not be silently accepted');
assert.match(partialDrill.message, /kesimpulan atau data pendukung/);
assert.match(partialDrill.message, /kebutuhan manajemen\/audiens.*belum disebut/);

assert.ok(conversation, 'Stage 48 conversation must exist');
assert.equal(conversation.turns.length, 6, 'Stage 48 conversation must have six turns');
for (const [index, turn] of conversation.turns.entries()) {
  const cfg = turn.response_input;
  assert.ok(cfg.accepted_answers.length >= 3, 'turn ' + (index + 1) + ' must accept reasonable variants');
  for (const answer of cfg.accepted_answers) {
    assert.ok(findAcceptedAnswer(cfg, answer.hanzi), 'turn ' + (index + 1) + ' variant must be accepted: ' + answer.hanzi);
  }
  assert.equal(findAcceptedAnswer(cfg, '我不知道。'), null, 'turn ' + (index + 1) + ' must reject a clearly wrong answer');
  assert.ok(Array.isArray(cfg.review_keywords) && cfg.review_keywords.length,
    'turn ' + (index + 1) + ' must define review keywords');
  assert.ok(cfg.hint_guide?.pattern, 'turn ' + (index + 1) + ' must define a hint pattern');
  assert.ok(cfg.hint_guide.required_elements.length >= 2,
    'turn ' + (index + 1) + ' must define required elements');
  const levels = hintLevels(cfg, cfg.hints[0]);
  assert.equal(levels.length, 3, 'turn ' + (index + 1) + ' must have three hint levels');
  assert.match(levels[0], /^Pola: /);
  assert.match(levels[1], /^Unsur wajib: /);
  assert.match(levels[2], /^Contoh jawaban: /);
}
const userExample = requiredElementsFeedback(conversation.turns[0].response_input,
  '用简洁的数据支撑你的结论，例如完成率、收益、成本节约等。');
assert.equal(userExample.status, 'needs_review', 'user example must need review');
assert.match(userExample.message, /kesimpulan atau data pendukung/);
assert.match(userExample.message, /kebutuhan manajemen\/audiens, risiko utama belum disebut/);
assert.equal(requiredElementsFeedback(conversation.turns[0].response_input, '我不知道。'), null,
  'clearly wrong conversation answer must not become needs-review');
const comprehensive = requiredElementsFeedback(conversation.turns[0].response_input,
  '针对管理层的需要，我先说明这个项目的核心结论和目前的数据结果。项目目前已取得一定进展，但仍需重点关注实施进度、投入成本、实际效益和潜在风险。');
assert.equal(comprehensive.status, 'correct',
  'unregistered answer meeting every required element must be accepted by rubric');
assert.deepEqual(comprehensive.missing, []);
assert.equal(requiredElementsFeedback(conversation.turns[0].response_input, '管理层结论风险').status,
  'needs_review', 'bare keyword stuffing must not pass the rubric');
assert.equal(evaluateAnswer(drills[0],
  '管理层需要先了解目前的结论、数据结果以及主要风险。').status, 'correct',
  'unregistered drill answer meeting every required element must be accepted by rubric');
assert.match(source, /feedback needs-review/, 'conversation must surface needs-review feedback without advancing');
console.log('PASS: Stage 48 tiered hints, rubric acceptance, diagnostic needs-review, variants accepted, wrong answers rejected.');
