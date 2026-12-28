(function (global) {
  'use strict';
  var quantityText = {1:'一斤',2:'两斤',3:'三斤'};
  var quantityPinyin = {1:'yì jīn',2:'liǎng jīn',3:'sān jīn'};
  var numberText = {9:'九',10:'十',18:'十八',20:'二十',27:'二十七',30:'三十'};
  var numberPinyin = {9:'jiǔ',10:'shí',18:'shíbā',20:'èrshí',27:'èrshíqī',30:'sānshí'};
  function calculateTotal(quantityJin, unitPrice) {
    var q = Number(quantityJin), p = Number(unitPrice);
    if ([1,2,3].indexOf(q) < 0 || [9,10].indexOf(p) < 0) {
      throw new Error('Kombinasi jumlah atau harga tidak didukung.');
    }
    return q * p;
  }
  function createSettlement(quantityJin, unitPrice) {
    var total = calculateTotal(quantityJin, unitPrice);
    return {
      hanzi: '好的，' + quantityText[quantityJin] + '一共' + numberText[total] + '块。',
      pinyin: 'Hǎo de, ' + quantityPinyin[quantityJin] + ' yígòng ' + numberPinyin[total] + ' kuài.',
      meaning: 'Baik, total ' + quantityJin + ' 斤 adalah ' + total + ' yuan.'
    };
  }
  function resolveConversationFollowup(turn, quantityJin, currentFollowup, previousFollowup) {
    var priceText = turn === 3
      ? (currentFollowup && currentFollowup.hanzi || '')
      : (previousFollowup && previousFollowup.hanzi || '');
    var unitPrice = priceText.indexOf('九块钱一斤') >= 0 ? 9
      : priceText.indexOf('十块钱一斤') >= 0 ? 10 : 0;
    if (!unitPrice || (turn !== 3 && turn !== 4)) return currentFollowup;
    // Keep the seller's counteroffer visible. Calculate only after the buyer accepts it.
    if (turn === 3 && unitPrice === 9) return currentFollowup;
    var settlement = createSettlement(quantityJin, unitPrice);
    if (turn === 3 && unitPrice === 10) {
      return {
        hanzi: '好的，十块钱一斤。' + settlement.hanzi.replace(/^好的，/, ''),
        pinyin: 'Hǎo de, shí kuài qián yì jīn. ' + settlement.pinyin.replace(/^Hǎo de, /, '').replace(/^([a-záéíóúǖǘǚǜ])/i, function (m) { return m.toUpperCase(); }),
        meaning: 'Baik, harganya 10 yuan per 斤. ' + settlement.meaning.replace(/^Baik, /, '').replace(/^([a-z])/i, function (m) { return m.toUpperCase(); })
      };
    }
    return settlement;
  }
  var api = {
    calculateTotal: calculateTotal,
    createSettlement: createSettlement,
    resolveConversationFollowup: resolveConversationFollowup
  };
  global.MandarinFruitPricing = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : globalThis));
