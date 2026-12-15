#!/usr/bin/env node
/**
 * JS Cookie Goat 构建脚本。
 *
 * 每个靶场目录的结构：
 *   cases/<slug>/
 *     case.json               # 元信息：标题/梯度/Hook 预期/批次/验收动作
 *     src/
 *       <slug>.tpl.html       # 页面正文模板（不含 head/footer）
 *       logic.js              # 真实业务逻辑（构建时被混淆）
 *       extra/                # 可选，原样拷贝的嵌套页面（iframe、外部 JS）
 *     <slug>.html             # 构建产物
 *
 * 构建时：
 *  1. logic.js 会先套上一层顶层函数（避免 window 变量污染），再被混淆；
 *  2. 按难度生成可安全执行的干扰代码，真实逻辑夹在中间；
 *  3. 渲染公共外壳模板，生成首页卡片。
 *
 * 用法：node build.mjs [slug...]
 */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {obfuscate} from './obfuscate.mjs';
import {generateNoise} from './noise.mjs';
// 与 server/server.js 共用同一套服务端常量，静态镜像才不会和本地行为漂移
import {SERVER_COOKIE} from '../server/server.js';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(toolsDir, '..');
const templatePath = path.join(repoRoot, 'assets', 'templates', 'case.tpl.html');

const RUNG_LABELS = {
    1: 'L1 · 基础监控',
    2: 'L2 · 归属与定位',
    3: 'L3 · 读取语义',
    4: 'L4 · Hook 盲区',
    5: 'L5 · 反检测与对抗',
    0: 'C · 综合挑战',
};

const HOOK_BADGES = {
    visible: ['hook-visible', 'Hook 可观测'],
    blind: ['hook-blind', 'Hook 盲区'],
    crash: ['hook-crash', 'Hook 会崩溃'],
    'false-positive': ['hook-false-positive', 'Hook 误报'],
    mixed: ['hook-blind', 'Hook 部分可见'],
};

function listCaseDirs() {
    const casesRoot = path.join(repoRoot, 'cases');
    if (!fs.existsSync(casesRoot)) {
        return [];
    }
    return fs.readdirSync(casesRoot, {withFileTypes: true})
        .filter(entry => entry.isDirectory())
        .map(entry => path.join(casesRoot, entry.name))
        .filter(dir => fs.existsSync(path.join(dir, 'case.json')));
}

function readCase(caseDir) {
    const manifest = JSON.parse(fs.readFileSync(path.join(caseDir, 'case.json'), 'utf8'));
    const slug = manifest.slug || path.basename(caseDir);
    return {
        manifest,
        slug,
        dir: caseDir,
        bodyPath: path.join(caseDir, 'src', `${slug}.tpl.html`),
        logicPath: path.join(caseDir, 'src', 'logic.js'),
        extraDir: path.join(caseDir, 'src', 'extra'),
        outputDir: path.join(caseDir),
        outputPath: path.join(caseDir, `${slug}.html`),
    };
}

function noiseBlockCount(difficulty) {
    switch (Number(difficulty)) {
        case 1:
            return 40;
        case 2:
            return 80;
        case 3:
            return 120;
        default:
            return 0;
    }
}

function escapeHtml(text) {
    return String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

function loadLogic(caseInfo) {
    const raw = fs.readFileSync(caseInfo.logicPath, 'utf8');
    // 顶层包裹：真实逻辑在函数作用域里，不向 window 泄漏任何名字
    const wrapped = `(function () {\n${raw}\n})();`;
    return obfuscate(wrapped, caseInfo.slug);
}

function splitNoise(noise) {
    const blocks = noise.split('\n\n').filter(Boolean);
    const splitIndex = Math.floor(blocks.length * 0.55);
    return {
        before: blocks.slice(0, splitIndex).join('\n\n'),
        after: blocks.slice(splitIndex).join('\n\n'),
    };
}

function buildCase(caseInfo) {
    const {manifest, slug, bodyPath, outputPath, extraDir} = caseInfo;
    const shell = fs.readFileSync(templatePath, 'utf8');
    // <option> 必须位于 <select> 内，否则解析器会把它当正文元素；这里生成时补上外壳。
    const body = fs.readFileSync(bodyPath, 'utf8')
        .replace(/<div class="case-scenario" data-scenario>([\s\S]*?)<\/div>/g, (match, inner) =>
            '<div class="case-scenario" data-scenario><select>' + inner.trim() + '</select></div>');
    const logic = loadLogic(caseInfo);
    const noise = splitNoise(generateNoise(slug, noiseBlockCount(manifest.difficulty)));

    const rung = RUNG_LABELS[manifest.rung] || RUNG_LABELS[1];
    const [hookClass, hookText] = HOOK_BADGES[manifest.hook] || HOOK_BADGES.visible;
    const stars = '★'.repeat(Number(manifest.difficulty) || 1);

    const html = shell
        .replaceAll('{{CASE_TITLE}}', escapeHtml(manifest.title || slug))
        .replaceAll('{{RUNG_LABEL}}', rung)
        .replaceAll('{{STARS}}', stars)
        .replaceAll('{{HOOK_BADGE}}', hookText)
        .replaceAll('{{HOOK_CLASS}}', hookClass)
        .replaceAll('{{GOAL}}', manifest.goal || '')
        .replaceAll('{{SKILLS}}', (manifest.skills || []).join(' · '))
        .replaceAll('{{HOOK_NOTE}}', manifest.hookNote || '')
        .replaceAll('{{TIP}}', manifest.tip || '')
        .replaceAll('{{BODY}}', body)
        .replaceAll('{{LOGIC_BEFORE}}', noise.before)
        .replaceAll('{{LOGIC}}', logic)
        .replaceAll('{{LOGIC_AFTER}}', noise.after);
    // 类名单独替换，避免与其它占位符冲突
    fs.writeFileSync(outputPath, html);

    if (fs.existsSync(extraDir)) {
        for (const file of fs.readdirSync(extraDir)) {
            fs.copyFileSync(path.join(extraDir, file), path.join(caseInfo.outputDir, file));
        }
    }

    console.log(`[build] ${slug.padEnd(36)} -> cases/${slug}/${slug}.html (${html.split('\n').length} 行, 逻辑 ${logic.split('\n').length} 行)`);
}

/**
 * 生成 assets/data/tags.js。
 *
 * 为什么需要它：GitHub Pages 上只有静态文件，没有 /api/echo、/api/set-cookie。
 * 「服务端视角」用例在静态托管下用这份镜像说明"服务端会看到什么"，
 * 数值直接取自 server/server.js，避免两份实现各说各话。
 */
function writeTagData() {
    const tagEchoCookies = {
        [SERVER_COOKIE.httpOnlyName]: SERVER_COOKIE.httpOnlyDefaultToken,
        [SERVER_COOKIE.visibleName]: SERVER_COOKIE.visibleValue,
    };
    const tagSetCookie = {
        token: SERVER_COOKIE.httpOnlyDefaultToken,
        httpOnlyCookie: {
            name: SERVER_COOKIE.httpOnlyName,
            value: SERVER_COOKIE.httpOnlyDefaultToken,
        },
        visibleCookie: {
            name: SERVER_COOKIE.visibleName,
            value: SERVER_COOKIE.visibleValue,
        },
        note: 'HttpOnly 只能在真实 HTTP 响应里设置，浏览器拒绝在 script 里伪造它；因此静态托管下 srv_session 不会真的出现，这正是本用例要表达的边界。',
    };
    const source = [
        '// 由 tools/build.mjs 生成，请勿手改。',
        '// GitHub Pages 没有 server/server.js 的 /api/* 接口，页面用它作为服务端视角的镜像。',
        '',
        'window.__cookieGoatTags = ' + JSON.stringify({tagEchoCookies, tagSetCookie}, null, 4) + ';',
        '',
    ].join('\n');
    const target = path.join(repoRoot, 'assets', 'data', 'tags.js');
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, source);
    console.log('[build] assets/data/tags.js 已生成（服务端视角镜像）');
}

function updateHomePage(manifests) {
    const indexPath = path.join(repoRoot, 'index.html');
    if (!fs.existsSync(indexPath)) {
        console.log('[build] index.html 不存在，跳过首页更新');
        return;
    }
    const sorted = manifests
        .slice()
        .sort((a, b) => (a.rung - b.rung) || (a.order || 999) - (b.order || 999));
    const rungs = new Map();
    for (const manifest of sorted) {
        const rung = manifest.rung;
        if (!rungs.has(rung)) {
            rungs.set(rung, []);
        }
        rungs.get(rung).push(manifest);
    }

    const sections = [];
    for (const [rung, items] of rungs) {
        const label = RUNG_LABELS[rung] || '';
        const cards = items.map(manifest => {
            const [, hookText] = HOOK_BADGES[manifest.hook] || HOOK_BADGES.visible;
            const stars = '★'.repeat(Number(manifest.difficulty) || 1);
            return `                <article class="case-tile">
                    <div class="case-tile-head">
                        <span class="case-tile-rung">${escapeHtml(label)}</span>
                        <span class="case-difficulty" title="难度 ${stars}">${stars}</span>
                    </div>
                    <h3><a href="cases/${manifest.slug}/${manifest.slug}.html">${escapeHtml(manifest.title || manifest.slug)}</a></h3>
                    <p class="case-tile-hook">${escapeHtml(hookText)}</p>
                    <p class="case-tile-summary">${escapeHtml(manifest.summary || '')}</p>
                </article>`;
        }).join('\n');
        sections.push(`            <h2 class="rung-title">${escapeHtml(label)}</h2>
            <div class="case-grid">
${cards}
            </div>`);
    }

    const indexHtml = fs.readFileSync(indexPath, 'utf8');
    const startMarker = '<!-- CASE_GRID_START -->';
    const endMarker = '<!-- CASE_GRID_END -->';
    const start = indexHtml.indexOf(startMarker);
    const end = indexHtml.indexOf(endMarker);
    if (start === -1 || end === -1) {
        console.error(`[build] index.html 缺少 ${startMarker} / ${endMarker} 标记，跳过首页更新`);
        return;
    }
    const grid = sections.join('\n');
    const next = indexHtml.substring(0, start + startMarker.length)
        + '\n' + grid + '\n'
        + indexHtml.substring(end);
    if (next !== indexHtml) {
        fs.writeFileSync(indexPath, next);
        console.log(`[build] 首页靶场卡片已更新（${manifests.length} 个靶场）`);
    }
}

function main() {
    const only = process.argv.slice(2);
    const caseDirs = listCaseDirs().sort();
    if (!caseDirs.length) {
        console.log('没有找到任何包含 case.json 的靶场目录');
        return;
    }
    const manifests = [];
    for (const caseDir of caseDirs) {
        const caseInfo = readCase(caseDir);
        manifests.push(caseInfo.manifest);
        if (only.length && !only.includes(caseInfo.slug)) {
            continue;
        }
        try {
            buildCase(caseInfo);
        } catch (e) {
            console.error(`[build] ${caseInfo.slug} 构建失败: ${e.stack || e.message}`);
            process.exitCode = 1;
        }
    }
    if (!only.length && !process.exitCode) {
        writeTagData();
        updateHomePage(manifests);
    }
}

main();