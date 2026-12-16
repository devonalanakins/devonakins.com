# The Open Lab — local study edition

This is an isolated, dependency-free learning workbench for a frontier-first scientific bootcamp, December 2026 through March 2027. It does not alter the portfolio's existing production routes, Worker, assets or DNS. It is not a clinical application, verified credential, live publication feed, or production deployment.

## Preview

From the repository root, use Node 22 or newer:

    node open-lab/server.mjs

Open http://127.0.0.1:8789 in the same computer's browser. The server binds only to loopback and serves a fixed asset allowlist. Do not expose it through a proxy or tunnel. The curriculum is public-safe source; actual notes and progress never leave the local browser. Browser storage is not encrypted, not access-controlled, and can be cleared. Export is an unencrypted JSON file. Never store patient, health, identifiable participant, sensitive personal, credential or confidential research data here.

## Verify

    node --check open-lab/app.mjs
    node --test tests/open-lab.test.mjs

The existing npm test command includes the new tests. Manual browser acceptance remains necessary: test navigation, 320px and desktop widths, keyboard operation, notes reload/export, instrument parameter changes, and accessibility. No third-party scripts or runtime APIs.

## Research gates

Twelve core weeks (Dec 7-Feb 28), four March capstone weeks, with March 29-31 reserved for review. The learning path begins with published research, extracts mathematical dependencies, reconstructs models and tests evidence. No implied mastery or publication date. Literature anchors are curated, not an exhaustive or latest feed. External sources are linked, not redistributed. Models are educational, not fitted to people. Progress checkboxes are self-reported evidence, not scientific certification.

## Proposed hosted architecture — not implemented

Target: research.devonakins.com, separate from the apex portfolio, with an approved public landing page and owner-only bootcamp/workbench. Before any hosted release, implement and verify server-side authentication/authorization, explicit publication controls, private encrypted persistence and backup/restore, separate Worker and storage, access tests, cross-origin boundaries, and approved DNS. A robots tag is not access control. Never deploy this local edition as an authenticated application or put real learner records in the public repository. Keep the existing manual portfolio release gates untouched. No Cloudflare resources or costs are authorized by this source change.

## Scope

Implemented: curated sources; eight-track atlas; 16 investigation cards; detailed reading, mathematical dependencies, experiment, evidence and defense tasks; phase filtering; local checklists and notes; export; two analytic mathematical instruments; local preview server and tests. Remaining: rich equation editor, manuscript and citation workbench, computational notebook execution, dataset ingestion, full research atlas, authenticated owner sync, public publication pipeline, browser QA, domain and release verification.
