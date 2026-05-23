# Checklist — API Key Rotation

**Use:** Consult before rotating any API key (Anthropic, OpenAI, third-party services, etc.)

---

## PRECONDITIONS

- [ ] List all apps currently using the key (`pm2 list` + `grep -r "KEY_NAME" /var/www/`)
- [ ] Confirm how many apps will be affected
- [ ] Verify access to the API dashboard to generate a new key
- [ ] Check for crons or scheduled tasks that use the key
- [ ] Confirm no backup of old keys is required for audit purposes

---

## EXECUTION — STEP BY STEP

### 1. Generate the new key (BEFORE revoking the old one)
- Access the dashboard and generate a new key
- Store it securely — NOT in the terminal history
- Do NOT revoke the old key yet

### 2. Update each app individually

For each app on the server:

```bash
# 1. Check the app's .env file (without exposing credentials)
cat /var/www/[app]/.env | grep -v "KEY\|SECRET\|PASSWORD"

# 2. Update the key (avoid exposing in terminal)
sed -i 's/API_KEY=.*/API_KEY=NEW_KEY/' /var/www/[app]/.env

# 3. Restart with updated env
cd /var/www/[app] && pm2 restart [app-name] --update-env

# 4. Verify the process is running
pm2 list | grep [app-name]

# 5. Test the main function (send one test request)
# [confirm the app responds correctly]
```

### 3. Verify each app before moving to the next

Do not proceed to the next app without confirming the current one works.

### 4. Revoke the old key (ONLY after all apps are operational)

---

## KNOWN PITFALLS (learned in production)

### pm2 does not reload env automatically

```bash
# WRONG — does not guarantee updated env
pm2 restart [app]

# CORRECT
pm2 restart [app] --update-env
# OR
source /etc/environment && pm2 restart [app]
```

### pm2 describe leaks credentials

```bash
# NEVER run this unfiltered
pm2 describe [id]

# ALWAYS filter
pm2 describe [id] | grep -v "KEY\|SECRET\|PASSWORD\|TOKEN\|PASS\|API"
```

### pgrep gives false positives

```bash
# pgrep may return a result even if the process is not functioning correctly
# Validate with pm2 list and test the actual function, not just that the PID exists
pm2 list
# Verify status = "online" before proceeding
```

---

## POST-ROTATION

- [ ] All affected apps have status "online" in pm2
- [ ] Each app responded to at least one test request
- [ ] Old key revoked in the dashboard
- [ ] No key was exposed in terminal output during the process

---

## REAL INCIDENT (anonymized)

**What happened:**
1. `pm2 restart` was run without `--update-env` — app restarted with the old key
2. `pgrep` was used for verification — returned a false positive
3. `pm2 describe` was run unfiltered — the new key appeared in terminal output
4. Result: new key compromised, had to revoke and generate a third key

**Lesson:** Never assume `pm2 restart` propagated env. Always use `--update-env`. Always filter `pm2 describe`.

---

*Ana Retore — THE COSMO — v1.0.0*
