import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { ErroCliente, MENSAGEM_WHATSAPP, SECOES, TEMAS, clienteSchema, conferirDonoDoTema, validarCampo, validarCliente, type Cliente, type Secao } from './schema.ts';
import { carregarBiblioteca, encontrarArea, type AreaModelo } from './biblioteca.ts';
import { slugify } from './slug.ts';

/**
 * Entrevista de briefing para criar `clientes/<slug>/cliente.json`.
 * A interação (terminal) fica em `scripts/novo-cliente.mjs`; aqui só a lógica, testável.
 */

export type Pergunta = {
  /** Caminho do campo no cliente (`oab.numero`, `areas[0].resumo`). */
  id: string;
  rotulo: string;
  padrao?: string;
  opcional?: boolean;
};

export type Perguntar = (pergunta: Pergunta) => Promise<string>;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const campos = clienteSchema.shape;

/** Só dígitos, com DDI 55 quando o número veio só com DDD. */
export function normalizarWhatsapp(entrada: string): string {
  const digitos = entrada.replace(/\D/g, '');
  return digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;
}

type Opcoes = { raiz: string; avisar?: (mensagem: string) => void; biblioteca?: AreaModelo[] };

export async function entrevistar(perguntar: Perguntar, { raiz, avisar = () => {}, biblioteca = carregarBiblioteca() }: Opcoes) {
  /**
   * Pergunta até a resposta, já convertida, passar em `validar`.
   * Resposta vazia usa o padrão (ou `undefined` se opcional).
   */
  async function campo<T = string>(
    pergunta: Pergunta,
    validar: (valor: NoInfer<T>) => string | undefined = () => undefined,
    converter: (valor: string) => T = (v) => v as T,
  ): Promise<T | undefined> {
    for (;;) {
      const valor = (await perguntar(pergunta)).trim() || pergunta.padrao || '';
      if (!valor && pergunta.opcional) return undefined;
      const convertido = valor ? converter(valor) : undefined;
      const erro = convertido === undefined ? 'campo obrigatório' : validar(convertido);
      if (!erro) return convertido;
      avisar(erro);
    }
  }
  const comSchema = (schema: z.ZodType) => (v: unknown) => validarCampo(schema, v);
  const maiuscula = (v: string) => v.toUpperCase();
  /** `campo` sem `opcional`: nunca devolve `undefined`. */
  const obrigatorio = async <T = string>(
    pergunta: Pergunta,
    validar?: (valor: NoInfer<T>) => string | undefined,
    converter?: (valor: string) => T,
  ) => (await campo(pergunta, validar, converter)) as T;

  const nome = await obrigatorio({ id: 'nome', rotulo: 'Nome completo (como aparece na OAB)' }, comSchema(campos.nome));
  const slug = await obrigatorio({ id: 'slug', rotulo: 'Slug (pasta e endereço)', padrao: slugify(nome) }, (v) => {
    if (!SLUG.test(v)) return 'slug inválido; use letras minúsculas, números e hífens';
    if (existsSync(join(raiz, v))) return `o cliente "${v}" já existe em ${raiz}`;
  });
  const tema = await obrigatorio(
    {
      id: 'tema',
      rotulo: `Tema (${TEMAS.map((t, i) => `${i + 1}. ${t}`).join(', ')})`,
      padrao: TEMAS[0],
    },
    (v) => (TEMAS.includes(v as never) ? undefined : `tema inválido; use 1 a ${TEMAS.length} ou o nome`),
    (v) => TEMAS[Number(v) - 1] ?? v,
  );
  const site = await obrigatorio({ id: 'site', rotulo: 'Endereço do site', padrao: `https://${slug}.adv.br` }, comSchema(campos.site));

  const oab = {
    numero: await obrigatorio({ id: 'oab.numero', rotulo: 'Número da OAB' }, comSchema(campos.oab.shape.numero)),
    uf: await obrigatorio({ id: 'oab.uf', rotulo: 'UF da OAB' }, comSchema(campos.oab.shape.uf), maiuscula),
  };
  const cnpj = await campo({ id: 'cnpj', rotulo: 'CNPJ (vazio se não houver)', opcional: true }, comSchema(campos.cnpj));

  const titulos = await obrigatorio<string[]>(
    { id: 'areas', rotulo: 'Áreas de atuação, separadas por vírgula' },
    (v) => (v.length ? undefined : 'informe ao menos uma área'),
    (v) => v.split(',').map((t) => t.trim()).filter(Boolean),
  );
  // Textos-base de src/conteudo/areas/ para as áreas reconhecidas; o cliente revisa no cliente.json.
  const modelos = titulos.map((titulo) => encontrarArea(titulo, biblioteca));
  const reconhecidos = [...new Set(modelos.filter((m) => m !== undefined))];
  const unico = titulos.length === 1 ? modelos[0] : undefined;
  const detalhar =
    unico &&
    (await obrigatorio(
      {
        id: 'servicos',
        rotulo: `Mostrar "${titulos[0]}" dividida em serviços (${unico.servicos.map((s) => s.titulo).join('; ')})? (s/n)`,
        padrao: 's',
      },
      (v) => (v === 's' || v === 'n' ? undefined : 'responda s ou n'),
      (v) => v.toLowerCase(),
    )) === 's';

  const areas: Cliente['areas'] = [];
  if (detalhar) areas.push(...unico.servicos);
  else {
    for (const [i, titulo] of titulos.entries()) {
      const modelo = modelos[i];
      const resumo = await obrigatorio({
        id: `areas[${i}].resumo`,
        rotulo: `Resumo de "${titulo}" (uma frase)`,
        padrao: modelo?.resumo ?? `Orientação e acompanhamento em ${titulo}.`,
      });
      const descricao = await campo({
        id: `areas[${i}].descricao`,
        rotulo: `O que "${titulo}" inclui (opcional)`,
        padrao: modelo?.descricao,
        opcional: true,
      });
      areas.push({ titulo, resumo, descricao });
    }
  }
  const etapas = reconhecidos[0]?.etapas ?? [];
  const faq = reconhecidos.flatMap((m) => m.faq);

  const e = campos.endereco.shape;
  const endereco = {
    logradouro: await obrigatorio({ id: 'endereco.logradouro', rotulo: 'Logradouro' }),
    numero: await obrigatorio({ id: 'endereco.numero', rotulo: 'Número' }),
    complemento: await campo({ id: 'endereco.complemento', rotulo: 'Complemento (opcional)', opcional: true }),
    bairro: await obrigatorio({ id: 'endereco.bairro', rotulo: 'Bairro' }),
    cidade: await obrigatorio({ id: 'endereco.cidade', rotulo: 'Cidade' }),
    uf: await obrigatorio({ id: 'endereco.uf', rotulo: 'UF', padrao: oab.uf }, comSchema(e.uf), maiuscula),
    cep: await obrigatorio({ id: 'endereco.cep', rotulo: 'CEP' }, comSchema(e.cep)),
  };
  const horario = await campo({ id: 'horario', rotulo: 'Horário de atendimento, em uma linha (opcional)', opcional: true });

  const email = await obrigatorio({ id: 'email', rotulo: 'E-mail de contato' }, comSchema(campos.email));
  const telefone = await campo({ id: 'telefone', rotulo: 'Telefone fixo (opcional)', opcional: true }, comSchema(campos.telefone));
  const whatsapp = await obrigatorio(
    { id: 'whatsapp', rotulo: 'WhatsApp com DDD' },
    comSchema(campos.whatsapp),
    normalizarWhatsapp,
  );
  const mensagemWhatsapp = await obrigatorio(
    { id: 'mensagemWhatsapp', rotulo: 'Mensagem inicial do WhatsApp', padrao: MENSAGEM_WHATSAPP },
    comSchema(campos.mensagemWhatsapp),
  );
  const web3forms = await campo(
    { id: 'web3forms', rotulo: 'Access key do Web3Forms (opcional; sem ela, o contato mostra só WhatsApp e e-mail)', opcional: true },
    comSchema(campos.web3forms),
  );

  const bio = await obrigatorio(
    {
      id: 'bio',
      rotulo: 'Bio curta (tom informativo, sem promessas)',
      padrao: `Advocacia em ${detalhar ? unico.titulo : titulos.join(', ')} em ${endereco.cidade}/${endereco.uf}.`,
    },
    comSchema(campos.bio),
  );
  const manifesto = await campo({ id: 'manifesto', rotulo: 'Manifesto em uma frase (opcional)', opcional: true });

  const padraoSecoes: Secao[] = [
    'hero',
    ...(manifesto ? (['manifesto'] as const) : []),
    'sobre',
    'areas',
    ...(etapas.length ? (['como-funciona'] as const) : []),
    ...(faq.length ? (['faq'] as const) : []),
    'localizacao',
    'contato',
  ];
  for (;;) {
    const secoes = await obrigatorio<string[]>(
      { id: 'secoes', rotulo: `Seções, em ordem (disponíveis: ${SECOES.join(', ')})`, padrao: padraoSecoes.join(', ') },
      () => undefined,
      (v) => v.split(',').map((s) => s.trim()).filter(Boolean),
    );
    const dados = { tema, site, nome, oab, cnpj, bio, manifesto, areas, etapas, faq, endereco, horario, email, telefone, whatsapp, mensagemWhatsapp, web3forms, secoes };
    try {
      return { slug, cliente: validarCliente(dados) };
    } catch (erro) {
      if (!(erro instanceof ErroCliente)) throw erro;
      avisar(erro.message);
    }
  }
}

/** Valida e grava `<raiz>/<slug>/cliente.json` com a pasta `fotos/`. Nunca sobrescreve. */
export function salvarCliente(slug: string, dados: unknown, raiz: string): string {
  const cliente: Cliente = validarCliente(dados);
  conferirDonoDoTema(cliente.tema, slug);
  const pasta = join(raiz, slug);
  if (existsSync(pasta)) throw new ErroCliente(`O cliente "${slug}" já existe em ${pasta}.`);
  mkdirSync(join(pasta, 'fotos'), { recursive: true });
  // Pasta vazia não entra no git; o marcador mantém fotos/ no repositório até chegarem as imagens.
  writeFileSync(join(pasta, 'fotos', '.gitkeep'), '');
  const arquivo = join(pasta, 'cliente.json');
  writeFileSync(arquivo, `${JSON.stringify(cliente, null, 2)}\n`);
  return arquivo;
}
