# Peanutbean Trading Co. — isolated commerce core

Development-only, not a storefront or commercial launch. Existing catalog work in PR #166 remains untouched. This portable Node 22.13+ SQLite prototype is intentionally isolated from all portfolio build and deployment paths. No real merchandise, credentials, customer data, photos, or payments belong in this repository.

## Verified scope
Intake, integer-cent sourcing estimates, one active allocation per SKU, manual eBay/Depop/Facebook Marketplace item URL recording, manually confirmed sales with duplicate replay protection, shipment records, straightforward single-order settlement reconciliation and append-only application audit events. The application cannot prevent operators from independently posting or selling on external sites; allocate first, confirm withdrawal and pending orders before switching channels.

Run from the repository root: `node --test tests/good-cycle.test.mjs`.

The exact core and SQL were tested locally on Node 22.16.0 with additional process-level concurrency and HTTP workflow tests in the separate local application package. This branch contains the core and a focused regression test only. No API authorization, actual payment verification, multi-order settlements, returns, browser acceptance, production auth, migrations or Cloudflare D1 runtime validation has been established.

## Next gate
Move the isolated commerce module and local operator package to a dedicated repository when repository creation is available. Preserve PR #166 and the January portfolio branches; migrate only approved public catalog assets. Build a D1-specific atomic write adapter and run adversarial workerd/D1 tests; do not transplant Node SQLite transaction calls into D1. Establish authenticated staging and backups before adding payment test-mode work.

Do not merge or deploy this draft as a commerce release. Commercial name clearance, seller eligibility, financial entity, account and policy approvals remain open.


## Build preparation
The owner approved Peanutbean as a working identity and selected `peanutbean.devonakins.com` as the intended standalone storefront. See [build contract](docs/PEANUTBEAN-BUILD.md) and [provisional brand inputs](brand.json). The commercial name is not cleared. Existing SKU identifiers, test paths and source behavior are deliberately unchanged. No host is provisioned by these documents.
