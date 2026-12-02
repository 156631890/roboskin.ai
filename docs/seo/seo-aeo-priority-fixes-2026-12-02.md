# SEO/AEO 优先修复简报（供后续 Codex 落地）

核查日期：2026-12-02。核查对象是本仓库 `main`（当时最新提交 `0c30a52`）和线上 `https://roboskin.ai`。

本文件是实施简报。引入本文件的变更只增加这份说明，不修改站点路由、sitemap、重定向、结构化数据或研究索引。下面的代码改动留给后续实现 PR。

## 已核对的站点事实

这些结论用来替换外部审计里过宽或过期的说法。后续实现以本节为准。

- 站点定位与审计一致。关于页写明公开研究资源和付费、基于公开来源的研究服务，并写明本站不是硬件厂商、产品目录或采购渠道：`src/app/about/page.tsx`，`src/components/ResearchResourceActions.tsx` 中的 `researchPositioning`。
- 域名注册日期与审计一致。RDAP 记录 `roboskin.ai` 的 `registration` 为 `2026-01-03T03:04:28.186Z`，到期 `2028-01-03`。权威 DNS 是 Cloudflare（`aitana.ns.cloudflare.com`、`gannon.ns.cloudflare.com`）。当天从本环境解析到的地址 `76.76.21.21` 由 Vercel 应答。
- 线上 `https://roboskin.ai/sitemap.xml` 有 224 个 `<loc>`，与审计的 URL 数量一致。224 个 `<lastmod>` 全部落在 2026 年 11 月，其中 150 个是 `2026-11-04T00:00:00.000Z`，38 个是 `2026-11-03T00:00:00.000Z`。这是 sitemap 上的修改日期，不能单独当成 224 页都在 11 月重写过正文。
- 低可见度的主因仍然不宜写成“缺页面”。`public/llms.txt`、组织 JSON-LD、FAQ 和知识图谱路由已经存在。仓库内 2026-08-22 的外链记录是 3 个引荐域，不是零：`github.com`、`roboticsandautomationnews.com`、`roboticstomorrow.com`（`docs/seo/outreach/README.md`）。相对 224 个 sitemap URL，站外可引用提及仍然少。历史 Search Console 快照里的外链数更早、更低，不能覆盖这份 8 月记录。
- 名称冲突三项都成立，但仓库只完整处理了其中一项。见第 3 节。
- `http://roboskin.ai/` 返回 HTTP 500 这一条，在 2026-12-02 复测中不成立。见第 2 节。

## 仓库内：后续实现

### 1. 让 `news-sitemap.xml` 成为完整、合法的 Google News sitemap

**现状**

生成器是 `src/app/news-sitemap.xml/route.ts`，时间窗口在 `src/lib/news-sitemap.ts`：`getRecentNewsPosts()` 只保留 `date` 落在最近 2×24 小时内的 `newsPosts`。

窗口内有文章时，每条 URL 包含 `news:publication`、`news:name`、`news:language`、`news:publication_date`、`news:title`。窗口为空时，同一文件第 34–36 行改输出 `newsPosts[0]` 的一个 `<loc>`，并且不写任何 `news:*` 字段。

2026-12-02 线上文件正好是这条回退，正文 258 字节，只有：

`https://roboskin.ai/news/non-imaging-optical-tactile-sensor-selection`

该 id 是 `src/lib/news-data.ts` 里 `newsPosts[0]`，`date` 为 `2026-11-25`。源数据共 83 篇新闻，最新日期就是 `2026-11-25`，所以当天 48 小时窗口为空。主 sitemap 已经收录全部 83 个 `/news/` URL；缺的是 Google News 字段，不是新闻页本身。

`tests/discovery-output.test.mjs` 目前把这条回退锁进测试（匹配 `recentPosts.length === 0 && newsPosts[0]` 和 `fallbackEntry`）。`docs/seo/search-console-monitoring.md` 把“无 `news:news` 的最新文章 URL”写成当时的操作说明。`vercel.json` 已为 `/news-sitemap.xml` 设置 `Content-Type: application/xml; charset=utf-8`。`public/crawler-robots.txt` 已声明该 sitemap。

**目标行为**

- 只输出最近 2 天内的新闻。保留 `getRecentNewsPosts()` 的 48 小时窗口。
- 每个 `<url>` 都带齐 Google News 必填字段：`news:publication/news:name`、`news:publication/news:language`（继续用 `en`）、`news:publication_date`、`news:title`。
- `news:publication_date` 写成与过滤函数同一时区的 W3C 时间：`${post.date}T00:00:00Z`。`news:name` 继续用 `site.name`（`RoboSkin.ai`）。`loc` 继续走 `canonicalUrl()`，保持 `https://roboskin.ai` 顶点域名。
- 窗口为空时输出带两个命名空间的空 `<urlset>`，里面没有任何 `<url>`。删掉裸 `<loc>` 回退。
- `public/crawler-robots.txt` 继续列出该 sitemap。内容类型路由保持不变。

**验收**

- 导出的 `/news-sitemap.xml` 以 `<?xml version="1.0" encoding="UTF-8"?>` 开头，并包含 `xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"`。
- 若存在 `<loc>`，同一 `<url>` 内必须同时有 `news:name`、`news:language`、`news:publication_date`、`news:title`。
- `<loc>` 数量等于 `date` 落在生成时刻之前 48 小时内的 `newsPosts` 数量。以 2026-12-02 的数据，这个数量是 0，文件中不应再出现 `non-imaging-optical-tactile-sensor-selection`。
- 更新 `tests/discovery-output.test.mjs`，改为断言不存在裸 loc 回退，并断言日期带 `T00:00:00Z`。
- 在 `scripts/verify-export.mjs` 现有 news sitemap 检查旁增加：有 `<loc>` 时必须有 `news:title`。
- 历史监测文档保持原样。后续实现不要为了“填满新闻 sitemap”而新增一批同质新闻短讯，也不要把 83 篇旧闻塞进这个 2 日窗口。主 sitemap 继续承担全量新闻发现。

### 2. `http://roboskin.ai/` 的 HTTPS 跳转

**现状（复测结果，覆盖审计中的 HTTP 500）**

2026-12-02 对本环境的未跟随重定向请求：

| 请求 | 状态 | Location |
| --- | --- | --- |
| `http://roboskin.ai/` 与 `http://roboskin.ai` | `308` | `https://roboskin.ai/` |
| `http://www.roboskin.ai/` | `308` | `https://www.roboskin.ai/` |
| `https://www.roboskin.ai/` | `308` | `https://roboskin.ai` |
| `https://roboskin.ai/` | `200` | — |

响应头 `server: Vercel`。HTTPS 响应带 `strict-transport-security: max-age=63072000`。仓库里没有协议升级规则。`next.config.ts` 没有 `redirects`。`vercel.json` 第 51–76 行只把主机名 `www.roboskin.ai` 308 到顶点域名；`config/protected-redirects.json` 只包含 6 条站内旧路径。

**目标行为**

后续实现默认不改重定向代码。现网顶点 HTTP 已经 308 到 `https://roboskin.ai/`。

只有在实现者自己的客户端再次拿到 `http://roboskin.ai/` 的 `5xx` 时才处理，并且处理位置是 Vercel 域名或 DNS，而不是新增 Next.js 页面或 middleware。`vercel.json` 的路由在 Vercel 边缘完成 HTTP→HTTPS 之后才生效，加一条应用内规则不能修复边缘本身的 500。

**验收**

- 不跟随重定向时，`GET http://roboskin.ai/` 返回 `301` 或 `308`，`Location` 为 `https://roboskin.ai/` 或 `https://roboskin.ai`。
- `GET https://roboskin.ai/` 返回 `200`。
- `www` 最终仍落到顶点域名，且不形成循环。
- 若复测仍是 308/200，本项的 diff 应为空。

### 3. 独立消歧页，并收紧实体标记

**现状**

全站组织标记在 `src/lib/seo.ts` 的 `buildOrganizationJsonLd()`，由 `src/app/layout.tsx` 输出。

- `sameAs` 只有 `src/content/site.ts` 的 `verifiedProfiles`：`https://github.com/roboskin-ai`。
- `disambiguatingDescription` 写了独立研究平台，并排除前 EU FP7 ROBOSKIN 联盟和“类似名称的产品”，没有点名 BeBop，也没有点名 2026 年 MEMS 论文。
- 已有研究页 `/research/eu-roboskin-project`（`src/app/research/eu-roboskin-project/page.tsx` 与 `src/content/seo-topic-pages.ts` 中 `path: '/research/eu-roboskin-project'`）。它说明 CORDIS 项目 231500、2009-05-01 至 2012-04-30、热那亚大学协调，以及 2013 年 Springer 章节 DOI `10.1007/978-3-7091-1379-0_43`。这是项目档案，不是同时区分三个同名对象的品牌页。
- 仓库内没有 BeBop RoboSkin 或 MEMS RoboSkin 论文的消歧页。2026-12-02 的 Wikidata `wbsearchentities` 对 `RoboSkin`、`ROBOSKIN`、`roboskin.ai` 均无命中。`BeBop Sensors, Inc.` 已有条目 `Q141964457`。

三个需要分开的对象：

| 对象 | 可核对身份 | 与本站关系 |
| --- | --- | --- |
| BeBop RoboSkin | BeBop Sensors 的织物触觉产品，产品页 `https://bebopsensors.com/robotics/` | 另一家公司的产品 |
| EU FP7 ROBOSKIN | `https://cordis.europa.eu/project/id/231500`，协议 231500 | 已结束的科研项目；沿用现有项目页 |
| MEMS RoboSkin 论文 | Thomas Kammerhofer、Thomas Fazokas、Thomas Thurner，*e+i Elektrotechnik und Informationstechnik*，在线发表 2026-09-29，DOI `10.1007/s00502-026-01455-0`，`https://doi.org/10.1007/s00502-026-01455-0` | 勒奥本矿业大学的传感器论文；本站未把它认作自有产品 |

**目标行为**

新增可索引页面 `/about/name`。

- 新建 `src/app/about/name/page.tsx`。
- 在 `src/lib/seo.ts` 的 `pageSeo` 增加 `/about/name`，`index: true`，面包屑为 Home → About → Name。`src/app/sitemap.ts` 会通过 `seoRoutes` 自动收录。
- 页面使用现有 `buildPageMetadata`、`buildPageJsonLd`、`buildBreadcrumbJsonLd`。H1 直接说明 RoboSkin.ai 与上表三方不是同一实体。正文用一张四行对照表（本站、BeBop、EU FP7、MEMS 论文），每行给出上表中的识别 URL。EU 行链接到现有 `/research/eu-roboskin-project`，不要复制该页的资助表格。
- 关于页现有“类似名称”段落（`src/app/about/page.tsx`）增加指向 `/about/name` 的链接。`src/content/site.ts` 的 `footerNavigation` 里 “RoboSkin.ai” 一列，在 About 旁加入该页。`public/llms.txt` 的 Important Pages 增加一条绝对 URL 说明。
- 把 `https://roboskin.ai/about/name` 写入 `config/protected-urls.json`。`tests/url-contract.test.mjs` 现有 `assert.equal(protectedUrls.length, 229)` 改为 `230`。`scripts/verify-export.mjs` 用受保护 URL 减去 `config/protected-redirects.json` 的 6 条重定向，再加单独的 `/research-index`，得到 sitemap 期望集；因此 sitemap 会从 224 变为 225，无需另写死 URL 总数。
- 组织 JSON-LD：把 `disambiguatingDescription` 写成点名这三方的一句话；增加 `subjectOf`，值为 `canonicalUrl('/about/name')`。
- `sameAs` 只放本实体自己的 URL。今天仍只有 `https://github.com/roboskin-ai`。BeBop 产品页、CORDIS、MEMS DOI、以及 Wikidata `Q141964457` 都是其他实体，不能写入 `sameAs`。

**验收**

- `/about/name` 返回 200，有唯一 H1、自引用 canonical、可索引 robots，并出现在 sitemap。
- 首页组织 JSON-LD 的 `disambiguatingDescription` 同时出现 BeBop、FP7 231500 和 DOI `10.1007/s00502-026-01455-0`，且 `subjectOf` 指向该页。
- `sameAs` 数组在 Wikidata 人工确认前长度仍为 1。
- 现有 `/research/eu-roboskin-project` 的资助数字、日期和 DOI 保持不变。

Wikidata 条目的创建属于下一节的人工步骤。实现 PR 在拿到已核对的 Q 号之前，不要把任何 Wikidata URL 写进 `verifiedProfiles`。

### 4. 给研究索引一个可引用的 DOI

**现状**

可引用版本是冻结快照 `v2026.08.22`，不是页面每次改版。

- 元数据：`src/lib/research-index-release.ts`。`version` 为 `v2026.08.22`，`recordCount` 来自快照，现为 30。引用和 BibTeX 的定位符是 `https://github.com/roboskin-ai/tactile-research-index/releases/tag/v2026.08.22`。对象里没有 `doi`。
- 快照文件：`public/releases/research-index/v2026.08.22/research-index.json`（`count: 30`，`updated: 2026-08-22`）和同目录 `research-index.csv`。
- 页面 `src/app/research-index/page.tsx` 直接渲染 `researchIndexRelease.citation` 和 `.bibtex`。页内说明实时目录与这份冻结发布的记录内容一致，2026-09-13 的说明文字没有因此发布新版本。
- `buildResearchIndexJsonLd()`（`src/lib/seo.ts`）的 Dataset 已有 `version`、`license`（CC BY 4.0）和 `sameAs`（数据集仓库 URL 与 release URL）。`citation` 仍是 GitHub release URL，没有 DOI `identifier`。
- 2026-12-02 该 GitHub release 返回 HTTP 200。Zenodo 上按 “RoboSkin Tactile Research Index” 检索不到这份数据集。不要编造 `10.5281/zenodo.…`。

**目标行为**

DOI 注册不能在本网站仓库内完成。具体做法分成一次外部登记和随后的单点代码接线。

1. 在数据集仓库 `roboskin-ai/tactile-research-index` 上，对已经存在的 tag `v2026.08.22` 使用 Zenodo 的 GitHub 发布集成，取得 DataCite DOI。登记的文件必须是上述 JSON 与 CSV，许可保持 CC BY 4.0，版本号保持 `v2026.08.22`，创作者名称与现有引用一致（RoboSkin.ai Editorial Team）。不要为了申请 DOI 再切一个新的索引版本，也不要改 30 条记录的内容。
2. 若该仓库的 Zenodo 集成暂时不可用，则用 Zenodo 网页把这两个文件作为同一版本手工上传，并把 GitHub release URL 填为 related identifier。两种做法只登记这一份冻结快照。
3. 拿到真实 DOI 字符串后，只在本仓库改这些位置：
   - `src/lib/research-index-release.ts`：增加 `doi`（`10.` 开头）和 `doiUrl`（`https://doi.org/` 加该 DOI）。`citation` 与 `bibtex` 保留版本号和 GitHub release URL，并加入 `doi`。BibTeX 增加 `doi = {...}`。
   - `src/lib/seo.ts` 的 `buildResearchIndexJsonLd()`：Dataset 增加 `identifier`，类型为 `PropertyValue`，`propertyID` 为 `doi`，`value` 为 DOI 字符串。把 `doiUrl` 追加进现有 `sameAs`。`citation` 改为 `doiUrl`。GitHub 的两个 URL 继续留在 `sameAs`。
   - `src/app/research-index/page.tsx`：在 “Cite the index with its reviewed version” 一节，于现有 release 链接旁增加指向 `doiUrl` 的可见链接。引用段落继续读 `researchIndexRelease`，避免第二份引用文案。
   - `public/llms.txt` 里指向 tactile-research-index 仓库的那一条补上 DOI URL。
   - `tests/research-index.test.mjs`：断言 `doi` 匹配 `^10\.\d+/`，并且 `buildResearchIndexJsonLd` 含有该 `propertyID`。

没有真实 DOI 时，实现 PR 停在登记说明，引用继续使用 GitHub release。不要写入占位 DOI，也不要用只放在本仓库的 `CITATION.cff` 宣称 DOI 已经完成。Crossref 文章 DOI 不适用于这份 CC BY 数据集。

**验收**

- 页面、BibTeX、Dataset JSON-LD 和 `llms.txt` 出现同一个 `https://doi.org/10.` URL。
- `https://doi.org/<doi>` 解析到的版本是 `v2026.08.22`，文件与 `public/releases/research-index/v2026.08.22/` 的 30 条记录一致。
- 索引记录数仍为 30，`researchIndexUpdatedAt` 仍为 `2026-08-22`。

## 仓库外：人工步骤

这些事项不要放进后续 Codex 的代码 diff。

- **确认 Search Console 与 Bing Webmaster，并提交当前 sitemap。** 仓库文档显示两边都曾经接通过：`docs/seo/search-console-monitoring.md` 记录 2026-08-22 的 sitemap 读取；`docs/seo/traffic-dashboard-guide.md` 记录 2026-09-19 Bing 成功发现 126 个 URL。那是旧快照。人工需要确认资源属性仍验证通过，并重新提交现在的 `https://roboskin.ai/sitemap.xml`（224 个 URL；消歧页上线后为 225）。同时看 `https://roboskin.ai/news-sitemap.xml` 在空窗口下是否被接收。本仓库没有这两个账号的凭据。
- **Wikidata。** 2026-12-02 没有 RoboSkin.ai 条目。由人新建网站条目，官方网站设为 `https://roboskin.ai`，并用 `different from`（P1889）或条目描述指向 BeBop Sensors（`Q141964457`）、EU FP7 231500 和 DOI `10.1007/s00502-026-01455-0`，前提是这些对象在 Wikidata 上有合适目标。创建并核对之后，把该条目的 `https://www.wikidata.org/wiki/Q…` URL 交给后续一次很小的代码变更，追加到 `site.verifiedProfiles`。在此之前不要写 `sameAs`。
- **实验室与行业媒体的站外引用。** 继续沿用 `docs/seo/outreach/README.md`：可抓取、编辑选择、公开联系方式、一次跟进后停止。优先让实验室或行业报道引用具体研究页或研究索引。不要为了外链再增加一批同质新闻短讯。不要把 Cupnora、oveJewelry、Elosung、Brandfolia 互相交叉链接进本站；`docs/ga4.md` 里出现的分析账号名称也不是公开友情链接。

## 后续实现的完成定义

1. 新闻 sitemap 在空窗口下没有裸 `<loc>`，有文章时每条都带齐 Google News 必填字段，现有测试与 `verify-export` 已改。
2. HTTP 顶点复测仍为 308/200，或仅在复测仍为 5xx 时改边缘配置。
3. `/about/name` 已上线、进 sitemap 和 `protected-urls.json`，组织标记点名三个同名对象，且 `sameAs` 没有误绑。
4. 研究索引要么显示一个可解析的 `v2026.08.22` DOI，要么明确停在“DOI 尚未登记”，引用仍指向现有 GitHub release。
5. Search Console、Bing、Wikidata 和站外引用保持为人工清单，不出现在该代码 PR 的功能改动里。
