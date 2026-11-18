import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ErroCliente } from './schema';
import { resolverFotos, type ClienteFotos } from './fotos';

const raiz = join('/raiz', 'clientes');
const caminho = (arquivo: string) => join(raiz, 'ana', 'fotos', arquivo);
const todas = () => true;

const cliente = (dados: Partial<ClienteFotos>): ClienteFotos => ({ slug: 'ana', fotos: {}, equipe: [], ...dados });

describe('resolverFotos', () => {
  it('resolve retrato, escritório e fotos da equipe, sem repetir arquivo', () => {
    const fotos = resolverFotos(
      cliente({
        fotos: { retrato: { arquivo: 'ana.jpg', alt: 'Ana' }, escritorio: { arquivo: 'sala.webp', alt: 'Sala' } },
        equipe: [
          { nome: 'Ana', cargo: 'Sócia', foto: { arquivo: 'ana.jpg', alt: 'Ana' } },
          { nome: 'Rui', cargo: 'Sócio' },
        ],
      }),
      raiz,
      todas,
    );
    expect([...fotos]).toEqual([
      ['ana.jpg', caminho('ana.jpg')],
      ['sala.webp', caminho('sala.webp')],
    ]);
  });

  it('cliente sem fotos não gera nada', () => {
    expect(resolverFotos(cliente({}), raiz, todas).size).toBe(0);
  });

  it('falha com o caminho quando o arquivo não existe', () => {
    const semArquivo = cliente({ fotos: { retrato: { arquivo: 'ana.jpg', alt: 'Ana' } } });
    expect(() => resolverFotos(semArquivo, raiz, () => false)).toThrow(ErroCliente);
    expect(() => resolverFotos(semArquivo, raiz, () => false)).toThrow('clientes/ana/fotos/ana.jpg');
  });
});
