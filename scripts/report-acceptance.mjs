import {readFileSync,writeFileSync} from 'node:fs';
const items=JSON.parse(readFileSync('docs/acceptance.json','utf8'));
const done=items.filter(x=>x.status==='verificado').length;
if(items.length<8)throw new Error('Catálogo mínimo de oito critérios não pode ser reduzido sem revisão.');
const report='# Checklist de aceitação — King Burger\n\nFonte: docs/acceptance.json. Gerado por node scripts/report-acceptance.mjs.\n\nTotal: '+items.length+' | Verificados: '+done+'\n\n| ID | Critério | Estado | Evidência |\n|---|---|---|---|\n'+items.map(x=>`| ${x.id} | ${x.criterion} | ${x.status} | ${x.evidence} |`).join('\n')+'\n';
writeFileSync('docs/checklist-paridade.md',report);
