// Reduz as fotos de exemplo para o celular do site (WebP, até 720px).
// Uso: node tools/fotos.mjs  (lê da pasta Downloads; ajuste a lista se as fotos mudarem)
import sharp from 'sharp';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const dl = resolve(homedir(), 'Downloads');
const fotos = {
  postes: 'Rua Residencial Sob a Noite Sem Luz.png',
  buraco: 'pexels-humanistagram-31172239.jpg',
  lixo: 'image.jpg',
  calcada: 'takeshiiiit-bricks-175736.jpg',
};
for (const [name, file] of Object.entries(fotos)) {
  const info = await sharp(resolve(dl, file))
    .rotate()
    .resize({ width: 720, height: 720, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(resolve('public/fotos', `${name}.webp`));
  console.log(name, info.width, info.height, info.size);
}
