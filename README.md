# 观玄 MVP（第一阶段可运行原型）

这是一个可本地启动的 PWA 前端原型，重点验证：典籍目录、外部来源入口、PDF 本地预览、阅读页码、书签、笔记。

## 运行环境
- Node.js 20 或更高版本
- npm

## 启动
```bash
npm install
npm run dev
```
浏览器打开 http://localhost:3000

## 当前版本已经能做什么
- 首页与典籍分类、搜索
- 预置典籍目录示例（均指向维而道网站入口，不代表已取得全文）
- 打开外部书目说明并跳转原站
- 选择本地 PDF 并在浏览器中预览
- 页码输入、上一页/下一页、缩放参数
- 书签、笔记、阅读进度保存在当前浏览器 localStorage
- PWA manifest，可在后续补充图标并部署 HTTPS 后安装

## 当前版本的明确限制
1. 本地上传使用浏览器临时 Object URL，刷新或关闭页面后需重新选择 PDF。
2. 进度、书签和笔记只保存在当前浏览器，不会跨设备同步。
3. 外部书籍只提供原站入口，不抓取或复制原站内容。
4. 这是第一阶段前端原型，不包含账号登录、云端 PDF、OCR、AI 伴读或知识图谱。
5. 浏览器内嵌 PDF 的翻页、缩放能力取决于设备浏览器；后续建议换成 PDF.js 阅读器以获得一致体验。

## 接入 Supabase
1. 创建 Supabase 项目。
2. 在 SQL Editor 执行 `supabase/schema.sql`。
3. 在 Storage 创建 Private bucket：`private-books`。
4. 按 SQL 文件注释配置 Storage RLS Policies。
5. 下一步开发 Supabase Auth、私有文件上传/签名 URL，以及把 localStorage 数据迁移到数据库。

## 目录结构
```text
guanxuan-mvp/
├── public/
│   └── manifest.json
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── lib/
│       └── books.ts
├── supabase/
│   └── schema.sql
├── package.json
└── README.md
```

## 版权与来源策略
- 维而道：仅保存经核实的书目元数据与原站链接。
- 用户上传：仅允许上传本人拥有或已获授权的文件。
- 公版古籍：仍需核验具体整理本、点校本、扫描件及数字化版本的权利状态。
- 不绕过登录、会员、下载限制或技术访问控制。
