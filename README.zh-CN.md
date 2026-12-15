# 🐐 JS Cookie Goat

[English](README.md) | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Cases](https://img.shields.io/badge/%E7%94%A8%E4%BE%8B-21-orange.svg)](#用例清单)
[![Verify](https://img.shields.io/badge/verify-all%20pass-brightgreen.svg)](#自动化验收)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fjsrei.github.io%2Fjs-cookie-goat%2F&style=flat&logo=firefoxbrowser)](https://jsrei.github.io/js-cookie-goat/)

**一个专为 Cookie Hook 设计的靶场。**
每个用例只演示一种 Cookie 写入 / 读取 / 对抗方式，用来检验 hook **到底看得到什么、漏掉了什么、会不会把站点搞崩、会不会被站点反向检测**。

---

## 这是什么

`js-cookie-monitor-debugger-hook` 这类工具默认两件事：

1. 脚本能在页面头部最先执行；
2. 站点只用 `document.cookie = ...` 操作 Cookie。

真实站点几乎总有一条不满足。这个靶场把"不满足"的每一种情况做成可复现、可自动验收的用例：

- **盲区**：站点写了 Cookie，hook 没打印；
- **误报**：浏览器拒绝了 Cookie，hook 却打印了；
- **崩溃**：hook 的包装层抛异常，把业务中断；
- **对抗**：站点检测 / 卸载 hook，或让 hook 只看到一部分。

所有"Hook 预期"都来自 **用 Chrome 对真实 hook 实测的基线**，不是推测。验收脚本会把这些基线固定下来——改了 hook 实现后跑一遍就知道哪条基线被打破。

## 快速开始

```bash
# 1. 本地服务器（提供 /api/echo 服务端视角）
node server/server.js            # http://localhost:3001

# 2. 装 hook（任选）
#    - Tampermonkey 安装 js-cookie-monitor-debugger-hook
#    - 或使用仓库内置的构建产物 tools/hooks/js-cookie-monitor-debugger-hook.user.js

# 3. 浏览哪里
#    打开 http://localhost:3001/
```

纯静态托管（GitHub Pages）也能打开页面，但 `/api/*` 相关用例需要本地 server。

## 自动化验收

```bash
cd tools
npm install
node build.mjs          # 构建全部用例 + 刷新首页
node verify.mjs         # 全量验收；浏览器用 CHROME_PATH 指定
node verify.mjs <slug>  # 单用例
```

验收逻辑不"相信"页面：它只断言浏览器里的事实 —— hook 打印的日志、`document.cookie`、页面异常、`/api/echo` 回显。

## 用例清单

21 个用例、61 个自动验收步骤。全部「Hook 行为」都来自实测基线。

| 梯度 | 用例 | Hook 行为（实测） |
| --- | --- | --- |
| **L1 基础监控** | `basic-write` | ✅ add → update → delete |
| | `max-age-delete` | ⚠️ `Max-Age=0` 删除被记成 **update** |
| **L2 归属与定位** | `site-name-mapping` | ✅ storage 写入不产生事件 |
| | `read-vs-write` | ✅ 读取不产生 add/update/delete |
| | `write-ordering` | ✅ 每次赋值一条事件，最终值以最后一次为准 |
| **L3 读取语义** | `name-parsing` | ⚠️ 非法百分号触发 **URIError**、写入失败 |
| | `attribute-filters` | ⚠️ 浏览器拒绝 `__Host-`/`__Secure-`/跨域 Domain，hook 照旧打印 add |
| | `httponly-server-only` | ✅ 服务端 Set-Cookie 不产生事件、JS 不可见 |
| | `cookiestore-api` | ⚠️ `cookieStore.set` 无事件；可用其 `change` 事件补证 |
| | `delete-false-positive` | ⚠️ Path 不匹配 / 删不存在的名字都会打事件，cookie 却没变 |
| **L4 Hook 盲区** | `write-paths` | ✅ 6 种写入中只有普通赋值可见，其余全是盲区 |
| | `proxy-read-crash` | ✅ 4 种读取均不抛错 |
| | `non-string-crash` | ⚠️ 数字 / 对象值 → **TypeError**；`a%2` → **URIError** |
| | `swallow-setter` | ⚠️ 站点自有访问器吞掉真实写入 |
| | `iframe-child-writes` | ✅ 子 frame 写入可见，但日志在该 frame 的 Console |
| | `cross-origin-iframe` | ⚠️ 跨站 iframe 打印 add，浏览器却丢弃第三方 cookie |
| | `service-worker-write` | ⚠️ SW 后台写 cookie，页面零赋值、hook 零事件 |
| **L5 反检测对抗** | `hook-detection` | ✅ 三个信号可被站点检测到 |
| | `hook-removal` | ✅ delete / Reflect / 缓存 setter 后写入成功但零事件 |
| | `debugger-trap` | ✅ 装 hook 即不写会话 token（零事件） |
| **C 综合挑战** | `full-chain` | 2/3 可见、1/3 盲区、退出被记成 update、服务端回显证明 cookie 真的带出去 |

> 在线体验：<https://jsrei.github.io/js-cookie-goat/>
>
> 完整设计依据、每个基线的细节与修复建议见 [`docs/DESIGN.md`](docs/DESIGN.md)；
> 新用例编写规范见 [`docs/CASE-SPEC.md`](docs/CASE-SPEC.md)。
>
> GitHub Pages 只托管静态文件：依赖 `/api/*` 的「服务端视角」用例会自动降级为构建时生成的镜像说明（页面会标注来源）；跨站 iframe 用例与依赖本地 Chrome 行为的实验，建议 `node server/server.js` 本地运行。

## 目录结构

```
js-cookie-goat/
├── index.html                  # 首页（卡片由构建脚本生成）
├── server/server.js            # 静态托管 + /api/echo 服务端视角
├── assets/                     # 公共样式、模板、场景切换脚本
├── cases/<slug>/               # 每个用例：case.json + src/ + 构建产物
├── tools/                      # 构建、混淆、验收、内置 hook 副本
└── docs/                       # 设计说明、编写规范
```

## 用例的共同约定

- 每个用例只写自己的 cookie 前缀，互不污染；
- 页面上有「目标 / Hook 预期 / 说明」三区，把坑写在明面上；
- 需要对比 hook 影响时，用例会带一个"无 hook 对照组"步骤；
- 构建时真实逻辑被混淆、变量重命名，并混入会让人误以为是 cookie 逻辑的死代码。

## 适用范围

仅供安全研究与逆向工程学习。所有用例都在浏览器内自包含，不针对任何真实站点，也不包含绕过目标站点安全机制的指令。

## License

MIT · JSREI（JavaScript Reverse Engineering Infrastructure）
