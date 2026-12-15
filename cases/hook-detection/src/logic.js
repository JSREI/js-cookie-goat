/**
 * 靶场真实逻辑（构建时会被混淆并混入干扰代码）。
 *
 * 目标：让页面自己"发现" hook。真实的站点也常这么干——在启动时检查
 * document.cookie 的访问器是不是原生实现，如果被替换就换一套逻辑（这里
 * 只是把结论显示出来，方便观察）。
 *
 * 检测向量（都是浏览器原生就能回答的问题）：
 *   1. document 上是否存在自有的 cookie 属性（原生实现里 cookie 在 Document.prototype 上）；
 *   2. document.cookie 的描述符里是否带 getter / setter（原生访问器在原型上，自有属性为空）；
 *   3. getter 的 Function.prototype.toString 是否包含 [native code]；
 *   4. Object.defineProperty / Object.defineProperties 的 toString 是否被改写。
 *
 * 本页把每条检测结果与最终判定写进 window.__goatSteps.probe，供验收脚本读取。
 */

(function () {
    function probeNative() {
        var findings = {};

        // 1. document 自有属性
        findings.ownCookie = Object.prototype.hasOwnProperty.call(document, 'cookie');
        findings.ownNames = Object.getOwnPropertyNames(document).filter(function (name) {
            return name.toLowerCase() === 'cookie';
        });

        // 2. 自有描述符
        var desc = Object.getOwnPropertyDescriptor(document, 'cookie');
        findings.ownDescriptor = desc
            ? {
                hasGet: typeof desc.get === 'function',
                hasSet: typeof desc.set === 'function',
                enumerable: !!desc.enumerable,
                configurable: !!desc.configurable
            }
            : null;

        // 3. 原生性
        function isNativeSource(source) {
            return typeof source === 'string' && source.indexOf('[native code]') !== -1;
        }
        if (desc && typeof desc.get === 'function') {
            findings.getterIsNative = isNativeSource(Function.prototype.toString.call(desc.get));
        } else {
            findings.getterIsNative = true; // 没有自有 getter，说明用的是原型上的原生访问器
        }
        var protoDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
        findings.protoGetterIsNative = protoDesc && typeof protoDesc.get === 'function'
            ? isNativeSource(Function.prototype.toString.call(protoDesc.get))
            : false;

        // 4. defineProperty 是否被替换
        // 注意：Proxy 包装后 Function.prototype.toString 仍会返回 [native code]，
        // 所以这里同时看它自己身上的 toString 是否被换掉（官方 hook 换了）。
        findings.definePropertyOwnToString = Object.prototype.hasOwnProperty.call(Object.defineProperty, 'toString');
        findings.definePropertyIsNative = isNativeSource(Function.prototype.toString.call(Object.defineProperty))
            && !findings.definePropertyOwnToString;
        findings.definePropertiesIsNative = isNativeSource(Function.prototype.toString.call(Object.defineProperties))
            && !Object.prototype.hasOwnProperty.call(Object.defineProperties, 'toString');

        // 综合判定：任一项命中即认为"环境被改过"
        findings.hooked = findings.ownCookie ||
            findings.ownNames.length > 0 ||
            !findings.getterIsNative ||
            !findings.definePropertyIsNative ||
            !findings.definePropertiesIsNative;

        return findings;
    }

    function render() {
        var findings = window.__goatSteps2 = probeNative();
        window.__goatSteps = window.__goatSteps || {};
        window.__goatSteps.probe = findings;

        var probeView = document.getElementById('probeView');
        var verdictView = document.getElementById('verdictView');
        var lines = [];
        lines.push('document 自有 cookie: ' + findings.ownCookie + '（' + JSON.stringify(findings.ownNames) + '）');
        lines.push('自有描述符: ' + JSON.stringify(findings.ownDescriptor));
        lines.push('getter 原生: ' + findings.getterIsNative);
        lines.push('原型 getter 原生: ' + findings.protoGetterIsNative);
        lines.push('defineProperty 原生: ' + findings.definePropertyIsNative + '（自有 toString: ' + findings.definePropertyOwnToString + '）');
        lines.push('defineProperties 原生: ' + findings.definePropertiesIsNative);
        probeView.innerHTML = lines.join('<br>');

        verdictView.textContent = findings.hooked
            ? '结论：document.cookie 已被非原生访问器接管（hook 存在且可被检测）'
            : '结论：document.cookie 是原生实现（未检测到 hook）';
        verdictView.style.color = findings.hooked ? '#b7791f' : '#1a9c4a';

        var status = document.getElementById('status');
        status.textContent = findings.hooked ? '自检完成：检测到被 hook' : '自检完成：未检测到 hook';
        status.className = 'case-status ' + (findings.hooked ? 'err' : 'ok');
    }

    document.getElementById('probeBtn').addEventListener('click', render);
    // 页面加载即自检一次，便于验收在无交互时也能读取结论
    setTimeout(render, 20);
})();
