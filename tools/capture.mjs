/**
 * 注入到每个文档最前面的"捕获垫片"。
 *
 * 目的一：在正式 hook 之前包住 console.log/warn/error，把 hook 打印的
 * 事件行原样记录下来，验收脚本不依赖真人在浏览器里看日志。
 * 目的二：记录未捕获异常（由 verify 通过 pageerror 另外收集，这里不重复）。
 *
 * 之所以放在 hook 之前：hook 自己会在安装阶段打印 INFO 日志，晚注入会漏。
 * 该垫片只记录，不改变任何行为，也不碰 document.cookie。
 */
export const consoleCaptureScript = String.raw`
(function () {
    if (window.__cookieGoatCapture) {
        return;
    }
    window.__cookieGoatCapture = { logs: [] };
    var capture = window.__cookieGoatCapture;

    function record(level, args) {
        var parts = [];
        for (var i = 0; i < args.length; i++) {
            try {
                parts.push(String(args[i]));
            } catch (e) {
                parts.push('<unstringifiable>');
            }
        }
        capture.logs.push({ level: level, text: parts.join('') , args: parts, at: Date.now() });
    }

    ['log', 'warn', 'error', 'info'].forEach(function (level) {
        var original = console[level];
        console[level] = function () {
            try {
                record(level, arguments);
            } catch (e) {
                // 记录失败不能影响页面
            }
            return original.apply(this, arguments);
        };
    });

    // 供验收脚本从页面内读取，避免依赖 puppeteer 的 console 序列化差异
    window.__cookieGoatReadCapture = function () {
        return capture.logs.slice();
    };
})();
`;

/**
 * 解析 hook 的日志事件。
 *
 * hook 的日志形如：
 *   add cookie, cookieName = foo , cookieValue = bar [at ...]
 *   update cookie, cookieName = foo , oldValue = 1 , newValue = 2 , valueChanged = true [at ...]
 *   delete cookie, cookieName = foo , value = bar [at ...]
 * 由于 console 的参数被拼接，这里用宽松正则。
 */
export function parseHookLogs(logs) {
    const events = [];
    for (const entry of logs) {
        if (!entry || typeof entry.text !== 'string') {
            continue;
        }
        if (!/cookie, cookieName/i.test(entry.text)) {
            continue;
        }
        // console 被样式化：%c%s 参数交替，文本里夹杂 "color: ..." 样式串。
        // 先去掉所有样式声明，再匹配事件行。
        const text = entry.text.replace(/color:\s*[^;]+;\s*background:\s*[^;]+;\s*font-size:\s*\d+px;\s*(font-weight:\s*bold;\s*)?/g, '');
        const match = text.match(
            /(add|update|delete)\s+cookie,\s*cookieName\s*=\s*(.*?)\s*,\s*(?:cookieValue\s*=\s*)?(.*?)\s*\[at/,
        );
        if (!match) {
            events.push({type: 'unparsed', raw: entry.text});
            continue;
        }
        events.push({
            type: match[1],
            name: match[2],
            detail: match[3],
            raw: text,
        });
    }
    return events;
}
