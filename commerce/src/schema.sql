CREATE TABLE IF NOT EXISTS items (
  sku TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
  condition TEXT NOT NULL, disclosure TEXT NOT NULL, location TEXT NOT NULL,
  acquisition INTEGER NOT NULL CHECK(acquisition BETWEEN 0 AND 100000000),
  price INTEGER NOT NULL CHECK(price BETWEEN 1 AND 100000000),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE TABLE IF NOT EXISTS allocations (
  id TEXT PRIMARY KEY, sku TEXT NOT NULL REFERENCES items(sku), channel TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('allocated','listed','withdrawn','sold')),
  url TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(state != 'listed' OR url IS NOT NULL)
) STRICT;
CREATE UNIQUE INDEX IF NOT EXISTS one_active_channel ON allocations(sku) WHERE state IN ('allocated','listed');
CREATE UNIQUE INDEX IF NOT EXISTS unique_listing_url ON allocations(channel,url) WHERE url IS NOT NULL AND state IN ('allocated','listed');
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, sku TEXT NOT NULL UNIQUE REFERENCES items(sku),
  allocation_id TEXT NOT NULL UNIQUE REFERENCES allocations(id), channel TEXT NOT NULL,
  external_ref TEXT NOT NULL, gross INTEGER NOT NULL CHECK(gross BETWEEN 1 AND 100000000),
  state TEXT NOT NULL CHECK(state IN ('sold','shipped','reconciled')),
  carrier TEXT, tracking TEXT, fees INTEGER, withheld_shipping INTEGER, external_shipping INTEGER, packaging INTEGER,
  payout INTEGER, payout_ref TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(channel, external_ref),
  CHECK(state = 'sold' OR (carrier IS NOT NULL AND tracking IS NOT NULL)),
  CHECK(state != 'reconciled' OR (fees IS NOT NULL AND withheld_shipping IS NOT NULL AND external_shipping IS NOT NULL AND packaging IS NOT NULL AND payout IS NOT NULL AND payout_ref IS NOT NULL AND fees >= 0 AND withheld_shipping >= 0 AND external_shipping >= 0 AND packaging >= 0 AND payout >= 0 AND payout = gross-fees-withheld_shipping))
) STRICT;
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY, sku TEXT NOT NULL REFERENCES items(sku), action TEXT NOT NULL,
  detail TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE TRIGGER IF NOT EXISTS no_allocation_after_sale BEFORE INSERT ON allocations
WHEN EXISTS(SELECT 1 FROM orders WHERE sku=NEW.sku)
BEGIN SELECT RAISE(ABORT,'Item already sold'); END;
CREATE TRIGGER IF NOT EXISTS order_matches_allocation BEFORE INSERT ON orders
WHEN NOT EXISTS(SELECT 1 FROM allocations WHERE id=NEW.allocation_id AND sku=NEW.sku AND channel=NEW.channel AND state='listed')
BEGIN SELECT RAISE(ABORT,'Order allocation mismatch'); END;
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'Audit records are append-only'); END;
CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'Audit records are append-only'); END;
