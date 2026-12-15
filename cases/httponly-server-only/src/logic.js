/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：证明 HttpOnly cookie 只有服务端看得见。
 *
 * 前提：进入本页前先访问 /api/set-cookie?token=...，服务端会下发：
 *   - srv_session：带 HttpOnly，脚本（document.cookie / Cookie Store API）都读不到；
 *   - srv_visible：普通 cookie，脚本可见。
 *
 * 页面本身只做「读取 + 展示」，不写入任何 cookie，所以 hook 不应产生事件。
 *   - #echoBtn  请求 /api/echo，把服务端实际收到的 Cookie 头记进 window.__goatSteps.echo；
 *   - #storeBtn 用 Cookie Store API 列出全部 cookie，验证 srv_session 不在其中。
 */

(function () {
    // 静态托管（GitHub Pages）没有 /api/*：页面会先试真实接口，失败再读构建时生成的镜像说明。
    function tags() {
        return window.__cookieGoatTags || {};
    }

    function serverView() {
        return tags().tagEchoCookies || {};
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = extra || {};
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

    var status = document.getElementById('status');
    var cookieView = document.getElementById('cookieView');
    var storeView = document.getElementById('storeView');
    var echoView = document.getElementById('echoView');

    // 加载后立即把脚本能看到的 cookie 展示出来
    setTimeout(function () {
        cookieView.textContent = document.cookie || '（空）';
        record('visible', {
            cookie: document.cookie,
            hasVisible: readCookie('srv_visible') !== null,
            hasSession: readCookie('srv_session') !== null
        });
    }, 50);

    // 加载时先探测：有真实接口就说明本地 server 在跑；否则提示静态托管模式
    fetch('/api/status', {cache: 'no-store'}).then(function (response) {
        if (!response.ok) {
            throw new Error('not ok');
        }
        return response.json();
    }).then(function (payload) {
        record('mode', {mode: payload && payload.server ? 'server' : 'static'});
        echoView.textContent = '检测到本地服务端：请点击上方按钮，服务端会真实回显 Cookie。';
    }).catch(function () {
        record('mode', {mode: 'static'});
        echoView.textContent = '静态托管模式（无 /api/*）：下面的说明来自构建时生成的镜像数据，' +
            '它模拟服务端真实收到的 Cookie 头（含 HttpOnly 的 srv_session）。';
    });

    document.getElementById('echoBtn').addEventListener('click', function () {
        fetch('/api/echo', {cache: 'no-store'}).then(function (response) {
            if (!response.ok) {
                throw new Error('not ok');
            }
            return response.json();
        }).then(function (payload) {
            echoView.textContent = '服务端收到的 Cookie 头：' + (payload.cookie || '（空）');
            record('echo', {cookie: payload.cookie || '', source: 'server'});
            status.textContent = '服务端回显里能看到 srv_session（HttpOnly），而脚本侧看不到。';
            status.className = 'case-status ok';
        }).catch(function () {
            // 静态托管降级：用构建时镜像显示"服务端会看到什么"，并明确标注来源
            var mirrored = serverView();
            var name = mirrored.httpOnlyName || 'srv_session';
            var line = name + '=<HttpOnly，值为 token>; ' + (mirrored.visibleName || 'srv_visible') + '=' + (mirrored.visibleValue || 'yes');
            echoView.textContent = '静态托管模式：服务端会收到 ' + line + '（镜像数据，非真实请求）';
            record('echo', {cookie: line, source: 'mirror'});
            status.textContent = '静态托管下没有 /api/echo：上面是构建时镜像的服务端视角，' +
                'HttpOnly 的 ' + name + ' 只存在于真实 HTTP 响应里，页面脚本永远读不到。';
            status.className = 'case-status ok';
        });
    });

    document.getElementById('storeBtn').addEventListener('click', function () {
        if (!window.cookieStore) {
            storeView.textContent = '当前环境不支持 Cookie Store API';
            record('store', {unsupported: true});
            return;
        }
        window.cookieStore.getAll().then(function (cookies) {
            var names = cookies.map(function (cookie) {
                return cookie.name;
            });
            var hasSession = names.indexOf('srv_session') !== -1;
            var hasVisible = names.indexOf('srv_visible') !== -1;
            storeView.textContent = 'Cookie Store 可见：' + (names.join(', ') || '（空）');
            record('store', {names: names, hasSession: hasSession, hasVisible: hasVisible});
            status.textContent = hasSession
                ? '意外：Cookie Store 看到了 HttpOnly cookie！'
                : 'Cookie Store 也看不到 srv_session，只能看到 srv_visible。';
            status.className = 'case-status ok';
        }).catch(function (error) {
            storeView.textContent = 'Cookie Store 调用失败：' + error.message;
            record('store', {error: String(error && error.message)});
        });
    });
})();
