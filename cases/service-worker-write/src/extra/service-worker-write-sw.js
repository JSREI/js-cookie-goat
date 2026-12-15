/**
 * service-worker-write 用例的后台脚本。
 *
 * 关键点：
 *  - Service Worker 里没有 document，所以 document.cookie 这条路径根本不存在；
 *  - 但它能用 Cookie Store API 在后台写 cookie，浏览器会把它落到当前源上；
 *  - hook 只代理 window 里的 document.cookie，后台写入完全在它的视野之外。
 */
self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil((async function () {
        var report = {
            hasCookieStore: typeof cookieStore !== 'undefined',
            hasDocument: typeof document !== 'undefined'
        };
        try {
            if (typeof cookieStore !== 'undefined') {
                await cookieStore.set('sw_cookie', 'from-worker');
                report.afterSet = await cookieStore.get('sw_cookie');
            }
        } catch (error) {
            report.error = String(error && error.message);
        }
        var clients = await self.clients.matchAll({includeUncontrolled: true});
        for (var i = 0; i < clients.length; i++) {
            clients[i].postMessage({type: 'sw-report', report: report});
        }
    })());
});

self.addEventListener('message', function (event) {
    if (event.data === 'ping') {
        (async function () {
            var reply = {};
            try {
                reply.all = await cookieStore.getAll();
            } catch (error) {
                reply.error = String(error && error.message);
            }
            if (event.source) {
                event.source.postMessage({type: 'sw-ping-reply', reply: reply});
            }
        })();
    }
});
