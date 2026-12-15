#!/usr/bin/env node
/**
 * JS Cookie Goat 本地服务器。
 *
 * 同时承担两个角色：
 *  1. 静态托管靶场页面（GitHub Pages 上也能跑，但以下接口只在本地可用）；
 *  2. 提供"服务端视角"的辅助接口，用来验证浏览器实际发送的 Cookie 头：
 *       GET /api/echo          -> { cookie: "<请求里实际带的 Cookie 头>" }
 *       GET /api/set-cookie    -> 下发 HttpOnly 与普通 Cookie，用于演示 JS 看不见 HttpOnly
 *       GET /api/clear-cookie  -> 清空这些服务端 Cookie
 *       GET /api/status        -> { ok: true, server: true }，页面用来判断是否在本地环境
 *
 * 也被 verify.mjs 直接 import 复用，避免静态服务器和验收服务器行为不一致。
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(serverDir, '..');

// 服务端下发的两枚 cookie 的固定值：构建脚本会以此生成静态镜像，
// 「服务端视角」用例在 Pages 上才能看到与本地一致的说明。
export const SERVER_COOKIE = {
    httpOnlyName: 'srv_session',
    httpOnlyDefaultToken: 'srv-2026',
    visibleName: 'srv_visible',
    visibleValue: 'yes',
};

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
};

function sendJson(res, status, value, extraHeaders = {}) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...extraHeaders,
    });
    res.end(JSON.stringify(value));
}

function setCookie(name, value, attributes) {
    return `${name}=${value}; Path=/; ${attributes}`;
}

function handleApi(req, res, url) {
    if (url.pathname === '/api/status') {
        sendJson(res, 200, {ok: true, server: true});
        return true;
    }

    if (url.pathname === '/api/echo') {
        sendJson(res, 200, {
            cookie: req.headers.cookie || '',
            userAgent: req.headers['user-agent'] || '',
        });
        return true;
    }

    if (url.pathname === '/api/set-cookie') {
        const token = url.searchParams.get('token') || SERVER_COOKIE.httpOnlyDefaultToken;
        res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Set-Cookie': [
                // HttpOnly：JS 的 document.cookie / Cookie Store API 都读不到，
                // 只有在真正的网络请求里才会被浏览器自动带上。
                setCookie(SERVER_COOKIE.httpOnlyName, token, 'HttpOnly'),
                // 普通 Cookie：JS 可见。
                setCookie(SERVER_COOKIE.visibleName, SERVER_COOKIE.visibleValue, ''),
            ],
        });
        res.end('<!doctype html><html><body>server cookies set</body></html>');
        return true;
    }

    if (url.pathname === '/api/clear-cookie') {
        res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Set-Cookie': [
                setCookie(SERVER_COOKIE.httpOnlyName, '', 'HttpOnly; Max-Age=0'),
                setCookie(SERVER_COOKIE.visibleName, '', 'Max-Age=0'),
            ],
        });
        res.end('<!doctype html><html><body>server cookies cleared</body></html>');
        return true;
    }

    return false;
}

function resolveFile(urlPath) {
    let filePath = path.join(repoRoot, decodeURIComponent(urlPath));
    if (!filePath.startsWith(repoRoot)) {
        return null;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }
    return filePath;
}

export function createRangeServer({root = repoRoot} = {}) {
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');

        if (handleApi(req, res, url)) {
            return;
        }

        const filePath = resolveFile(url.pathname);
        if (!filePath) {
            res.writeHead(403);
            res.end('forbidden');
            return;
        }
        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
            res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
            res.end('not found');
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': MIME[ext] || 'application/octet-stream',
            'Cache-Control': 'no-store',
        });
        res.end(fs.readFileSync(filePath));
    });
    return server;
}

export function listen(server, port = 0, host = '127.0.0.1') {
    return new Promise(resolve => {
        server.listen(port, host, () => resolve(server));
    });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
    const port = Number(process.env.PORT || 3001);
    const server = createRangeServer();
    listen(server, port, '0.0.0.0').then(() => {
        console.log(`JS Cookie Goat 服务已启动: http://localhost:${port}/`);
    });
}
