import { SceneName } from '../shared/scene';
import { SpotName } from '../shared/spot';

/**
 * Conteúdo da página "Tudo o que o Zelo faz". Ficou de fora o que é detalhe interno ou
 * de segurança (proteção contra adulteração, bloqueio de captura de tela, tempo mínimo
 * de leitura e verificação obrigatória da equipe de moderação, avisos internos da
 * moderação): explicar isso não ajuda quem usa e só ajuda quem quer burlar.
 */
export interface Item {
  title: string;
  text: string;
}
export interface Section {
  id: string;
  nav: string;
  icon: string;
  title: string;
  lead: string;
  art: { scene?: SceneName; spot?: SpotName };
  facts?: { value: string; label: string }[];
  items: Item[];
  /** Detalhes que só abrem para quem quiser ver. */
  more?: { title: string; items: Item[] };
  /** Itens agrupados por assunto, cada grupo numa sanfona (no lugar da lista solta). */
  groups?: { title: string; icon: string; items: Item[] }[];
}

export const SECTIONS: Section[] = [
  {
    id: 'conta',
    nav: 'Conta',
    icon: 'person',
    title: 'Conta e acesso',
    lead: 'Uma conta por pessoa, com seus dados longe do público.',
    art: { spot: 'account' },
    items: [
      {
        title: 'Dois tipos de conta',
        text: 'Cidadão, para registrar, apoiar e acompanhar. Órgão público, para responder pelos problemas.',
      },
      {
        title: 'Cadastro em poucos passos',
        text: 'Nome, CPF, data de nascimento, e-mail e cidade. O e-mail é confirmado com um código.',
      },
      {
        title: 'Seu CPF não fica guardado',
        text: 'Ele serve só para evitar contas duplicadas. O Zelo guarda um código que não pode ser revertido, nunca o número.',
      },
      {
        title: 'Você aparece com um apelido',
        text: 'Seus registros mostram um apelido. Seu nome não aparece para ninguém.',
      },
    ],
    more: {
      title: 'Proteção da conta',
      items: [
        {
          title: 'Verificação em duas etapas',
          text: 'Opcional: por aplicativo autenticador ou por código no e-mail. Códigos de recuperação ajudam se você perder o celular.',
        },
        { title: 'Esqueceu a senha?', text: 'Você recupera pelo e-mail e pelos dados do cadastro.' },
        { title: 'Trocar de e-mail', text: 'A troca é confirmada nos dois endereços, o antigo e o novo.' },
        {
          title: 'Aparelho novo',
          text: 'Entrar de um aparelho desconhecido em outra cidade pede confirmação no aparelho em que você já entrou ("Foi você?") ou por código no e-mail.',
        },
        {
          title: 'Aparelhos e acessos',
          text: 'Em Segurança da conta, você vê os aparelhos confiáveis e os acessos dos últimos 90 dias, e remove o que não reconhecer.',
        },
        {
          title: 'Bloqueio com digital ou PIN',
          text: 'Opcional: o app pede a digital ou um PIN ao abrir. Tudo fica só no seu aparelho.',
        },
        {
          title: 'Perdi o acesso à minha conta',
          text: 'Sem o e-mail ou o celular, você pede ajuda ao suporte direto da tela de entrada. A dona da conta é sempre avisada.',
        },
        {
          title: 'Excluir a conta',
          text: 'Você tem 30 dias para mudar de ideia. Depois disso, a exclusão é definitiva.',
        },
      ],
    },
  },
  {
    id: 'registrar',
    nav: 'Registrar',
    icon: 'camera',
    title: 'Registrar um problema',
    lead: 'Com foto ou sem, em poucos passos e com cuidado para quem aparece nas imagens.',
    art: { scene: 'report' },
    facts: [
      { value: '17', label: 'categorias, 11 delas sem foto' },
      { value: '5', label: 'fotos por registro' },
      { value: '24 h', label: 'de rascunho salvo' },
    ],
    items: [],
    groups: [
      {
        title: 'O que vai no registro',
        icon: 'draft',
        items: [
          {
            title: 'O que você envia',
            text: 'Até 5 fotos (a primeira vira a capa), a categoria, o local pelo GPS com endereço ou ponto de referência e uma descrição.',
          },
          {
            title: 'Itens para marcar',
            text: 'Toda categoria tem uma lista do que costuma acontecer. Você marca o que vale e explica o resto na descrição.',
          },
          {
            title: 'Rascunho automático',
            text: 'Salvo enquanto você preenche. Não se perde se o app fechar ou a internet cair, e fica guardado por 24 horas.',
          },
        ],
      },
      {
        title: 'Cuidado com quem aparece',
        icon: 'eyeOff',
        items: [
          {
            title: 'Rostos e placas borrados',
            text: 'Rostos e placas de veículos são borrados automaticamente. A checagem pode falhar: confira e borre à mão o que ficou de fora.',
          },
          {
            title: 'Sem dados escondidos',
            text: 'Os dados escondidos da foto, como a localização, saem antes do envio.',
          },
        ],
      },
      {
        title: 'Antes de publicar',
        icon: 'verified',
        items: [
          {
            title: 'Já registraram isso?',
            text: 'Se houver um problema parecido por perto, o app avisa e sugere apoiar o que já existe em vez de criar outro.',
          },
          {
            title: 'Revisado antes de aparecer',
            text: 'Antes de enviar, você confirma que o conteúdo é verdadeiro. Depois, o registro passa pela moderação.',
          },
        ],
      },
    ],
  },
  {
    id: 'acompanhar',
    nav: 'Acompanhar',
    icon: 'up',
    title: 'Acompanhar e apoiar',
    lead: 'Veja o que acontece na sua cidade e dê força ao que também afeta você.',
    art: { scene: 'support' },
    items: [
      { title: 'Três listas', text: 'Perto de você, Mais apoiados e Resolvidos.' },
      {
        title: 'O essencial à vista',
        text: 'Em cada problema: categoria, distância, há quantos dias está sem solução e quantos apoios tem.',
      },
      { title: 'Pesquisa', text: 'Por palavras, endereço ou bairro.' },
      { title: 'Apoiar', text: 'Um toque dá mais visibilidade a um problema que também afeta você.' },
      { title: 'Compartilhar', text: 'Mande um problema para quem precisa ver, por outros aplicativos.' },
      {
        title: 'Página do problema',
        text: 'Fotos, o órgão provável responsável e o histórico de atualizações, com as respostas oficiais destacadas.',
      },
      {
        title: 'Sugerir o responsável',
        text: 'Se o órgão indicado não for o certo, os moradores podem sugerir outro.',
      },
      {
        title: 'Atualizações da comunidade',
        text: 'Qualquer pessoa pode acrescentar texto ou imagens. As imagens também passam pela moderação.',
      },
    ],
  },
  {
    id: 'solucao',
    nav: 'Solução',
    icon: 'verified',
    title: 'Resolvido de verdade',
    lead: 'Quem confirma se o problema foi resolvido são os moradores, não só o órgão.',
    art: { scene: 'followUp' },
    items: [
      {
        title: 'Sim, Parcialmente ou Não',
        text: 'Cada morador vota uma vez, num toque. O voto dos moradores decide se o problema reabre.',
      },
      {
        title: 'Voto “Não” com prova',
        text: 'Quem diz que não foi resolvido envia uma foto, vista só pelo órgão e pela moderação. Nos problemas sem foto, explica o que continua errado.',
      },
      {
        title: '“Resolvido” só com confirmação',
        text: 'O problema só aparece como resolvido depois que os moradores confirmam.',
      },
    ],
  },
  {
    id: 'orgaos',
    nav: 'Órgãos',
    icon: 'bank',
    title: 'Para órgãos públicos',
    lead: 'Uma mesa de trabalho para responder, com o desempenho à vista de todos.',
    art: { spot: 'agency' },
    items: [
      {
        title: 'Cadastro verificado',
        text: 'Exige comprovante de vínculo e só vale depois de aprovado pela moderação. Cada CNPJ entra uma vez só; quem trabalha num órgão já cadastrado entra por convite no e-mail.',
      },
      {
        title: 'Mesa de pendências',
        text: 'Assumir problemas, responder oficialmente, declarar a solução e repassar a outro órgão quando o problema não for dele.',
      },
      {
        title: 'Equipe',
        text: 'A gestão convida pessoas, cada uma com a própria conta, e tira o acesso quando precisar.',
      },
      {
        title: 'Perfil público',
        text: 'Banner, brasão, descrição, canais de contato, site e horário, e os problemas resolvidos com filtros. Mudanças de nome, CNPJ, banner e brasão passam por aprovação.',
      },
      {
        title: 'Reputação pública',
        text: 'Mostra o tempo até a primeira resposta e quantos problemas foram resolvidos e confirmados nos últimos 12 meses. Aparece a partir de 5 registros e não é uma nota.',
      },
      {
        title: 'Sem propaganda política',
        text: 'Gera aviso, depois registro público no perfil e, se repetir, suspensão. O órgão tem 7 dias para contestar.',
      },
    ],
  },
  {
    id: 'moderacao',
    nav: 'Moderação',
    icon: 'shield',
    title: 'Moderação',
    lead: 'Pessoas revisam tudo antes de aparecer, sem saber quem publicou.',
    art: { spot: 'moderation' },
    items: [
      {
        title: 'O que é revisado',
        text: 'Registros, imagens, atualizações com foto, cadastros de órgãos e mudanças de perfil.',
      },
      {
        title: 'Sem saber quem publicou',
        text: 'A moderação vê só o histórico de comportamento da conta, nunca nome, e-mail ou CPF.',
      },
      {
        title: 'Decisões registradas',
        text: 'Ninguém julga o próprio conteúdo, e cada decisão fica registrada com quem a tomou. Se algo aprovado é denunciado com razão, quem aprovou precisa explicar.',
      },
      {
        title: 'Direito de contestar',
        text: 'Se um registro seu for reprovado, você pode contestar uma vez, e outra pessoa da moderação julga.',
      },
    ],
    more: {
      title: 'Filtros, denúncias e sanções',
      items: [
        {
          title: 'Filtro de apoio',
          text: 'Dados pessoais, palavrões e menções políticas seguram a publicação para uma pessoa revisar. O filtro nunca reprova sozinho.',
        },
        {
          title: 'Denúncias',
          text: 'Qualquer pessoa pode denunciar um problema ou uma atualização. O conteúdo segue no ar durante a análise, e quem publicou não fica sabendo quem denunciou. Denúncia abusiva pune quem denunciou.',
        },
        {
          title: 'Sanções',
          text: 'Advertência, ficar sem publicar ou suspensão por 1, 7 ou 30 dias. Você sempre é avisado do motivo.',
        },
      ],
    },
  },
  {
    id: 'avisos',
    nav: 'Avisos',
    icon: 'bell',
    title: 'Notificações',
    lead: 'Você fica sabendo do que importa, quando quiser.',
    art: { spot: 'bell' },
    facts: [
      { value: '2 km', label: 'raio dos avisos de problemas perto' },
      { value: '22h–7h', label: 'avisos sem som' },
    ],
    items: [
      {
        title: 'No app e no celular',
        text: 'Avisos dentro do app, agrupados por dia, para marcar como lidos ou limpar. E no celular, mesmo com o app fechado. Cada aviso abre o problema ou o texto completo, com um "Saiba mais" quando ajuda.',
      },
      {
        title: 'O que chega',
        text: 'O andamento dos seus registros (análise, respostas, solução), problemas novos perto de você e, para órgãos, os assuntos do órgão.',
      },
      { title: 'Você escolhe', text: 'Cada tipo de aviso pode ser ligado ou desligado.' },
      { title: 'Horário silencioso', text: 'Das 22h às 7h, os avisos chegam sem som.' },
    ],
  },
  {
    id: 'privacidade',
    nav: 'Privacidade',
    icon: 'lock',
    title: 'Privacidade e segurança',
    lead: 'Seus dados longe do público, e você no controle deles (LGPD).',
    art: { spot: 'privacy' },
    items: [
      { title: 'Dados pessoais protegidos', text: 'O público vê seu apelido, nunca nome, e-mail ou CPF.' },
      {
        title: 'Localização sem rastro',
        text: 'Usada no momento do registro e para os avisos de problemas próximos, sem guardar seu trajeto.',
      },
      {
        title: 'Baixar meus dados',
        text: 'Gera um PDF com a conta, os registros, a sua participação, aparelhos e acessos, denúncias, relatos, sanções e termos aceitos. As fotos não vão no arquivo.',
      },
      {
        title: 'Quem nos ajuda',
        text: 'Os dados ficam no Supabase, os e-mails saem pelo Brevo e as notificações pelo Firebase. Não vendemos seus dados nem os usamos para propaganda.',
      },
      {
        title: 'Canal de privacidade',
        text: 'Para pedir correção ou remoção de dados: Configurações, Relatar um problema, Privacidade e dados.',
      },
      { title: 'Termos com versão', text: 'Quando os termos mudam, o app avisa.' },
    ],
    more: {
      title: 'Segurança da conta',
      items: [
        { title: 'Conexão protegida', text: 'Sempre por HTTPS, com a sessão guardada de forma cifrada no celular.' },
        { title: 'Troca de senha', text: 'Só com a senha atual, e a troca desconecta os outros aparelhos.' },
        { title: 'Tentativas erradas', text: 'Muitas tentativas de senha ou código bloqueiam o acesso por um tempo.' },
        { title: 'Contra spam e robôs', text: 'Registros, apoios e denúncias têm limite por conta.' },
      ],
    },
  },
  {
    id: 'acessibilidade',
    nav: 'Acessibilidade',
    icon: 'access',
    title: 'Aparência e acessibilidade',
    lead: 'O app se ajusta a você, não o contrário.',
    art: { spot: 'access' },
    facts: [{ value: '2×', label: 'texto até o dobro do tamanho, com as telas inteiras' }],
    items: [
      { title: 'Modo noturno, claro ou automático', text: 'O automático segue o tema do celular.' },
      {
        title: 'Ajustes de leitura',
        text: 'Tamanho do texto (somado ao do celular), alto contraste, que troca o vidro por fundos sólidos, reduzir movimento e texto em negrito.',
      },
      {
        title: 'Leitor de tela',
        text: 'Funciona com o TalkBack. Botões e imagens têm descrição, e as cores sempre vêm acompanhadas de texto.',
      },
    ],
  },
  {
    id: 'ajuda',
    nav: 'Ajuda',
    icon: 'chat',
    title: 'Ajuda e suporte',
    lead: 'Dúvida, erro ou ideia: tem caminho para todos.',
    art: { spot: 'help' },
    items: [
      { title: 'Perguntas frequentes', text: 'Respostas para as dúvidas mais comuns, com pesquisa dentro das configurações.' },
      {
        title: 'Relatar um problema',
        text: 'Para erros, conteúdo inadequado, sugestões e pedidos de privacidade.',
      },
      { title: 'Tour de introdução', text: 'Apresenta o app no primeiro uso e pode ser revisto a qualquer momento.' },
      { title: 'Versão do app', text: 'Aparece no fim das configurações, para facilitar quando você relata um erro.' },
    ],
  },
];
