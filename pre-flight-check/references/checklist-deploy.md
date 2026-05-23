# Checklist — Production Deploy

**Use:** Consult before any server deploy, file upload to production, or new version release.

---

## PRECONDITIONS

- [ ] Local build tested and working
- [ ] Files to upload identified (no more than necessary)
- [ ] Remote path confirmed (do not assume — verify)
- [ ] Backup of current version on the server (if overwriting)
- [ ] nginx config valid if there are changes (`nginx -t`)
- [ ] PM2 running if Node.js app

---

## REQUIRED QUESTIONS

```
1. What is being deployed? [single file / full build / Node app]
2. Exact remote path? [confirm before overwriting]
3. Is there a backup of the current version?
4. Does nginx need to be reloaded?
5. Does PM2 need to be restarted?
6. How will we verify the deploy worked?
```

---

## EXECUTION — STEP BY STEP

### 1. Verify the current remote path

```bash
# Check what's on the server before overwriting
ssh $VPS_USER@$VPS_HOST "ls -la /var/www/[your-app]/"
```

> Set `$VPS_HOST` and `$VPS_USER` in your `.env` file.

### 2. Back up the current version (if relevant)

```bash
ssh $VPS_USER@$VPS_HOST "cp /var/www/[your-app]/[file] /var/www/[your-app]/[file].bak"
```

### 3. Upload the file or build

For a single static file:
```javascript
// Via ssh2 + SFTP
const content = fs.readFileSync('LOCAL_PATH', 'utf8');
sftp.writeFile('REMOTE_PATH', content, callback);
```

For a React/Vite build:
```bash
# 1. Build locally
npm run build

# 2. Upload dist/ files via SFTP or rsync
rsync -avz dist/ $VPS_USER@$VPS_HOST:/var/www/[your-app]/
```

### 4. Verify nginx (if config was changed)

```bash
ssh $VPS_USER@$VPS_HOST "nginx -t && systemctl reload nginx"
# NEVER reload nginx without the -t test first
```

### 5. Verify the deploy worked

```bash
# Check remote file size
ssh $VPS_USER@$VPS_HOST "ls -lh /var/www/[your-app]/[file]"

# Open in browser
open https://[your-domain.com]
```

---

## KNOWN PITFALLS

### nginx not serving new files (404 after deploy)

If a new asset returns 404 after deploy:

```bash
# Verify nginx is serving the correct directory
ssh $VPS_USER@$VPS_HOST "cat /etc/nginx/sites-available/[your-domain]"

# Check permissions
ssh $VPS_USER@$VPS_HOST "ls -la /var/www/[your-app]/"

# Reload nginx
ssh $VPS_USER@$VPS_HOST "systemctl reload nginx"
```

### Providing a URL without verifying nginx config

Never give a service URL without first checking that nginx is configured to serve that path. "Page not found" errors after deploy are often nginx misconfiguration, not app bugs.

### Wrong remote path (overwrote the wrong file)

Always confirm the exact path with `ls -la` before uploading.

### Browser cache hiding the new version

After deploy, force a cache-busting test URL:
`https://[your-domain.com]/file.js?v=TIMESTAMP`

---

## EXAMPLE DEPLOY PATH TABLE

Customize this for your environment:

| Domain | Remote path | Type |
|---|---|---|
| your-app.com | /var/www/your-app/ | Static HTML |
| api.your-app.com | /var/www/your-api/ | Node.js app |
| app.your-app.com | /var/www/your-spa/ | React (dist/) |

---

## POST-DEPLOY CHECKLIST

- [ ] Remote file has the correct size
- [ ] Site loads in browser without errors
- [ ] Assets (images, JS, CSS) load correctly
- [ ] Main functionality tested
- [ ] PM2 status is "online" (if Node.js app)

---

*Ana Retore — THE COSMO — v1.0.0*
