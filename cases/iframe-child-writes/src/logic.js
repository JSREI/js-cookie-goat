/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：演示"写入发生在子 frame 里"的常见结构，以及父页面视角的盲点。
 *
 * 结构：
 *  - 父页面把一个 srcdoc iframe 插进 DOM，并把 cookie 名与值通过消息传进去；
 *  - iframe 内部用自己的 document.cookie 写入（与父页面同源，因为 srcdoc 继承父源）；
 *  - 结果会回到父页面显示。
 *
 * 观察点：
 *  - iframe 是一次独立的脚本执行环境：hook 若在每个 realm 各装一份，事件会打印在子 frame 的
 *    Console 上下文中；只看父页面 Console 容易漏掉；
 *  - 因此本用例的价值是"同一个页面里，写入到底发生在哪个 realm"。
 */

(function () {
    var FRAME_COOKIE = 'ifc_token';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null,
            frames: window.frames ? window.frames.length : 0
        };
    }

    function createFrame() {
        var old = document.getElementById('cookieChild');
        if (old) {
            old.parentNode.removeChild(old);
        }
        var frame = document.createElement('iframe');
        frame.id = 'cookieChild';
        frame.style.width = '100%';
        frame.style.height = '90px';
        frame.style.border = '1px solid #d5dde8';
        // srcdoc 继承父页面的源：子 frame 与父页面同源，写的是同一份 cookie
        frame.srcdoc = '<div id="child-status" style="font:12px sans-serif;color:#68788c;">子 frame 尚未收到消息</div>' +
            '<script>' +
            'window.addEventListener("message", function (event) {' +
            '  var data = event.data || {};' +
            '  if (data.type !== "write-cookie") { return; }' +
            '  document.cookie = data.name + "=" + data.value + "; Path=/";' +
            '  var status = document.getElementById("child-status");' +
            '  status.textContent = "子 frame 已写入 " + data.name + "=" + data.value;' +
            '  parent.postMessage({type: "cookie-written", name: data.name, cookie: document.cookie}, "*");' +
            '});' +
            '</' + 'script>';
        document.getElementById('frameHost').appendChild(frame);
        return frame;
    }

    var childCookie = null;

    function run() {
        var frame = createFrame();
        var value = 'child-' + Date.now().toString(36);
        setTimeout(function () {
            frame.contentWindow.postMessage({type: 'write-cookie', name: FRAME_COOKIE, value: value}, '*');
        }, 30);

        window.addEventListener('message', function onMessage(event) {
            if (event.source !== frame.contentWindow) {
                return;
            }
            if (!event.data || event.data.type !== 'cookie-written') {
                return;
            }
            childCookie = event.data.cookie;
            window.__goatSteps = window.__goatSteps || {};
            window.__goatSteps.frame = {
                childCookie: childCookie,
                name: event.data.name
            };
            document.getElementById('parentView').textContent = '子 frame 回传：' + childCookie;
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
        });

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
        }, 400);

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.run = {
            cookie: document.cookie,
            value: value
        };

        var status = document.getElementById('status');
        status.textContent = '已运行组件；写入发生在子 frame 内';
        status.className = 'case-status ok';
    }

    document.getElementById('runBtn').addEventListener('click', run);
})();
