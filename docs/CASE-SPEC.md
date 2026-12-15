# JS Cookie Goat 用例编写规范（给贡献者与构建工具共用）

## 目录结构

```
cases/<slug>/
  case.json                 # 元信息 + 验收动作
  src/
    <slug>.tpl.html         # 页面正文（不含 head/footer，外壳由 assets/templates/case.tpl.html 提供）
    logic.js                # 真实业务逻辑，构建时被混淆并混入干扰代码
    extra/                  # 可选：需要原样拷贝的嵌套页面 / 外部 JS
  <slug>.html               # 构建产物，勿手改
```

## case.json 字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `slug` | 是 | 与目录名一致 |
| `title` | 是 | 页面标题、首页卡片标题 |
| `rung` | 是 | 1~5 或 0（综合挑战） |
| `difficulty` | 是 | 1~3，决定干扰代码数量 |
| `hook` | 是 | `visible` / `blind` / `crash` / `false-positive` / `mixed` |
| `summary` | 是 | 首页一句话，20~40 字 |
| `goal` | 是 | 页面「目标」区，一句可检验的话 |
| `skills` | 是 | 字符串数组，2~3 个 |
| `hookNote` | 是 | 页面「Hook 预期」区，写清楚基线事实 |
| `tip` | 是 | 页面「说明」区，点出坑在哪 |
| `order` | 否 | 同一梯度内排序 |
| `verify` | 是 | 见下 |

## 页面约定（模板可用的占位符）

- 正文模板**只写页面正文**。所有占位符（`{{GOAL}}` `{{SKILLS}}` `{{HOOK_NOTE}}` `{{TIP}}` 等）
  都由公共外壳模板与构建脚本填充，正文里不要再写。
- 页面需要多场景时，用 `data-scenario` 的下拉框，见下一节。

## scenario 约定（同一页面多场景）

需要「同一段业务按 `?steps=` 走不同写入路径」时：

1. 正文模板放：

```html
<div class="case-scenario" data-scenario>
    <option data-key="">默认场景</option>
    <option data-key="02">场景二</option>
</div>
```

2. `assets/js/scenario.js` 会把它渲染成下拉框，切换时改写 URL。
3. logic.js 自己读一次 `window.__goatScenario`（由 `scenario.js` 写入的当前 key，未选时为空串），
   **不要**重复读 `location.search`，避免两套逻辑不一致。
4. 每个场景写入不同 prefix 的 cookie 名，避免互相污染。

## 验收 `verify` 数组

每一步都在全新的浏览器上下文里执行（默认带官方 hook，可关闭）。

```json
{
  "description": "这一步在证明什么",
  "steps": "02",                 // 可选，拼接 ?steps=02；"" 表示 ?steps=
  "url": "/cases/<slug>/child.html", // 可选，直接访问用例目录下的其它页面
  "host": "127.0.0.2",           // 可选，换主机名（跨站用例用，server 监听 0.0.0.0）
  "waitForExpression": "window.__goatSteps.sw", // 可选，轮询到条件成立再断言
  "waitForTimeout": 8000,        // 可选，waitForExpression 的超时（默认 5000）
  "preNavigate": "/api/set-cookie", // 可选，先访问再回到靶场
  "actions": [{"type": "click", "selector": "#runBtn"}],
  "wait": 200,                    // 可选，动作后额外等待毫秒
  "allowPageErrors": false,       // 可选，为 true 时不因页面异常失败
  "injectHook": true,             // 可选，为 false 时不注入官方 hook
  "expect": {
    "cookieEquals": "...",        // document.cookie 完全相等
    "cookieContains": ["a=1"],    // 包含
    "cookieMissing": ["a"],       // 不包含
    "cookieNames": ["a", "b"],    // cookie 名集合（排序后比较，含浏览器自带的）
    "events": [{"type": "add", "name": "a"}],  // hook 日志里必须出现
    "noEvents": true,             // hook 日志里必须一个事件都没有
    "eventCount": 2,
    "evaluate": {"expression": "window.foo", "equals": 1},
    "echoCookieContains": ["srv_session"],
    "pageError": {"absent": true} // 或 {"messageContains": "..."}
  }
}
```

### 动作类型

`click` / `type`（会先全选）/ `selectOption` / `press` / `reload` / `wait`。

### 断言原则

- **只断言浏览器里的事实**：hook 日志、`document.cookie`、页面异常、`/api/echo` 回显。
- 页面自己记录的 `window.__goatSteps[step]` 可断言，但只比较用例关心的字段。
- `noEvents: true` 是盲区用例的主要断言；同时必须用 `cookieContains` 证明写入**真的发生了**，
  否则无法区分「hook 看不到」和「页面根本没写」。
- 官方 hook 在 `<head>` 之前注入时会抛 `appendChild` 异常，验收脚本已统一忽略；
  不要把它写进用例预期。
- hook 按 realm 注入：验收脚本会聚合主文档与所有 iframe 的 hook 日志，**不要**假设事件只来自主文档。
- 依赖异步结果（fetch、Service Worker、Cookie Store）时用 `waitForExpression`，不要靠固定 `wait` 撞运气。

## 真实逻辑的约束

- 用 IIFE 包裹（构建脚本还会再包一层）。
- 只读写本用例自己的 cookie 名前缀，避免跨用例污染。
- 写入后把结果记进 `window.__goatSteps`（`{cookie, ...}`），方便页面展示与验收。
- 不要依赖 jQuery（本仓库不随页面引入，干扰代码也不用）。
- 需要异步（Cookie Store API、cookieStore.change）时，用 Promise + `setTimeout` 兜底记录。

## 构建 & 验收

```bash
cd tools
npm install          # 首次
node build.mjs       # 全量构建（同时刷新首页卡片）
node build.mjs <slug>  # 单例
node verify.mjs      # 全量验收
node verify.mjs <slug> # 单例
```

浏览器可用 `CHROME_PATH` 指定。
