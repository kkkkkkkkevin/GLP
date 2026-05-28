# sendGlp1Checklist

This cloud function sends `Datwyler GLP-1 Assurance Checklist-CHN.pdf` to the email address submitted from `pages/glp1-form/glp1-form`.

This function has no npm dependencies; it uses Node.js built-in `net` and `tls` modules for SMTP.

## Environment variables

Set these in the WeChat cloud function environment before deploying:

- `SMTP_HOST`: `smtp-eu.ser.proofpoint.com`
- `SMTP_PORT`: `465` for SMTPS, or `587` for STARTTLS
- `SMTP_SECURE`: `false` for port `587`/`25`, `true` for port `465`
- `SMTP_FROM`: the allowed sender address
- `SMTP_USER`: the relay user name
- `SMTP_PASS`: the relay password

Optional:

- `GLP1_EMAIL_BCC`: internal mailbox for a silent copy
- `GLP1_EMAIL_REPLY_TO`: reply-to address
- `SMTP_CONNECTION_TIMEOUT`: SMTP connection timeout in milliseconds, default `20000`
- `SMTP_GREETING_TIMEOUT`: SMTP greeting timeout in milliseconds, default `15000`
- `SMTP_SOCKET_TIMEOUT`: SMTP socket timeout in milliseconds, default `45000`

The bundled PDF is compressed from the original asset because the SMTP relay max message size is 5 MB.

## Deployment

Use `上传并部署：所有文件`. Do not use `云端安装依赖`; there are no dependencies to install.

## Diagnostics

After deployment, run this cloud function with the following test event to verify SMTP login/connectivity without sending the PDF:

```json
{
  "mode": "diagnostics"
}
```

If the cloud function returns `SMTP connection timed out`, the request did not reach the SMTP service in time. Since Proofpoint says no allowlist is needed, the next check is whether WeChat Cloud/Tencent Cloud outbound networking can reach `smtp-eu.ser.proofpoint.com` on the configured SMTP port. If all SMTP ports time out from WeChat Cloud, move the sender behind an HTTPS API that can access Proofpoint.
