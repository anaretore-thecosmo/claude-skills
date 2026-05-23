# Claude Code Skills — Safety & Self-Improvement

A collection of production-tested Claude Code skills focused on **preventing errors before they happen** and **learning from each session**.

Born from a real-world audit of 86 development sessions, these skills address the most common friction points when working with AI-assisted coding.

## What's Inside

### 🛡️ pre-flight-check
Stops Claude from executing destructive commands without verification. Triggers automatically before API key rotations, database migrations, deploys, nginx changes, and any operation that could cause data loss, downtime, or security leaks.

**Includes:** 5 reference checklists + library of real-world failure examples to learn from.

### 🎯 intent-verification
Detects ambiguous requests (revise, migrate, audit, clean, update...) and asks for clarification before acting. Prevents the "I wanted A but got B" frustration.

**Includes:** 10 trigger words with disambiguation questions + real failure case studies.

### 📊 weekly-audit
Reads your Claude Code usage data, identifies friction patterns, and generates an actionable report. Compares week-over-week to show evolution.

**Includes:** HTML parser + markdown report generator (zero external dependencies).

---

## Why These Skills Exist

After 86 sessions and 1,099 messages, I identified the same friction patterns repeating:

- **9 cases** of premature action without verification
- **4 cases** of misinterpreted requests
- **3 cases** of buggy code from unclear context
- **1 security incident** (credential leak through unfiltered terminal output)

These skills are the antidote. They're battle-tested in real production environments.

---

## Installation

### 1. Clone this repo

```bash
git clone https://github.com/[your-username]/claude-skills-public.git
```

### 2. Copy the skills you want to your Claude Code skills folder

**Windows:**
```powershell
Copy-Item -Recurse claude-skills-public\pre-flight-check "C:\Users\[your-user]\.claude\skills\"
Copy-Item -Recurse claude-skills-public\intent-verification "C:\Users\[your-user]\.claude\skills\"
Copy-Item -Recurse claude-skills-public\weekly-audit "C:\Users\[your-user]\.claude\skills\"
```

**Linux / macOS:**
```bash
cp -r claude-skills-public/pre-flight-check ~/.claude/skills/
cp -r claude-skills-public/intent-verification ~/.claude/skills/
cp -r claude-skills-public/weekly-audit ~/.claude/skills/
```

### 3. Restart Claude Code

The skills will appear automatically after restart. You can also type `/skills` to verify.

---

## How to Use

### Automatic Triggering

Most skills activate automatically when Claude detects relevant patterns:
- **pre-flight-check** fires before `pm2 restart`, nginx changes, `.env` edits, deploys, `rm -rf`, etc.
- **intent-verification** fires when it detects words like "revise", "migrate", "audit", "clean"

### Manual Triggering

```
/weekly-audit
/pre-flight-check
/intent-verification
```

Or use natural language:
- "audit my week"
- "verify intent before proceeding"
- "run pre-flight before this deploy"

---

## Customization

Each skill is designed to be **adapted for your environment**.

Edit the reference files in `pre-flight-check/references/` to add:
- Your specific deployment paths
- Your project naming conventions
- Your infrastructure details
- Your team's failure history

---

## Philosophy

These skills follow three principles:

1. **Verify before acting** — Prevention is cheaper than recovery
2. **Confirm before assuming** — Ambiguity is the root of most rework
3. **Learn from every session** — Pattern recognition compounds over time

---

## Author

Created by **Ana Retore** — THE COSMO
Based on a real-world friction audit of 86 Claude Code sessions.

---

## License

MIT License — Use freely, adapt, redistribute. Keep attribution.

---

## Contributing

Found a friction pattern these skills miss? Open an issue or submit a PR.

Issues, suggestions, and improvements are welcome.
