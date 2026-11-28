// Capturas reais do app para os celulares do site. Converte os PNGs tirados no celular
// (Imagens\Zelo\celular) para WebP em public/telas.
// Uso: node tools/telas.mjs   (mude a lista quando houver capturas novas)
import sharp from 'sharp';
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
