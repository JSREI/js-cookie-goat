/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：对比 Cookie Store API 与 document.cookie 两条写入通路在 hook 里的可见性。
 *
 * 场景（?steps=）：
 *   01  cookieStore.set('cs_store_a', 'alpha')            —— hook 盲区；
 *   02  document.cookie = 'cs_doc_evt=beta'                —— hook 可见；同时 cookieStore 的 change 事件也会收到；
 *   03  cookieStore.set 再 delete                          —— hook 全程无事件。
 *
 * hook 只代理 document.cookie 访问器，不认识 cookieStore；而浏览器的 change 事件
 * 对「cookieStore 写入」和「document.cookie 写入」都会派发，是另一条观测渠道。
 * 注意：Chrome 的 CookieChangeEvent 目前没有暴露 changeCause 属性，
 * 页面对此做能力检测并把 causeSupported 记为 false。
 */

(function () {
    var SCENARIOS = {
        '01': 'storeSet',
        '02': 'changeEvent',
        '03': 'storeDelete'
    };

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        var steps = params.get('steps') || '';
        return SCENARIOS.hasOwnProperty(steps) ? SCENARIOS[steps] : 'storeSet';
    }

    function record(step, extra) {
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps[step] = extra || {};
    }

    function clearOurCookies() {
        // 只清理本用例前缀的 cookie，保证场景可重复执行
        var current = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < current.length; i++) {
            var name = current[i].trim().split('=')[0];
            if (name.indexOf('cs_') === 0) {
                document.cookie = name + '=; Max-Age=0; Path=/';
            }
        }
    }

    var status = document.getElementById('status');
    var cookieView = document.getElementById('cookieView');
    var eventView = document.getElementById('eventView');
    var preview = document.getElementById('preview');

    function showFacts() {
        cookieView.textContent = document.cookie || '（空）';
        preview.textContent = 'document.cookie: ' + (document.cookie || '（空）');
    }

    function runStoreSet() {
        return window.cookieStore.set('cs_store_a', 'alpha').then(function () {
            return window.cookieStore.get('cs_store_a');
        }).then(function (cookie) {
            return window.cookieStore.getAll().then(function (all) {
                var names = all.map(function (item) {
                    return item.name;
                });
                record('storeSet', {
                    got: cookie ? {name: cookie.name, value: cookie.value} : null,
                    allNames: names
                });
                status.textContent = 'cookieStore.set 完成，get 读回 alpha；document.cookie 里也能看到它，但 hook 没有任何事件。';
                status.className = 'case-status ok';
                showFacts();
            });
        });
    }

    function runChangeEvent() {
        if (!window.cookieStore || typeof window.cookieStore.addEventListener !== 'function') {
            record('changeEvent', {unsupported: true, received: false});
            status.textContent = '当前环境不支持 cookieStore 的 change 事件';
            status.className = 'case-status err';
            return Promise.resolve();
        }
        return new Promise(function (resolve) {
            var settled = false;
            var timer = setTimeout(function () {
                if (settled) {
                    return;
                }
                settled = true;
                record('changeEvent', {received: false, timeout: true});
                status.textContent = '没有收到 change 事件';
                status.className = 'case-status err';
                resolve();
            }, 800);
            var listener = function (event) {
                var changed = (event.changed || [])[0];
                if (!changed) {
                    return;
                }
                settled = true;
                clearTimeout(timer);
                window.cookieStore.removeEventListener('change', listener);
                // Chrome 的 CookieChangeEvent 没有 changeCause，这里如实记录能力检测结果
                var causeSupported = 'changeCause' in event
                    || (event.changed && event.changed[0] && 'changeCause' in event.changed[0]);
                record('changeEvent', {
                    received: true,
                    name: changed.name,
                    value: changed.value,
                    causeSupported: causeSupported,
                    cause: causeSupported ? String((event.changed[0] && event.changed[0].changeCause) || event.changeCause) : null
                });
                eventView.textContent = 'change 事件：name=' + changed.name + ' value=' + changed.value
                    + '（changeCause ' + (causeSupported ? '可用' : '在此浏览器不可用') + '）';
                status.textContent = 'change 事件收到了 document.cookie 写入的 ' + changed.name + '=' + changed.value + '；hook 也打印了这一次 add。';
                status.className = 'case-status ok';
                resolve();
            };
            window.cookieStore.addEventListener('change', listener);
            // 关键点：用最普通的 document.cookie 赋值，让 hook 和 change 事件同时有机会看到
            document.cookie = 'cs_doc_evt=beta; Path=/';
        }).then(showFacts);
    }

    function runStoreDelete() {
        return window.cookieStore.set('cs_store_del', 'tmp').then(function () {
            return window.cookieStore.get('cs_store_del');
        }).then(function (before) {
            return window.cookieStore.delete('cs_store_del').then(function () {
                return window.cookieStore.get('cs_store_del');
            }).then(function (after) {
                return window.cookieStore.getAll().then(function (all) {
                    var names = all.map(function (item) {
                        return item.name;
                    });
                    record('storeDelete', {
                        before: before ? {name: before.name, value: before.value} : null,
                        afterGet: after ? 'present' : 'absent',
                        allNames: names.filter(function (name) {
                            return name.indexOf('cs_') === 0;
                        })
                    });
                    status.textContent = 'cookieStore.delete 后 get 返回 null、getAll 不再包含它；hook 全程无事件。';
                    status.className = 'case-status ok';
                    showFacts();
                });
            });
        });
    }

    function run() {
        clearOurCookies();
        var scenario = selectedScenario();
        var promise;
        if (!window.cookieStore) {
            record(scenario, {unsupported: true});
            status.textContent = '当前环境不支持 Cookie Store API（window.cookieStore 不存在）';
            status.className = 'case-status err';
            return;
        }
        if (scenario === 'changeEvent') {
            promise = runChangeEvent();
        } else if (scenario === 'storeDelete') {
            promise = runStoreDelete();
        } else {
            promise = runStoreSet();
        }
        promise.catch(function (error) {
            record('error', {thrown: (error && error.name) + ': ' + (error && error.message)});
            status.textContent = '执行出错：' + (error && error.name) + ': ' + (error && error.message);
            status.className = 'case-status err';
        });
    }

    document.getElementById('runBtn').addEventListener('click', run);

    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 30);
    } else {
        record('init', {});
    }
})();
