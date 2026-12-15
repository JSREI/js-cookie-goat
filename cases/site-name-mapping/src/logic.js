/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：从 hook 的事件顺序里还原「站点前缀 + 业务角色」的映射关系。
 *
 * 一次点击分三个阶段写入：
 *   阶段 1  会话令牌：sn_siteX_tk
 *   阶段 2  用户身份：sn_siteX_uid、sn_siteX_sid
 *   阶段 3  统计脚本：sn_gid_like（名字看起来与站点无关，其实是同一段代码写的）
 *
 * 场景（?steps=）：
 *   (默认) 只写 cookie，共四次 document.cookie 赋值 → hook 应看到四条事件；
 *   02     同一动作里额外写 localStorage / sessionStorage，用来证明
 *          hook 只报告 cookie 事件，存储写入不会增加事件数。
 */

(function () {
    var PREFIX = 'sn_';
    var SITE = 'siteX';

    window.__goatSteps = window.__goatSteps || {};
    window.__goatSteps.sequence = {writeOrder: []};

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        return params.get('steps') || '';
    }

    /**
     * 所有站点 cookie 都由这一个函数生成：前缀 + 站点名 + 业务槽位。
     * 逆向时只要找到这个函数，就能把一串 cookie 名映射回同一个站点。
     */
    function issueCookie(slot, value) {
        var name = PREFIX + SITE + '_' + slot;
        document.cookie = name + '=' + value + '; Path=/';
        window.__goatSteps.sequence.writeOrder.push(name);
        return name;
    }

    /**
     * 统计脚本看起来是另一段代码，但它同样经过 document.cookie。
     */
    function writeTracker() {
        var name = PREFIX + 'gid_like';
        document.cookie = name + '=GA1.2.' + '77341028';
        window.__goatSteps.sequence.writeOrder.push(name);
        return name;
    }

    function run() {
        var scenario = selectedScenario();
        var phases = [];
        var status = document.getElementById('status');
        var mapView = document.getElementById('mapView');

        window.__goatSteps.sequence.writeOrder = [];

        // 阶段 1：会话令牌
        var tk = issueCookie('tk', 'tk-9f2c');
        phases.push({phase: '阶段 1 · 会话令牌', cookies: [tk]});

        // 阶段 2：用户身份
        var uid = issueCookie('uid', 'u-88a1');
        var sid = issueCookie('sid', 's-3d7e');
        phases.push({phase: '阶段 2 · 用户身份', cookies: [uid, sid]});

        // 阶段 3：统计
        var gid = writeTracker();
        phases.push({phase: '阶段 3 · 统计', cookies: [gid]});

        // 场景 02：同一动作里写 Web Storage。存储不是 cookie，hook 不会打印事件。
        if (scenario === '02') {
            localStorage.setItem('sn_uid_cache', 'siteX-uid-cache');
            sessionStorage.setItem('sn_tab_state', 'phase-2');
            phases.push({phase: '存储写入 · 非 cookie', cookies: [], storage: ['sn_uid_cache', 'sn_tab_state']});
        }

        window.__goatSteps.phases = phases;
        window.__goatSteps.run = {
            scenario: scenario,
            phases: phases,
            cookie: document.cookie
        };

        mapView.innerHTML = phases.map(function (item) {
            if (item.storage) {
                return '<div>' + item.phase + '：localStorage / sessionStorage</div>';
            }
            return '<div>' + item.phase + '：' + item.cookies.join('、') + '</div>';
        }).join('');
        document.getElementById('cookieView').textContent = document.cookie || '（空）';
        status.textContent = '已执行三阶段写入（共 4 次 cookie 赋值' + (scenario === '02' ? '，另有 2 次存储写入' : '') + '）';
        status.className = 'case-status ok';
    }

    document.getElementById('runBtn').addEventListener('click', run);
})();
