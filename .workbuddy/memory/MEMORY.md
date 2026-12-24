# 小程序专属记忆

_小程序端（Taro + 微信）的技术细节、踩坑记录、开发进度。_

---

## 项目速览

- **名称**：申面智能小助手（备案已通过）
- **路径**：`/Users/yier/Documents/daijinli网页版/daijinli-miniapp/`
- **框架**：Taro 4.2.0 + React 18 + TypeScript + Sass
- **编译目标**：微信小程序
- **后端**：复用 Web 端 Next.js API（`https://www.mianshidati.xyz`）

---

## 当前迭代

**目标**：**1.0.4 已于 2026-10-21 通过微信审核并正式上线**（2026-10-07 提交，含 1.0.3 被拒后的内容板块隐藏整改 + 面试题型对齐 + 首页「内容板块见网页版」提示）。**2026-12-15 已提审 1.0.5**：语音迁腾讯云 ASR 2.0 并移到面试作答页、出题三参数（问法/取向/角度）、记录四来源 Tab、我的页三格统计、登录 loading + 超时。**2026-12-18 1.0.5 审核失败（涉及 AI 问答，个人主体不可用深度合成类目）→ 用户决定暂缓企业主体升级，线上保留 1.0.4，1.0.5 不重提；代码留存 `f180e57`，不再提交新版本**。**对外宣传口径以 `utils/features.ts` 的 `SHOW_NEWS=false` / `SHOW_MATERIALS=false` 为准——要闻与素材不可见，文案不得提及**
**已完成**：
- Taro 初始化 + Tab 页面（首页/面试/申论/要闻/我的；后因资讯类目限制隐藏要闻 → 4 个）+ 6 个分包（practice/zhenti/shenlun/history/supply/focus）
- 微信登录（`/api/auth/wechat-login`） + 绑号制（Web 主账号 + 微信扫码绑定）
- 5 个面试训练入口 + 申论训练模块（列表/详情/作答/AI 批改/OCR） + 政务要闻 + 练习记录
- 语音答题（腾讯云 ASR 2.0 实时 WebSocket，按住说话）
- 申论题型标准化 6 类（与 Web 端对齐）
- 小程序备案通过（2026-07-16），名称改为「申面智能小助手」
- **2026-07-17**：全部页面样式统一为首页像素风灰系设计；面试页+申论页改用首页模块布局；按钮黑/白底文字颜色 bug 修复 7 处；每日任务 v2（自定义目标 1-20，panda 按完成比例切换）；Git 推送切 SSH
- **2026-07-20**：补给站抽卡集卡 Phase 1 上线（学习点货币、16 像素萌宠图鉴、白底抽卡机页、4 个答题点接入 earnPoints）；稀有度定版 2 档；免费抽改服务端判定；双仓库已推送
- **2026-07-21**：补给站 Phase 2（首页 mascot 装备选择器 + 稀有 shimmer 动效）；Phase 3 专注功能（30/60 分钟番茄钟 +2/+4 学习点，切后台超 5 分钟弹提示「继续/放弃」）；首页新增专注台入口卡片
- **2026-07-22**：修复专注倒计时页面垂直居中（移除 `.focusing-phase` 多余 padding-top）；修复图鉴仓鼠素材偏左（Pillow 重算质心后居中裁剪，其余 15 张宠物正常）；双仓库已推送
- **2026-07-23**：记忆文件同步，移除非技术文档中的旧产品别名；小程序端代码无改动
- **2026-07-30**：完成分享裂变方案 A：图鉴详情页使用微信原生分享，服务端生成 72 小时一次性 token，每日最多 10 次；好友获得独立免费抽，完成抽奖后分享者 +1 学习点。Web 提交 `0f92814`，小程序提交 `113d132`；小程序已上传审核，真实分享闭环待审核通过后验证。
- **2026-08-04**：首页考试倒计时上线：默认国考 2026-11-28、江苏省考 2026-12-05，支持用户自定义并替换默认；按北京时间自然日计算剩余天数；本地存储无后端依赖。小程序提交并推送 `2f32f46`。
- **2026-08-21**：小程序 6 大功能全部迁移至 Web 端，双端功能一致（倒计时/每日任务/补给站/学习点/专注/分享裂变复制链接）；小程序端本身无代码改动。Web 仓库推送 `c0edf9f`。
- **2026-09-25**：**每周素材积累功能上线（1.0.3 已提审，后因资讯类目被拒）**：tabBar「要闻」→「资讯」，资讯页顶部「要闻|素材」切换；新增共享组件 `src/components/MaterialsView/`（论点结构/金句/全文折叠/AI 点评/复制原文链接），数据复用 Web API `/api/materials/weekly`；首页 modules 加素材卡片（storage `newsDefaultView` 标记切换初始视图）。隐私指引已声明「麦克风」权限（VoiceInput 录音）。build:weapp 通过。
- **2026-09-28**：**面试题型与 Web 端对齐（隐藏出题 bug 修复）**：原自造题型 id 中 comprehensive/planning/simulation/material 4 个未被 API typeMap 与主题池识别，静默兜底为 social —— 用户选组织管理等实际出的是社会现象题。修复：题型列表改 Web 标准 7 类（删材料题）`5586d0f`；Web 端加 TYPE_ALIASES 兼容已发布旧客户端 `e31090a`；history TYPE_MAP 当年已预留无需改。同期内容板块（要闻/素材）因个人主体资讯类目限制隐藏（`utils/features.ts` 开关），tabBar 4 个。
- **2026-10-07**：**1.0.4 提交审核：1.0.3 内容隐藏整改入库 + 首页「内容板块见网页版」提示**：将 09-28 未提交的整改（`utils/features.ts` 开关、`components/MaterialsView/`、tabBar 去要闻、news/index 页改动）提交推送 `d34bda0`；首页「训练模块」底部新增 `.web-hint` 提示行，点击 `handleCopyWeb` 复制 `https://mianshidati.xyz`，条件渲染 `(!SHOW_NEWS || !SHOW_MATERIALS)`（主体升级恢复模块后自动消失），推送 `4df567b`；build:weapp 通过。
- **2026-10-21**：**1.0.4 通过审核上线**（含专注页角色图改 `<Image>` 修复真机空白，`738cdb3`）。
- **2026-12-15**：**1.0.5 提审**（本轮共 8 个提交 `738cdb3..f180e57`）：语音迁腾讯云 ASR 2.0（删阿里云 `aliyun-nls/`）、语音从申论移到面试三页+真题、出题加问法/题目取向/设问角度、练习记录四来源 Tab、我的页三格统计（面试均分/申论得分率）、请求统一 20s 超时、登录按钮 loading + 15s 超时。
- **2026-12-18**：**1.0.5 审核失败**：驳回原因「涉及 AI 问答，需企业主体」（深度合成-AI 问答类目不对个人开放）。用户决定**暂缓企业主体升级，线上保留 1.0.4，1.0.5 不重提**。依据：Neon 统计 MAU 59（小程序 32）、经常活跃 ≥3 天 7 人（小程序含 test 3 人）、DAU 1–4；成本除企业认证 300/年外，主体变更另 300，且类目需算法备案合作（DeepSeek 官方 API 拿不到）。重开阈值见根 `.workbuddy/DECISIONS.md`。

---

## 踩坑记录

| 问题 | 根因 | 解决方案 |
|------|------|---------|
| TabBar 图标缺失 | `app.config.ts` 配置了 `iconPath` 但无图片文件 | 移除 `iconPath`，只用文字标签 |
| `touristappid` 报错 | `project.config.json` 写的是 `touristappid` | 改为真实 AppID `wxc080dddfc5b7cda2` |
| 登录失败：invalid code | 游客模式 `wx.login()` 返回模拟 code | 改用真实 AppID |
| 登录失败：域名不在白名单 | Vercel 301 重定向 → POST 降级 GET，code 丢失 | 直接用 `www.mianshidati.xyz`，微信后台加白名单 |
| 预览模式 SyntaxError | `project.config.json` 中 `es6: false`，可选链 `?.` 未被转译 | 改为 `es6: true`，清缓存重新编译 |
| 真机调试栈溢出 | Taro 调试器 source map 注入冲突 | 使用预览模式代替真机调试 |
| 字体太小 | Taro 默认 `designWidth=750`，px 转 rpx 后缩小一倍 | 改为 `designWidth: 375`（转换比例 2:1）|
| **组件 SCSS 不生效** | Taro 不编译 `src/components/**/*.scss` | **必须用内联 style**（语音按钮、ImageUploader 等都改内联） |
| **卡片/角色图真机空白** | 小程序 `background-image` **不支持引用包内本地资源**（仅网络地址或 base64），Taro 编译后指向 `assets/` 即不渲染；**模拟器正常、仅真机复现**（2026-10-21 专注页踩坑） | 一律用 `<Image src mode='aspectFit'>`，不要用 `style={{backgroundImage}}` 渲染包内图 |
| **后台改域名仍报「不在合法域名列表」** | 「详情 → 域名信息」面板与**运行时白名单不同步**：那个圆形刷新按钮只刷显示，不重新注入；运行时白名单在启动/编译时从后台拉取（2026-12-14 配 `wss://asr.cloud.tencent.com` 踩坑） | 点一次**「编译」**重新注入；仍不行就 Cmd+Q 彻底退出工具重开。另：Console 里手调 `wx.connectSocket` 走独立 VM，未必享项目白名单，应以真实按钮路径为准 |
| **上传报 `dist/app.json` 不存在** | Taro 编译**开始时先清空 `dist` 再写入**，编译被中途打断（Ctrl+C / 任务被杀 / 超时）就留下「清空后未写完」的半截产物：只有 `pages/` 和旧 `runtime.js`，没有 `app.json`（2026-12-15 踩坑） | 完整重跑一次 `npx taro build --type weapp` 直到出现 `Compiled successfully`，再点上传；**编译过程中不要中断** |
| **编译卡在 `👽 Taro v4.2.0` 不动** | 前一次被杀/中断的编译与新编译重叠，或机器正忙（2026-12-15 连挂 3 次，约 30–40 分钟后同命令成功） | 先确认没有残留的 build 进程与半截 `dist`，再单线程重跑；必要时等一两分钟 |
| **登录点击后很久无反应** | 服务端 sin1 调 `api.weixin.qq.com` 实测抖动 0.4~16 秒（`wechat-login` 路由 `fetch`，无效 code 也复现），非数据库问题 | 前端加 loading 禁用态 + 15s 超时，Web 侧 `fetch` 加 3s 超时 + 一次重试（`d7d014e`/`f180e57`） |
| 模拟器 IDLE_TIMEOUT | 模拟器无真实音频，启动时序错误 | 真机测试，先启动录音再启动 ASR，加录音锁 |
| 识别结果未回填文本框 | `completed` 事件 `result` 为空 | 用 `interimTextRef` 兜底，保留最终 interim 结果 |
| **GitHub HTTPS push 频繁超时** | 本机 port 443 / HTTP2 framing 错误 | **切换为 SSH**（见根 MEMORY.md） |
| 按钮黑底黑字/白底白字 | 批量样式替换时改错了激活态文字色 | 激活态文字按背景反色：黑底配 `#ffffff`，白底配 `#111827` |

---

## 关键决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 框架 | Taro（React） | 与 Web 端 React 技术栈匹配 |
| 用户体系 | 微信 openid → 自动创建用户 | 简化注册流程 |
| 语音方案 | 腾讯云 ASR 2.0 实时 WebSocket（服务端签 wss URL，与 Web 同构 `tencentAsr.ts`） | 2026-12-11 从阿里云 NLS 迁入（小程序侧 12-14 补齐） |
| 分包规划 | 主包 + 6 个分包（practice/zhenti/shenlun/history/supply/focus） | 避免主包 2MB 限制 |
| 视觉风格 | 像素风 App + 灰系（`#f5f5f5` 背景 + 圆角白卡 + 像素图标） | 与参考图风格对齐 |
| 每日任务 | **按完成比例切换 panda 状态**（v2：自定义 1-20 目标） | 比固定次数更灵活 |
| 每日任务入口 | 首页内齿轮弹层（不放「我的」页） | 用户明确要求 |
| Git 协议 | **SSH** | 解决本机 HTTPS 频繁超时 |
| 补给站稀有度 | 2 档：12 普通 + 4 稀有，付费抽 80/20 | 用户要求简化（原 4 档太多） |
| 免费抽状态 | 服务端判定（balance 接口返回 `freeDrawUsedToday`），禁用本地 storage | 本地 storage 有 UTC 时区偏差 + 多端不同步 |
| 补给站主题 | **独立主题池**（pixelPet / nbaStar；第三套 profession「百业同行」2026-12-23 Web 上线，小程序 1.0.4 冻结未同步）：各自抽取、各自图鉴；**学习点与免费抽跨主题共享**；**装备全局唯一**；免费抽固定出 common | 用户选定方案 B，各主题互不干扰 |
| NBA 球星卡稀有度 | 库里 / 杜兰特 / 詹姆斯 = rare，其余 9 人 = common | 按知名度分配 |
| 集齐奖励 / 称号 | **不做**：取消「集齐 16 只 +30 学习点」与称号持久化 | 用户要求简化 |
| 专注切后台策略 | 回前台超 5 分钟弹「继续 / 放弃」（**不自动放弃、不暂停倒计时**）；不做白噪音 / 闹钟提醒 / 跨专注恢复 | 用户选定 |
| 不做的事（通用） | 不做「关于/个人化服务说明」页、不做独立专注统计页（今日累计在首页入口卡片展示） | 用户要求极简 |

---

## 技术细节

### 微信登录流程
`wx.login()` 取 code → POST `/api/auth/wechat-login` → 后端 code 换 openid → 查找/创建 User → 返回 JWT → 小程序存 token，后续请求带 Authorization

耗时链路（2026-12-15 实测）：小程序 → Vercel `sin1`（TLS+TTFB 1.5–2s）→ `api.weixin.qq.com`（0.4–16s 抖动）。服务端已加 `AbortController` 3s 超时 + 1 次重试（最坏约 6s），前端首页/我的页登录请求 `timeout: 15000` 并区分超时文案。首页登录按钮无反馈也一并修（`loggingIn` 禁用 + 「登录中…」）。

### 绑号制流程
Web 端个人中心生成绑定码（32 位大写，5 分钟有效）→ 小程序「我的」输入绑定码 → 后端关联 openid 到 Web 用户 → 重新登录继承 Web 账号会员权限和练习记录

### 分包结构
```
subpkg-practice/    ← AI练习（选题/作答/批改/自定义题目/套题训练）
subpkg-zhenti/      ← 真题参考（列表/详情）
subpkg-shenlun/     ← 申论训练（列表/详情/OCR）
subpkg-history/     ← 练习记录（列表/详情）
subpkg-supply/      ← 补给站（抽卡机/图鉴/详情）
subpkg-focus/       ← 专注（番茄钟 timer）
```

### 语音答题实现（2026-12-14 已迁腾讯云 ASR 2.0）
- 组件：`src/components/VoiceInput/index.tsx`（**全内联样式**，Taro 不编译组件 SCSS）
- 逻辑：`src/utils/tencentAsr.ts`（仅消息解析/分片合并与 Web `src/lib/tencentAsrShared.ts` 同源，改解析逻辑两端同步；引擎由服务端 `/api/voice/tencent-sign` 决定，本文件不定义引擎常量）
- 后端：`/api/voice/tencent-sign` 下发已签名 wss URL（SecretKey 不下发小程序）。Web 端另有 `cos-sign` / `tencent-file` 供浏览器上传录音，小程序不用
- 流程：按住 → 立即 `recorder.start({format:'PCM', sampleRate:16000, numberOfChannels:1, frameSize:8})` → 并行拉签名 → `Taro.connectSocket` → `onFrameRecorded` 发 ArrayBuffer（未连通先缓存，`onOpen` 回放）→ 松手发 `{type:'end'}` → 等 `final:1`，兜底 2.5s
- **顺序不能反**：拉签名要 1–2 秒，若「连上再录音」会吞掉开头，且用户快速松手时录音停不下来
- 必须在小程序后台配 **socket 合法域名 `wss://asr.cloud.tencent.com`**（旧阿里云方案对应 `wss://nls-gateway.cn-shanghai.aliyuncs.com`）
- 注意：小程序组件 SCSS 不编译，必须用内联 style；真机与模拟器表现差异大，务必真机测试
- **使用位置（重要）**：语音只挂在**面试类**作答页——单题 `subpkg-practice/pages/question`、套题 `set-question`、自定义题 `custom`、真题复盘 `subpkg-zhenti/pages/detail`；**申论 `subpkg-shenlun/pages/detail` 不要放语音**，写作场景用打字/OCR。与 Web 端分布一致（Web 也只在 practice / set answer / zhenti / custom-question）。2026-12-14 曾把语音错挂在申论、而面试练习一个都没有，属功能位置错配，已纠正
- 套题是多题数组状态，回填要走 `handleVoiceChange` 适配器：VoiceInput 以 updater 形式回调，需算出「当前题」完整文本再写回，否则会串题
- 历史教训：2026-12-11 只在 Web 端完成迁移并删了 `/api/voice/aliyun-token`，小程序仍请求该接口 → **404 不可用 3 天**；12-14 小程序侧补齐，`src/utils/aliyun-nls/` 已移除

### 每日任务状态机
- 工具模块：`src/utils/dailyTask.ts`
  - `getDailyTask()`：返回 `{ count, target, progress, stage }`
  - `completeDailyTask()`：完成一次练习后 `count < target` 时 +1
  - `setDailyTaskTarget(n)`：设置目标（1-20）
  - `getMascotStage(count, target)`：按比例返回 0/1/2（阅读/写作/点赞）
- 存储：localStorage key `dailyTask`，跨天只重置 `count` 不重置 `target`
- 4 个练习完成点调用 `completeDailyTask()`：单题/套题/真题批改/申论批改
- UI 入口：首页内齿轮图标（`.target-gear`）→ 弹层 → 预设按钮 1/3/5/10 + 步进器

### 像素风图标
- 4 个训练模块图标：`src/assets/icons/{microphone,scroll,newspaper,clock}.png`
- 每个图标 16×16 网格 × 6px = 96×96 PNG
- 配色（4 档灰 + 轻微主题色调）：话筒 `#4a5568/#7888a0/#eef2f8`；笔记本 `#4a5560/#78a088/#eef8f2`；报纸 `#555048/#a09878/#f8f4ee`；时钟 `#504a55/#8878a0/#f4eef8`
- 渲染：`image-rendering: pixelated` 保持锐利
- 容器：56×56 圆角 14px，背景为对应浅色

### 补给站（抽卡集卡）
- 货币「学习点」获取：单题/真题/申论 +1、套题 +3、专注 30/60 分钟 +2/+4、签到 +1、分享双方各 +1（每日上限 10 次）、重复抽 +2；抽奖 3 点/次（无十连抽），每日 1 次免费（固定出普通）
- 后端 API：`/api/supply/{balance,earn,draw,collection,equip,share,share/claim}`；分享抽使用 `source: 'share'` + `shareToken`；逻辑库 `daijinli-web/src/lib/supply.ts`
- 16 萌宠素材：`src/assets/collection/pet-*.png`（120×120 透明底），`utils/collectionAssets.ts` 映射 imageUrl → 本地资源（原 `petAssets.ts` 空壳已于 2026-12-24 删除）
- 抽卡机页（`subpkg-supply/pages/draw/`）：白底机身 + 三滚筒错停（1.0/1.3/1.6s）+ 可点拉杆；滚动用 `setInterval` 100ms 切图
- 免费抽：服务端判定（PointsLog 今日 `free:` 记录），页面 catch 到「免费已用完」自动同步状态（错误自愈）
- 早期去底 Python 脚本与 `assets-concepts/` 原图素材均已于 2026-12-24 从仓库移除（git 历史可查；早期素材已入库）

### 专注（番茄钟）
- 后端：`FocusSession` 模型（userId/duration/status/startedAt/endedAt/pointsAwarded）；逻辑库 `daijinli-web/src/lib/focus.ts`（`endFocusSession` 服务端校验 `elapsed ≥ duration − 5s` 容差，否则标记 `cheated` 不发点）；API：`POST /api/focus/start`、`POST /api/focus/end`(action: complete|abandon)、`GET /api/focus/today`、`GET /api/focus/active`（清理遗留 active session，防「已有专注进行中」卡死）
- 小程序：`subpkg-focus/pages/timer/`，三态机 `select → focusing → completed`
- ⚠️ 踩坑（2026-07-21）：倒计时关键值（startedAt / duration / sessionId）**必须用 `useRef` 存**——用 `useState` 时 ticker 闭包捕获到 `null`，倒计时完全不动

---

## 2026-12-24 本地源码维护（均已本地 commit；线上 1.0.4 不受影响）
- 评分配色统一 80/60（`fcb476f` 已 push）；24 处直连 `Taro.request` 与硬编码域名全部收口 `src/utils/request.ts`（`1aeb398` 已 push，`RequestError` 保留 403 分支）。
- 清理：删未引用图片 24 张（含旧 `turtle-mascot-*`）、死导出 `petAssets.ts` 与 `tencentAsr.ts` 付费默认引擎常量、已入库的 `assets-concepts/` 与 4 个 Python 脚本（`ebe4b2f` 已 push）；`src/pages/shenlun/shenlun.tsx` 写死的题库数字改为 9 年（2018-2026）/27 套/109 题（本地改动）。
- 配色与等级小重复收口：新建 `src/utils/scoreStyle.ts`（`getScoreColor` / `getScoreLevel`，80/60 规则），替换 6 个页面的重复本地函数（`news.tsx` 10 分制配色不适用，保留独立实现）。
- 本文件此前自 12-18 起未提交的更新（1.0.5 审核失败保留 1.0.4 等）经核对有效，于 2026-12-24 一并本地提交。
