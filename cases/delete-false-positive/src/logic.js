/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：把"删除 cookie 时的误报"摆出来。hook 判定 delete 只看 expires，
 * 不核对 Path、也不核对 cookie 是否真的消失，于是日志会骗人。
 *
 * 场景（?steps=）：
 *   01  正常：写入与删除都用 Path=/，浏览器里确实删掉了，hook 记 update（Max-Age=0）
 *   02  Path 不匹配：写入 Path=/，删除却带别的 Path。浏览器按 Path 匹配，
 *       原 cookie 不会被删；hook 照样打印删除动作事件——但 cookie 还活着
 *   03  删除一个根本不存在的名字（很多站点"清理残留"就是这么写的）：
 *       cookie 不变，hook 仍然打印一条事件
 *   04  站点自己用 Object.defineProperty 代理 document.cookie：
 *       这次写入会先经过 hook 的 setter（记录一次），再交给站点 setter（再写一次原生），
 *       观察 hook 日志条数与真实写入次数的差异
 *
 * 每个场景都把实际 document.cookie 与页面自己的调用次数记进 window.__goatSteps。
 */

(function () {
    var SESSION = 'dfp_session';

    function scenarioKey() {
        var params = new URLSearchParams(window.location.search);
        return params.get('steps') || '01';
    }

    function writeSession(value) {
        document.cookie = SESSION + '=' + value + '; Path=/';
    }

    function deleteSession(path) {
        document.cookie = SESSION + '=; Max-Age=0; Path=' + path;
    }

    function deleteMissing(name) {
        document.cookie = name + '=; Max-Age=0; Path=/';
    }

    function installSiteProxy() {
        Object.defineProperty(document, 'cookie', {
            configurable: true,
            get: function () {
                return document.cookie;
            },
            set: function (value) {
                window.__dfpSiteSetterCalls = (window.__dfpSiteSetterCalls || 0) + 1;
                var native = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
                native.set.call(document, value);
            }
        });
    }

    function run() {
        var key = scenarioKey();
        var result = {};

        if (key === '01') {
            writeSession('alive-1');
            deleteSession('/');
            result = {deleted: document.cookie.indexOf(SESSION) === -1, cookie: document.cookie};
        } else if (key === '02') {
            writeSession('alive-2');
            // 删除时 Path 指向另一个目录：浏览器不会删掉 Path=/ 的那一枚
            deleteSession('/cases/other.html');
            result = {
                stillAlive: document.cookie.indexOf(SESSION + '=alive-2') !== -1,
                cookie: document.cookie
            };
        } else if (key === '03') {
            writeSession('alive-3');
            // 名字早已被别处清掉，删除动作什么也没删
            deleteMissing('dfp_session_old');
            result = {
                stillAlive: document.cookie.indexOf(SESSION + '=alive-3') !== -1,
                cookie: document.cookie
            };
        } else if (key === '04') {
            installSiteProxy();
            writeSession('alive-4');
            result = {
                siteSetterCalls: window.__dfpSiteSetterCalls || 0,
                cookie: document.cookie
            };
        }

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.run = {
            cookie: document.cookie,
            result: result
        };

        var status = document.getElementById('status');
        status.textContent = '已执行场景 ' + key + '：' + JSON.stringify(result);
        status.className = 'case-status ok';
        document.getElementById('hookView').textContent = '看 Console 的删除 / 写入事件；与右侧实际 cookie 对照';
        document.getElementById('cookieView').textContent = document.cookie || '（空）';
    }

    document.getElementById('runBtn').addEventListener('click', run);

    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 25);
    }
})();
