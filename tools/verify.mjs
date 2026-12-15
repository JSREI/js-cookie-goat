#!/usr/bin/env node
/**
 * 靶场自动化验收。
 *
 * 每个用例的 case.json 里有一组 verify 步骤，每一步都在全新的浏览器上下文里跑：
 *   1. 注入 console 捕获垫片 + 官方 js-cookie-monitor-debugger-hook（可关闭）；
 *   2. 打开靶场页面（可按 steps 选择场景）；
 *   3. 按 actions 触发交互；
 *   4. 断言 hook 日志事件、document.cookie、页面异常、服务端回显。
 *
 * 这一点很关键：验收脚本不"相信"页面的说法，只对比浏览器里的真实事实
 * （hook 打印了什么、cookie 是什么、服务端收到了什么）。
 *
 * 用法：node verify.mjs [slug...]
 * 浏览器路径可用 CHROME_PATH 环境变量指定。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import puppeteer from 'puppeteer-core';
import {createRangeServer, listen} from '../server/server.js';
import {consoleCaptureScript, parseHookLogs} from './capture.mjs';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(toolsDir, '..');
const hookScript = fs.readFileSync(path.join(toolsDir, 'hooks', 'js-cookie-monitor-debugger-hook.user.js'), 'utf8');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// ---------------------------------------------------------------- 浏览器查找

function findChrome() {
    if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
        return process.env.CHROME_PATH;
    }
    const candidates = [];
    const playwrightCache = path.join(os.homedir(), '.cache', 'ms-playwright');
    if (fs.existsSync(playwrightCache)) {
        for (const version of fs.readdirSync(playwrightCache).filter(name => name.startsWith('chromium-'))) {
            candidates.push(path.join(playwrightCache, version, 'chrome-linux64', 'chrome'));
            candidates.push(path.join(playwrightCache, version, 'chrome-linux', 'chrome'));
        }
    }
    const puppeteerCache = path.join(os.homedir(), '.cache', 'puppeteer');
    if (fs.existsSync(puppeteerCache)) {
        for (const kind of ['chrome', 'chrome-headless-shell']) {
            const kindDir = path.join(puppeteerCache, kind);
            if (!fs.existsSync(kindDir)) {
                continue;
            }
            for (const version of fs.readdirSync(kindDir)) {
                candidates.push(path.join(kindDir, version, 'chrome-linux64', 'chrome'));
                candidates.push(path.join(kindDir, version, 'chrome-linux', 'chrome'));
            }
        }
    }
    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }
    throw new Error('找不到可用的 Chrome，请用 CHROME_PATH 环境变量指定');
}

// ---------------------------------------------------------------- 动作执行

async function runActions(page, actions = []) {
    for (const action of actions) {
        switch (action.type) {
            case 'click':
                await page.waitForSelector(action.selector, {timeout: 10000});
                await page.click(action.selector);
                break;
            case 'type':
                await page.waitForSelector(action.selector, {timeout: 10000});
                await page.click(action.selector);
                // 点击可能选中已有内容，先全选再输入，避免拼接
                await page.keyboard.down('Control');
                await page.keyboard.press('A');
                await page.keyboard.up('Control');
                await page.type(action.selector, String(action.text ?? ''), {delay: 10});
                break;
            case 'selectOption':
                await page.waitForSelector(action.selector, {timeout: 10000});
                await page.select(action.selector, action.value);
                break;
            case 'press':
                await page.keyboard.press(action.key);
                break;
            case 'reload':
                await page.reload({waitUntil: 'load'});
                break;
            case 'wait':
                await sleep(action.ms || 100);
                break;
            default:
                throw new Error(`未知动作类型: ${action.type}`);
        }
    }
}

// ---------------------------------------------------------------- 断言

function assert(condition, message, failures) {
    if (!condition) {
        failures.push(message);
    }
}

function sortedNames(cookieString) {
    return (cookieString || '')
        .split(';')
        .map(item => item.trim())
        .filter(Boolean)
        .map(item => item.split('=')[0])
        .sort();
}

function eventsOf(events, type, name) {
    return events.filter(event => event.type === type && (name === undefined || event.name === name));
}

/**
 * 递归取子集：用例只声明关心的字段，页面记录可以带更多字段（cookie 等）。
 */
function pickSubset(actual, expected) {
    if (expected === null || typeof expected !== 'object' || Array.isArray(expected)) {
        return actual;
    }
    const picked = {};
    if (!actual || typeof actual !== 'object') {
        return picked;
    }
    for (const [key, value] of Object.entries(expected)) {
        if (key in actual) {
            picked[key] = pickSubset(actual[key], value);
        }
    }
    return picked;
}

function checkExpectations({expect = {}, cookie, events, pageErrors, evaluateResult, echoCookie, steps}, failures) {
    if (expect.cookieEquals !== undefined) {
        assert(cookie === expect.cookieEquals, `document.cookie 应为 ${JSON.stringify(expect.cookieEquals)}，实际 ${JSON.stringify(cookie)}`, failures);
    }
    if (expect.cookieContains) {
        for (const part of expect.cookieContains) {
            assert(cookie.includes(part), `document.cookie 应包含 ${JSON.stringify(part)}，实际 ${JSON.stringify(cookie)}`, failures);
        }
    }
    if (expect.cookieMissing) {
        for (const part of expect.cookieMissing) {
            assert(!cookie.includes(part), `document.cookie 不应包含 ${JSON.stringify(part)}，实际 ${JSON.stringify(cookie)}`, failures);
        }
    }
    if (expect.cookieNames) {
        const actual = sortedNames(cookie);
        const wanted = expect.cookieNames.slice().sort();
        assert(
            actual.length === wanted.length && actual.every((name, index) => name === wanted[index]),
            `Cookie 名集合应为 ${JSON.stringify(wanted)}，实际 ${JSON.stringify(actual)}`,
            failures,
        );
    }
    if (expect.events) {
        for (const wanted of expect.events) {
            const hits = eventsOf(events, wanted.type, wanted.name);
            assert(hits.length > 0, `Hook 事件应包含 ${wanted.type} ${wanted.name}，实际 ${JSON.stringify(events.map(e => `${e.type}:${e.name}`))}`, failures);
        }
    }
    if (expect.eventCount !== undefined) {
        assert(events.length === expect.eventCount, `Hook 事件数量应为 ${expect.eventCount}，实际 ${events.length}: ${JSON.stringify(events.map(e => `${e.type}:${e.name}`))}`, failures);
    }
    if (expect.noEvents) {
        assert(events.length === 0, `不应有任何 Hook 事件，实际 ${JSON.stringify(events.map(e => `${e.type}:${e.name}`))}`, failures);
    }
    if (expect.pageError) {
        if (expect.pageError.absent) {
            assert(pageErrors.length === 0, `不应有页面异常，实际 ${JSON.stringify(pageErrors)}`, failures);
        } else if (expect.pageError.messageContains) {
            const hit = pageErrors.find(message => message.includes(expect.pageError.messageContains));
            assert(!!hit, `页面异常应包含 ${JSON.stringify(expect.pageError.messageContains)}，实际 ${JSON.stringify(pageErrors)}`, failures);
        }
    }
    if (expect.evaluate) {
        const wanted = expect.evaluate.equals;
        const actual = evaluateResult;
        assert(
            JSON.stringify(actual) === JSON.stringify(wanted),
            `页面表达式应返回 ${JSON.stringify(wanted)}，实际 ${JSON.stringify(actual)}`,
            failures,
        );
    }
    if (expect.echoCookieContains) {
        for (const part of expect.echoCookieContains) {
            assert(String(echoCookie || '').includes(part), `服务端回显 Cookie 应包含 ${JSON.stringify(part)}，实际 ${JSON.stringify(echoCookie)}`, failures);
        }
    }
    if (expect.steps) {
        for (const [key, value] of Object.entries(expect.steps)) {
            // 只比较用例声明关心的字段，页面记录可以多但不能少
            const actual = pickSubset((steps || {})[key], value);
            assert(
                JSON.stringify(actual) === JSON.stringify(value),
                `场景 ${key} 记录值应为 ${JSON.stringify(value)}，实际 ${JSON.stringify((steps || {})[key])}`,
                failures,
            );
        }
    }
}

// ---------------------------------------------------------------- 单步执行

async function runVerifyStep({browser, baseUrl, slug, step, index}) {
    const failures = [];
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const pageErrors = [];
    // 官方 hook 在 <head> 之前注入时，UI 往尚不存在的 head 里 appendChild 会抛错。
    // 这是工具自身的已知噪声，所有用例统一忽略；用例想考察的内容自己用 evaluate 断言。
    page.on('pageerror', error => {
        if (/appendChild/.test(error.message)) {
            return;
        }
        pageErrors.push(error.message);
    });

    // 真实油猴有 GM_* 与 DOM 环境；这里仅注入 capture + hook，供断言
    await page.evaluateOnNewDocument(consoleCaptureScript);
    if (step.injectHook !== false) {
        await page.evaluateOnNewDocument(hookScript);
    }

    const stepQuery = step.steps !== undefined && step.steps !== ''
        ? `?steps=${encodeURIComponent(step.steps)}`
        : (step.steps === '' ? '?steps=' : '');
    // 跨站用例需要换一个主机名（127.0.0.2 与 127.0.0.1 是同端口的不同 site）
    const hostBase = baseUrl.replace('127.0.0.1', step.host || '127.0.0.1');
    const pagePath = step.url || `/cases/${slug}/${slug}.html`;
    const pageUrl = `${hostBase}${pagePath}${stepQuery}`;

    await page.goto(pageUrl, {waitUntil: 'load', timeout: 30000});

    if (step.preNavigate) {
        // 例如 /api/set-cookie?token=...：先让服务端下发 Cookie，再回到靶场
        const preUrl = step.preNavigate.startsWith('http') ? step.preNavigate : `${baseUrl}${step.preNavigate}`;
        await page.goto(preUrl, {waitUntil: 'load'});
        await page.goto(pageUrl, {waitUntil: 'load'});
    }

    await sleep(step.initialWait || 150);
    await runActions(page, step.actions);

    // 异步结果（fetch、Cookie Store Promise）用条件轮询，避免靠固定 sleep 撞运气
    if (step.waitForExpression) {
        const deadline = Date.now() + (step.waitForTimeout || 5000);
        let ready = false;
        while (Date.now() < deadline) {
            ready = await page.evaluate(expression => {
                try {
                    return !!eval(expression);
                } catch (e) {
                    return false;
                }
            }, step.waitForExpression);
            if (ready) {
                break;
            }
            await sleep(50);
        }
        if (!ready) {
            failures.push(`等待条件超时: ${step.waitForExpression}`);
        }
    }

    await sleep(step.wait || 200);

    const cookie = await page.evaluate(() => document.cookie);

    // hook 是按 realm 注入的：主文档、同源 iframe 各有一份垫片与一份 hook。
    // 只读主文档的捕获会漏掉 iframe 里打印的事件，所以这里聚合所有 frame 的日志，
    // 再用垫片里的时间戳还原全局顺序。
    const rawLogs = [];
    for (const frame of page.frames()) {
        try {
            const frameLogs = await frame.evaluate(() => (window.__cookieGoatReadCapture ? window.__cookieGoatReadCapture() : []));
            for (const entry of frameLogs) {
                rawLogs.push({...entry, frameUrl: frame.url()});
            }
        } catch (e) {
            // frame 可能在页面跳转/关闭后不可读，跳过即可
        }
    }
    rawLogs.sort((a, b) => (a.at || 0) - (b.at || 0));
    const events = parseHookLogs(rawLogs);
    const steps = await page.evaluate(() => window.__goatSteps || {});
    let evaluateResult = null;
    if (step.expect && step.expect.evaluate) {
        evaluateResult = await page.evaluate(expression => {
            try {
                // eslint-disable-next-line no-eval
                return eval(expression);
            } catch (e) {
                return `threw:${e.message}`;
            }
        }, step.expect.evaluate.expression);
    }

    let echoCookie = null;
    if (step.expect && step.expect.echoCookieContains) {
        echoCookie = await page.evaluate(async () => {
            const response = await fetch('/api/echo', {cache: 'no-store'});
            const payload = await response.json();
            return payload.cookie;
        });
    }

    checkExpectations({
        expect: step.expect || {},
        cookie,
        events,
        pageErrors,
        evaluateResult,
        echoCookie,
        steps,
    }, failures);

    // 页面异常除断言外还用于人工核对：静默吞掉会让"验收通过"掩盖真实崩溃
    const unexpectedErrors = (step.allowPageErrors || (step.expect && step.expect.pageError))
        ? []
        : pageErrors;
    for (const message of unexpectedErrors) {
        failures.push(`出现未预期的页面异常: ${message}`);
    }

    await context.close();

    return {
        ok: failures.length === 0,
        failures,
        facts: {
            cookie,
            events: events.map(event => `${event.type}:${event.name}`),
            pageErrors,
        },
    };
}

// ---------------------------------------------------------------- 主流程

function loadManifest(slug) {
    const file = path.join(repoRoot, 'cases', slug, 'case.json');
    if (!fs.existsSync(file)) {
        throw new Error(`${slug}: case.json 不存在`);
    }
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

async function main() {
    const only = process.argv.slice(2);
    // 监听所有 IPv4 地址：跨站用例需要 127.0.0.2 也能访问同一端口
    const server = await listen(createRangeServer(), 0, '0.0.0.0');
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const browser = await puppeteer.launch({
        executablePath: findChrome(),
        headless: true,
        args: ['--no-sandbox', '--disable-gpu'],
    });

    const casesRoot = path.join(repoRoot, 'cases');
    const slugs = fs.readdirSync(casesRoot, {withFileTypes: true})
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .filter(slug => fs.existsSync(path.join(casesRoot, slug, 'case.json')))
        .filter(slug => !only.length || only.includes(slug))
        .sort();

    let total = 0;
    let failed = 0;
    const reports = [];
    for (const slug of slugs) {
        const manifest = loadManifest(slug);
        if (manifest.pending) {
            console.log(`[skip] ${slug} — 尚未实现`);
            continue;
        }
        const steps = manifest.verify || [];
        let caseFailed = 0;
        for (const [index, step] of steps.entries()) {
            total += 1;
            const result = await runVerifyStep({browser, baseUrl, slug, step, index: index + 1});
            const label = `[${slug}#${index + 1}] ${step.description || ''}`;
            if (result.ok) {
                console.log(`[pass] ${label}`);
            } else {
                failed += 1;
                caseFailed += 1;
                console.log(`[fail] ${label}`);
                for (const failure of result.failures) {
                    console.log(`       - ${failure}`);
                }
                console.log(`       事实: cookie=${JSON.stringify(result.facts.cookie)} events=${JSON.stringify(result.facts.events)} pageErrors=${JSON.stringify(result.facts.pageErrors)}`);
            }
        }
        reports.push({slug, steps: steps.length, failed: caseFailed});
    }

    await browser.close();
    server.close();

    console.log(`\n验收完成：${total} 步，失败 ${failed} 步，涉及 ${reports.filter(report => report.failed).length} 个用例。`);
    if (failed) {
        process.exitCode = 1;
    }
}

main().catch(error => {
    console.error(error.stack || error.message);
    process.exit(1);
});
