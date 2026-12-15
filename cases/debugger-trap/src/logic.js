/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：演示"不靠 debugger、只靠时间差 + 访问器特征"的反调试，让 hook 的使用者意识到：
 * 打开 DevTools 并在断点停下时，站点会改变行为——cookie 干脆不写。
 *
 * 检测手段（都是真实站点用过的）：
 *   1. 时间差：两次 Date.now() 之间夹一个耗时的同步操作（这里用密集计算模拟断点停顿带来的膨胀）；
 *   2. 访问器特征：document 自身上出现 cookie 访问器（原生没有），高度可疑；
 *   3. 如果判定"被调试"，就静默跳过会话 token 的写入（业务会表现为登录后没有 token）。
 *
 * 之所以不写 debugger 语句：带了断点的话打开 DevTools 会真的停住，页面就演示不下去了；
 * 时间差 + 特征检测更适合作为靶场，而且同样真实。
 *
 * window.__goatSteps.probe 记录检测结论，供验收与页面显示。
 */

(function () {
    var SESSION = 'dt_session';

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function timingProbe() {
        // 一次刻意跑得久的同步计算（真实站点常用 while 空转 / 大循环）
        var start = Date.now();
        var acc = 0;
        for (var i = 0; i < 800000; i++) {
            acc += (i * 37) % 53;
        }
        var elapsed = Date.now() - start;
        return {elapsed: elapsed, suspicious: elapsed > 50, acc: acc};
    }

    function descriptorProbe() {
        var own = Object.getOwnPropertyDescriptor(document, 'cookie');
        return {
            ownAccessor: !!own && typeof own.get === 'function',
            ownSetter: !!own && typeof own.set === 'function'
        };
    }

    function runLogin() {
        var timing = timingProbe();
        var descriptor = descriptorProbe();
        // 只用"自有访问器"作判定：这条路既能识别官方 hook，也不会因为浏览器本身的
        // 时间抖动误判（发布环境里时间差检测会误伤真实用户，这是站点常见的翻车点）。
        var hooked = descriptor.ownAccessor || descriptor.ownSetter;
        var verdict = {
            timingElapsed: timing.elapsed,
            timingSuspicious: timing.suspicious,
            ownAccessor: descriptor.ownAccessor,
            ownSetter: descriptor.ownSetter,
            hooked: hooked,
            blocked: hooked
        };

        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.probe = verdict;
        window.__goatSteps.loginBlocked = verdict.blocked;

        if (hooked) {
            // 判定被调试：静默跳过会话 token，业务表现为"登录成功但没有登录态"
            record('login-skipped');
            document.getElementById('status').textContent = '登录完成，但会话 token 未下发（风控静默阻断）';
            document.getElementById('status').className = 'case-status err';
        } else {
            document.cookie = SESSION + '=sess_' + Date.now().toString(36) + '; Path=/';
            record('login');
            document.getElementById('status').textContent = '登录成功：' + SESSION + ' 已写入';
            document.getElementById('status').className = 'case-status ok';
        }
        document.getElementById('probeView').textContent = JSON.stringify(verdict);
        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 80);
    }

    document.getElementById('loginBtn').addEventListener('click', runLogin);
})();
