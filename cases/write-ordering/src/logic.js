/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：观察「同名 cookie 连续写入」时 hook 事件流与浏览器最终快照的差异。
 *
 * 场景（?steps=）：
 *   默认   对 wo_same 依次赋值：
 *            v1 / Path=/        → 当前快照里没有该名，hook 记 add
 *            v2 / Path=/sub     → 名字已存在，hook 记 update（浏览器不会保留 /sub 这份）
 *            v3 / Path=/; Domain=127.0.0.1 → 又是 update，且这是最终可见值
 *           hook 共 3 条事件，document.cookie 只剩 wo_same=v3。
 *   02     对 wo_del 先写 v-old，再用 Max-Age=0 删除，最后写 v-new：
 *            hook 的删除判定只看 expires，Max-Age 被忽略，于是「删除」被记成 update；
 *            随后名字已从快照里消失，重新写入被记成 add。
 *           hook 顺序为 add → update → add，最终 wo_del=v-new。
 *
 * 所有写入只使用 wo_ 前缀，不污染其它用例。
 */

(function () {
    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        return params.get('steps') || '';
    }

    function setCookie(raw) {
        document.cookie = raw;
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.sequence = window.__goatSteps.sequence || {writeOrder: []};
        window.__goatSteps.sequence.writeOrder.push(raw);
    }

    function run() {
        var scenario = selectedScenario();
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.sequence = {writeOrder: []};

        if (scenario === '02') {
            // 先有旧值，再删除，再重新写入
            setCookie('wo_del=v-old; Path=/');
            setCookie('wo_del=; Max-Age=0; Path=/');
            setCookie('wo_del=v-new; Path=/');
        } else {
            // 同一个名字，不同的 Path；最后一次带 Domain
            setCookie('wo_same=v1; Path=/');
            setCookie('wo_same=v2; Path=/sub');
            setCookie('wo_same=v3; Path=/; Domain=127.0.0.1');
        }

        window.__goatSteps.run = {
            scenario: scenario,
            writeOrder: window.__goatSteps.sequence.writeOrder,
            cookie: document.cookie
        };

        document.getElementById('orderView').innerHTML =
            window.__goatSteps.sequence.writeOrder.map(function (raw) {
                return '<div><code>' + raw.replace(/</g, '&lt;') + '</code></div>';
            }).join('');
        document.getElementById('cookieView').textContent = document.cookie || '（空）';

        var status = document.getElementById('status');
        status.textContent = scenario === '02'
            ? '已执行：写入 → Max-Age=0 删除 → 重新写入'
            : '已执行：同名三次写入（Path=/、Path=/sub、Path=/ + Domain）';
        status.className = 'case-status ok';
    }

    document.getElementById('runBtn').addEventListener('click', run);
})();
