/** 截断过长的字符串 */
function truncate(str: string, maxLen = 65_535): string {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

export { truncate };
