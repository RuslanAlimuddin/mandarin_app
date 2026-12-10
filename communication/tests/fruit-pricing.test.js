'use strict';
const assert = require('node:assert/strict');
const pricing = require('../fruit-pricing.js');
const expected = [
  [1,9,9,'好的，一斤一共九块。'],
  [1,10,10,'好的，一斤一共十块。'],
  [2,9,18,'好的，两斤一共十八块。'],
  [2,10,20,'好的，两斤一共二十块。'],
  [3,9,27,'好的，三斤一共二十七块。'],
  [3,10,30,'好的，三斤一共三十块。']
];
for (const [quantity, price, total, hanzi] of expected) {
  assert.equal(pricing.calculateTotal(quantity, price), total);
  assert.equal(pricing.createSettlement(quantity, price).hanzi, hanzi);
}
assert.throws(() => pricing.calculateTotal(4, 9));
assert.throws(() => pricing.calculateTotal(2, 8));
console.log('PASS: 6 kombinasi jumlah × harga dan 2 validasi input.');
