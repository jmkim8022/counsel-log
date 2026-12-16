// Claude가 파일을 수정할 때마다 docs/ai-edit-log.md 에 자동 기록
const fs = require('fs');
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw || '{}');
    const file = (input.tool_input && input.tool_input.file_path) || '';
    fs.mkdirSync('docs', { recursive: true });
    const line = `- ${new Date().toLocaleString('ko-KR')} | ${input.tool_name} | ${file}\n`;
    fs.appendFileSync('docs/ai-edit-log.md', line);
  } catch (e) { /* 기록 실패는 작업을 막지 않음 */ }
});