# Checklist — Infrastructure Configuration

**Use:** Consult before configuring nginx, Claude Code hooks, slash commands, crons, ports, SSL, or any system configuration that affects environment behavior.

---

## NGINX

### Preconditions
- [ ] Current config read and understood before editing
- [ ] Backup of current config taken
- [ ] Destination directory exists on the server

### Execution

```bash
# 1. Read current config
cat /etc/nginx/sites-available/[your-domain]

# 2. Backup
cp /etc/nginx/sites-available/[your-domain] /etc/nginx/sites-available/[your-domain].bak

# 3. Edit
nano /etc/nginx/sites-available/[your-domain]

# 4. ALWAYS test before reload
nginx -t

# 5. Only reload if nginx -t passed
systemctl reload nginx
```

### Pitfalls
- Never reload nginx without `nginx -t` — an invalid config brings down ALL hosted sites
- Verify `root` points to the correct directory
- Verify `server_name` is correct
- Verify `location /` is configured to serve static files if needed

---

## CLAUDE CODE HOOKS

### Preconditions
- [ ] Understand exactly what the hook will do
- [ ] Test the hook command in isolation before registering
- [ ] Confirm the hook will not interfere with normal messages

### Locate settings.json

```bash
# Windows
C:\Users\[your-user]\.claude\settings.json

# Linux/Mac
~/.claude/settings.json
```

### Inspect existing hooks before adding

```bash
cat ~/.claude/settings.json | python3 -m json.tool | grep -A5 "hooks"
```

### Hook structure

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "matcher": "specific-pattern",
        "hooks": [
          {
            "type": "command",
            "command": "[command to execute]"
          }
        ]
      }
    ]
  }
}
```

### CRITICAL pitfalls

**Hook blocking all messages**

The matcher `".*"` captures EVERYTHING, including normal messages. If the hook fails, it can block Claude Code completely.

**Always test the hook command in isolation first:**
```bash
# Test the command standalone
[hook command]
# Verify it works, has no errors, and does not hang
```

**How to recover if a hook locks Claude Code:**
```bash
# Edit settings.json manually to remove the problematic hook
# Windows
notepad "C:\Users\[your-user]\.claude\settings.json"

# Linux/Mac
nano ~/.claude/settings.json
```

---

## SLASH COMMANDS

### Preconditions
- [ ] Verify the name doesn't already exist in any ecosystem
- [ ] Verify the skill file is correct before registering
- [ ] Test the command content in isolation

### Locations

```
# Local skills
~/.claude/skills/[name]/SKILL.md

# Custom commands
~/.claude/commands/[name].md
```

### Pitfalls
- Slash commands may not appear immediately — restart Claude Code if needed
- Duplicate names cause silent conflicts
- Files without correct frontmatter are not recognized

---

## CRONS

### Preconditions
- [ ] Check existing crons before adding
- [ ] Confirm server timezone
- [ ] Test the cron command manually before scheduling

```bash
# View existing crons
crontab -l

# Check server timezone
timedatectl

# Test the command manually
[cron command]
```

### Cron format

```
# m h dom mon dow command
0 9 * * 1 /path/to/script.sh  # every Monday at 9am
```

---

## SSL / CERTBOT

```bash
# Before running certbot, verify:

# 1. nginx config is valid for the domain
nginx -t

# 2. Domain DNS is pointing to the server
dig [domain] +short

# 3. Port 80 is accessible
curl http://[domain]

# Only then run certbot
certbot --nginx -d [domain]
```

---

*Ana Retore — THE COSMO — v1.0.0*
