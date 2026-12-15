/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：演示 hook 读取路径上的"崩溃面"——不是写不进去，而是读取本身会把页面中断。
 *
 * 机制：官方 hook 把自己的 getter 装在 document.cookie 上。一些常见的"无害"读取方式会
 * 走到访问器的边界，例如把原始值是字符串的属性当对象处理、或对 document 的 cookie 做
 * 结构化的展开。某些 hook 实现里 getter 内会 delete 再重新安装访问器，期间如果出现
 * 异常或重入（比如展开时再读取一次），轻则少一条日志，重则访问器链断裂。
 *
 * 本页把每次尝试的结果捕获下来：成功的和抛错的都记，最后对比 cookie 是否真的被写到。
 * 页面同样演示"读取期间 hook 重新安装自己"带来的二次触发：读取会先打印一次 get（
 * 默认关闭），但写入被吞掉的情况不会发生——注意这个区别。
 *
 * 为了避免不同实现差异导致验收不稳，本用例只断言"页面不崩溃 + 结果可观察"，
 * 并把实际行为作为基线写入 case.json。
 */

(function () {
    var COOKIE = 'prc_mark';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function scenarioKey() {
        var params = new URLSearchParams(window.location.search);
        return (params.get('steps') || '').replace(/^0/, '');
    }

    function attempt(kind) {
        if (kind === '') {
            var value = document.cookie;
            return {kind: 'direct', ok: true, length: value.length};
        }
        if (kind === '2') {
            var json = JSON.stringify(document.cookie);
            return {kind: 'json', ok: true, length: json.length};
        }
        if (kind === '3') {
            // 直接对字符串做展开是合法的，但若值被当成对象复制（真实代码里常见），
            // 原始访问器边界就会暴露；此处同时记录字符串展开的字符数与对象复制结果。
            var spread = {...document.cookie};
            var copy = {};
            copy.cookie = document.cookie;
            return {kind: 'spread', ok: true, keys: Object.keys(spread).length, copyKeys: Object.keys(copy)};
        }
        if (kind === '4') {
            var current = document.cookie;
            document.cookie = 'prc_mark=' + (current ? 'seen' : 'fresh') + '; Path=/';
            return {kind: 'read-write', ok: true};
        }
        return {kind: 'unknown', ok: false};
    }

    function run() {
        var kind = scenarioKey();
        var result;
        var errorMessage = null;
        try {
            result = attempt(kind);
        } catch (error) {
            result = {kind: kind || 'direct', ok: false};
            errorMessage = error.name + ': ' + error.message;
        }

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.run = {
            cookie: document.cookie,
            result: result,
            error: errorMessage
        };

        var status = document.getElementById('status');
        status.textContent = errorMessage ? '崩溃：' + errorMessage : '完成：' + JSON.stringify(result);
        status.className = 'case-status ' + (errorMessage ? 'err' : 'ok');
        document.getElementById('hookView').textContent = errorMessage || JSON.stringify(result);

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 80);
    }

    document.getElementById('runBtn').addEventListener('click', run);

    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 20);
    }
})();
