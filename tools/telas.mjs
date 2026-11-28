// Capturas reais do app para os celulares do site. Converte os PNGs tirados no celular
// (Imagens\Zelo\celular) para WebP em public/telas e gera src/app/shared/telas.ts com o
// endereço de cada uma, versionado pelo conteúdo (?v=…).
// Uso: node tools/telas.mjs             (mude a lista quando houver capturas novas)
//      node tools/telas.mjs --versoes   (só refaz telas.ts a partir dos WebP que já existem)
//
// Por que a versão: o servidor manda o navegador guardar /telas/* por um ano sem perguntar
// de novo (public/_headers). Com o mesmo nome, uma captura nova nunca chegaria a quem já
// visitou o site; com ?v= mudando junto com o arquivo, o endereço muda e ela é baixada.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const pasta = resolve(homedir(), 'Pictures', 'Zelo', 'celular');
// Capturas de 27/11 (16:18 a 16:28) num Galaxy A54 (1080 × 2340), com a barra de status real
// do Android, sem notificações.
// A Conta (f_conta) ficou de fora: o registro rejeitado mostra "Propaganda política".
const telas = {
  'lista-escuro': 'a_lista_noturno.png',
  'lista-claro': 'a_lista_claro.png',
  'registrar-foto-escuro': 'b_registrar_com_foto_noturno.png',
  'registrar-foto-claro': 'b_registrar_com_foto_claro.png',
  'registrar-semfoto-escuro': 'c_registrar_sem_foto_noturno.png',
  'registrar-semfoto-claro': 'c_registrar_sem_foto_claro.png',
  'apoiado-escuro': 'd_detalhe_apoiado_noturno.png',
  'apoiado-claro': 'd_detalhe_apoiado_claro.png',
  'votacao-escuro': 'e_votacao_noturno.png',
  'votacao-claro': 'e_votacao_claro.png',
  'semfoto-escuro': 'g_detalhe_sem_foto_noturno.png',
  'semfoto-claro': 'g_detalhe_sem_foto_claro.png',
};

if (!process.argv.includes('--versoes')) {
  // A alça do painel lateral do Samsung deixa um traço verde nas 11 primeiras colunas da borda
  // esquerda (y 508 a 724): corta 14 px dos dois lados (igual, para a tela seguir centralizada).
  const CORTE = 14;
  for (const [nome, arquivo] of Object.entries(telas)) {
    const img = sharp(resolve(pasta, arquivo));
    const { width, height } = await img.metadata();
    const info = await img
      .extract({ left: CORTE, top: 0, width: width - CORTE * 2, height })
      // 640 px de largura bastam para o maior celular do site (cerca de 300 px, em 2x)
      .resize({ width: 640 })
      .webp({ quality: 84 })
      .toFile(resolve('public/telas', `${nome}.webp`));
    console.log(nome, `${info.width}x${info.height}`, info.size);
  }
}

const linhas = Object.keys(telas).map((nome) => {
  const arquivo = `telas/${nome}.webp`;
  const v = createHash('sha256').update(readFileSync(resolve('public', arquivo))).digest('hex').slice(0, 10);
  return `  '${nome}': '${arquivo}?v=${v}',`;
});
writeFileSync(
  resolve('src/app/shared/telas.ts'),
  `// Gerado por tools/telas.mjs: não edite à mão.\n` +
    `// Endereço de cada captura do app, com a versão do conteúdo (o navegador guarda /telas/* por um ano).\n` +
    `export const TELAS = {\n${linhas.join('\n')}\n} as const;\n`,
);
console.log('src/app/shared/telas.ts', linhas.length, 'telas');
