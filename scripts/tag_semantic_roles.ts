/**
 * Conservative Semantic Role Tagger Helper (JSON AST Version)
 *
 * Audits untagged non-clausal Topic/Subject nodes against high-confidence verb cues
 * (Pivotal Causer/Pivot, psych Experiencer, copular/stative Theme).
 * Does NOT blindly default Topics/Subjects to Agent or Objects to Patient.
 *
 * Usage:
 *   npx tsx scripts/tag_semantic_roles.ts           # Read-only dry-run report (default)
 *   npx tsx scripts/tag_semantic_roles.ts --write   # Write high-confidence tags in-place
 */
import fs from 'node:fs';
import path from 'node:path';
import type { GrammarNodeData, SemanticRole, SentenceData } from '../src/types/grammar.ts';

const EXPERIENCER_VERBS = [
    '觉得', '喜欢', '讨厌', '怕', '知道', '想', '爱', '希望',
    '感到', '认为', '担心', '害怕', '高兴', '心疼', '着急', '看见', '听到',
    '以为', '明白', '了解', '记得', '羡慕', '佩服', '恨', '介意',
    '后悔', '嫌', '满意', '懂',
];

const CAUSER_VERBS = ['让', '叫', '请', '派', '使', '要求', '命令', '令'];

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const filesToProcess = [
    'src/data/modern_sentences.json',
    'src/data/classical_sentences.json',
];

const shouldWrite = process.argv.includes('--write');
let totalCandidates = 0;

function findFirstVerb(node: GrammarNodeData): { verbText: string; isCopula: boolean } | null {
    if (node.role === 'Head Verb' && node.text?.hanzi) {
        return { verbText: node.text.hanzi, isCopula: false };
    }
    if (node.role === 'Copula' && node.text?.hanzi) {
        return { verbText: node.text.hanzi, isCopula: true };
    }

    if (Array.isArray(node.children)) {
        for (const child of node.children) {
            const found = findFirstVerb(child);
            if (found) return found;
        }
    }
    return null;
}

function traverseAndTag(
    node: GrammarNodeData,
    parent: GrammarNodeData | null,
    isPivotalCategory: boolean,
): number {
    let edits = 0;

    if (Array.isArray(node.children)) {
        for (const child of node.children) {
            edits += traverseAndTag(child, node, isPivotalCategory);
        }
    }

    if ((node.role === 'Topic' || node.role === 'Subject' || node.role === 'Pivot') && !node.semanticRole) {
        // Skip clausal/branching propositional topics that have clausal children
        if (node.children?.some(c => c.role === 'Head Verb' || c.role === 'Comment' || c.role === 'Verb Phrase')) {
            return edits;
        }

        const subRole = node.subRole ?? '';
        const isStructural =
            subRole.includes('conditional') ||
            subRole.includes('correlative') ||
            subRole.includes('serial verb') ||
            subRole.includes('clause') ||
            subRole.includes('lian') ||
            subRole.includes('连') ||
            subRole.includes('situational frame') ||
            subRole === 'time' ||
            subRole === 'location';

        if (isStructural) {
            return edits;
        }

        let headVerb = '';
        let hasCopula = false;

        if (parent?.children) {
            const myIndex = parent.children.indexOf(node);
            for (let i = myIndex + 1; i < parent.children.length; i++) {
                const verbInfo = findFirstVerb(parent.children[i]);
                if (verbInfo) {
                    headVerb = verbInfo.verbText;
                    hasCopula = verbInfo.isCopula;
                    break;
                }
            }
        }

        let role: SemanticRole | null = null;
        const isPivot = subRole.includes('pivot') || node.role === 'Pivot';

        if (isPivot) {
            role = 'Agent';
        } else if (isPivotalCategory && headVerb && CAUSER_VERBS.some(v => headVerb.includes(v))) {
            role = 'Causer';
        } else if (headVerb && EXPERIENCER_VERBS.some(v => headVerb.includes(v))) {
            role = 'Experiencer';
        } else if (hasCopula) {
            role = 'Theme';
        }

        if (role !== null) {
            node.semanticRole = role;
            edits++;
        }
    }

    return edits;
}

for (const relFile of filesToProcess) {
    const filePath = path.resolve(REPO_ROOT, relFile);
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${relFile}`);
        continue;
    }

    const sentences = JSON.parse(fs.readFileSync(filePath, 'utf8')) as SentenceData[];
    let fileEdits = 0;

    for (const sentence of sentences) {
        const isPivotal = Boolean(sentence.category && sentence.category.includes('Pivotal'));
        if (sentence.tree) {
            fileEdits += traverseAndTag(sentence.tree, null, isPivotal);
        }
    }

    if (fileEdits > 0 && shouldWrite) {
        fs.writeFileSync(filePath, JSON.stringify(sentences, null, 2) + '\n');
        console.log(`${relFile}: ${fileEdits} nodes tagged and saved (--write)`);
    } else {
        const modeNote = shouldWrite ? 'saved' : 'dry-run only; pass --write to save';
        console.log(`${relFile}: ${fileEdits} high-confidence candidate(s) (${modeNote})`);
    }
    totalCandidates += fileEdits;
}

console.log(
    `\nTotal: ${totalCandidates} high-confidence semantic role candidate(s) (${shouldWrite ? 'written' : 'dry-run; no files modified'}).`,
);
