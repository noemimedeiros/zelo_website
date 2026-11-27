// Copia os termos do app para o site, para os dois mostrarem o mesmo texto e a mesma versão.
// Fonte: zelo_app/lib/features/auth/model/terms.dart. Uso: npm run sync:termos
// O arquivo gerado é versionado: a hospedagem não tem acesso ao repositório do app.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(
  process.env.ZELO_APP ?? resolve(here, '../../zelo_app'),
  'lib/features/auth/model/terms.dart',
);
const target = resolve(here, '../src/app/privacy/terms.data.ts');

// O repositório do app pode vir com quebras de linha do Windows (CRLF).
const dart = readFileSync(source, 'utf8').replaceAll('\r\n', '\n');

/** Junta literais Dart adjacentes ('a' 'b') de um trecho de código. */
function joinLiterals(code) {
  const parts = [...code.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
  return parts.join('').replace(/\\'/g, "'");
}

function constString(name) {
  const m = dart.match(new RegExp(`const ${name} =([\\s\\S]*?);\\n`));
  if (!m) throw new Error(`Não achei ${name} em ${source}`);
  return joinLiterals(m[1]);
}

const consts = {
  kTermsVersion: constString('kTermsVersion'),
  kPrivacyContact: constString('kPrivacyContact'),
  kAgencyRules: constString('kAgencyRules'),
  kTermsChanges: dart.includes('const kTermsChanges') ? constString('kTermsChanges') : '',
};

const interpolate = (text) =>
  text.replace(/\$\{?(k\w+)\}?/g, (_, key) => {
    if (!(key in consts)) throw new Error(`Variável desconhecida: ${key}`);
    return consts[key];
  });

const block = dart.match(/const kTermsSections = \[([\s\S]*?)\n\];/);
if (!block) throw new Error('Não achei kTermsSections');

const sections = [];
for (const m of `${block[1]}\n`.matchAll(/TermsSection\(([\s\S]*?)\),\n/g)) {
  const body = m[1];
  const title = body.match(/'((?:[^'\\]|\\.)*)'/)[1];
  const rest = body.slice(body.indexOf(`'${title}'`) + title.length + 2);
  const ref = rest.match(/^\s*,\s*(k\w+)\s*$/);
  const text = ref ? consts[ref[1]] : interpolate(joinLiterals(rest));
  sections.push({ title, body: text });
}

if (sections.length < 13) throw new Error(`Só ${sections.length} seções: o formato mudou?`);

const out = `// Gerado por tools/sync-terms.mjs a partir de zelo_app/lib/features/auth/model/terms.dart.
// Não edite aqui: mude no app e rode npm run sync:termos.

export const TERMS_VERSION = ${JSON.stringify(consts.kTermsVersion)};

export const PRIVACY_CONTACT = ${JSON.stringify(consts.kPrivacyContact)};

/** O que mudou desde a versão anterior (vazio se o app não informar). */
export const TERMS_CHANGES = ${JSON.stringify(consts.kTermsChanges)};

export const TERMS_SECTIONS: readonly { title: string; body: string }[] = ${JSON.stringify(sections, null, 2)};
`;

writeFileSync(target, out);
console.log(`Termos ${consts.kTermsVersion}: ${sections.length} seções copiadas.`);
