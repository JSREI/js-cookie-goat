/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：观察 hook 包装层对"非字符串"值的处理是否与原生一致。
 *
 * 浏览器原生 document.cookie 的 setter 会先把值 ToString：
 *   document.cookie = 123        -> "123"（写成 cookie 名 123）
 *   document.cookie = {…}        -> 调用 toString
 * 官方 hook 会把值直接交给 parseSetCookie，内部调用 value.split(';')，
 * 非字符串会抛 TypeError，而且异常发生在真正写入之前——cookie 根本没写进去。
 *
 * 非法百分号（a%2）则在 hook 的 decodeURIComponent 处抛 URIError，同样写不进去。
 *
 * 这些都不是"看不到"，而是"把站点搞崩"——比盲区更危险，因为业务会中断。
 * 页面把异常捕获后记录进 window.__goatSteps，方便观察与验收。
 */

(function () {
    var NAME = 'nsc_value';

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


    function run() {
        // 每个场景都跑在全新上下文里，不需要预先清理；也避免"清理写入"本身产生事件。
        var key = scenarioKey();
        var written;
        var errorMessage = null;
        try {
            if (key === '') {
                document.cookie = NAME + '=plain-string; Path=/';
                written = 'plain-string';
            } else if (key === '2') {
                // 原生会把它变成 "123" 并写入；hook 会在 split 处抛 TypeError
                document.cookie = 123;
                written = '123（数字）';
            } else if (key === '3') {
                // 原生调用 toString 得到 "obj-value"；hook 同样会在 split 处抛错
                document.cookie = { toString: function () { return NAME + '=obj-value; Path=/'; } };
                written = 'obj-value（对象）';
            } else if (key === '4') {
                // 原生会原样保存含 %2 的值；hook 的 decodeURIComponent 会抛 URIError
                document.cookie = NAME + '=pct%2; Path=/';
                written = 'pct%2（非法编码）';
            }
        } catch (error) {
            errorMessage = error.name + ': ' + error.message;
        }

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.run = {
            cookie: document.cookie,
            written: written,
            error: errorMessage
        };

        var status = document.getElementById('status');
        status.textContent = errorMessage
            ? '发生了异常：' + errorMessage
            : '写入完成：' + written;
        status.className = 'case-status ' + (errorMessage ? 'err' : 'ok');
        document.getElementById('hookView').textContent = errorMessage || '（无异常）';

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 100);
    }

    document.getElementById('runBtn').addEventListener('click', run);

    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 25);
    }
})();
