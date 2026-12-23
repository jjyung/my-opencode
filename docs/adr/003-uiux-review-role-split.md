# ADR-003: UI/UX Review Role Split from Verification

**Date:** 2026-12-22
**Status:** Accepted (amends ADR-002)

## Context

ADR-002 made `verifier` the owner of four contract dimensions, including "visual/interaction". In practice that dimension mixed two different questions: whether the UI *works* against the approved contracts (binary, derivable from `BR-*`, `API-*`, and `AC-*`), and whether it *matches the approved design and is good to use* (graded judgment against a design source). A passing functional verification was easily read as UI/UX sign-off, while real deviations from the design (spacing, hierarchy, responsive behavior, focus handling, contrast) had no owner, no stable IDs, and no triage between must-fix and defer.

## Decision

Split the responsibility:

- `verifier` owns functional correctness: business, **UI function** (every contract UI action and state works, each action can be completed with the keyboard alone, and the project's own automated accessibility checks pass), API/data, security/operations, and mechanical checks. It grades pass/fail against the contracts only.
- A new `uiux` subagent owns design fidelity and polish: layout, spacing, typography, color, hierarchy, tokens, responsive layout quality, interaction details (focus order and return, feedback, motion), accessibility judgment (contrast, accessible-name quality, reading order, target size), and copy and state presentation. It writes `docs/specs/<feature>/uiux-review.md` with stable `UX-NNN` gaps, each classified must-fix, defer, or out-of-scope, and never edits product code.
- Tie-breaker: a visual defect that makes an action impossible (clipped, overlapped, unreachable) is functional and fails `verifier`. A defect that only lowers quality or drifts from the design belongs to `uiux`.
- Flow: functional verification, then `uiux` (when Design Evidence exists), then the requirement owner confirms the must-fix list, then `frontend-dev` fixes by `UX-*` ID, then `uiux` re-checks those IDs. Neither `verifier` nor `uiux` signs off.
- Runtime: a subagent without a configured model inherits the parent session's model, so `uiux` is pinned explicitly. Launched through `moc`, it gets each provider profile's middle (default) model tier; launched with plain `opencode`, it gets the same static fallback in `opencode.json` as the other profile-managed agents. Browser use is not an agent-level switch: as of OpenCode 2.6.3 the desktop browser is attached per session, and agent configuration can only deny it. `uiux` therefore degrades to static comparison, marked unverified, when no browser is attached.

## Consequences

✅ A passing functional verification can no longer be mistaken for UI/UX sign-off.
✅ Design deviations get stable `UX-*` IDs and an explicit must-fix / defer / out-of-scope triage confirmed by the requirement owner.
✅ `verifier` stays small, deterministic, and cheap; `uiux` runs only when Design Evidence exists.
⚠️ One more role, one more artifact (`uiux-review.md`), and one more hand-off between `verifier`, `uiux`, and `frontend-dev`.
⚠️ `uiux` needs an image-capable model and, for browser evidence, a session attached to the OpenCode desktop app; otherwise its report is static and marked unverified.
⚠️ Write and edit are one permission in OpenCode, so `uiux` cannot be limited to writing the report file. "Never edits product code" is enforced by its prompt, as for `design-evidence`.

## Alternatives

- **Keep visual/interaction in `verifier`:** rejected because functional pass/fail and graded design judgment would stay in one verdict.
- **Fold it into `code-reviewer`:** rejected because that role reviews code diffs, not rendered UI against a design source.
- **Make `uiux` an implementer too:** rejected because the requirement owner must confirm the must-fix scope before any change, and implementation stays with `frontend-dev`.

## References

- ADR-002 (this ADR amends the `verifier` scope)
- `agents/uiux.md`, `agents/verifier.md`
- `skills/dev-flow/SKILL.md` ("UI/UX Review")
