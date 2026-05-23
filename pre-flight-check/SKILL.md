---
name: pre-flight-check
description: "Use before executing any destructive command, infrastructure change, or multi-step operation. Triggers automatically before: API key rotation, pm2 restart/reload/delete, database migrations, production deploys, nginx configuration changes, .env file edits, sudo commands, DROP/DELETE/rm -rf, hook configuration, slash command registration, and any action that could cause data loss, downtime, or security leaks. When activated, Claude must list planned steps, verify preconditions, identify risks, and request explicit confirmation before proceeding."
metadata:
  version: 1.0.0
  author: Ana Retore — THE COSMO
  created: 2026-05-20
  type: safety-protocol
---

# Pre-Flight Check — Safety Protocol Before Acting

Prevents premature execution. Every high-risk action must pass through this protocol before any command runs.

## AUTO-TRIGGER CONDITIONS

Activate immediately when the task involves any of the following:

| Category | Examples |
|---|---|
| Services | `pm2 restart`, `pm2 reload`, `pm2 delete`, `systemctl restart` |
| Security | API key rotation, `.env` file edits, environment variables |
| Infrastructure | nginx changes, SSL/certbot, ports, DNS |
| Data | Database migrations, `DELETE`, `DROP TABLE`, backup/restore |
| Deploy | Production deploys, server upload, `git push --force` |
| System | `sudo` commands, `rm -rf`, `chmod -R` |
| Configuration | Slash command registration, Claude Code hooks, crons |
| Network | Domain changes, reverse proxy, firewall |

---

## EXECUTION PROTOCOL

### STEP 1 — DECLARE

Before any command, Claude must produce this block:

```
╔══════════════════════════════════════╗
║         PRE-FLIGHT CHECK             ║
╠══════════════════════════════════════╣
║ ACTION: [operation name]             ║
║ RISK:   [LOW / MEDIUM / HIGH]        ║
╚══════════════════════════════════════╝

PLAN (what will be executed, in order):
  1. [step 1]
  2. [step 2]
  3. [step 3]
  ...
```

### STEP 2 — VERIFY PRECONDITIONS

Before executing, verify and report the status of each relevant item:

| Precondition | How to verify | Status |
|---|---|---|
| Env vars loaded | `pm2 env [id]` or `printenv [VAR]` | ✅ / ❌ |
| Process running | `pm2 list` or `ps aux \| grep [name]` | ✅ / ❌ |
| Backup exists | `ls -la [backup_path]` | ✅ / ❌ |
| Target file exists | `ls -la [path]` | ✅ / ❌ |
| Port available | `ss -tlnp \| grep [port]` | ✅ / ❌ |
| nginx config valid | `nginx -t` | ✅ / ❌ |
| Dependencies installed | `ls node_modules/` or `pip list` | ✅ / ❌ |
| Output filtered for credentials | Filter before displaying | ✅ / ❌ |

**RULE:** If any precondition returns ❌, STOP and report before continuing.

### STEP 3 — IDENTIFY RISKS

```
IDENTIFIED RISKS:
⚠️  [risk 1] — [mitigation]
⚠️  [risk 2] — [mitigation]
```

Risk classification:
- **LOW** — Reversible action, no production impact
- **MEDIUM** — Partially reversible, temporary impact possible
- **HIGH** — Irreversible, potential for data loss / downtime / leak

### STEP 4 — CONFIRMATION (required for MEDIUM and HIGH)

```
CONFIRMATION REQUIRED:
Operation: [name]
Risk: [MEDIUM/HIGH]
Irreversible: [YES/NO]

Confirm execution? (y/n)
```

Never assume implicit confirmation. Wait for explicit response.

### STEP 5 — EXECUTE

Only after confirmation (or confirmed LOW risk), proceed.

### STEP 6 — POST-EXECUTION VERIFICATION

```
POST-EXECUTION:
✅ [what was verified and is ok]
✅ [second verified item]
⚠️  [if anything is pending]
```

---

## CHECKLISTS BY OPERATION TYPE

Consult the reference file for the relevant type:

- **API key rotation** → [references/checklist-api-rotation.md](references/checklist-api-rotation.md)
- **Database / data migration** → [references/checklist-migration.md](references/checklist-migration.md)
- **Production deploy** → [references/checklist-deploy.md](references/checklist-deploy.md)
- **Infra configuration** (nginx, hooks, slash commands) → [references/checklist-infra-config.md](references/checklist-infra-config.md)
- **Real failure examples** → [references/past-failures-examples.md](references/past-failures-examples.md)

---

## ABSOLUTE RULES

### ALWAYS
- Verify that `.env` was sourced before `pm2 restart`
- Filter `pm2 describe` output to avoid exposing credentials
- Take a backup before any data migration
- Validate nginx config (`nginx -t`) before reload
- Confirm the exact path before overwriting any file
- Verify the process is running before restart

### NEVER
- Never run `pm2 restart` without confirming env vars are loaded
- Never display `pm2 describe` output without filtering sensitive values
- Never run `rm -rf` without explicit confirmation and backup
- Never edit production `.env` without a prior backup
- Never register a hook without testing the command in isolation first
- Never assume nginx, a port, or an external service is configured without verifying

---

## SPECIAL CASES

### pm2 with environment variables

```bash
# WRONG — restart without guaranteeing env propagation
pm2 restart [app]

# CORRECT
source /etc/environment && pm2 restart [app]
# OR
pm2 restart [app] --update-env
```

### pm2 describe (credential leak risk)

```bash
# WRONG — exposes credentials in terminal output
pm2 describe [id]

# CORRECT — filter output
pm2 describe [id] | grep -v "KEY\|SECRET\|PASSWORD\|TOKEN\|PASS"
```

### nginx — always test before reload

```bash
# ALWAYS do this — never reload without testing first
nginx -t && systemctl reload nginx
```

---

## AUTHOR

**Ana Retore — THE COSMO**
Protocol created from a real-world audit of production session failures.
Version: 1.0.0 — 2026-05-20
