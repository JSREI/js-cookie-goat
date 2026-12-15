/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：把 cookie 名字与值的「编码边界」摆出来，对照浏览器和 hook 两边看到的东西。
 *
 * 场景（?steps=）：
 *   01  document.cookie = 'a%20b=1'                      —— 浏览器原样存编码名字；
 *   02  document.cookie = 'n=%E5%BC%A0%E5%81%8C; v=a%3Db' —— 值里的百分号序列原样存；
 *   03  document.cookie = 'pct=a%2'                      —— hook 解析时 decodeURIComponent 抛 URIError，
 *                                                            于是本次写入根本没落地（浏览器原生其实能接受 a%2）；
 *   04  document.cookie = 'x = spaced' / 'na=me=val'       —— 名字里的空格被抹平、等号被当成分隔符。
 *
 * 解析结果是 hook 侧的视角：hook 用 decodeURIComponent 解码名字和值，
 * 浏览器 document.cookie 里保存的则是编码原文。两者不一致正是本用例的观察点。
 */

(function () {
    var SCENARIOS = {
        '01': 'encodedName',
        '02': 'encodedValue',
        '03': 'invalidPercent',
        '04': 'spaceAndEqual'
    };

    function selectedScenario() {
        var params = new URLSearchParams(window.location.search);
        var steps = params.get('steps') || '';
        return SCENARIOS.hasOwnProperty(steps) ? SCENARIOS[steps] : 'encodedName';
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

    function writeRaw(value) {
        // 故意不做任何编码处理，把原始串直接交给 document.cookie
        document.cookie = value;
    }

    var status = document.getElementById('status');
    var cookieView = document.getElementById('cookieView');
    var stepView = document.getElementById('stepView');
    var resultView = document.getElementById('resultView');

    function run() {
        var scenario = selectedScenario();
        try {
            if (scenario === 'encodedName') {
                writeRaw('a%20b=1');
                record('name', {
                    written: 'a%20b=1',
                    browserCookie: readCookie('a%20b')
                });
                status.textContent = '已写入编码名字 a%20b=1，浏览器保留编码原文，hook 打印解码后的名字。';
            } else if (scenario === 'encodedValue') {
                writeRaw('n=%E5%BC%A0%E5%81%8C');
                writeRaw('v=a%3Db');
                record('value', {
                    written: 'n=%E5%BC%A0%E5%81%8C; v=a%3Db',
                    browserCookie: readCookie('n') + '; ' + readCookie('v')
                });
                status.textContent = '已写入编码值：%E5%BC%A0%E5%81%8C（张偌）与 a%3Db（a=b）。';
            } else if (scenario === 'invalidPercent') {
                // 关键点：hook 的解析在真正的原生赋值之前执行，decodeURIComponent('a%2') 抛出 URIError，
                // 整个 setter 中断，后面的原生写入没有机会执行，cookie 不会出现。
                try {
                    writeRaw('pct=a%2');
                    record('pct', {thrown: null, browserCookie: readCookie('pct')});
                    status.textContent = '已写入（未抛错），pct=' + readCookie('pct');
                    status.className = 'case-status ok';
                } catch (error) {
                    record('pct', {
                        thrown: (error && error.name ? error.name + ': ' : '') + (error && error.message ? error.message : String(error)),
                        browserCookie: readCookie('pct')
                    });
                    status.textContent = '写入抛出异常：' + (error && error.name) + '（' + (error && error.message) + '）—— cookie 未写入';
                    status.className = 'case-status err';
                }
                cookieView.textContent = document.cookie || '（空）';
                stepView.textContent = '页面捕获到的错误：' + (window.__goatSteps.pct.thrown || '无');
                return;
            } else if (scenario === 'spaceAndEqual') {
                writeRaw('x = spaced');
                writeRaw('na=me=val');
                record('spaces', {
                    written: 'x = spaced',
                    browserCookie: readCookie('x')
                });
                status.textContent = '已写入名字含空格与等号的 cookie：浏览器改写为 x=spaced 与 na=me=val。';
            }
            status.className = 'case-status ok';
        } catch (error) {
            status.textContent = '执行出错：' + (error && error.message);
            status.className = 'case-status err';
            record('error', {thrown: (error && error.name) + ': ' + (error && error.message)});
        }
        setTimeout(function () {
            cookieView.textContent = document.cookie || '（空）';
            var shown = scenario === 'encodedName' ? window.__goatSteps.name
                : scenario === 'encodedValue' ? window.__goatSteps.value
                : scenario === 'spaceAndEqual' ? window.__goatSteps.spaces
                : null;
            stepView.textContent = shown ? JSON.stringify(shown) : '（见上方错误）';
            resultView.textContent = 'document.cookie: ' + (document.cookie || '（空）');
        }, 80);
    }

    document.getElementById('runBtn').addEventListener('click', run);

    // 带 ?steps= 打开时自动执行一次，方便验收脚本与真人对比
    if (new URLSearchParams(window.location.search).has('steps')) {
        setTimeout(run, 30);
    } else {
        record('init', {});
    }
})();
