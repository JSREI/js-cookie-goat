/**
 * 场景切换 UI。
 * 真实逻辑自己从 location.search 读取 ?steps=，本文件只负责渲染下拉框与跳转，
 * 保证真人在浏览器里也能切换场景。
 */
(function () {
    function buildSelector() {
        var hosts = document.querySelectorAll('[data-scenario]');
        for (var i = 0; i < hosts.length; i++) {
            (function (host) {
                var current = new URLSearchParams(window.location.search).get('steps') || '01';
                var label = document.createElement('label');
                label.textContent = '场景：';
                var select = document.createElement('select');
                var options = host.querySelectorAll('option');
                for (var j = 0; j < options.length; j++) {
                    var key = options[j].getAttribute('data-key') || '';
                    options[j].value = key;
                    if (key === current) {
                        options[j].selected = true;
                    }
                }
                // 把页面里的 option 全部挪进下拉框（一次取快照，避免把 select 内的 option 反复取出）
                var optionNodes = Array.prototype.slice.call(host.querySelectorAll('option'));
                for (var k = 0; k < optionNodes.length; k++) {
                    select.appendChild(optionNodes[k]);
                }
                host.insertBefore(select, host.firstChild);
                host.insertBefore(label, select);
                host.style.display = 'flex';
                host.style.alignItems = 'center';
                host.style.gap = '8px';
                select.addEventListener('change', function () {
                    var url = new URL(window.location.href);
                    if (select.value) {
                        url.searchParams.set('steps', select.value);
                    } else {
                        url.searchParams.delete('steps');
                    }
                    window.location.href = url.toString();
                });
            })(hosts[i]);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildSelector);
    } else {
        buildSelector();
    }
})();
