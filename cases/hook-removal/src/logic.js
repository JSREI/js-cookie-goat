/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：把"如何卸载 hook"的几种写法摆出来，观察钩子能否重新装回去。
 *
 * 场景（?steps=）：
 *   (默认) 正常写入，hook 正常记录；
 *   02    delete document.cookie 后立刻写入（hook 被摘掉，不会再回来）；
 *   03    delete 之后等一拍再写入（仍在 hooks 之外）；
 *   04    用缓存的原生 defineProperty 把 cookie 换成自定义访问器（绕开 hook 的 proxy）；
 *   05    写入前先缓存 Document.prototype 的 setter，再 delete 后用它写（双重绕开）。
 *
 * 每个场景写入 wr_ 前缀的 cookie，互不污染。
 */

(function () {
    var PREFIX = 'wr_';

    function clearOwn() {
        var items = document.cookie.split(';');
        for (var i = 0; i < items.length; i++) {
            var name = items[i].trim().split('=')[0];
            if (name.indexOf(PREFIX) === 0) {
                document.cookie = name + '=; Max-Age=0; Path=/';
            }
        }
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function scenarioKey() {
        var params = new URLSearchParams(window.location.search);
        return params.get('steps') || '';
    }

    function run() {
        var key = scenarioKey().replace(/^0/, '');
        clearOwn();
        try {
            if (key === '') {
                document.cookie = PREFIX + 'plain=1; Path=/';
            } else if (key === '2') {
                delete document.cookie;
                document.cookie = PREFIX + 'delete_immediate=1; Path=/';
            } else if (key === '3') {
                delete document.cookie;
                setTimeout(function () {
                    document.cookie = PREFIX + 'delete_delayed=1; Path=/';
                    record('delayed');
                }, 60);
            } else if (key === '4') {
                // Reflect.defineProperty 完全不在 hook 的代理范围内；
                // 从 Document.prototype 取原生访问器，避开 document 自身上已被 hook 替换的描述符。
                var protoDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
                Reflect.defineProperty(document, 'cookie', {
                    configurable: true,
                    get: function () {
                        return protoDesc.get.call(document);
                    },
                    set: function (v) {
                        protoDesc.set.call(document, v);
                    }
                });
                document.cookie = PREFIX + 'reflect_define=1; Path=/';
            } else if (key === '5') {
                if (!window.__savedSet) {
                    window.__savedSet = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie').set;
                }
                delete document.cookie;
                window.__savedSet.call(document, PREFIX + 'saved_set=1; Path=/');
            }
            record('run');
        } catch (error) {
            record('error', error.message);
        }

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 150);

        var status = document.getElementById('status');
        status.textContent = '已执行场景：' + (key || 'plain');
        status.className = 'case-status ok';
    }

    document.getElementById('runBtn').addEventListener('click', run);

    if (new URLSearchParams(window.location.search).has('steps') || scenarioKey() !== '') {
        setTimeout(run, 25);
    }
})();
