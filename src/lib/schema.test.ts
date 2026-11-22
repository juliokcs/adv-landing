import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ErroCliente, MENSAGEM_WHATSAPP, TEMAS, TEMAS_EXCLUSIVOS, conferirDonoDoTema, validarCliente } from './schema';

const exemplo = JSON.parse(
  readFileSync(new URL('../../clientes/exemplo/cliente.json', import.meta.url), 'utf8'),
);

/** Cópia do exemplo com alterações; evita que um teste contamine outro. */
function comAlteracao(alterar: (dados: any) => void) {
  const dados = structuredClone(exemplo);
  alterar(dados);
  return dados;
}

function mensagemDeErro(dados: unknown): string {
  try {
    validarCliente(dados);
  } catch (erro) {
    expect(erro).toBeInstanceOf(ErroCliente);
    return (erro as Error).message;
  }
  throw new Error('era esperado erro de validação');
}

describe('validarCliente', () => {
  it('aceita o cliente de exemplo e aplica padrões', () => {
    const cliente = validarCliente(exemplo);
    expect(cliente.nome).toBe(exemplo.nome);
    expect(cliente.secoes.length).toBeGreaterThan(0);
    expect(cliente.depoimentos.ativo).toBe(false);
  });

  it('cobre todos os campos do briefing', () => {
    const cliente = validarCliente(exemplo);
    for (const campo of [
      'nome', 'oab', 'cnpj', 'areas', 'bio', 'formacao', 'fotos', 'cores', 'endereco',
      'whatsapp', 'redes', 'depoimentos', 'faq', 'equipe', 'manifesto', 'tema', 'secoes', 'site',
    ]) {
      expect(cliente, campo).toHaveProperty(campo);
    }
  });

  it('exige OAB com número e UF válidos', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.oab = { numero: 'abc', uf: 'XX' }; }));
    expect(msg).toContain('oab.numero');
    expect(msg).toContain('oab.uf');
  });

  it('exige site com https', () => {
    expect(mensagemDeErro(comAlteracao((d) => { delete d.site; }))).toMatch(/site: campo obrigatório/);
    expect(mensagemDeErro(comAlteracao((d) => { d.site = 'http://exemplo.adv.br'; }))).toMatch(/site: site inválido/);
  });

  it('aceita projeto do Cloudflare Pages opcional e rejeita nome fora do padrão', () => {
    expect(validarCliente(comAlteracao((d) => { d.cloudflare = 'adv-helena-prado'; })).cloudflare).toBe('adv-helena-prado');
    expect(validarCliente(comAlteracao((d) => { delete d.cloudflare; })).cloudflare).toBeUndefined();
    for (const ruim of ['Adv_Helena', '-helena', 'helena-', 'a'.repeat(59)]) {
      expect(mensagemDeErro(comAlteracao((d) => { d.cloudflare = ruim; }))).toContain('cloudflare');
    }
  });

  it('informa campo obrigatório ausente em pt-BR', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { delete d.nome; }));
    expect(msg).toMatch(/nome: campo obrigatório/);
  });

  it('distingue e-mail ausente de e-mail malformado', () => {
    expect(mensagemDeErro(comAlteracao((d) => { delete d.email; }))).toMatch(/email: campo obrigatório/);
    expect(mensagemDeErro(comAlteracao((d) => { d.email = 'contato@'; }))).toMatch(/email: e-mail inválido/);
  });

  it('rejeita chave desconhecida, para pegar erro de digitação', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.telefonee = '1'; }));
    expect(msg).toMatch(/campo desconhecido: "telefonee"/);
  });

  it('rejeita CNPJ com dígito verificador errado', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.cnpj = '11.222.333/0001-00'; }));
    expect(msg).toMatch(/cnpj: CNPJ inválido/);
  });

  it('aceita cliente sem CNPJ (advogado pessoa física)', () => {
    expect(() => validarCliente(comAlteracao((d) => { delete d.cnpj; }))).not.toThrow();
  });

  it('rejeita tema inexistente listando as opções', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.tema = 'neon'; }));
    expect(msg).toMatch(/tema: valor inválido; use um destes: .*classico-editorial/);
  });

  it('rejeita seção repetida em secoes', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.secoes = ['hero', 'faq', 'hero']; }));
    expect(msg).toMatch(/secoes: seção "hero" repetida/);
  });

  it('rejeita seção ativa sem conteúdo correspondente', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.faq = []; d.secoes = ['hero', 'faq']; }));
    expect(msg).toMatch(/secoes: a seção "faq" está ativa, mas "faq" está vazio/);
  });

  it('exige de 3 a 5 etapas', () => {
    const duas = comAlteracao((d) => { d.etapas = d.etapas.slice(0, 2); });
    expect(mensagemDeErro(duas)).toMatch(/etapas: a seção "como-funciona" precisa de 3 a 5 etapas/);
    const seis = comAlteracao((d) => { d.etapas = Array(6).fill(d.etapas[0]); });
    expect(mensagemDeErro(seis)).toMatch(/etapas: máximo de 5 itens/);
    const desligada = comAlteracao((d) => { d.etapas = d.etapas.slice(0, 2); d.secoes = ['hero']; });
    expect(() => validarCliente(desligada)).not.toThrow();
  });

  it('só permite a seção de depoimentos com depoimentos.ativo = true', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.secoes.push('depoimentos'); }));
    expect(msg).toMatch(/depoimentos\.ativo/);
  });

  it('exige autorização registrada em cada depoimento quando ativo', () => {
    const item = { texto: 'Explicou cada etapa com clareza e respondeu no prazo combinado.', autor: 'Marina S.' };
    const semAutorizacao = comAlteracao((d) => {
      d.depoimentos = { ativo: true, itens: [item] };
      d.secoes.push('depoimentos');
    });
    expect(mensagemDeErro(semAutorizacao)).toMatch(/depoimentos\.itens\[0\]\.autorizacao: depoimento sem autorização/);
    const comAutorizacao = comAlteracao((d) => {
      d.depoimentos = { ativo: true, itens: [{ ...item, autorizacao: 'Termo assinado em 02/10/2026' }] };
      d.secoes.push('depoimentos');
    });
    expect(() => validarCliente(comAutorizacao)).not.toThrow();
  });

  it('recusa depoimento que menciona resultado', () => {
    const msg = mensagemDeErro(comAlteracao((d) => {
      d.depoimentos = { ativo: true, itens: [{ texto: 'Ganhei a causa em seis meses.', autor: 'R. A.', autorizacao: 'E-mail de 05/10/2026' }] };
    }));
    expect(msg).toMatch(/depoimentos\.itens\[0\]\.texto: depoimento menciona resultado \(ganhar\)/);
  });

  it('valida WhatsApp com DDI 55 e DDD', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.whatsapp = '99999-9999'; }));
    expect(msg).toContain('whatsapp');
  });

  it('usa a mensagem padrão do WhatsApp e limita a personalizada', () => {
    const semMensagem = comAlteracao((d) => { delete d.mensagemWhatsapp; });
    expect(validarCliente(semMensagem).mensagemWhatsapp).toBe(MENSAGEM_WHATSAPP);
    const msg = mensagemDeErro(comAlteracao((d) => { d.mensagemWhatsapp = 'a'.repeat(201); }));
    expect(msg).toContain('mensagemWhatsapp');
  });

  it('valida cor em hexadecimal', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.cores = { primaria: 'azul' }; }));
    expect(msg).toContain('cores.primaria');
  });

  it('aponta o índice do item com problema', () => {
    const msg = mensagemDeErro(comAlteracao((d) => { d.areas[1].titulo = ''; }));
    expect(msg).toContain('areas[1].titulo');
  });
});

describe('tema exclusivo', () => {
  const exclusivos = { 'tema-da-casa': 'helena-prado' };

  it('aceita o tema para o cliente dono', () => {
    expect(() => conferirDonoDoTema('tema-da-casa', 'helena-prado', exclusivos)).not.toThrow();
  });

  it('recusa o tema para outro cliente, dizendo quem é o dono', () => {
    expect(() => conferirDonoDoTema('tema-da-casa', 'livia-saraiva', exclusivos)).toThrow(ErroCliente);
    expect(() => conferirDonoDoTema('tema-da-casa', 'livia-saraiva', exclusivos)).toThrow(
      'O tema "tema-da-casa" é exclusivo do cliente "helena-prado" e não pode ser usado por "livia-saraiva".',
    );
  });

  it('não restringe os temas públicos', () => {
    for (const tema of TEMAS) expect(() => conferirDonoDoTema(tema, 'livia-saraiva', exclusivos)).not.toThrow();
  });

  it('fica fora da lista pública que planilha e novo-cliente oferecem', () => {
    for (const tema of Object.keys(TEMAS_EXCLUSIVOS)) expect(TEMAS).not.toContain(tema);
  });
});
