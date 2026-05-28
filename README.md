# Datwyler Mini-program

## GLP-1 表单合并

- 微信后台上传时只使用当前 `datwyler-mini` 项目；`wechat_miniprogram` 的表单代码已经合并进这里，不需要作为第二个小程序上传。
- 合并后的用户信息页：`miniprogram/pages/glp1-form/glp1-form`
- 小程序码目标页：`pages/glp1-form/glp1-form`
- iParllay 表单接口：`https://m.parllay.cn/form/saveUser`
- PDF 邮件云函数：`cloudfunctions/sendGlp1Checklist`
- 小程序码生成云函数：`cloudfunctions/createGlp1FormWxacode`

`pages/glp1-form/glp1-form` 是隐藏活动页，不在 tabBar 中，也不从首页、资料库、联系我们等页面提供入口。用户只能通过专属小程序码进入；填写过程中可点“返回首页”回到 `pages/manufacture-standard/manufacture-standard`，回去后没有入口再回到表单页。

开发调试时，可在微信开发者工具顶部“编译模式”中选择 `DEBUG GLP-1 Form`。这个入口只存在于 `project.config.json` 的开发工具配置中，不会展示给线上用户。

`sendGlp1Checklist` 会在表单提交成功后通过 SMTP relay 发送 `Datwyler GLP-1 Assurance Checklist-CHN.pdf`。原始 PDF 超过 5 MB 邮件限制，云函数内置附件已压缩到约 2.2 MB。
该云函数没有 npm 依赖，部署时选择“上传并部署：所有文件”，不要选择“云端安装依赖”。

部署云函数前，在微信云函数环境变量中配置：

- `SMTP_HOST`
- `SMTP_PORT`（推荐 `465`）
- `SMTP_SECURE`（`465` 用 `true`，`587` 用 `false`）
- `SMTP_FROM`
- `SMTP_USER`
- `SMTP_PASS`
- `GLP1_EMAIL_BCC`（可选）
- `GLP1_EMAIL_REPLY_TO`（可选）
- `SMTP_CONNECTION_TIMEOUT`（可选，默认 `20000`）
- `SMTP_GREETING_TIMEOUT`（可选，默认 `15000`）
- `SMTP_SOCKET_TIMEOUT`（可选，默认 `45000`）

`sendGlp1Checklist` 已配置云函数超时时间为 60 秒，默认使用 `465 + SMTPS`。如果仍出现 `SMTP connection timed out`，且 Proofpoint 确认不需要 IP 白名单，则问题更可能在微信云函数/Tencent Cloud 出站 SMTP 连通性。可在云函数测试里传入 `{ "mode": "diagnostics" }` 先验证 SMTP 连接；如果 465/587 都超时，建议改为企业侧 HTTPS 邮件 API 转发，再由企业侧服务访问 Proofpoint。

生成 `molecular_city.html` 使用的小程序码：

1. 部署 `createGlp1FormWxacode` 云函数。
2. 调用云函数生成 `pages/glp1-form/glp1-form` 的小程序码。
3. 将返回的小程序码图片保存为 `assets/glp1-form-wxacode.png`，或把 `molecular_city.html` 中 `GLP1_MINIPROGRAM_ENTRY.qrImage` 改成该图片的线上地址。
