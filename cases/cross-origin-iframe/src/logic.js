/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：跨站 iframe（third-party）里写 cookie，是一个"hook 打印了、但浏览器丢了"的经典误报。
 *
 * 结构：
 *  - 父页面从 127.0.0.1 访问，iframe 指向 127.0.0.2（不同主机名 ⇒ 跨站）；
 *  - 子 frame 执行 document.cookie = 'xo_child=...'，并从自己的视角读回 document.cookie；
 *  - 浏览器在跨站上下文中会丢弃（partitioned / 第三方）这枚 cookie：
 *      子 frame 读回为空、父页面 cookie 列表里没有、直接新标签页打开 127.0.0.2 却存在。
 *
 * 这就是 hook 的"假阳性"：日志有 add，cookie 却没落地。
 * 子 frame 地址由父页面按当前页面协议/端口拼出来，保证本地 server 换端口也能工作。
 */

(function () {
    var COOKIE = 'xo_child';

    function childOrigin() {
        // 与父页面同端口，但换成 127.0.0.2 —— 不同主机名即不同 site
        return window.location.protocol + '//127.0.0.2:' + window.location.port;
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    var timer = null;
    var reportReceived = false;

    function run() {
        reportReceived = false;
        var old = document.getElementById('cookieChild');
        if (old) {
            old.parentNode.removeChild(old);
        }
        var frame = document.createElement('iframe');
        frame.id = 'cookieChild';
        frame.style.width = '100%';
        frame.style.height = '90px';
        frame.style.border = '1px solid #d5dde8';
        frame.src = childOrigin() + '/cases/cross-origin-iframe/cross-origin-iframe-child.html';
        frame.onerror = function () {
            if (timer) {
                clearTimeout(timer);
            }
            window.__goatSteps = window.__goatSteps || {};
            window.__goatSteps.staticMode = {
                why: '127.0.0.2 不在静态托管上，第三方 iframe 无法加载',
                expected: '本地运行时会看到：hook 打印 add xo_child，但顶层与子 frame 都读不回这枚 cookie'
            };
            document.getElementById('childView').textContent =
                '静态托管模式：第三方 iframe 无法加载。本地运行 server/server.js 后可复现「hook 打了 add、浏览器却丢弃第三方 cookie」。';
            document.getElementById('status').textContent = '第三方 iframe 未加载（静态托管限制）';
            document.getElementById('status').className = 'case-status err';
        };
        document.getElementById('frameHost').appendChild(frame);

        // GitHub Pages 上 127.0.0.2 不可达（不同 host 的静态站点不存在），
        // 用超时兜底给出明确说明，而不是让页面永远停在"尚未运行"。
        timer = setTimeout(function () {
            if (reportReceived) {
                return;
            }
            window.__goatSteps = window.__goatSteps || {};
            window.__goatSteps.staticMode = {
                why: '127.0.0.2 不在静态托管上（站点只部署在 jsrei.github.io 一个 host）',
                expected: '本地运行 node server/server.js 时会看到：hook 打印 add xo_child，但顶层与子 frame 都读不回这枚 cookie'
            };
            document.getElementById('childView').textContent =
                '静态托管模式：第三方 iframe 未加载。本地运行 server/server.js 后可复现「hook 打了 add、浏览器却丢弃第三方 cookie」。';
            document.getElementById('status').textContent = '第三方 iframe 未加载（静态托管限制）';
            document.getElementById('status').className = 'case-status err';
        }, 2500);

        window.addEventListener('message', function onMessage(event) {
            var fromChild = false;
            try {
                fromChild = event.source === frame.contentWindow;
            } catch (e) {
                fromChild = false;
            }
            if (!fromChild) {
                return;
            }
            if (!event.data || event.data.type !== 'xo-report') {
                return;
            }
            reportReceived = true;
            if (timer) {
                clearTimeout(timer);
            }
            window.__goatSteps = window.__goatSteps || {};
            window.__goatSteps.child = {
                readBack: event.data.after,
                attempt: event.data.attempt
            };
            document.getElementById('childView').textContent = '子 frame 尝试写入后读回：' +
                (event.data.after ? event.data.after : '（空）') +
                '；写入调用是否抛错：' + event.data.attempt;
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
        });

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
        }, 500);

        var status = document.getElementById('status');
        status.textContent = '已运行跨站组件：子 frame 内执行了写入';
        status.className = 'case-status ok';
        record('run');
    }

    document.getElementById('runBtn').addEventListener('click', run);
})();
