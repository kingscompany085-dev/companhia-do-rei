// Hook PostToolUse: confere a sintaxe de arquivos .js editados pelo Claude.
const { execFileSync } = require('child_process');
let d = '';
process.stdin.on('data', (c) => (d += c)).on('end', () => {
  const f = (JSON.parse(d || '{}').tool_input || {}).file_path || '';
  if (!f.endsWith('.js')) return;
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    process.stderr.write(`Erro de sintaxe em ${f}: as seções do site podem ficar invisíveis.\n${e.stderr}`);
    process.exit(2); // código 2 devolve o erro ao Claude para ele corrigir
  }
});
