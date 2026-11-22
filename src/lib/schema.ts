import { z } from 'zod';
import { termosDeResultado } from './lint-oab.ts';

/**
 * Schema do `clientes/<slug>/cliente.json`. Todo campo do briefing passa por aqui;
 * o build falha com mensagem em pt-BR se o arquivo estiver fora do contrato.
 */

export const TEMAS = [
  'classico-editorial',
  'contemporaneo-minimal',
  'institucional-premium',
  'humano-proximo',
] as const;

/**
 * Temas sob encomenda: id do tema → slug do único cliente que pode usá-lo.
 * O código fica em `src/temas/<id>/`, como o dos públicos (ver `docs/temas.md`),
 * mas o id fica fora de `TEMAS`: planilha e `novo-cliente` não o oferecem.
 */
export const TEMAS_EXCLUSIVOS = {} as const satisfies Readonly<Record<string, string>>;

/** Todo tema que o schema aceita; o dono do exclusivo é conferido por `conferirDonoDoTema`. */
export const TODOS_TEMAS = [...TEMAS, ...Object.keys(TEMAS_EXCLUSIVOS)] as [Tema, ...Tema[]];

/** Seções que o cliente pode ligar e ordenar. Cabeçalho e rodapé são fixos. */
export const SECOES = [
  'hero',
  'manifesto',
  'sobre',
  'areas',
  'como-funciona',
  'diferenciais',
  'equipe',
  'artigos',
  'faq',
  'depoimentos',
  'localizacao',
  'contato',
] as const;

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PR', 'PB', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

/** Dígitos verificadores do CNPJ; aceita o formato alfanumérico (Receita, 2026). */
export function cnpjValido(cnpj: string): boolean {
  const base = cnpj.replace(/[./-]/g, '');
  if (!/^[0-9A-Z]{12}\d{2}$/.test(base) || /^(.)\1+$/.test(base)) return false;
  const valores = [...base].map((c) => c.charCodeAt(0) - 48);
  const digito = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += valores[i]! * (((n - 1 - i) % 8) + 2);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return digito(12) === valores[12] && digito(13) === valores[13];
}

/** Mensagem inicial do WhatsApp quando o cliente não define outra: sóbria, sem pedir nada além da conversa. */
export const MENSAGEM_WHATSAPP = 'Olá, vim pelo site e gostaria de agendar uma conversa com o escritório.';

const texto = z.string().trim().min(1);
const cor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'cor inválida; use hexadecimal como #1a2b3c');
const url = z.url({ protocol: /^https?$/ });

const oab = z.strictObject({
  numero: z.string().regex(/^(\d{1,6}|\d{1,3}\.\d{3})$/, 'número da OAB inválido; use só dígitos, como 123456 ou 123.456'),
  uf: z.enum(UFS),
});

const foto = z.strictObject({
  arquivo: z.string().regex(/^[\w.-]+\.(jpe?g|png|webp|avif)$/i, 'arquivo inválido; informe o nome de um arquivo de imagem dentro de fotos/'),
  alt: texto,
});

export const blocoTexto = z.strictObject({ titulo: texto, texto: texto });
export const itemArea = z.strictObject({ titulo: texto, resumo: texto, descricao: texto.optional() });
export const itemFaq = z.strictObject({ pergunta: texto, resposta: texto });

export const clienteSchema = z
  .strictObject({
    tema: z.enum(TODOS_TEMAS, {
      // Lista só os públicos: tema exclusivo não aparece como opção.
      error: (issue) => (issue.code === 'invalid_value' ? `valor inválido; use um destes: ${TEMAS.join(', ')}` : undefined),
    }),
    // Endereço público do site; vira o `site` do Astro (URLs canônicas, sitemap, OG).
    site: z.url({
      protocol: /^https$/,
      error: (issue) => (issue.code === 'invalid_format' ? 'site inválido; use o endereço completo com https://' : undefined),
    }),
    // Projeto do Cloudflare Pages que recebe o site. Sem ele, o deploy automático ignora o cliente.
    cloudflare: z
      .string()
      .regex(
        /^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/,
        'projeto do Cloudflare inválido; use até 58 letras minúsculas, números e hífens, sem hífen nas pontas',
      )
      .optional(),
    nome: texto,
    oab,
    cnpj: z
      .string()
      .refine(cnpjValido, 'CNPJ inválido; confira os dígitos verificadores')
      .optional(),
    bio: texto,
    manifesto: texto.optional(),
    areas: z.array(itemArea).min(1),
    formacao: z
      .array(z.strictObject({ curso: texto, instituicao: texto, ano: z.int().min(1950).max(2100).optional() }))
      .default([]),
    trajetoria: z.array(z.strictObject({ ano: z.int().min(1950).max(2100), texto })).default([]),
    // De 3 a 5 passos quando "como-funciona" está ligada; o mínimo é checado abaixo.
    etapas: z.array(blocoTexto).max(5).default([]),
    diferenciais: z.array(blocoTexto).default([]),
    fotos: z.strictObject({ retrato: foto.optional(), escritorio: foto.optional() }).default({}),
    cores: z.strictObject({ primaria: cor.optional(), destaque: cor.optional() }).default({}),
    endereco: z.strictObject({
      logradouro: texto,
      numero: texto,
      complemento: texto.optional(),
      bairro: texto,
      cidade: texto,
      uf: z.enum(UFS),
      cep: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP inválido; use 00000-000'),
    }),
    // Uma linha, como "Segunda a sexta, das 9h às 18h".
    horario: texto.optional(),
    // Função em vez de texto fixo: ausência cai no mapa padrão ("campo obrigatório").
    email: z.email({ error: (issue) => (issue.code === 'invalid_format' ? 'e-mail inválido' : undefined) }),
    telefone: z.string().regex(/^\+?[\d\s()-]{10,}$/, 'telefone inválido').optional(),
    whatsapp: z
      .string()
      .regex(/^55\d{10,11}$/, 'WhatsApp inválido; use só dígitos com DDI e DDD, como 5511912345678'),
    // Texto que já vem escrito na conversa aberta pelos links de WhatsApp do site.
    mensagemWhatsapp: texto.max(200, 'mensagem do WhatsApp longa demais; use até 200 caracteres').default(MENSAGEM_WHATSAPP),
    // Access key do Web3Forms (uma por cliente). Sem ela, a seção "contato" mostra só WhatsApp, e-mail e telefone.
    web3forms: z.guid('chave do Web3Forms inválida; copie a "access key" do painel do Web3Forms').optional(),
    redes: z
      .strictObject({
        instagram: url.optional(),
        linkedin: url.optional(),
        facebook: url.optional(),
        youtube: url.optional(),
      })
      .default({}),
    // Desligado por padrão: o Provimento 205/2021 restringe menção a clientes (ver docs/decisoes.md).
    // `autorizacao` registra como e quando o autor autorizou a publicação; não aparece no site.
    depoimentos: z
      .strictObject({
        ativo: z.boolean().default(false),
        itens: z.array(z.strictObject({ texto, autor: texto, autorizacao: texto.optional() })).default([]),
      })
      .default({ ativo: false, itens: [] }),
    faq: z.array(itemFaq).default([]),
    equipe: z
      .array(
        z.strictObject({
          nome: texto,
          cargo: texto,
          oab: oab.optional(),
          // Uma linha, como "Mestre em Direito Civil (USP)".
          formacao: texto.optional(),
          areas: z.array(texto).optional(),
          bio: texto.optional(),
          foto: foto.optional(),
        }),
      )
      .default([]),
    secoes: z.array(z.enum(SECOES)).min(1),
  })
  .superRefine((c, ctx) => {
    const vistas = new Set<string>();
    for (const secao of c.secoes) {
      if (vistas.has(secao)) ctx.addIssue({ code: 'custom', path: ['secoes'], message: `seção "${secao}" repetida` });
      vistas.add(secao);
    }

    // Seção ligada precisa de conteúdo; senão o site sairia com um bloco vazio.
    const conteudo: Partial<Record<(typeof SECOES)[number], [string, unknown[] | string | undefined]>> = {
      manifesto: ['manifesto', c.manifesto],
      'como-funciona': ['etapas', c.etapas],
      diferenciais: ['diferenciais', c.diferenciais],
      equipe: ['equipe', c.equipe],
      faq: ['faq', c.faq],
      depoimentos: ['depoimentos.itens', c.depoimentos.itens],
    };
    for (const secao of vistas) {
      const [campo, valor] = conteudo[secao as keyof typeof conteudo] ?? [];
      if (campo && !valor?.length) {
        ctx.addIssue({ code: 'custom', path: ['secoes'], message: `a seção "${secao}" está ativa, mas "${campo}" está vazio` });
      }
    }
    if (vistas.has('como-funciona') && c.etapas.length > 0 && c.etapas.length < 3) {
      ctx.addIssue({ code: 'custom', path: ['etapas'], message: 'a seção "como-funciona" precisa de 3 a 5 etapas' });
    }
    if (vistas.has('depoimentos') && !c.depoimentos.ativo) {
      ctx.addIssue({
        code: 'custom',
        path: ['secoes'],
        message: 'a seção "depoimentos" exige depoimentos.ativo = true, só com autorização expressa e texto revisado (OAB)',
      });
    }
    if (c.depoimentos.ativo) {
      c.depoimentos.itens.forEach((item, i) => {
        if (!item.autorizacao) {
          ctx.addIssue({
            code: 'custom',
            path: ['depoimentos', 'itens', i, 'autorizacao'],
            message: 'depoimento sem autorização registrada; informe como e quando o autor autorizou a publicação',
          });
        }
        const termos = termosDeResultado(item.texto);
        if (termos.length) {
          ctx.addIssue({
            code: 'custom',
            path: ['depoimentos', 'itens', i, 'texto'],
            message: `depoimento menciona resultado (${termos.join(', ')}), vedado pelo Provimento 205/2021`,
          });
        }
      });
    }
  });

export type Cliente = z.output<typeof clienteSchema>;
export type Tema = (typeof TEMAS)[number] | keyof typeof TEMAS_EXCLUSIVOS;
export type Secao = (typeof SECOES)[number];

export class ErroCliente extends Error {
  override name = 'ErroCliente';
}

const NOMES_TIPO: Record<string, string> = {
  string: 'texto',
  number: 'número',
  int: 'número inteiro',
  boolean: 'verdadeiro ou falso',
  array: 'lista',
  object: 'objeto',
};

/** Mensagens padrão em pt-BR; as mensagens próprias de cada campo têm precedência. */
const mensagemPtBr: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case 'invalid_type':
      return issue.input === undefined
        ? 'campo obrigatório'
        : `tipo inválido; esperado ${NOMES_TIPO[issue.expected] ?? issue.expected}`;
    case 'too_small':
      if (issue.origin === 'string') return Number(issue.minimum) <= 1 ? 'não pode ficar vazio' : `mínimo de ${issue.minimum} caracteres`;
      if (issue.origin === 'array') return Number(issue.minimum) <= 1 ? 'a lista não pode ficar vazia' : `mínimo de ${issue.minimum} itens`;
      return `valor mínimo: ${issue.minimum}`;
    case 'too_big':
      if (issue.origin === 'string') return `máximo de ${issue.maximum} caracteres`;
      if (issue.origin === 'array') return `máximo de ${issue.maximum} itens`;
      return `valor máximo: ${issue.maximum}`;
    case 'invalid_value':
      return `valor inválido; use um destes: ${issue.values.join(', ')}`;
    case 'unrecognized_keys':
      return `campo desconhecido: ${issue.keys.map((k) => `"${k}"`).join(', ')}`;
    case 'invalid_format':
      if (issue.format === 'url') return 'URL inválida; use o endereço completo com https://';
      if (issue.format === 'date') return 'data inválida; use AAAA-MM-DD';
      return 'formato inválido';
    default:
      return undefined;
  }
};

/** `areas[1].titulo` em vez de `areas.1.titulo`. */
function caminho(path: PropertyKey[]): string {
  return path.reduce<string>(
    (acc, parte) => (typeof parte === 'number' ? `${acc}[${parte}]` : acc ? `${acc}.${String(parte)}` : String(parte)),
    '',
  );
}

/** Valida um único campo contra o pedaço do schema; devolve a primeira mensagem de erro, se houver. */
export function validarCampo(schema: z.ZodType, valor: unknown): string | undefined {
  const resultado = schema.safeParse(valor, { error: mensagemPtBr });
  return resultado.success ? undefined : resultado.error.issues[0]?.message;
}

export type Problema = { caminho: string; mensagem: string };

/** Valida os dados do cliente sem lançar: o resultado ou a lista de problemas, um por campo. */
export function analisarCliente(dados: unknown): { cliente: Cliente; problemas?: never } | { cliente?: never; problemas: Problema[] } {
  const resultado = clienteSchema.safeParse(dados, { error: mensagemPtBr });
  if (resultado.success) return { cliente: resultado.data };
  return { problemas: resultado.error.issues.map((issue) => ({ caminho: caminho(issue.path), mensagem: issue.message })) };
}

/** Recusa tema exclusivo usado por quem não é o dono. */
export function conferirDonoDoTema(
  tema: string,
  slug: string,
  exclusivos: Readonly<Record<string, string>> = TEMAS_EXCLUSIVOS,
): void {
  const dono = exclusivos[tema];
  if (dono !== undefined && dono !== slug) {
    throw new ErroCliente(`O tema "${tema}" é exclusivo do cliente "${dono}" e não pode ser usado por "${slug}". Use um destes: ${TEMAS.join(', ')}.`);
  }
}

/** Valida os dados do cliente. Lança `ErroCliente` com uma linha por problema. */
export function validarCliente(dados: unknown, origem = 'cliente.json'): Cliente {
  const { cliente, problemas } = analisarCliente(dados);
  if (cliente) return cliente;
  const linhas = problemas.map(({ caminho: onde, mensagem }) => `  - ${onde ? `${onde}: ` : ''}${mensagem}`);
  throw new ErroCliente(`${origem} inválido:\n${linhas.join('\n')}`);
}
