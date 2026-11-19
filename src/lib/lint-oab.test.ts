import { describe, expect, it } from 'vitest';
import { termosDeResultado, verificarArtigo, verificarCliente, verificarTexto } from './lint-oab';

const erros = (texto: string) => verificarTexto(texto).filter((a) => a.nivel === 'erro');

describe('verificarTexto', () => {
  it('aceita texto informativo', () => {
    expect(verificarTexto('Atendimento presencial e on-line, com hora marcada, em Direito de Família.')).toEqual([]);
  });

  it('detecta superlativo, promessa, preço e mercantilismo como erro', () => {
    expect(erros('O escritório mais renomado da cidade.')[0]?.categoria).toBe('superlativo');
    expect(erros('Garantimos a revisão da sua aposentadoria.')[0]?.categoria).toBe('promessa de resultado');
    expect(erros('Primeira consulta gratuita!')[0]?.categoria).toBe('preço e gratuidade');
    expect(erros('Não perca: ligue já.').map((a) => a.categoria)).toEqual(['mercantilismo', 'mercantilismo']);
  });

  it('ignora acento e caixa', () => {
    expect(erros('CONSULTA GRATUITA')[0]?.categoria).toBe('preço e gratuidade');
    expect(erros('sucesso garantido')[0]?.categoria).toBe('promessa de resultado');
  });

  it('casa só palavra inteira', () => {
    expect(verificarTexto('Direito de preferência dos demais sócios na compra das quotas.')).toEqual([]);
  });

  it('trata termo ambíguo de texto técnico como aviso, não erro', () => {
    const texto = 'A Constituição garante a justiça gratuita; Vossa Excelência decide a indenização.';
    expect(erros(texto)).toEqual([]);
    expect(verificarTexto(texto).map((a) => a.nivel)).toContain('aviso');
  });

  it('não repete como aviso o termo que já é erro', () => {
    expect(verificarTexto('Primeira consulta gratuita.').map((a) => a.nivel)).toEqual(['erro']);
  });

  it('mostra o trecho original, com acento, em volta do termo', () => {
    const [achado] = verificarTexto('Somos o escritório mais renomado da região e atendemos todo o estado de São Paulo.');
    expect(achado.trecho).toBe('…o escritório mais renomado da região…');
  });
});

describe('verificarCliente', () => {
  it('aponta o campo de cada texto do cliente.json', () => {
    const achados = verificarCliente({ nome: 'Ana Souza', areas: [{ titulo: 'Família', descricao: 'Garantimos o acordo.' }] });
    expect(achados).toHaveLength(1);
    expect(achados[0].campo).toBe('areas[0].descricao');
  });
});

describe('verificarArtigo', () => {
  it('aponta o campo do frontmatter ou a linha do corpo', () => {
    const md = ['---', 'titulo: "Melhor escritório de direito"', 'data: 2026-09-15', '---', '', 'Texto informativo.', 'Ligue agora para nós.'].join('\n');
    expect(verificarArtigo(md).map((a) => a.campo)).toEqual(['titulo', 'linha 7']);
  });

  it('tira as aspas do valor do frontmatter', () => {
    const [achado] = verificarArtigo(['---', 'titulo: "Ganhe sua causa"', '---'].join('\n'));
    expect(achado.trecho).toBe('Ganhe sua causa');
  });
});

describe('termosDeResultado', () => {
  it('aceita depoimento sobre a forma de atendimento', () => {
    expect(termosDeResultado('Explicou cada etapa com paciência e sempre respondeu no prazo combinado.')).toEqual([]);
  });

  it('encontra termos de resultado com ou sem acento', () => {
    expect(termosDeResultado('Foi uma vitória, recebi a indenização.')).toEqual(['vitória', 'indenização']);
    expect(termosDeResultado('Exito total, sentenca favoravel.')).toEqual(['êxito', 'sentença favorável']);
    expect(termosDeResultado('Vencemos e recuperei R$ 40 mil.')).toEqual(['vencer', 'recuperar', 'valor ou percentual']);
  });

  it('não confunde palavras que só começam igual', () => {
    expect(termosDeResultado('Atendimento vencível? Não: resultante de escuta, com ganhos de clareza.')).toEqual([]);
  });
});
