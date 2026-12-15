/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：展示「hook 打印 add」与「浏览器真的存下 cookie」是两回事。
 * hook 只解析赋值字符串，不做任何属性合法性 / 域名 / 路径校验，所以：
 *   - 带 __Host- / __Secure- 前缀但不满足约束的写，浏览器拒收，hook 照样 add；
 *   - Domain 指向兄弟域（example.com）的写，浏览器拒收，hook 照样 add；
 *   - Path=/sub 的写从当前路径读不到，hook 照样 add。
 *
 * 场景（?steps=）：
 *   01  __Host-x=1; Path=/                                  浏览器拒收（缺 Secure）
 *   02  __Host-y=1; Secure; Path=/                           本机 http 下单次上下文的 cookie 仍被拒收
 *   03  __Secure-z=1; Path=/                                 浏览器拒收（缺 Secure）
 *   04  af_domain=1; Domain=example.com; Path=/              兄弟域，拒收
 *   05  af_root=1; Path=/ 与 af_sub=1; Path=/sub              后者当前路径不可见
 */

(function () {
    var SCENARIOS = {
        '01': 'hostMissingSecure',
        '02': 'hostSecureOnHttp',
        '03': 'securePrefixNoSecure',
        '04': 'siblingDomain',
        '05': 'pathScoping'
    };

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        var steps = params.get('steps') || '';
        return SCENARIOS.hasOwnProperty(steps) ? SCENARIOS[steps] : 'hostMissingSecure';
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        var item = extra || {};
        item.cookie = document.cookie;
        window.__goatSteps[step] = item;
    }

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

    // 直接赋值，让 hook 有机会看到；浏览器收不收完全取决于属性
    function writeRaw(value) {
        document.cookie = value;
    }

    var status = document.getElementById('status');
    var cookieView = document.getElementById('cookieView');
    var conclusionView = document.getElementById('conclusionView');
    var preview = document.getElementById('preview');

    function run() {
        var scenario = selectedScenario();
        var wrote = '（无）';
        var conclusion = '';

        try {
            if (scenario === 'hostMissingSecure') {
                wrote = '__Host-x=1; Path=/';
                writeRaw(wrote);
                conclusion = '__Host- 前缀要求同时具备 Secure 与 Path=/，这里缺 Secure → 浏览器拒收；hook 仍打印 add（误报）。';
            } else if (scenario === 'hostSecureOnHttp') {
                wrote = '__Host-y=1; Secure; Path=/';
                writeRaw(wrote);
                record('hostSecure', {secureContext: window.isSecureContext});
                conclusion = '即便带上了 Secure 与 Path=/，在本机 http://' + location.hostname + ' 上这次写入仍被拒收（isSecureContext=' + window.isSecureContext + '）；hook 仍打印 add。';
            } else if (scenario === 'securePrefixNoSecure') {
                wrote = '__Secure-z=1; Path=/';
                writeRaw(wrote);
                conclusion = '__Secure- 前缀要求 Secure，这里没有 → 浏览器拒收；hook 仍打印 add。';
            } else if (scenario === 'siblingDomain') {
                wrote = 'af_domain=1; Domain=example.com; Path=/';
                writeRaw(wrote);
                conclusion = 'Domain=example.com 与当前主机 ' + location.hostname + ' 不同域 → 浏览器拒收；hook 仍打印 add。';
            } else if (scenario === 'pathScoping') {
                wrote = 'af_root=1; Path=/ 与 af_sub=1; Path=/sub';
                writeRaw('af_root=1; Path=/');
                writeRaw('af_sub=1; Path=/sub');
                var subValue = readCookie('af_sub');
                record('path', {subValue: subValue, currentPath: location.pathname});
                conclusion = 'af_root 的 Path=/ 覆盖当前路径，可见；af_sub 的 Path=/sub 不覆盖当前路径 ' + location.pathname + '，document.cookie 读不到（但它确实写入了，只是作用于 /sub 之下）。hook 两个都打印 add。';
            }
            status.textContent = '已执行：' + wrote;
            status.className = 'case-status ok';
        } catch (error) {
            status.textContent = '执行出错：' + (error && error.message);
            status.className = 'case-status err';
            conclusion = '抛出了异常：' + (error && error.name) + ': ' + (error && error.message);
            record('error', {thrown: (error && error.name) + ': ' + (error && error.message)});
        }

        setTimeout(function () {
            var cookie = document.cookie;
            cookieView.textContent = cookie || '（空）';
            var expected = scenario === 'pathScoping' ? 'af_root=1' : '';
            var matches = cookie.indexOf(expected) !== -1;
            conclusionView.textContent = (matches ? '浏览器保存：是。' : '浏览器保存：否（cookie 不存在）。')
                + ' ' + conclusion;
            preview.textContent = 'Cookie 实际内容: ' + (cookie || '（空）');
        }, 80);
    }

    document.getElementById('runBtn').addEventListener('click', run);

    // 带 ?steps= 打开时自动执行一次
    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 30);
    } else {
        record('init', {});
    }
})();
