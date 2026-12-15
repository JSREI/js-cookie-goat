/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：对比两种删除 cookie 的写法在 hook 里留下的痕迹。
 *  - expires=Thu, 01 Jan 1970 ...   hook 会给 delete 事件；
 *  - Max-Age=0                      hook 只比较 expires，于是把它当成 update（value 变空）。
 * 浏览器对这二者的效果完全一样：cookie 都被删除。
 *
 * 「退出登录」按钮用的是 Max-Age=0，这是现代框架（axios 封装、js-cookie 默认行为）里更常见的写法。
 */

(function () {
    var SESSION = 'session_sid';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            found: document.cookie.indexOf(SESSION + '=') !== -1,
            extra: extra || null,
        };
    }

    function seed() {
        // 先确保 cookie 存在，否则删除操作没有可对比的起点
        document.cookie = SESSION + '=live-session-01; Path=/';
    }

    function logoutByMaxAge() {
        document.cookie = SESSION + '=; Max-Age=0; Path=/';
        record('max-age');
    }

    function logoutByExpires() {
        document.cookie = SESSION + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/';
        record('expires');
    }

    var status = document.getElementById('status');
    document.getElementById('logoutBtn').addEventListener('click', function () {
        seed();
        logoutByMaxAge();
        var gone = document.cookie.indexOf(SESSION + '=') === -1;
        status.textContent = gone
            ? '已退出：session_sid 已从浏览器删除（Max-Age=0）。再去 Console 看看 hook 是怎么记这次操作的。'
            : '会话未删除，请检查浏览器支持情况';
        status.className = 'case-status ' + (gone ? 'ok' : 'err');
        record('ui-logout');
    });

    var batchStatus = document.getElementById('batchStatus');
    var buttons = document.querySelectorAll('[data-batch]');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener('click', function () {
            var kind = this.getAttribute('data-batch');
            seed();
            if (kind === 'max-age') {
                logoutByMaxAge();
                batchStatus.textContent = '已用 Max-Age=0 删除 session_sid';
            } else {
                logoutByExpires();
                batchStatus.textContent = '已用 expires=1970 删除 session_sid';
            }
        });
    }

    record('init');
})();
