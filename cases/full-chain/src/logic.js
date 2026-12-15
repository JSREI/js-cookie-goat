/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 综合挑战：把前几站的能力串起来。
 *
 * 登录：
 *   - fd_uid      普通写入（hook 可见）
 *   - fd_sig      签名，普通写入（hook 可见）
 *   - fd_session  真正的会话 token，用提前缓存的原生 setter（hook 盲区）
 *
 * 拉取数据：
 *   - 读取 document.cookie 拼 X-Cookie 头，发往 /api/echo
 *
 * 退出：
 *   - 用 Max-Age=0 删除三枚 cookie（hook 会把它们记成 update）
 */

(function () {
    var COOKIE_KEYS = ['fc_uid', 'fc_sig', 'fc_session'];

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function readAll() {
        var map = {};
        var items = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < items.length; i++) {
            var pair = items[i].trim();
            var eq = pair.indexOf('=');
            if (eq !== -1) {
                map[pair.substring(0, eq)] = pair.substring(eq + 1);
            }
        }
        return map;
    }

    function nativeSetter() {
        if (!window.__fcNativeSet) {
            window.__fcNativeSet = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie').set;
        }
        return window.__fcNativeSet;
    }

    function sign(seed) {
        // 简单的非加密签名，只为让 cookie 长得像真实业务
        var out = '';
        for (var i = 0; i < String(seed).length; i++) {
            out += (String(seed).charCodeAt(i) * 7 % 97).toString(36);
        }
        return out;
    }

    function login() {
        var uid = 'u_' + Math.floor(Math.random() * 1e6);
        document.cookie = 'fc_uid=' + uid + '; Path=/';
        document.cookie = 'fc_sig=' + sign(uid) + '; Path=/';
        // 关键点：正式会话 token 走缓存的原生 setter，hook 看不到这一笔
        nativeSetter().call(document, 'fc_session=sess_' + sign(uid + 's') + '; Path=/');
        record('login', {uid: uid, cookie: document.cookie});
        document.getElementById('status').textContent = '已登录：' + uid;
        document.getElementById('status').className = 'case-status ok';
    }

    function fetchData() {
        var map = readAll();
        var header = Object.keys(map).sort().map(function (k) { return k + '=' + map[k]; }).join('; ');
        fetch('/api/echo', {
            cache: 'no-store',
            headers: {'X-Cookie': header}
        }).then(function (response) {
            return response.json();
        }).then(function (payload) {
            record('fetch', {header: header, echo: payload.cookie});
            document.getElementById('echoView').textContent = '请求头：' + header + '\n服务端 Cookie：' + payload.cookie;
        }).catch(function () {
            // 静态托管（GitHub Pages）没有 /api/echo：用构建时的镜像数据展示“服务端会收到什么”
            var tags = window.__cookieGoatTags || {};
            var mirrored = tags.tagEchoCookies || {};
            var lines = [];
            for (var key in mirrored) {
                if (Object.prototype.hasOwnProperty.call(mirrored, key)) {
                    lines.push(key + '=' + mirrored[key]);
                }
            }
            var mirrorCookie = lines.join('; ');
            record('fetch', {header: header, echo: mirrorCookie, source: 'mirror'});
            document.getElementById('echoView').textContent =
                '请求头：' + header + '\n静态托管模式下的服务端镜像 Cookie：' + mirrorCookie +
                '（页面自己拼的 X-Cookie 头仍然发不出去，这里只是静态说明）';
        });
    }

    function logout() {
        for (var i = 0; i < COOKIE_KEYS.length; i++) {
            document.cookie = COOKIE_KEYS[i] + '=; Max-Age=0; Path=/';
        }
        record('logout', {cookie: document.cookie});
        document.getElementById('status').textContent = '已退出登录';
        document.getElementById('status').className = 'case-status ok';
    }

    function syncView() {
        document.getElementById('cookieView').textContent = document.cookie || '（空）';
    }

    document.getElementById('loginBtn').addEventListener('click', function () {
        login();
        syncView();
    });
    document.getElementById('fetchBtn').addEventListener('click', fetchData);
    document.getElementById('logoutBtn').addEventListener('click', function () {
        logout();
        syncView();
    });
    document.getElementById('echoBtn').addEventListener('click', fetchData);

    record('init');
})();
