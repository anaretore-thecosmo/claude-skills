#!/usr/bin/env node
/**
 * weekly-audit/index.js
 * Claude Code Usage Report Parser
 *
 * Ana Retore — THE COSMO
 * Version: 1.0.0 — 2026-05-20
 *
 * Dependencies: only built-in Node.js modules (fs, path, os)
 * No npm install required.
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

// ─────────────────────────────────────────────────────────
// PATHS — dynamic by OS
// ─────────────────────────────────────────────────────────

const HOME        = os.homedir();
const PLATFORM    = process.platform;
const USAGE_DIR   = path.join(HOME, '.claude', 'usage-data');
const REPORTS_DIR = path.join(HOME, 'claude-weekly-reports');

// ─────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getMostRecentHtml() {
  if (!fs.existsSync(USAGE_DIR)) {
    throw new Error('Usage data folder not found: ' + USAGE_DIR);
  }
  const files = fs.readdirSync(USAGE_DIR)
    .filter(f => f.startsWith('report-') && f.endsWith('.html'))
    .sort()
    .reverse();
  if (!files.length) throw new Error('No HTML report found in ' + USAGE_DIR);
  return path.join(USAGE_DIR, files[0]);
}

function getPreviousReport() {
  if (!fs.existsSync(REPORTS_DIR)) return null;
  const files = fs.readdirSync(REPORTS_DIR)
    .filter(f => f.startsWith('week-') && f.endsWith('.md'))
    .sort()
    .reverse();
  if (!files.length) return null;
  return {
    filename: files[0],
    content:  fs.readFileSync(path.join(REPORTS_DIR, files[0]), 'utf8'),
  };
}

// ─────────────────────────────────────────────────────────
// PARSER — extract data from HTML
// ─────────────────────────────────────────────────────────

function extractBarValue(html, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(
    `<div class="bar-label">${escaped}<\\/div>[\\s\\S]*?<div class="bar-value">(\\d+)<\\/div>`
  );
  const m = html.match(re);
  return m ? parseInt(m[1]) : 0;
}

function parseHtml(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const d    = {};

  // Subtitle — period, sessions, messages
  const sub = html.match(/class="subtitle"[^>]*>([\s\S]*?)<\/p>/);
  if (sub) {
    const t   = sub[1].replace(/<[^>]+>/g, '').trim();
    const msg = t.match(/([\d.,]+)\s*messages?/i);
    const ses = t.match(/(\d+)\s*sessions?/i);
    const per = t.match(/(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})/);
    if (msg) d.messages      = msg[1];
    if (ses) d.sessions      = parseInt(ses[1]);
    if (per) { d.periodStart = per[1]; d.periodEnd = per[2]; }
  }

  // Stats row
  const files = html.match(/<div class="stat-value">(\d+)<\/div>\s*<div class="stat-label">Files/);
  if (files) d.files = parseInt(files[1]);

  const lines = html.match(/\+(\d[\d,]*)\/-(\d[\d,]*)/);
  if (lines) { d.linesAdded = lines[1]; d.linesRemoved = lines[2]; }

  // Friction titles + descriptions
  d.frictions     = [...html.matchAll(/<div class="friction-title">([\s\S]*?)<\/div>/g)].map(m => m[1].trim());
  d.frictionDescs = [...html.matchAll(/<div class="friction-desc">([\s\S]*?)<\/div>/g)].map(m => m[1].trim());

  // Impressive wins
  d.wins = [...html.matchAll(/<div class="big-win-title">([\s\S]*?)<\/div>/g)].map(m => m[1].trim());

  // Satisfaction levels
  d.satisfaction = {};
  ['Happy', 'Satisfied', 'Likely Satisfied', 'Dissatisfied', 'Frustrated'].forEach(k => {
    d.satisfaction[k] = extractBarValue(html, k);
  });

  // Friction types
  d.frictionTypes = {};
  ['Wrong Approach', 'Misunderstood Request', 'Buggy Code', 'Security Leak',
   'User Rejected Action', 'Excessive Changes'].forEach(k => {
    d.frictionTypes[k] = extractBarValue(html, k);
  });

  // Tool errors
  d.toolErrors = {};
  ['Command Failed', 'File Not Found', 'Edit Failed', 'File Too Large', 'User Rejected'].forEach(k => {
    d.toolErrors[k] = extractBarValue(html, k);
  });

  // Multi-clauding
  const ov  = html.match(/(\d+)<\/div>\s*<div[^>]*>Overlap Events/);
  const pct = html.match(/(\d+)%<\/div>\s*<div[^>]*>Of Messages/);
  if (ov)  d.overlapEvents    = parseInt(ov[1]);
  if (pct) d.multiClaudingPct = parseInt(pct[1]);

  // Response time
  const med = html.match(/Median:\s*([\d.]+)s/);
  if (med) d.medianResponseTime = parseFloat(med[1]);

  return d;
}

// ─────────────────────────────────────────────────────────
// COMPARATOR
// ─────────────────────────────────────────────────────────

function extractPrevMetrics(content) {
  const find = (re) => { const m = content.match(re); return m ? parseInt(m[1]) : null; };
  return {
    frustrated:    find(/Frustrated[^\d]*(\d+)/),
    wrongApproach: find(/Wrong Approach[^\d]*(\d+)/),
    commandFailed: find(/Command Failed[^\d]*(\d+)/),
  };
}

function delta(curr, prev) {
  if (prev == null) return '—';
  const d = curr - prev;
  if (d > 0) return `+${d} ⚠️`;
  if (d < 0) return `${d} ✅`;
  return '= (no change)';
}

// ─────────────────────────────────────────────────────────
// ACTION GENERATOR
// ─────────────────────────────────────────────────────────

function buildActions(ft, te, sat) {
  const actions = [];
  if ((ft['Wrong Approach']        || 0) >= 5) actions.push('Activate `/pre-flight-check` before any infrastructure or multi-step action');
  if ((ft['Misunderstood Request'] || 0) >= 3) actions.push('Activate `/intent-verification` on requests with ambiguous words (revise, migrate, audit, clean)');
  if ((te['Command Failed']        || 0) >= 100) actions.push(`Review preconditions before executing — ${te['Command Failed']} command failures this week`);
  if ((sat['Frustrated']           || 0) >= 2) actions.push(`Map the ${sat['Frustrated']} frustrated sessions and create a specific rule for each pattern`);
  if (!actions.length) {
    actions.push('Maintain current practices — week within normal range');
    actions.push('Document wins as reference for future sessions');
  }
  return actions.map((a, i) => `${i + 1}. ${a}`).join('\n');
}

function buildClaudeMdSuggestions(ft, te) {
  const s = [];
  if ((ft['Wrong Approach']        || 0) >= 5) s.push('- Before any infrastructure operation, run `/pre-flight-check`');
  if ((ft['Misunderstood Request'] || 0) >= 3) s.push('- Ambiguous words (revise, migrate, audit, clean) require `/intent-verification` before acting');
  if ((te['Command Failed']        || 0) > 200) s.push('- Verify preconditions before any command — never assume environment state');
  return s.length ? s.join('\n') : '— No specific suggestions this week';
}

// ─────────────────────────────────────────────────────────
// REPORT BUILDER
// ─────────────────────────────────────────────────────────

function buildReport(curr, prev) {
  const today   = new Date().toISOString().split('T')[0];
  const prevM   = prev ? extractPrevMetrics(prev.content) : null;
  const sat     = curr.satisfaction  || {};
  const ft      = curr.frictionTypes || {};
  const te      = curr.toolErrors    || {};
  const total_unsatisfied = (sat['Frustrated'] || 0) + (sat['Dissatisfied'] || 0);

  const satTable = ['Happy', 'Satisfied', 'Likely Satisfied', 'Dissatisfied', 'Frustrated']
    .map(k => `| ${k} | ${sat[k] || 0} |`).join('\n');

  const ftTable = Object.entries(ft)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([k, v]) => `| ${k} | ${v} |`).join('\n') || '| — | — |';

  const teTable = Object.entries(te)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([k, v]) => `| ${k} | ${v} |`).join('\n') || '| — | — |';

  const frictionSection = (curr.frictions || []).length
    ? curr.frictions.map((f, i) => `### ${i + 1}. ${f}\n${curr.frictionDescs[i] || ''}`).join('\n\n')
    : '— No structured friction detected';

  const winsSection = (curr.wins || []).length
    ? curr.wins.map(w => `- ${w}`).join('\n')
    : '— None identified';

  const compSection = prevM
    ? `## Comparison with Previous Week

| Metric | Previous Week | This Week | Delta |
|---|---|---|---|
| Frustrated | ${prevM.frustrated ?? 0} | ${sat['Frustrated'] || 0} | ${delta(sat['Frustrated'] || 0, prevM.frustrated)} |
| Wrong Approach | ${prevM.wrongApproach ?? 0} | ${ft['Wrong Approach'] || 0} | ${delta(ft['Wrong Approach'] || 0, prevM.wrongApproach)} |
| Command Failed | ${prevM.commandFailed ?? 0} | ${te['Command Failed'] || 0} | ${delta(te['Command Failed'] || 0, prevM.commandFailed)} |`
    : `## Comparison with Previous Week

*First report — no history available for comparison.*`;

  return `# Weekly Claude Code Audit
**Period:** ${curr.periodStart || '?'} to ${curr.periodEnd || today}
**Generated:** ${today}
**Platform:** ${PLATFORM === 'win32' ? 'Windows' : PLATFORM}

---

## Week Metrics

| Metric | Value |
|---|---|
| Sessions analyzed | ${curr.sessions || '?'} |
| Messages | ${curr.messages || '?'} |
| Files touched | ${curr.files || '?'} |
| Lines added | ${curr.linesAdded || '?'} |
| Lines removed | ${curr.linesRemoved || '?'} |
| Median response time | ${curr.medianResponseTime ? curr.medianResponseTime + 's' : '?'} |
| Parallel sessions (multi-clauding) | ${curr.multiClaudingPct || '?'}% of messages |

---

## Top Frictions Identified

${frictionSection}

---

## Problem Types

| Type | Count |
|---|---|
${ftTable}

---

## Tool Errors

| Error | Count |
|---|---|
${teTable}

---

## Session Satisfaction

| State | Sessions |
|---|---|
${satTable}

**Total unsatisfied:** ${total_unsatisfied} sessions

---

## Impressive Things

${winsSection}

---

${compSection}

---

## Actions for Next Week

${buildActions(ft, te, sat)}

---

## Suggested CLAUDE.md Updates

${buildClaudeMdSuggestions(ft, te)}

---

*Generated by /weekly-audit — Ana Retore — THE COSMO*
`;
}

// ─────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────

function main() {
  const LINE = '─'.repeat(50);
  console.log(LINE);
  console.log('WEEKLY AUDIT — Ana Retore / THE COSMO');
  console.log(LINE);

  try {
    ensureDir(REPORTS_DIR);

    console.log('\nLocating most recent report...');
    const htmlPath = getMostRecentHtml();
    console.log('  ' + htmlPath);

    console.log('\nParsing data...');
    const curr = parseHtml(htmlPath);
    console.log(`  Period: ${curr.periodStart} → ${curr.periodEnd}`);
    console.log(`  Sessions: ${curr.sessions} | Messages: ${curr.messages}`);

    console.log('\nLooking for previous week report...');
    const prev = getPreviousReport();
    console.log(prev ? '  Found: ' + prev.filename : '  None found — first cycle');

    console.log('\nGenerating report...');
    const today    = new Date().toISOString().split('T')[0];
    const report   = buildReport(curr, prev);
    const filename = `week-${today}.md`;
    const outPath  = path.join(REPORTS_DIR, filename);

    fs.writeFileSync(outPath, report, 'utf8');
    console.log('\nReport saved to:\n  ' + outPath);

    console.log('\n' + LINE);
    console.log(report);

  } catch (err) {
    console.error('\nError: ' + err.message);
    process.exit(1);
  }
}

main();
