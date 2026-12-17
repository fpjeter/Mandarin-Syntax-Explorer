/**
 * Read-only subRole Whitelist Diff Auditor (default `--check` mode).
 *
 * Compares non-ghost `(role, subRole)` pairs present in the Modern & Classical JSON
 * corpora against `VALID_SUBROLES` in `scripts/validate_trees.ts`.
 *
 * Usage:
 *   node scripts/gen_subrole_whitelist.mjs           # Default read-only --check diff audit
 *   node scripts/gen_subrole_whitelist.mjs --check   # Same: exit 1 if corpus has un-whitelisted subRoles
 *   node scripts/gen_subrole_whitelist.mjs --print   # Print escaped Set definitions for manual review
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const modernPath = path.resolve(REPO_ROOT, 'src/data/modern_sentences.json');
const classicalPath = path.resolve(REPO_ROOT, 'src/data/classical_sentences.json');
const validatorPath = path.resolve(REPO_ROOT, 'scripts/validate_trees.ts');

const modern = JSON.parse(fs.readFileSync(modernPath, 'utf8'));
const classical = JSON.parse(fs.readFileSync(classicalPath, 'utf8'));

const escapeSingleQuotes = (value) =>
    String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/** Collect actual non-ghost `(role, subRole)` pairs from the datasets. */
const corpusByRole = new Map();
function walk(node) {
    if (!node) return;
    if (node.role && node.subRole && !node.isDropped) {
        if (!corpusByRole.has(node.role)) corpusByRole.set(node.role, new Set());
        corpusByRole.get(node.role).add(node.subRole);
    }
    if (Array.isArray(node.children)) {
        node.children.forEach(walk);
    }
}
for (const sentence of [...modern, ...classical]) {
    walk(sentence.tree);
}

if (process.argv.includes('--print')) {
    const roles = [...corpusByRole.keys()].sort();
    for (const role of roles) {
        const sorted = [...corpusByRole.get(role)].sort();
        console.log(`    '${escapeSingleQuotes(role)}': new Set([`);
        for (const sr of sorted) {
            console.log(`        '${escapeSingleQuotes(sr)}',`);
        }
        console.log(`    ]),`);
    }
    process.exit(0);
}

/** Parse `VALID_SUBROLES` from `scripts/validate_trees.ts` for read-only diff check. */
function parseWhitelist(tsSource) {
    const whitelist = new Map();
    const startIdx = tsSource.indexOf('VALID_SUBROLES');
    if (startIdx === -1) {
        throw new Error('Could not locate VALID_SUBROLES in scripts/validate_trees.ts');
    }
    const blockStart = tsSource.indexOf('{', startIdx);
    const blockEnd = tsSource.indexOf('\n};', blockStart);
    const block = tsSource.slice(blockStart, blockEnd === -1 ? undefined : blockEnd + 3);

    const roleRegex = /'((?:\\'|[^'])+)'\s*:\s*new Set(?:<string>)?\(\[([\s\S]*?)\]\)/g;
    let match;
    while ((match = roleRegex.exec(block)) !== null) {
        const role = match[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
        const body = match[2];
        const items = new Set();
        const itemRegex = /'((?:\\'|[^'])*)'/g;
        let itemMatch;
        while ((itemMatch = itemRegex.exec(body)) !== null) {
            items.add(itemMatch[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\'));
        }
        whitelist.set(role, items);
    }
    return whitelist;
}

const whitelist = parseWhitelist(fs.readFileSync(validatorPath, 'utf8'));

const missingFromWhitelist = [];
const unusedInWhitelist = [];

for (const [role, subRoles] of [...corpusByRole.entries()].sort()) {
    const allowed = whitelist.get(role);
    for (const sr of [...subRoles].sort()) {
        if (!allowed || !allowed.has(sr)) {
            missingFromWhitelist.push(`${role} -> '${sr}'`);
        }
    }
}

for (const [role, allowed] of [...whitelist.entries()].sort()) {
    const used = corpusByRole.get(role) ?? new Set();
    for (const sr of [...allowed].sort()) {
        if (!used.has(sr)) {
            unusedInWhitelist.push(`${role} -> '${sr}'`);
        }
    }
}

console.log('=== subRole Whitelist Diff Audit (--check) ===');
if (missingFromWhitelist.length === 0) {
    console.log('✅ All corpus non-ghost (role, subRole) pairs are whitelisted in VALID_SUBROLES.');
} else {
    console.error(`❌ ${missingFromWhitelist.length} corpus (role, subRole) pair(s) NOT in VALID_SUBROLES:`);
    for (const entry of missingFromWhitelist) {
        console.error(`   + ${entry}`);
    }
}

if (unusedInWhitelist.length > 0) {
    console.log(`ℹ️  ${unusedInWhitelist.length} whitelisted subRole(s) currently unused in corpus:`);
    for (const entry of unusedInWhitelist) {
        console.log(`   - ${entry}`);
    }
} else {
    console.log('✅ Zero stale/unused entries in VALID_SUBROLES.');
}

process.exit(missingFromWhitelist.length > 0 ? 1 : 0);
