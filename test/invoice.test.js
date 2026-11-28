var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function calculate(order) {
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var rows = figures.rows;
  return {
    invoiceTotals: {
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    },
    invoiceGst: rows.map(function (row) {
      return [row.gstPercent, row.lineTax];
    }),
    checkout: checkout
  };
}

test('CURRENT BEHAVIOUR: #1001 prints GST from HSN for lines without gstRate', function () {
  // Order lines can carry HSN without a saved rate.
  var result = calculate({
    coupon: '',
    items: [
      { name: 'Rice', hsn: '1006', price: 100, qty: 2 },
      { name: 'Ghee', hsn: '0405', price: 300, qty: 1 }
    ]
  });

  assert.deepEqual(result.invoiceTotals, {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546
  });
  assert.deepEqual(result.invoiceGst, [[5, 10], [12, 36]]);
  assert.deepEqual(result.checkout.lines.map(function (line) {
    return [line.gstPercent, line.tax];
  }), [[5, 10], [12, 36]]);
  assert.equal(result.checkout.tax, 46);
  assert.equal(result.checkout.total, 546);
});

test('CURRENT BEHAVIOUR: #1002 applies SAVE10 before GST', function () {
  var result = calculate({
    coupon: 'SAVE10',
    items: [{ name: 'Tea', hsn: '0902', gstRate: 18, price: 300, qty: 2 }]
  });

  assert.deepEqual(result.invoiceTotals, {
    subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2
  });
  assert.deepEqual(result.invoiceGst, [[18, 97.2]]);
  assert.equal(result.checkout.discount, 60);
  assert.equal(result.checkout.tax, 97.2);
  assert.equal(result.checkout.total, 637.2);
});

test('CURRENT BEHAVIOUR: #1004 prints SAVE10 with the checkout cap', function () {
  var result = calculate({
    coupon: 'SAVE10',
    items: [{ name: 'Tea', hsn: '0902', gstRate: 18, price: 560, qty: 4 }]
  });

  assert.deepEqual(result.invoiceTotals, {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1,
    total: 2466.2
  });
  assert.deepEqual(result.invoiceGst, [[18, 376.2]]);
  assert.equal(result.checkout.discount, 150);
  assert.equal(result.checkout.tax, 376.2);
  assert.equal(result.checkout.total, 2466.2);
});

test('CURRENT BEHAVIOUR: #1008 matches checkout at 18% without a coupon', function () {
  var result = calculate({
    coupon: '',
    items: [
      { name: 'Tea', hsn: '0902', price: 150, qty: 2 },
      { name: 'Coffee', hsn: '0901', gstRate: 18, price: 200, qty: 1 }
    ]
  });

  assert.deepEqual(result.invoiceTotals, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  });
  assert.deepEqual(result.invoiceGst, [[18, 54], [18, 36]]);
  assert.equal(result.checkout.discount, 0);
  assert.equal(result.checkout.tax, 90);
  assert.equal(result.checkout.total, 590);
});

test('invoice matches checkout for mixed HSN slabs with a capped pre-tax coupon', function () {
  var result = calculate({
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', hsn: '1006', price: 500, qty: 2 },
      { name: 'Ghee', hsn: '0405', price: 620, qty: 2 }
    ]
  });

  assert.deepEqual(result.invoiceTotals, {
    subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74,
    total: 2275.49
  });
  assert.deepEqual(result.invoiceGst, [[5, 46.65], [12, 138.84]]);
  assert.equal(result.invoiceTotals.total, result.checkout.total);
});
