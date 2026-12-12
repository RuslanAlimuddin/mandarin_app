'use strict';
const assert = require('node:assert/strict');
const data = require('../../data/communication/conversations.json');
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
assert.match(fruit.turns[3].hanzi, /这个价格可以吗/u, 'price acceptance question follows the quoted price and quantity');
const quantity = fruit.turns[2].response_input.accepted_answers;
for (const answer of quantity) assert.ok(!answer.followup.hanzi.includes('一共'), 'no premature total');
const all = expectedTurns.flatMap(i => fruit.turns[i].response_input.accepted_answers.flatMap(a => [a.hanzi,...(a.accepted_forms||[])]));
for (const phrase of ['我想买苹果，多少钱一斤？','我想要两斤。','能不能便宜一点？','没问题。','我用微信支付。','我用现金付。']) {
  assert.ok(all.includes(phrase), 'expected natural variant: '+phrase);
}
console.log('PASS: curated fruit dialogue variants, no duplicates, all mapped to seller replies.');
