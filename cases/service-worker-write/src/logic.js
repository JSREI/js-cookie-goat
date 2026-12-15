/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：写入发生在 Service Worker 的 context 里，而 hook 装在 window 的 realm 里。
 *
 * 结构：
 *  - 页面注册 /cases/service-worker-write/service-worker-write-sw.js；
 *  - SW 在 activate 时用 cookieStore.set('sw_cookie', ...) 写入，并向客户端回报；
 *  - 页面收到回报后读 document.cookie —— 这枚 cookie 已经存在，但页面从未赋值过它。
 *
 * 这演示了 hook 的第三种边界：连 document 都没有的环境，怎么"看见"？
 * 能做的只有两件事：抓 Service Worker 的注册与消息，或对比 cookie 快照的差异。
 */

(function () {
    var SW_PATH = 'service-worker-write-sw.js';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function swUrl() {
        // 构建后 extra/ 下的文件被复制到用例目录，URL 与用例 HTML 同级
        return SW_PATH;
    }

    function start() {
        var status = document.getElementById('status');
        if (!('serviceWorker' in navigator)) {
            status.textContent = '当前浏览器不支持 Service Worker';
            status.className = 'case-status err';
            record('unsupported');
            return;
        }

        navigator.serviceWorker.addEventListener('message', function (event) {
            var data = event.data || {};
            if (data.type === 'sw-report') {
                window.__goatSteps = window.__goatSteps || {};
                window.__goatSteps.worker = {
                    report: data.report,
                    cookieAfter: document.cookie
                };
                document.getElementById('workerView').textContent = JSON.stringify(data.report);
                document.getElementById('cookieView').textContent = document.cookie || '（空）';
                status.textContent = '后台已写入 sw_cookie，页面可见';
                status.className = 'case-status ok';
            }
            if (data.type === 'sw-ping-reply') {
                window.__goatSteps = window.__goatSteps || {};
                window.__goatSteps.ping = data.reply;
                document.getElementById('workerView').textContent = '后台 getAll：' + JSON.stringify(data.reply);
            }
        });

        navigator.serviceWorker.register(swUrl(), {scope: './'}).then(function () {
            return navigator.serviceWorker.ready;
        }).then(function (registration) {
            record('registered', {active: !!registration.active});
            setTimeout(function () {
                if (registration.active) {
                    registration.active.postMessage('ping');
                }
            }, 200);
        }).catch(function (error) {
            status.textContent = '注册失败：' + error.message;
            status.className = 'case-status err';
            record('register-error', error.message);
        });

        record('run');
    }

    function ping() {
        navigator.serviceWorker.ready.then(function (registration) {
            if (registration.active) {
                registration.active.postMessage('ping');
            }
        });
    }

    document.getElementById('runBtn').addEventListener('click', start);
    document.getElementById('pingBtn').addEventListener('click', ping);

    // 打开页面即注册，模拟"后台同步"自动启动（验收脚本无需再点击）
    start();
})();
