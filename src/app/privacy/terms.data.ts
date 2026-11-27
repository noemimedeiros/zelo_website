// Gerado por tools/sync-terms.mjs a partir de zelo_app/lib/features/auth/model/terms.dart.
// Não edite aqui: mude no app e rode npm run sync:termos.

export const TERMS_VERSION = "2026-11-v7";

export const PRIVACY_CONTACT = "Configurações, Relatar um problema, Privacidade e dados";

/** O que mudou desde a versão anterior (vazio se o app não informar). */
export const TERMS_CHANGES = "O que mudou: há problemas sem foto, com título e itens marcados; os termos agora explicam os aparelhos e acessos que guardamos para a segurança da conta, quem nos ajuda a guardar e enviar dados, e tudo o que vem em Baixar meus dados.";

export const TERMS_SECTIONS: readonly { title: string; body: string }[] = [
  {
    "title": "Quais dados coletamos",
    "body": "Para criar a conta: nome, CPF, data de nascimento, e-mail e cidade. Contas de órgão também informam o CNPJ e um comprovante de vínculo. Nos registros: categoria, título, descrição, itens marcados, local e, quando houver, fotos. Também guardamos o que você faz no app: atualizações, apoios, votos, denúncias, sugestões de responsável, contestações e relatos ao suporte."
  },
  {
    "title": "Para que usamos",
    "body": "Para garantir uma conta por pessoa, evitar abusos, publicar os problemas e acompanhar a resposta dos órgãos públicos."
  },
  {
    "title": "O que fica público",
    "body": "Título, descrição, itens marcados, fotos e local do problema ficam visíveis para todos, inclusive para os órgãos responsáveis, assim como as atualizações. Seu nome, CPF e e-mail nunca são publicados, nem mostrados à moderação junto dos registros."
  },
  {
    "title": "Como protegemos o CPF",
    "body": "Não guardamos o número do CPF nem a data de nascimento: mantemos apenas códigos irreversíveis, usados para impedir contas duplicadas e confirmar que é você se precisar recuperar a senha."
  },
  {
    "title": "Localização",
    "body": "Usamos a localização para mostrar problemas perto de você, marcar onde fica o seu registro e, se você permitir, avisar sobre problemas próximos. O ponto do registro fica guardado com ele. Nos avisos, a posição é usada na hora da consulta e não fica guardada. Ao entrar na conta, guardamos só a cidade mais próxima, nunca o ponto."
  },
  {
    "title": "Aparelhos e segurança da conta",
    "body": "A cada entrada na conta, registramos o modelo do aparelho, um código aleatório desta instalação e a cidade, só para proteger você de acessos de outras pessoas. Os acessos são apagados depois de 90 dias. Os aparelhos ficam em Segurança da conta, Aparelhos e acessos, onde você remove o que quiser. O bloqueio do app fica só no seu aparelho: a digital é conferida pelo Android e nunca chega ao Zelo, e o PIN é guardado cifrado."
  },
  {
    "title": "Notificações",
    "body": "Os avisos com o app fechado passam pelo serviço de notificações do Google (Firebase). Eles levam só o título e um resumo, sem seu nome ou e-mail. Você escolhe o que recebe em Configurações, Notificações. Avisos com mais de 90 dias são apagados."
  },
  {
    "title": "Quem nos ajuda a guardar e enviar",
    "body": "Os dados e as fotos ficam no Supabase, os e-mails saem por um serviço de envio (Brevo) e as notificações, pelo Firebase (Google). Eles só tratam os dados para prestar esses serviços. Não vendemos os seus dados nem os usamos para propaganda."
  },
  {
    "title": "Moderação e sanções",
    "body": "A moderação analisa o conteúdo sem saber quem publicou. Para decidir, ela vê o histórico da conta (quantos registros, reprovações e sanções), nunca o nome, o CPF ou o e-mail. Quem descumpre as regras pode receber advertência, ser silenciado (não publica por um tempo) ou suspenso. Quem publicou não fica sabendo quem denunciou. Você é avisado do motivo e pode pedir revisão pelo canal Configurações, Relatar um problema, Privacidade e dados. Cada decisão fica registrada com quem a tomou."
  },
  {
    "title": "Seus direitos (LGPD)",
    "body": "Você pode baixar uma cópia dos seus dados em Configurações, Baixar meus dados: conta, registros, participação, aparelhos e acessos, denúncias, relatos, sanções e termos aceitos. As fotos não vão no arquivo. Você pode corrigir apelido, cidade e e-mail em Dados da conta. Para outros pedidos, como correção do nome ou remoção dos dados, use o canal Configurações, Relatar um problema, Privacidade e dados. Registros já publicados podem continuar visíveis sem vínculo com você, por serem de interesse coletivo."
  },
  {
    "title": "Exclusão da conta",
    "body": "Você pode pedir a exclusão em Configurações, Segurança da conta. A conta fica bloqueada e pode ser reativada em até 30 dias, bastando entrar de novo. Depois disso ela é encerrada: não volta mais pelo app, e os dados continuam guardados no banco, sem uso. Para pedir a remoção dos dados, use o canal Configurações, Relatar um problema, Privacidade e dados."
  },
  {
    "title": "Sua responsabilidade",
    "body": "Você é responsável pelo que publica e declara que é verdadeiro. O Zelo não confirma cada informação nem responde pelo conteúdo enviado por quem usa o app, sem prejuízo dos direitos garantidos por lei. Antes de cada publicação, pedimos que você confirme isso."
  },
  {
    "title": "Contas de órgãos",
    "body": "Conta de órgão responde pelos problemas: não registra, não apoia e não vota. Toda solução passa pela avaliação dos moradores e pode reabrir. É proibido promover políticos ou partidos. Conteúdo removido por isso gera aviso no primeiro caso, registro público no perfil no segundo e suspensão a partir do terceiro. O órgão tem 7 dias para contestar antes de o registro aparecer. Para aprovar o cadastro, pedimos um comprovante de vínculo com o órgão, visto só pela moderação."
  },
  {
    "title": "Regras de uso",
    "body": "Todo registro passa por revisão. No celular, o app procura rostos e placas nas fotos e os borra antes do envio, sem mandar a imagem a terceiros. Essa checagem pode falhar. Textos passam por um filtro automático que só avisa a moderação. Não publique rostos, placas de veículos, nomes de pessoas ou partidos, nem informações falsas, nas fotos ou nos textos. Contas que descumprirem as regras podem ser suspensas."
  },
  {
    "title": "Não é um canal de emergência",
    "body": "O Zelo não substitui os canais oficiais. Em caso de risco à vida, ligue 190 (Polícia), 192 (SAMU) ou 193 (Bombeiros)."
  }
];
