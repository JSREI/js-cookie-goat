/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：区分「读取 document.cookie」与「写入 document.cookie」在 hook 日志里的表现。
 *
 * 点击后固定执行四次读取：
 *   1. 直接读原始 cookie 字符串；
 *   2. 按名字查找（readCookie）；
 *   3. 遍历解析所有键值对（parseCookieMap）；
 *   4. 再次直接读取原始字符串。
 * 然后按场景决定要不要写入：
 *   (默认)      写入一次 rw_session，hook 应只打印一条 add；
 *   ?steps=02   只读取、不写入，hook 应一条事件都没有。
 *
 * 每次读取都记进 window.__goatSteps.reads，用来证明「读真的发生了」，
 * 从而区分「hook 静默」与「页面根本没读」。
 */

(function () {
    var COOKIE_NAME = 'rw_session';

    function pushRead(kind, value) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.reads = window.__goatSteps.reads || [];
        window.__goatSteps.reads.push({kind: kind, value: value});
    }

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        return params.get('steps') || '';
    }

    function readRaw() {
        var raw = document.cookie;
        pushRead('raw', raw);
        return raw;
    }

    function readCookie(name) {
        var items = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < items.length; i++) {
            var pair = items[i].trim();
            var equalIndex = pair.indexOf('=');
            if (equalIndex !== -1 && pair.substring(0, equalIndex) === name) {
                pushRead('byName', pair.substring(equalIndex + 1));
                return pair.substring(equalIndex + 1);
            }
        }
        pushRead('byName', null);
        return null;
    }

    function parseCookieMap() {
        var map = {};
        var raw = document.cookie;
        var items = raw ? raw.split(';') : [];
        for (var i = 0; i < items.length; i++) {
            var pair = items[i].trim();
            var equalIndex = pair.indexOf('=');
            if (equalIndex !== -1) {
                map[pair.substring(0, equalIndex)] = pair.substring(equalIndex + 1);
            }
        }
        pushRead('parseLoop', Object.keys(map).length);
        return map;
    }

    function run() {
        var scenario = selectedScenario();
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.reads = [];

        // 四次读取：真实业务里很常见（取 token、取用户、遍历上报……）
        readRaw();
        readCookie(COOKIE_NAME);
        parseCookieMap();
        readRaw();

        var writes = 0;
        if (scenario !== '02') {
            document.cookie = COOKIE_NAME + '=tok-42; Path=/';
            writes = 1;
        }

        window.__goatSteps.readsBeforeWrite = window.__goatSteps.reads.length;
        window.__goatSteps.run = {
            scenario: scenario,
            reads: window.__goatSteps.reads.length,
            writes: writes,
            cookie: document.cookie
        };

        document.getElementById('readView').textContent = '读取 ' + window.__goatSteps.reads.length
            + ' 次，写入 ' + writes + ' 次';
        document.getElementById('cookieView').textContent = document.cookie || '（空）';
        var status = document.getElementById('status');
        status.textContent = scenario === '02'
            ? '已执行：只读取，未写入任何 cookie'
            : '已执行：读取 4 次后写入 1 次';
        status.className = 'case-status ok';
    }

    document.getElementById('runBtn').addEventListener('click', run);
})();
