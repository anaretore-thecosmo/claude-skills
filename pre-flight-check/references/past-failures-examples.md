# Past Failure Examples

**Source:** Audit of production development sessions
**Purpose:** Institutional memory of real errors — so they're not repeated.

---

## FAILURE 1 — API Key Rotation with Credential Leak

**Category:** Premature action without verification
**Risk:** HIGH (security)

**Sequence of errors:**

1. `pm2 restart [app]` run without `--update-env` — app restarted with the old key
2. `pgrep [process]` used as verification — returned a result even though the key was wrong (false positive)
3. `pm2 describe [id]` run without filtering — new key appeared in plain text in terminal output

**Consequence:** New key compromised. Had to revoke and generate a third key. Rotation cycle restarted from scratch.

**Root cause:** Assumed `pm2 restart` would propagate env vars automatically (it doesn't without `--update-env`).

**Prevention:**
- Always use `pm2 restart [app] --update-env`
- Always filter `pm2 describe`: `pm2 describe [id] | grep -v "KEY\|SECRET\|TOKEN"`
- Don't use `pgrep` as functional verification — test the actual function

---

## FAILURE 2 — Data Migration Without Exclusion Filters

**Category:** Misreading request format or intent
**Risk:** MEDIUM (production data contaminated)

**What happened:**
- Request: "migrate records to [new system]"
- Claude migrated all records, including test data, without asking about filters
- Execution had to be stopped mid-migration for investigation and correction

**Root cause:** Claude assumed "migrate everything" without asking about exclusions.

**Prevention:**
- For any data migration: ask about filters before executing
- Count with and without filters before migrating
- Confirm the expected number with the user

---

## FAILURE 3 — Providing a URL Without Verifying nginx Config

**Category:** Premature action without verification
**Risk:** MEDIUM (downtime / wasted time)

**What happened:**
- Claude provided a service URL assuming it was already reachable
- URL returned "page not found"
- nginx was not configured for that path

**Root cause:** Assumed nginx was configured without verifying.

**Prevention:**
- Before providing any service URL, verify nginx serves that path
- `curl [URL]` before handing it to the user

---

## FAILURE 4 — Claude Code Hook Blocking All Messages

**Category:** Tooling and infrastructure setup failures
**Risk:** HIGH (made Claude Code unusable)

**What happened:**
- A hook was registered with a broad matcher and a bug in the command
- The hook started blocking ALL normal messages
- Session had to be abandoned to manually fix `settings.json`

**Root cause:** Hook registered without testing the command in isolation first.

**Prevention:**
- Always test hook commands standalone before registering
- Use specific matchers, not broad patterns
- Know how to recover: edit `settings.json` manually if hooks freeze Claude

---

## FAILURE 5 — Asset Returning 404 After Deploy

**Category:** Tooling and infrastructure setup failures
**Risk:** LOW (broken visual, visible to users)

**What happened:**
- New image deployed to server
- nginx was not configured to serve the new static assets directory
- Returned 404

**Root cause:** nginx config did not include the new assets path.

**Prevention:**
- After deploy, verify nginx serves the correct directory
- Test asset URLs before confirming deploy as complete
- If 404: check `root` and `location` in nginx config

---

## FAILURE 6 — Text Review Treated as Full Rewrite

**Category:** Misreading request format or intent
**Risk:** LOW (rework)

**What happened:**
- Request: "review this text"
- Claude treated it as sales copy needing a full rewrite
- The "improved" version was less natural than the original

**Root cause:** "Review" has multiple interpretations. Claude defaulted to the broadest one.

**Prevention:**
- Ask first: "Preserve the original voice, or can I rewrite freely?"
- Text with stylistic markers = authorial voice, preserve it

---

## THE GENERAL PATTERN

**~90% of failures follow this sequence:**
1. Claude assumes environment state without verifying
2. Claude assumes request interpretation without confirming
3. Claude executes without a checkpoint

**Universal remedy:** Before any MEDIUM or HIGH risk action — declare the plan, verify preconditions, request confirmation.

---

*Ana Retore — THE COSMO — v1.0.0*
*Source: real-world audit of production development sessions*
