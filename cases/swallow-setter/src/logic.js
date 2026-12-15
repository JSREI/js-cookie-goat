/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：模拟"站点自己也会代理 document.cookie"的常见加固写法，并让 hook 的
 * reconcile 机制把真正的写入吞掉。
 *
 * 剧情：
 *  1. 页面先在 document.cookie 上通过 Object.defineProperty 装一个自定义访问器
 *     （它本身写了 Cookie 相关的加固逻辑），官方 hook 会把这个描述符存进
 *     realDocumentCookieProperty，并在自己的 getter/setter 里"以站点为准"地调用它；
 *  2. 页面真正的写入走的是提前缓存的 Document.prototype 原生 setter（绕过钩子）；
 *  3. 于是 hook 只记录了一次"站点的写入"，真正的那次完全看不到。
 *
 * 这与真实世界里的 hook 冲突（issue #13 一类）完全同构：hook 为了兼容站点而
 * 把站点的访问器当成"真身"，于是站点写在访问器之外的真实写入就漏了。
 *
 * 页面观察：
 *  - window.__goatSteps.submit 记录每一次写入尝试的顺序与结果。
 */

(function () {
    var ORDER_COOKIE = 'ord_token';
    var TRACE_KEY = '__ordTrace';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function appendTrace(item) {
        window[TRACE_KEY] = window[TRACE_KEY] || [];
        window[TRACE_KEY].push(item);
    }

    // 站点自己的 cookie 加固层：把值写进一个"白名单" cookie（ord_guard）。
    // 官方 hook 会把这个描述符当成真实站点行为，在自己的 setter 里调用它。
    function installSiteGuard() {
        if (window.__siteGuardInstalled) {
            return;
        }
        Object.defineProperty(document, 'cookie', {
            configurable: true,
            get: function () {
                return document.cookie;
            },
            set: function (value) {
                var text = String(value);
                appendTrace('guard-set:' + text);
                // 只放行 ord_guard 的写入，其余交给原生访问器（这里通过缓存的原生 setter）
                var nativeDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
                nativeDesc.set.call(document, text);
            }
        });
        window.__siteGuardInstalled = true;
    }

    // 提前缓存原生 setter：不论 document 上被谁装了什么，这个都能写进去
    function getNativeSetter() {
        if (!window.__nativeSet) {
            window.__nativeSet = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie').set;
        }
        return window.__nativeSet;
    }

    function submit() {
        var orderId = document.getElementById('orderId').value || 'SN-UNKNOWN';
        installSiteGuard();

        // 第一步：看起来是加固层自己的写入（hook 会经由 reconcile 看到这一次）
        document.cookie = 'ord_guard=armed; Path=/';
        appendTrace('guard-write');

        // 第二步：真正决定会话的写入，直接走缓存的原生 setter（hook 看不到）
        getNativeSetter().call(document, ORDER_COOKIE + '=' + orderId + '; Path=/');
        appendTrace('native-write:' + ORDER_COOKIE);

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.submit = {
            cookie: document.cookie,
            trace: window[TRACE_KEY] || [],
            orderId: orderId
        };

        var status = document.getElementById('status');
        status.textContent = '订单已提交：' + orderId + '。看 Console：只有一次 hook 事件，但实际写了两枚 cookie。';
        status.className = 'case-status ok';
        document.getElementById('hookView').textContent = '（预期：hook 只打印 ord_guard 的写入）';

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 100);
    }

    document.getElementById('submitBtn').addEventListener('click', submit);
})();
