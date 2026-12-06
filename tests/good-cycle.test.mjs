import test from 'node:test';
import assert from 'node:assert/strict';
import { openCommerce, pricing, InputError } from '../commerce/src/commerce.mjs';
const fixture={title:'Synthetic test garment',category:'Clothing',condition:'Good',disclosure:'Fixture only',location:'TEST',acquisition:800,price:3000};
test('Good Cycle: allocate, confirm listing, record one sale, ship, reconcile',()=>{
  const db=openCommerce(':memory:');
  try {
    const sku=db.intake(fixture), a=db.allocate(sku,'eBay');
    assert.throws(()=>db.allocate(sku,'Depop'),InputError);
    assert.throws(()=>db.confirmListing(sku,a,'https://ebay.com.evil.test/itm/123456789012'),InputError);
    assert.equal(db.confirmListing(sku,a,'https://ebay.com/itm/123456789012?ignored=1'),'https://www.ebay.com/itm/123456789012');
    assert.throws(()=>db.recordSale(sku,a,'TEST-ORDER',3000,false),InputError);
    const id=db.recordSale(sku,a,'TEST-ORDER',3000,true);
    assert.equal(db.recordSale(sku,a,'TEST-ORDER',3000,true),id);
    assert.throws(()=>db.recordSale(sku,a,'OTHER-ORDER',3000,true),InputError);
    assert.throws(()=>db.allocate(sku,'Depop'),InputError);
    db.ship(sku,'USPS','TEST-TRACKING');
    const settlement={fees:450,withheldShipping:500,externalShipping:0,packaging:100,payout:2050,payoutRef:'TEST-PAYOUT',confirmed:true};
    assert.throws(()=>db.reconcile(sku,{...settlement,payout:2049}),InputError);
    db.reconcile(sku,settlement);
    assert.equal(db.totals().reconciled_contribution,1150);
    assert.equal(db.history(sku).filter(e=>e.action==='sale_manually_confirmed').length,1);
  } finally { db.close(); }
});
test('Good Cycle: pricing uses minor units and conservative fee rounding',()=>{
  assert.deepEqual(pricing({price:3001,acquisition:800,feeBps:1500,fixedFee:30,shipping:500,packaging:100,target:1000}),{fees:481,contribution:1120,maxAcquisition:920,targetFeasible:true});
  assert.throws(()=>pricing({price:30.01,acquisition:800,feeBps:1500,fixedFee:30,shipping:500,packaging:100,target:1000}),InputError);
});
