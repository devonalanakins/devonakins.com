import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const categories = ['Clothing', 'Footwear', 'Jewelry', 'Watches', 'Accessories'];
export const conditions = ['New with tags', 'Like new', 'Very good', 'Good', 'Fair'];
// This is a manual workflow registry, not a claim of API access or seller eligibility.
export const channels = ['eBay', 'Depop', 'Facebook Marketplace'];
export class InputError extends Error {}
const fail = (message) => { throw new InputError(message); };
function str(value, name, max=200) {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) fail(`Invalid ${name}`);
  return value.trim();
}
function money(value, name, min=0) {
  if (!Number.isSafeInteger(value) || value < min || value > 100000000) fail(`Invalid ${name} (whole cents required)`);
  return value;
}
function choice(value, allowed, name) { if (!allowed.includes(value)) fail(`Invalid ${name}`); return value; }
export function pricing({ price, acquisition, feeBps, fixedFee, shipping, packaging, target }) {
  for (const [k,v] of Object.entries({price, acquisition, fixedFee, shipping, packaging, target})) money(v,k);
  if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > 10000) fail('Invalid fee basis points');
  const fees = Math.ceil(price * feeBps / 10000) + fixedFee;
  const beforeAcquisition = price - fees - shipping - packaging;
  return { fees, contribution: beforeAcquisition - acquisition, maxAcquisition: Math.max(0, beforeAcquisition-target), targetFeasible: beforeAcquisition >= target };
}
const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
const domains = { eBay:['ebay.com','www.ebay.com'], Depop:['depop.com','www.depop.com'], 'Facebook Marketplace':['facebook.com','www.facebook.com'] };
function listingUrl(value, channel) {
  let u; try { u = new URL(str(value,'listing URL',500)); } catch { fail('Invalid listing URL'); }
  const allowed=domains[channel];
  const hostOk=allowed.includes(u.hostname);
  if (u.protocol!=='https:' || u.username || u.password || u.port || !hostOk || u.pathname==='/') fail('Use a direct HTTPS listing URL on the selected marketplace');
  // Reject known non-item routes on the three established storefront channels.
  if (channel==='eBay' && !/^\/itm\/(?:[^/]+\/)?\d{9,15}\/?$/.test(u.pathname)) fail('Use a direct eBay item URL');
  if (channel==='Depop' && !/^\/products\/[a-z0-9_-]+\/?$/i.test(u.pathname)) fail('Use a direct Depop product URL');
  if (channel==='Facebook Marketplace' && !/^\/marketplace\/item\/\d+\/?$/.test(u.pathname)) fail('Use a direct Facebook Marketplace item URL');
  if (channel==='eBay') return 'https://www.ebay.com/itm/'+u.pathname.match(/\d{9,15}\/?$/)[0].replace(/\/$/,'');
  if (channel==='Depop') return 'https://www.depop.com'+u.pathname.replace(/\/$/,'')+'/';
  if (channel==='Facebook Marketplace') return 'https://www.facebook.com'+u.pathname.replace(/\/$/,'')+'/';
  fail('Unsupported listing channel');
}
export function openCommerce(path) {
  if(path!==':memory:') mkdirSync(dirname(path),{recursive:true,mode:0o700});
  const db=new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  if(path!==':memory:') db.exec('PRAGMA journal_mode=WAL;');
  db.exec(schema);
  const get=(sql,...args)=>db.prepare(sql).get(...args);
  const all=(sql,...args)=>db.prepare(sql).all(...args);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  function tx(fn) { db.exec('BEGIN IMMEDIATE'); try {const value=fn();db.exec('COMMIT');return value;} catch(e){db.exec('ROLLBACK');throw e;} }
  function audit(sku,action,detail={}) {run('INSERT INTO audit(sku,action,detail) VALUES(?,?,?)',sku,action,JSON.stringify(detail));}
  function item(sku) {const r=get('SELECT * FROM items WHERE sku=?',sku);if(!r)fail('Unknown SKU');return r;}
  function active(sku) {return get("SELECT * FROM allocations WHERE sku=? AND state IN ('allocated','listed')",sku);}
  function order(sku) {return get('SELECT * FROM orders WHERE sku=?',sku);}
  return {
    close:()=>db.close(),
    intake(input) { const title=str(input.title,'title'),category=choice(input.category,categories,'category'),condition=choice(input.condition,conditions,'condition'),disclosure=str(input.disclosure,'condition disclosure',1000),location=str(input.location,'storage location',100),acquisition=money(input.acquisition,'acquisition'),price=money(input.price,'price',1); return tx(()=>{const sku='TGC-'+randomUUID().toUpperCase();run('INSERT INTO items(sku,title,category,condition,disclosure,location,acquisition,price) VALUES(?,?,?,?,?,?,?,?)',sku,title,category,condition,disclosure,location,acquisition,price);audit(sku,'intake');return sku;}); },
    allocate(sku,channel) {choice(channel,channels,'channel');return tx(()=>{item(sku);if(order(sku))fail('Item already sold');if(active(sku))fail('Item already allocated; confirm withdrawal first');const id=randomUUID();run("INSERT INTO allocations(id,sku,channel,state) VALUES(?,?,?,'allocated')",id,sku,channel);audit(sku,'allocate',{channel,id});return id;});},
    confirmListing(sku,allocationId,url) {return tx(()=>{const a=active(sku);if(!a||a.id!==allocationId||a.state!=='allocated')fail('Allocation no longer pending');const clean=listingUrl(url,a.channel);if(get("SELECT id FROM allocations WHERE channel=? AND url=? AND state IN ('allocated','listed')",a.channel,clean))fail('Listing already assigned to another item');run("UPDATE allocations SET state='listed',url=? WHERE id=?",clean,a.id);audit(sku,'listing_confirmed',{id:a.id});return clean;});},
    withdraw(sku,allocationId,confirmed) {if(confirmed!==true)fail('Confirm the item is no longer offered on the marketplace');return tx(()=>{const a=active(sku);if(!a||a.id!==allocationId)fail('Allocation no longer active');run("UPDATE allocations SET state='withdrawn' WHERE id=?",a.id);audit(sku,'withdrawal_confirmed',{id:a.id});});},
    recordSale(sku,allocationId,externalRef,gross,confirmed) {if(confirmed!==true)fail('Manually confirm payment in the marketplace before recording');externalRef=str(externalRef,'marketplace order reference');money(gross,'gross',1);return tx(()=>{item(sku);const previous=order(sku);if(previous){if(previous.allocation_id===allocationId&&previous.external_ref===externalRef&&previous.gross===gross)return previous.id;fail('Item already sold with different details');}const a=active(sku);if(!a||a.id!==allocationId||a.state!=='listed')fail('A confirmed active listing is required');if(get('SELECT id FROM orders WHERE channel=? AND external_ref=?',a.channel,externalRef))fail('Marketplace order reference already recorded');const id=randomUUID();run("INSERT INTO orders(id,sku,allocation_id,channel,external_ref,gross,state) VALUES(?,?,?,?,?,?,'sold')",id,sku,a.id,a.channel,externalRef,gross);run("UPDATE allocations SET state='sold' WHERE id=?",a.id);audit(sku,'sale_manually_confirmed',{id});return id;});},
    ship(sku,carrier,tracking) {carrier=str(carrier,'carrier',80);tracking=str(tracking,'tracking',120);return tx(()=>{const o=order(sku);if(!o||o.state!=='sold')fail('Only a recorded sale can be shipped');run("UPDATE orders SET state='shipped',carrier=?,tracking=? WHERE id=?",carrier,tracking,o.id);audit(sku,'shipment_recorded',{id:o.id});});},
    reconcile(sku,input) {const {fees,withheldShipping,externalShipping,packaging,payout}=input;for(const [k,v] of Object.entries({fees,withheldShipping,externalShipping,packaging,payout}))money(v,k);const payoutRef=str(input.payoutRef,'settlement reference');if(input.confirmed!==true)fail('Confirm settlement evidence before recording');return tx(()=>{const o=order(sku);if(!o||o.state!=='shipped')fail('Only a shipped order can be reconciled');if(payout!==o.gross-fees-withheldShipping)fail('Settlement does not match gross less fees and withheld shipping');run("UPDATE orders SET state='reconciled',fees=?,withheld_shipping=?,external_shipping=?,packaging=?,payout=?,payout_ref=? WHERE id=?",fees,withheldShipping,externalShipping,packaging,payout,payoutRef,o.id);audit(sku,'settlement_manually_reconciled',{id:o.id});});},
    inventory:()=>all(`SELECT i.*,a.id allocation_id,a.channel,a.state allocation_state,a.url,o.id order_id,o.state order_state,o.gross,o.carrier,o.tracking,o.payout,CASE WHEN o.state='reconciled' THEN o.payout-o.external_shipping-o.packaging-i.acquisition END contribution FROM items i LEFT JOIN allocations a ON a.sku=i.sku AND a.state IN ('allocated','listed') LEFT JOIN orders o ON o.sku=i.sku ORDER BY i.created_at DESC,i.sku`),
    history:sku=>all('SELECT action,detail,created_at FROM audit WHERE sku=? ORDER BY id',sku),
    totals:()=>get(`SELECT COUNT(*) item_count,COUNT(o.id) recorded_sales,COALESCE(SUM(o.gross),0) recorded_gross,COUNT(CASE WHEN o.state='reconciled' THEN 1 END) reconciled_sales,COALESCE(SUM(CASE WHEN o.state='reconciled' THEN o.payout-o.external_shipping-o.packaging-i.acquisition END),0) reconciled_contribution FROM items i LEFT JOIN orders o ON i.sku=o.sku`)
  };
}
