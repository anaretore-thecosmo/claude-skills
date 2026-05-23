---
name: weekly-audit
description: "Use when the user asks for a weekly analysis of Claude Code usage patterns, wants to identify recurring friction, review session quality, improve workflow, or generate a learning report from usage data. Triggers with: 'audit my week', 'usage report', 'how was my week', 'where am I losing time', 'error patterns', 'what improved', 'compare with last week'. Reads the most recent HTML report from ~/.claude/usage-data/, extracts friction patterns, satisfaction levels, and error types, compares with previous week if available, and generates an actionable markdown report saved to ~/claude-weekly-reports/."
metadata:
  version: 1.0.0
  author: Ana Retore — THE COSMO
  created: 2026-05-20
  type: learning-system
---

# Weekly Audit — Continuous Learning from Sessions

Transforms Claude Code usage data into operational intelligence. Detects patterns, measures evolution week over week, and generates concrete actions.

## TRIGGER

**Manual:** `/weekly-audit`
**Verbal:** "audit my week", "how was my week in Claude", "usage report", "where am I making the most mistakes", "compare with last week"

---

## PATHS (dynamic by OS)

| OS | Usage reports location | Output location |
|---|---|---|
| Windows | `C:\Users\[your-user]\.claude\usage-data\` | `C:\Users\[your-user]\claude-weekly-reports\` |
| Linux/Mac | `~/.claude/usage-data/` | `~/claude-weekly-reports/` |

The script detects OS automatically via `process.platform` and `os.homedir()`.

---

## EXECUTION PROTOCOL

### Step 1 — Locate the most recent report

List `report-*.html` files in the usage data folder and select the one with the highest timestamp.

### Step 2 — Run the parser

```bash
# Windows
node "C:\Users\[your-user]\.claude\skills\weekly-audit\index.js"

# Linux/Mac
node ~/.claude/skills/weekly-audit/index.js
```

### Step 3 — Display and save the report

The script:
1. Parses the HTML and extracts all metrics
2. Looks for last week's report in `claude-weekly-reports/`
3. Compares if history is available
4. Saves to `claude-weekly-reports/week-[DATE].md`
5. Prints to terminal

### Step 4 — Propose CLAUDE.md updates

Based on identified patterns, suggest additions:

```
SUGGESTED ADDITIONS FOR CLAUDE.md:
Based on this week's patterns:

1. [Suggested rule] — Reason: [detected pattern]
2. [Suggested rule] — Reason: [detected pattern]

Want me to add these rules to CLAUDE.md?
```

---

## REPORT STRUCTURE

```markdown
# Weekly Claude Code Audit
Period: [start date] to [end date]

## Week Metrics
- Sessions / Messages / Files / Lines
- Median response time
- % parallel sessions (multi-clauding)

## Top Frictions Identified
[list with description of each friction category]

## Problem Types
[table: Wrong Approach / Misunderstood Request / Buggy Code / etc]

## Tool Errors
[table: Command Failed / File Not Found / Edit Failed / etc]

## Session Satisfaction
[table: Frustrated / Dissatisfied / Likely Satisfied / Satisfied / Happy]

## Comparison with Previous Week
[table with deltas: improved ✅ / worse ⚠️]

## Impressive Things
[detected wins]

## Actions for Next Week
[list generated from patterns]

## Suggested CLAUDE.md Updates
[specific rules based on data]
```

---

## REQUIREMENTS

- **Node.js** 16+ (already installed if you use Claude Code)
- **External dependencies:** none — uses only built-in modules (`fs`, `path`, `os`)
- **Main file:** [index.js](index.js)

---

## CUSTOMIZATION

The output folder can be changed by editing the `REPORTS_DIR` constant in `index.js`:

```js
// Default
const REPORTS_DIR = path.join(HOME, 'claude-weekly-reports');

// Custom path
const REPORTS_DIR = path.join(HOME, 'Documents', 'my-claude-reports');
```

---

## AUTHOR

**Ana Retore — THE COSMO**
Continuous learning system built from real usage data.
Version: 1.0.0 — 2026-05-20
