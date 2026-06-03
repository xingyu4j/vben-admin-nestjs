import { UAParser } from 'ua-parser-js';

/** 从请求中提取客户端 IP */
function getClientIp(req: any): string {
  const forwarded =
    req.headers?.['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    req.socket.remoteAddress ||
    req.ip;
  if (forwarded) {
    return (Array.isArray(forwarded) ? forwarded[0] : forwarded)
      .split(',')[0]
      .trim();
  }
  return req.headers?.['x-real-ip'] || req.ip || '';
}

/** 简易 user-agent 解析：提取浏览器和操作系统信息 */
function parseUserAgent(ua?: string) {
  const parser = new UAParser(ua);
  const os = parser.getOS();
  return {
    browser:
      `${parser.getBrowser().name || ''} ${parser.getBrowser().version || ''}`.trim(),
    os: `${os.name || ''} ${os.version || ''}`.trim(),
  };
}

export { getClientIp, parseUserAgent };
