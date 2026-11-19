import './tokens.css';
import frauncesLatin from '@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2?url';
import sourceSansLatin from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2?url';
import type { DefinicaoTema } from '../tipos';

const tema: DefinicaoTema = {
  id: 'humano-proximo',
  fontes: [
    // Arquivo com eixo de tamanho óptico: o manifesto em display ganha o desenho próprio para corpo grande.
    { familia: 'Fraunces Variable', url: frauncesLatin, peso: '100 900', preload: true },
    { familia: 'Source Sans 3 Variable', url: sourceSansLatin, peso: '200 900', preload: true },
  ],
  paleta: {
    // Papel quente e tinta castanha; o destaque vai do terracota ao ocre, e o tom exato vem do nome.
    fundo: '#fbf6ef',
    texto: '#2b211b',
    destaque: { l: 0.56, c: 0.12, matiz: [30, 60] },
    primaria: { l: 0.32, c: 0.06 },
  },
  monograma: 'entrelacado',
  padrao: 'ondas',
  retratoNoHero: true,
};

export default tema;
