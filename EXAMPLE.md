# Example Audit Result (Fake Data)

This is a made-up example for a fake project named **ShopDemo**. It shows the exact result shape. No real project, customer, or data is used.

```text
Baseline/mode: ShopDemo live v1.4.2 / repo main a1b2c3d, same tree, 2026-01-15, AUDIT_ONLY
Gates: Gate A INCOMPLETE; Gate B N/A (AUDIT_ONLY); Gate C NOT READY
Blocked/unchecked/owner decisions: 2 blocked (ISSUE-004 payment provider, owner: ShopDemo admin; FEATURE-002 refund policy, owner: business owner), 1 unchecked (restore test)
Residual uncertainty/independence: same-agent audit, not independent verification; no audit can prove zero defects
Records: isolated local audit workspace, inventory INV-001, ledger LED-001, evidence EV-001 to EV-184, findings FIN-001
```

## HIGH

1. [ISSUE-001 | P0 | Launch Blocker: Yes] A customer can open another customer's order by changing the order number in the URL.
2. [ISSUE-002 | P1 | Launch Blocker: Yes] Checkout shows $49.00, but the payment provider charges $54.00 after tax is added twice.
3. [FEATURE-001 | P1 | Launch Blocker: Conditional] Password reset email has no expiry time shown, and old reset links still work after a new one is requested.

## MEDIUM

4. [ISSUE-003 | P2 | Launch Blocker: No] Admin orders list stops at 100 orders with no search or next page, so older orders are hidden.
5. [ISSUE-004 | P2 | Launch Blocker: Conditional] [BLOCKED] Payment webhook retry could not be tested because the provider test account was locked.
6. [IMP-001 | P2 | Launch Blocker: No] Product images load at full size on mobile and slow the home page.

## LOW

7. [ISSUE-005 | P3 | Launch Blocker: No] Footer year is hard-coded to last year.
8. [CLEANUP-001 | P3 | Launch Blocker: No] Two unused test pages are still reachable from the sitemap.

## POST-LAUNCH BACKLOG

1. [FEATURE-002 | P4 | Launch Blocker: No] [OWNER DECISION] Add gift cards after launch, once the refund policy is decided.
2. [IMP-002 | P4 | Launch Blocker: No] Add dark mode.

## STAGES

**Stage 1:** ISSUE-001, ISSUE-002, FEATURE-001, ISSUE-004

**Stage 2:** ISSUE-003, IMP-001, ISSUE-005, CLEANUP-001

## Stage 1, Task 1

**Broken item:** [ISSUE-001] A customer can open another customer's order by changing the order number in the URL.

**Risk:** Private names, addresses, and order details can leak to any signed-in customer.

**Fix:** Check order ownership on the server for every order page and API response, return 404 for other customers' orders, then retest with two synthetic customer accounts.

Waiting for your allowance. Allow this task, allow a batch, give a batch size, or say "do all".
