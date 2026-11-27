// Capturas reais do app para os celulares do site. Converte os PNGs salvos pelo app de
// Windows (Ctrl+Shift+S, em Imagens\Zelo) para WebP em public/telas.
// Uso: node tools/telas.mjs   (mude a lista quando houver capturas novas)
import sharp from 'sharp';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const pasta = resolve(homedir(), 'Pictures', 'Zelo');
// Capturas de 26/11, em 2x (808 x 1722), com dados de demonstração do banco local.
// A Conta (142315/142330) ficou de fora: o registro rejeitado mostra "Propaganda política".
const telas = {
  'lista-escuro': 'zelo-20261126-141837.png',
  'lista-claro': 'zelo-20261126-142352.png',
  'registrar-foto-escuro': 'zelo-20261126-141910.png',
  'registrar-foto-claro': 'zelo-20261126-142534.png',
  'registrar-semfoto-escuro': 'zelo-20261126-141950.png',
  'registrar-semfoto-claro': 'zelo-20261126-142607.png',
  'apoiado-escuro': 'zelo-20261126-142023.png',
  'apoiado-claro': 'zelo-20261126-142403.png',
  'votacao-escuro': 'zelo-20261126-142121.png',
  'votacao-claro': 'zelo-20261126-142441.png',
  'semfoto-escuro': 'zelo-20261126-142159.png',
  'semfoto-claro': 'zelo-20261126-142417.png',
};
for (const [nome, arquivo] of Object.entries(telas)) {
  const info = await sharp(resolve(pasta, arquivo))
    // metade da largura em 2x basta para o maior celular do site (cerca de 300 px)
    .resize({ width: 640 })
    .webp({ quality: 84 })
    .toFile(resolve('public/telas', `${nome}.webp`));
  console.log(nome, `${info.width}x${info.height}`, info.size);
}
