/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：用最朴素的方式展示 hook 的三种事件——add / update / delete。
 *  - shy_session 是本次要观察的 cookie；
 *  - 删除用经典的 `expires=1970` 写法，hook 能正确识别为 delete；
 *  - 每次操作后把 document.cookie 写进 window.__goatSteps，供页面显示与验收读取。
 *
 * 页面按钮：
 *  - #runBtn        一次性执行 写入 → 更新 → 删除
 *  - #addBtn / #updateBtn / #deleteBtn  手动分步
 */

(function () {
    var COOKIE_NAME = 'shy_session';

    function readCookie(name) {
        var items = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < items.length; i++) {
            var pair = items[i].trim();
            var equalIndex = pair.indexOf('=');
            if (equalIndex !== -1 && pair.substring(0, equalIndex) === name) {
                return pair.substring(equalIndex + 1);
            }
        }
        return null;
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            value: readCookie(COOKIE_NAME),
            cookie: document.cookie,
            extra: extra || null,
        };
    }

    function addCookie(token) {
        document.cookie = COOKIE_NAME + '=' + token + '; Path=/';
        record('add');
    }

    function updateCookie(token) {
        document.cookie = COOKIE_NAME + '=' + token + '; Path=/';
        record('update');
    }

    function deleteCookie() {
        document.cookie = COOKIE_NAME + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/';
        record('delete');
    }

    var status = document.getElementById('status');
    document.getElementById('runBtn').addEventListener('click', function () {
        addCookie('tok-first');
        updateCookie('tok-second');
        deleteCookie();
        status.textContent = '已执行完整流程：写入 token=tok-first → 更新 token=tok-second → 删除';
        status.className = 'case-status ok';
    });

    var manualStatus = document.getElementById('manualStatus');
    var input = document.getElementById('cookieValue');
    document.getElementById('addBtn').addEventListener('click', function () {
        addCookie(input.value || 'tok-empty');
        manualStatus.textContent = '已写入：' + COOKIE_NAME + '=' + (input.value || 'tok-empty');
    });
    document.getElementById('updateBtn').addEventListener('click', function () {
        updateCookie(input.value || 'tok-empty');
        manualStatus.textContent = '已更新：' + COOKIE_NAME + '=' + (input.value || 'tok-empty');
    });
    document.getElementById('deleteBtn').addEventListener('click', function () {
        deleteCookie();
        manualStatus.textContent = '已删除 ' + COOKIE_NAME;
    });

    record('init');
})();
