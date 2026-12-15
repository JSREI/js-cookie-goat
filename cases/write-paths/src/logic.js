/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：把"写 cookie"的多种路径摆出来，逐个检验 hook 的覆盖盲区。
 *
 * 场景（?steps=）：
 *   (默认) 每个 cookie 都用普通 document.cookie 赋值；
 *   02     提前缓存 Document.prototype 的原生 setter，之后直接调用它；
 *   03     先 delete document.cookie（把 hook 的 accessor 摘掉），再赋值；
 *   04     Reflect.defineProperty(document, 'cookie', {...}) 自定义 getter/setter；
 *   05     document.__defineSetter__('cookie', fn) 旧式访问器；
 *   06     父窗口对同源 iframe 的 document 定义 cookie 访问器，再赋值；
 *   07     Cookie Store API：cookieStore.set(...)。
 *
 * 每个场景都写入 wp_a / wp_b / pra_* 等不同名字，便于在 cookie 列表里对照。
 * 所有写入都只影响本用例自己的 cookie（wp_ 前缀），不会污染其它页面。
 */

(function () {
    var SCENARIOS = {
        '': 'plain',
        '01': 'plain',
        '02': 'nativeSetter',
        '03': 'deleteHook',
        '04': 'reflectDefine',
        '05': 'legacySetter',
        '06': 'iframeParent',
        '07': 'cookieStore'
    };

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        var steps = params.get('steps') || '';
        return SCENARIOS.hasOwnProperty(steps) ? SCENARIOS[steps] : 'plain';
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = {
            scenario: selectedScenario(),
            cookie: document.cookie,
            extra: extra || null
        };
    }

    function setPlain(name, value) {
        document.cookie = name + '=' + value + '; Path=/';
    }

    function setNativeSetter(name, value) {
        // 关键点：原生 setter 被提前缓存，hook 之后的替换完全无效
        if (!window.__nativeCookieSetter) {
            window.__nativeCookieSetter = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie').set;
        }
        window.__nativeCookieSetter.call(document, name + '=' + value + '; Path=/');
    }

    function setAfterDeleteHook(name, value) {
        // 关键点：hook 把 accessor 装在 document 自己身上，delete 后原生原型访问器重新生效
        delete document.cookie;
        document.cookie = name + '=' + value + '; Path=/';
    }

    function setReflectDefine(name, value) {
        // 关键点：hook 只代理 Object.defineProperty，不看 Reflect.defineProperty
        if (!window.__reflectInstalled) {
            // 关键点：必须直接用原生原型访问器，不能去读 hook 装在自己身上的 getter，
            // 否则读一次就等于把 hook 重新装回去（这正是真实战斗中容易踩的坑）。
            var nativeProto = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
            Reflect.defineProperty(document, 'cookie', {
                configurable: true,
                get: function () {
                    return nativeProto.get.call(document);
                },
                set: function (v) {
                    nativeProto.set.call(document, v);
                }
            });
            window.__reflectInstalled = true;
        }
        document.cookie = name + '=' + value + '; Path=/';
    }

    function setLegacySetter(name, value) {
        // 关键点：__defineSetter__ 最终走的是 Object.defineProperty，但 hook 的代理
        // 只对 document.cookie + 我们自己标记过的 defineProperty 调用放行，这里会被 hook 吞掉
        document.__defineSetter__('cookie', function (v) {
            var native = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
            native.set.call(document, v);
        });
        document.cookie = name + '=' + value + '; Path=/';
    }

    function setInIframeFromParent(name, value) {
        var frame = document.getElementById('childFrame');
        var childDoc = frame.contentWindow.document;
        Object.defineProperty(childDoc, 'cookie', {
            configurable: true,
            get: function () {
                return '';
            },
            set: function (v) {
                // 父窗口直接给子文档定义访问器，父子两个 realm 的 hook 都看不到
                window.__childSetterArg = String(v);
            }
        });
        childDoc.cookie = name + '=' + value + '; Path=/';
        record('iframe-parent');
    }

    function setViaCookieStore(name, value) {
        if (!window.cookieStore || typeof window.cookieStore.set !== 'function') {
            record('cookie-store-unsupported');
            return;
        }
        window.cookieStore.set(name, value).then(function () {
            record('cookie-store-done');
        }, function (error) {
            record('cookie-store-error', String(error && error.message));
        });
    }

    function run() {
        var scenario = selectedScenario();
        var status = document.getElementById('status');
        var tag = 'wp_' + scenario;

        // 每次执行前清掉上一次的 wp_* / mix_* 痕迹，保证可重复
        var current = document.cookie.split(';');
        for (var i = 0; i < current.length; i++) {
            var name = current[i].trim().split('=')[0];
            if (name.indexOf('wp_') === 0 || name.indexOf('mix_') === 0) {
                document.cookie = name + '=; Max-Age=0; Path=/';
            }
        }

        try {
            if (scenario === 'plain') {
                setPlain('wp_plain_a', '1');
                setPlain('wp_plain_b', '2');
            } else if (scenario === 'nativeSetter') {
                setNativeSetter('wp_native_a', '1');
                setNativeSetter('wp_native_b', '2');
            } else if (scenario === 'deleteHook') {
                setAfterDeleteHook('wp_delete_a', '1');
                setAfterDeleteHook('wp_delete_b', '2');
            } else if (scenario === 'reflectDefine') {
                setReflectDefine('wp_reflect_a', '1');
            } else if (scenario === 'legacySetter') {
                setLegacySetter('wp_legacy_a', '1');
            } else if (scenario === 'iframeParent') {
                setInIframeFromParent('wp_iframe_a', '1');
            } else if (scenario === 'cookieStore') {
                setViaCookieStore('wp_cs_a', '1');
            }
            status.textContent = '已执行场景：' + scenario + '（Cookie 名前缀 ' + tag + '_*）';
            status.className = 'case-status ok';
        } catch (error) {
            status.textContent = '执行出错：' + error.message;
            status.className = 'case-status err';
            record('error', error.message);
        }

        setTimeout(function () {
            document.getElementById('cookieView').textContent = document.cookie || '（空）';
            record('final');
        }, 120);
    }

    document.getElementById('runBtn').addEventListener('click', run);

    // 若 URL 带 steps 参数，加载完成后自动执行一次，方便验证脚本与真人对比
    if (selectedScenario() !== 'plain' || new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 30);
    } else {
        record('init');
    }
})();
