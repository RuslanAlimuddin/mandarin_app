'use strict';
const assert = require('node:assert/strict');
const data = require('../../data/communication/conversations.json');
const drills = require('../../data/communication/drills.json');
const fruit = data.items.find(item => item.id === 'c_shop_fruit');
assert.ok(fruit, 'fruit conversation exists');
const expectedTurns = [1,2,3,4,5];
for (const index of expectedTurns) {
  const cfg = fruit.turns[index].response_input;
  assert.ok(cfg && Array.isArray(cfg.accepted_answers), 'response config exists at turn '+index);
  const seen = new Set();
  for (const answer of cfg.accepted_answers) {
    const forms = [answer.hanzi, ...(answer.accepted_forms || [])];
    for (const form of forms) {
      const normalized = form.normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase();
      assert.ok(normalized, 'nonempty form');
      assert.ok(!seen.has(normalized), 'duplicate accepted form at turn '+index+': '+form);
      seen.add(normalized);
    }
    assert.ok(answer.followup && answer.followup.hanzi, 'each accepted answer has a curated seller followup');
  }
}
const openingPriceReply = fruit.turns[1].response_input.accepted_answers[0].followup;
assert.match(openingPriceReply.hanzi, /苹果十块钱一斤/u, 'seller must quote the unit price after the buyer asks');
assert.match(openingPriceReply.pinyin, /Píngguǒ shí kuài qián yì jīn/u, 'opening price reply must include matching pinyin');
assert.match(fruit.turns[3].response_input.accepted_answers[0].followup.hanzi, /九块钱一斤，不能再便宜了/u, 'seller states the counteroffer boundary after bargaining');
assert.match(fruit.turns[4].hanzi, /那你还买吗/u, 'buyer decision follows the seller counteroffer');
const quantity = fruit.turns[2].response_input.accepted_answers;
for (const answer of quantity) assert.ok(!answer.followup.hanzi.includes('一共'), 'no premature total');
const all = expectedTurns.flatMap(i => fruit.turns[i].response_input.accepted_answers.flatMap(a => [a.hanzi,...(a.accepted_forms||[])]));
for (const phrase of ['我想买苹果，多少钱一斤？','我想要两斤。','能不能便宜一点？','没问题。','那我再看看。','太贵了，我不买了。','我用微信支付。','我用现金付。']) {
  assert.ok(all.includes(phrase), 'expected natural variant: '+phrase);
}
console.log('PASS: curated fruit dialogue variants, no duplicates, all mapped to seller replies.');

const decisionAnswers = fruit.turns[4].response_input.accepted_answers;
for (const phrase of ['那我再看看。','太贵了，我不买了。']) {
  const answer = decisionAnswers.find(item => item.hanzi === phrase);
  assert.ok(answer && answer.followup, 'non-purchase decision has a seller response: '+phrase);
}
assert.match(decisionAnswers.find(item => item.hanzi === '好的。').followup.hanzi, /我给你称/u, 'purchase path proceeds to weighing');

const bargainDrill1 = drills.items.find(item => item.id === 'd_bargain_1');
const bargainDrill2 = drills.items.find(item => item.id === 'd_bargain_2');
const bargainTurn = fruit.turns[3].response_input.accepted_answers;
const decisionTurn = fruit.turns[4].response_input.accepted_answers;
const normalizePhrase = value => value.normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\\s/g,'');
for (const phrase of ['能再便宜一点吗','这个有点贵，可以便宜一点吗','最低多少钱']) {
  const inDrill = [...bargainDrill1.expected_answers, ...(bargainDrill1.accepted_answers || [])].some(item => [item.text,item.normalized].some(value => normalizePhrase(value) === normalizePhrase(phrase)));
  const inConversation = bargainTurn.some(item => [item.hanzi,...(item.accepted_forms || [])].some(value => normalizePhrase(value) === normalizePhrase(phrase)));
  assert.ok(inDrill && inConversation, 'bargaining phrase is taught and usable in fruit conversation: '+phrase);
}
assert.ok(decisionTurn.some(item => [item.hanzi,...(item.accepted_forms || [])].some(value => normalizePhrase(value) === normalizePhrase('好，那我买。'))), 'purchase acceptance is available in fruit conversation');
assert.ok(bargainDrill2.expected_answers.some(item => normalizePhrase(item.text) === normalizePhrase('好，那我买')), 'd_bargain_2 teaches a clear purchase acceptance');
assert.ok(!bargainDrill2.expected_answers.some(item => /买(一斤|两斤|三斤)/u.test(item.text)), 'bargaining response must not silently change the previously agreed quantity');
