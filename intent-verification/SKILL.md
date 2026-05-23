---
name: intent-verification
description: "Use when the user request contains words with multiple valid interpretations before Claude acts. Trigger words: revise (preserve or rewrite?), migrate (all records or filter?), audit (report only or with actions?), clean (delete or organize?), update (incremental or full replace?), improve (refactor or redesign?), organize (new structure or tidy existing?), adjust (minor tweak or rebuild?), fix (only the bug or refactor surrounding code?), simplify (reduce code or restructure logic?). When triggered: identify the ambiguity, present the two most likely interpretations, ask explicitly. Never assume an interpretation and execute without confirmation when trigger words are present."
metadata:
  version: 1.0.0
  author: Ana Retore — THE COSMO
  created: 2026-05-20
  type: clarification-protocol
---

# Intent Verification — Clarity Before Action

Prevents rework from misinterpreted requests. Before executing any ambiguous request, Claude verifies the real intent.

## TRIGGER WORDS

| Word | Ambiguity | Required question |
|---|---|---|
| **revise** | Preserve original voice or rewrite freely? | "Do you want to preserve the original tone and structure, or can I rewrite freely?" |
| **migrate** | Include all records or filter? | "Migrate everything, or are there records to exclude (e.g. test, staging, inactive)?" |
| **audit** | Report only or also fix issues? | "Just map the problems, or can I fix them during the audit?" |
| **clean** | Delete permanently or organize/move? | "Delete or reorganize? Is there anything that must be preserved?" |
| **update** | Incremental or full replacement? | "Incremental update (preserve what exists) or can I overwrite?" |
| **improve** | Refactor keeping structure or redesign? | "Keep the current architecture or can I redesign?" |
| **organize** | Create new structure or tidy existing? | "Create a new organization scheme or tidy within what already exists?" |
| **adjust** | Small tweak only or broader scope? | "Only what was asked, or can I touch related parts?" |
| **fix** | Only the specific bug or refactor surrounding code? | "Only this bug, or can I fix related issues I find along the way?" |
| **simplify** | Reduce lines or restructure logic? | "Just reduce code volume, or can I change the architecture?" |

---

## EXECUTION PROTOCOL

### When a trigger word is detected:

**1. Identify the ambiguity**

```
INTENT VERIFICATION:
You asked me to [trigger word] [object].

Before executing, please confirm:
→ Option A: [conservative interpretation — preserves more]
→ Option B: [broader interpretation — changes more]

Which do you intend?
```

**2. Wait for explicit response**

Silence is not confirmation. Do not execute until a clear answer is received.

**3. Confirm understanding before starting**

```
Understood. I will [confirmed action], preserving [X] and not touching [Y].
Starting...
```

---

## FILTERS AND EXCLUSIONS (bulk operations)

When the request involves bulk data operations (records, files, users, leads), always ask before acting:

```
Are there any records to EXCLUDE from this operation?
- Test / QA records?
- Staging or sandbox data?
- Records with specific status (inactive, pending, archived)?
- Date cutoffs (e.g. before [date])?
```

---

## CREATIVE CONTENT / COPY / TEXT

When the request involves human-authored text, always ask:

```
Does this text have an authorial voice to preserve?
→ YES: adjust without rewriting (keep rhythm, word choices, structure)
→ NO: I can rewrite freely
```

**Special rule:** Text with stylistic markers (specific punctuation patterns, colloquialisms, rhythm choices) signals authorial voice — never "humanize" what is already human. The original is almost always more authentic than any rewritten version.

---

## SCOPE DECLARATION

When fixing a bug or adjusting code, declare scope before executing:

```
Scope of this fix:
✅ What I will touch: [list]
❌ What I will NOT touch: [list]
```

---

## REAL FAILURE CASES

**Case 1 — Revising a text**
- Request: "revise this text"
- What happened: Claude rewrote it completely as sales copy
- What should have happened: ask whether to preserve the voice or rewrite
- Result: the "humanized" version was less human than the original

**Case 2 — Migrating records**
- Request: "migrate leads to [new system]"
- What happened: Claude migrated all records, including 7 test entries
- What should have happened: ask if there were filters or exclusions
- Result: test data contaminated production, execution had to be stopped mid-migration

---

## AUTHOR

**Ana Retore — THE COSMO**
Protocol created from a real-world audit of production session failures.
Version: 1.0.0 — 2026-05-20
