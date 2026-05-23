# Checklist — Database / Data Migration

**Use:** Consult before any migration, import/export, or bulk data operation.

---

## PRECONDITIONS

- [ ] Backup of current state taken and verified
- [ ] Record count before migration documented
- [ ] Filters identified (what should NOT be migrated)
- [ ] Destination environment verified (exists, accessible, has space)
- [ ] Migration tested on a small sample before running on production
- [ ] Maintenance window communicated if needed

---

## REQUIRED QUESTIONS BEFORE MIGRATING

These must be asked and answered BEFORE any execution:

```
1. What to migrate: [describe the records]
2. What NOT to migrate:
   - Test records? [YES/NO — if YES, what's the filter?]
   - Staging/sandbox data? [YES/NO]
   - Records with specific status? [list them]
   - Date cutoffs? [before/after which date?]
3. Destination: [table/collection/system]
4. Conflicts: what to do if the record already exists in the destination?
5. Rollback plan: how to undo if something goes wrong?
```

---

## EXECUTION — STEP BY STEP

### 1. Backup

```bash
# PostgreSQL
pg_dump -U [user] -d [db] > backup-[db]-$(date +%Y%m%d-%H%M%S).sql

# MongoDB
mongodump --db [db] --out backup-$(date +%Y%m%d-%H%M%S)/

# Verify the backup exists and has a reasonable size
ls -lh backup-*
```

### 2. Audit the data to migrate

```sql
-- Total count
SELECT COUNT(*) FROM [table];

-- Count with filters applied (records that WILL be migrated)
SELECT COUNT(*) FROM [table] WHERE [filters];

-- Count what will be EXCLUDED (confirm)
SELECT COUNT(*) FROM [table] WHERE NOT [filters];
```

Confirm the numbers with the user before proceeding.

### 3. Migrate in batches (not everything at once)

For large volumes, migrate in batches of 100–1000 records and verify each batch:

```bash
# Migrate batch
# [migration command] LIMIT 100 OFFSET 0

# Verify batch result
# [count in destination]

# Confirm before next batch
```

### 4. Post-migration verification

```sql
-- Count in destination
SELECT COUNT(*) FROM [destination_table];

-- Should equal the expected number (not the original total)
-- Spot-check a sample
SELECT * FROM [destination_table] LIMIT 10;
```

---

## ROLLBACK PLAN

Document before starting how to undo:

```bash
# PostgreSQL — restore backup
psql -U [user] -d [db] < backup-[file].sql

# Or delete the migrated records
DELETE FROM [destination_table] WHERE [rollback criteria];
```

---

## KNOWN PITFALLS

### Test records contaminating production

Records with emails like `test@`, `staging@`, `qa@`, names like "Test", "QA", "Dummy", or very low sequential IDs (1, 2, 3) are usually test data.

**Always ask:** "Are there test records that should be excluded?"

### Partial migration without a defined rollback

Never start a migration without knowing how to undo it if it fails midway.

### Timestamps and timezones

Verify that dates are migrated with the correct timezone.

---

## REAL INCIDENT (anonymized)

**What happened:**
1. Request: "migrate [records] to [new system]"
2. Claude migrated all records, including test data
3. Execution had to be stopped mid-migration for investigation

**What should have happened:**
- Ask first: "Are there test or staging records to exclude?"
- Count with and without filters before migrating
- Wait for confirmation of expected numbers

**Lesson:** For data migrations, explicit confirmation of filters is mandatory.

---

*Ana Retore — THE COSMO — v1.0.0*
