const fs = require('node:fs');
const path = require('node:path');

const profiles = {
  launcher: { id: 'launcher', label: 'EDUCORE Escola', port: null, description: 'Escolha o painel institucional' },
  direccao: { id: 'direccao', label: 'EDUCORE Direção', port: 8444, description: 'Gestão e administração da escola' },
  secretaria: { id: 'secretaria', label: 'EDUCORE Secretaria', port: 8445, description: 'Registos, admissões e comunicação' },
  financeiro: { id: 'financeiro', label: 'EDUCORE Financeiro', port: 8447, description: 'Cobranças, pagamentos e despesas' },
};

const requested = process.argv[2] || process.env.EDUCORE_PROFILE || 'launcher';
if (!profiles[requested]) {
  console.error(`Perfil inválido: ${requested}. Use launcher, direccao, secretaria ou financeiro.`);
  process.exit(1);
}

const target = path.join(__dirname, '..', 'src', 'profile.json');
fs.writeFileSync(target, `${JSON.stringify(profiles[requested], null, 2)}\n`);
console.log(`Perfil de build: ${profiles[requested].label}`);
