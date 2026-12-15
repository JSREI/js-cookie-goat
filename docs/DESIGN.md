# JS Cookie Goat 设计说明

> 这份文档回答两个问题：**这个靶场为什么这样设计**，以及**Cookie Hook 应该覆盖哪些用例**。
> 结论不是拍脑袋来的：每一个"Hook 预期"都来自用 Chrome 对
> [js-cookie-monitor-debugger-hook](https://github.com/JSREI/js-cookie-monitor-debugger-hook)
> （v0.11，TypeScript 重构版）实测得到的基线，验收脚本（`tools/verify.mjs`）会把这些基线固定下来。

---

## 1. 为什么需要一个专门的 Cookie Hook 靶场

`js-cookie-monitor-debugger-hook` 的 README 里有两句关键的话：

- 需要本脚本被成功注入到页面头部**最先执行**；
- 需要是 **JavaScript 操作 `document.cookie` 赋值**才能 Hook 到（"目前还没碰到不是这么赋值的…"）。

这两句话本身就是设计风险，而不是理所当然。真实站点里：

- 有人用 `Object.defineProperty(document, 'cookie')` 做安全加固；
- 有人提前缓存 `Document.prototype` 的原生 setter；
- 有人直接 `delete document.cookie`；
- 有人在 `Reflect.defineProperty` 上装自己的拦截器；
- 有人用 Cookie Store API（`cookieStore.set`）；
- 有人用容器/iframe 做 cookie 下发；
- 有人检测 `document.cookie` 的访问器是否原生，据此决定是否写会话 token。

**这个靶场的作用：把上面每一条变成可以复现、可以自动验收的用例**，让工具的缺陷、盲区和误报变成"有编号、有基线、有回归"的工程问题，而不是零散的 issue。

当前规模：**21 个用例、61 个自动验收步骤**（L1=2、L2=3、L3=5、L4=6、L5=4、综合=1）。

## 2. 设计原则

1. **只演示一件事**。每个用例只考一种写入 / 读取 / 对抗方式，页面 UI 简单，业务名统一前缀（如 `bc_*`、`wp_*`），互不污染。覆盖三个维度：**写入路径**（哪种 API）、**归属 realm**（主文档 / iframe / Service Worker）、**存储范围**（同站 / 跨站 / 服务端 HttpOnly）。
2. **Hook 预期写在页面上**。每个用例都有「Hook 预期」区，说明装 hook 时应该看到什么，避免学习者把"工具没看到"误以为"页面没写"。
3. **验收只断言浏览器事实**。断言来自三类证据：hook 打印的日志、`document.cookie` 的实际值、服务端 `/api/echo` 回显；不"相信"页面的说法。
4. **区分三种失败形态**。盲区（写了但 hook 没看到）、误报（浏览器拒绝了但 hook 打印了）、崩溃（hook 把页面搞成异常）。三者对逆向的影响完全不同。
5. **可对比**。凡是考察 hook 行为的用例，都能通过 `injectHook: false` 跑一遍「无 hook 对照组」，一眼看出差异。
6. **可回归**。每次改 hook 实现后，`node verify.mjs` 全量跑一遍即可知道哪些基线被破坏。

## 3. 用例是怎么定出来的

1. **先跑基线，再写断言**。每个新用例先让页面在 Chrome 里跑，记录 hook 的实际输出；
   然后才写 `case.json` 的 `expect`。断言写的是"工具现在真正做了什么"，不是"工具应该做什么"。
2. **盲区必须配存在性证明**。凡是断言 `noEvents` 的步骤，同时断言 `cookieContains`——
   否则无法区分"hook 瞎了"和"页面没写"。
3. **对照组优先**。所有能体现 hook 影响的点，都用 `injectHook: false` 再跑一遍，
   让"有 hook / 无 hook"的差异成为用例的一部分，而不是文档里的主观判断。
4. **一个用例一个前缀**。所有 cookie 名带用例专属前缀（`bc_`、`wp_`、`nsc_`、`fc_`…），
   验收时按名字集合断言，避免浏览器自带 cookie 与跨用例残留干扰。
5. **页面把坑写在明面上**。每个用例都有「目标 / Hook 预期 / 说明」，让做题的人先知道
   自己在找什么，避免把工具的缺陷当成分析能力不足。

## 4. 五级梯度 + 综合挑战

| 梯度 | 主题 | 考察点 |
| --- | --- | --- |
| **L1 基础监控** | add / update / delete 事件分类 | 最小可用的 Hook 语义 |
| **L2 归属与定位** | 从日志里找到"哪个 cookie 重要"、读与写的区分、同名覆盖顺序 | 逆向实战中最常用的判读能力 |
| **L3 读取语义与属性** | 名字/值解析、Path/Domain/Secure/SameSite 过滤、HttpOnly、Cookie Store API | 浏览器语义 vs Hook 语义 |
| **L4 Hook 盲区** | 六种写入路径、盲区补证、非字符串/非法编码导致的崩溃 | Hook 机制的边界 |
| **L5 反检测与对抗** | 站点检测 hook、卸载 hook、站点自有访问器吞事件、反调试静默阻断 | 攻防对抗 |
| **C 综合挑战** | 登录 → 取数 → 退出的完整闭环 | 把前几级能力串起来 |

## 5. 用例清单与实测基线

> 「Hook 行为」列是**实测结论**，不是推测。标 ⚠️ 的是已知缺陷。

### L1 基础监控

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `basic-write` 基础写入三事件 | ✅ add → update → delete | 建立对日志格式（事件名、cookie 名、值）的最基本认识 |
| `max-age-delete` Max-Age=0 删除 | ⚠️ 记成 **update**（不是 delete） | 浏览器语义相同、Hook 判定不同：hook 只看 `expires` |

### L2 归属与定位

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `site-name-mapping` 站点名与 Cookie 名映射 | ✅ 每个 cookie 一次事件；storage 写入**不产生**事件 | 训练"日志里哪些条目是 cookie、哪些不是" |
| `read-vs-write` 读取是否触发打印 | ✅ 读取**不产生** add/update/delete；只读场景零事件 | 排除"只读也会响"的误解 |
| `write-ordering` 同名 cookie 覆盖顺序 | ✅ 每次赋值一条事件；浏览器只保留一个值 | 事件顺序 ≠ 最终值，需要对照 Application 面板 |

### L3 读取语义与属性

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `name-parsing` 名字与值的解析边界 | ⚠️ 非法百分号 `a%2` 触发 **URIError**，写入失败；编码名/值浏览器原样保存，Hook 打印的是**解码后**的名字/值 | Hook 的 `decodeURIComponent` 是崩溃面，也造成日志与浏览器实际值不一致 |
| `attribute-filters` Path/Domain/Secure/SameSite | ⚠️ 浏览器拒绝 `__Host-`/`__Secure-`/跨域 Domain（含 http 本机上的 `__Host-`）时，Hook 仍打印 **add** | 误报：看到事件不等于写成功 |
| `httponly-server-only` HttpOnly 只有服务端可见 | ✅ 服务端 `Set-Cookie` 不产生事件；`document.cookie` 与 Cookie Store 都读不到 | 明确 JS Hook 的天花板 |
| `cookiestore-api` Cookie Store API | ⚠️ `cookieStore.set` **无事件**；但 `cookieStore` 的 `change` 事件能拿到完整数据 | 被 Hook 忽略的"替代观测通道" |
| `delete-false-positive` 删除动作的误报 | ⚠️ 删除带错 Path 时 cookie 仍在、hook 仍打事件；删除不存在的名字也打事件；站点代理访问器时 reconcile 路径正确（1 次写入 1 条事件） | 日志里的「删除 / 写入」未必真的发生 |

### L4 Hook 盲区

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `write-paths` 六种写入路径 | ✅ 普通赋值可见；缓存原生 setter / delete 后写 / `Reflect.defineProperty` / `__defineSetter__` / 父窗口改 iframe / Cookie Store **全部盲区** | 一张表说清 Hook 的覆盖面 |
| `proxy-read-crash` 读取路径崩溃面 | ✅ 四种读取均不抛错（基线） | 区分"读"与"写"的风险，防止过度设计 |
| `non-string-crash` 非字符串与非法编码 | ⚠️ `document.cookie = 123` / 对象值 → **TypeError**；`a%2` → **URIError**；无 hook 时均正常 | Hook 把业务搞崩，比漏看更危险 |
| `swallow-setter` 站点自有访问器吞事件 | ⚠️ Hook 的 reconcile 机制把站点 setter 当真身，站点的原生写入**完全漏看** | 与真实 issue #13 同构的对抗 |
| `iframe-child-writes` 写入发生在子 frame | ✅ 子 frame 写入会被 hook 打印，但日志在该 frame 的上下文里；验收需聚合所有 frame | realm 边界与"只看父 Console"的盲点 |
| `cross-origin-iframe` 第三方 iframe 被丢弃 | ⚠️ 跨站 iframe 里赋值，hook 打印 add，浏览器**丢弃**第三方 cookie，子 frame 与顶层都读不回 | 假阳性中最隐蔽的一种：见到日志 ≠ cookie 存在 |
| `service-worker-write` 后台写 Cookie | ⚠️ SW 里用 Cookie Store 写入，页面零赋值、hook 零事件，cookie 却存在 | hook 覆盖止于 window realm |

### L5 反检测与对抗

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `hook-detection` 站点检测 hook | ✅ 三个信号：`document` 自有 cookie 属性、getter 源码非 native、`defineProperty` 的 `toString` 被替换 | 说明"隐形"要求 |
| `hook-removal` 卸载 hook | ✅ delete 后写 / `Reflect.defineProperty` / 缓存原生 setter → 写入成功但 **零事件** | 卸载的多种姿势 |
| `debugger-trap` 反调试静默阻断 | ✅ 装了 hook 就不写会话 token（零事件）；不装则正常写入 | 分清"漏看"与"压根没写" |


### C 综合挑战

| 用例 | Hook 行为 | 设计意图 |
| --- | --- | --- |
| `full-chain` 登录 → 取数 → 退出 | 2/3 可见（uid/sig），1/3 盲区（session）；退出三枚全部记成 update；服务端回显证明 cookie 真的带出去了 | 真实项目里"看到 2/3，剩下 1/3 怎么补" |

## 6. 从基线看 Hook 应该补什么

这份用例库同时是 `js-cookie-monitor-debugger-hook` 的需求清单：

| 问题 | 建议 |
| --- | --- |
| `Max-Age=0` 删除被记成 update | 解析时同时比较 `Max-Age<=0`；或把"值变空"标成 `delete-like` |
| `decodeURIComponent` 抛错打断业务 | 包一层安全解码；解析失败时仍走原生写入，并单独打印一条 `parse-error` |
| 非字符串值抛 TypeError | 写入前先 `String(value)`，与原生一致 |
| 看不到 `cookieStore` | Hook `cookieStore.set/delete`，并订阅 `change` 事件作为交叉验证 |
| 看不到 `Reflect.defineProperty` / `delete document.cookie` | 同时代理 `Reflect.defineProperty`；或在 `Document.prototype` 上装一层原生 setter 影子（需权衡被检测风险） |
| 被检测 | `document.cookie` 的自有属性无法伪装成原生；至少要把 `defineProperty` 的 `toString` 改得更彻底（`name`、`length`、`hasOwnProperty` 等） |
| 跨 realm 检测 | 用 `document-start` 注入时注意 frame 侧注入（官方 header 已配 `@match *://*/*`，但需确认 iframe 是否执行） |
| 父窗口给 iframe document 定义访问器 | 两个 realm 都在时，父窗口的 `document` 引用是 `iframe.contentDocument`，Hook 只能在各自 realm 安装；需要文档说明这是已知边界 |
| 跨站 iframe 写入 | 浏览器会分区/丢弃第三方 cookie，hook 必然打出假事件；这不是 hook 能修的，应在日志里提示"当前 realm 是否为第三方上下文"（`window.top !== window` + 站点比对） |
| Service Worker 后台写入 | hook 无法覆盖无 document 的 context；可行做法是在 SW 注册处埋点，或提供"cookie 快照 diff"辅助模式 |
| 删除误报（Path 不匹配 / 名字不存在） | 把删除描述补上 Path/Domain，并在事件后校验 `document.cookie` 是否真的少了该项，据此标注 `deleted`/`no-op` |

## 7. 不属于本靶场范围

- **真实站点抓包**：见 `js-cookie-monitor-debugger-hook` 的 `docs/` 逆向实例。
- **HttpOnly 的绕过**：JS 不可见是浏览器安全边界，不是 Hook 能解决的，所以只做"服务端视角"对照。
- **服务端反爬策略**：见 `tcp-rate-limit-goat`。
- **重定向 / XHR 等其它 Hook 面**：见 `page-redirect-goat`、`js-xhr-hook-goat`。

## 8. 如何贡献与验收

见 [`CASE-SPEC.md`](./CASE-SPEC.md)。要点：

```bash
cd tools
npm install
node build.mjs             # 构建全部用例 + 刷新首页
node verify.mjs            # 全量验收，任何基线被打破都会失败
node verify.mjs <slug>     # 只跑一个用例
```

新增用例时，**先跑出真实基线再写断言**：这个靶场记录的是工具的真实行为，而不是我们希望的行为。
