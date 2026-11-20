import './tokens.css';
import cormorantLatin from '@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2?url';
import newsreaderLatin from '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2?url';
import type { DefinicaoTema } from '../tipos';

const tema: DefinicaoTema = {
  id: 'classico-editorial',
  fontes: [
    { familia: 'Cormorant Garamond Variable', url: cormorantLatin, peso: '300 700', preload: true },
    { familia: 'Newsreader Variable', url: newsreaderLatin, peso: '200 800', preload: true },
  ],
  paleta: {
    // Papel creme e tinta; o nome escolhe a tinta do destaque entre as de
    // gráfica de livro: bordô, ouro, verde-garrafa e azul-tinta.
    fundo: '#f8f4ea',
    texto: '#1b1a1f',
    destaque: { l: 0.6, c: 0.1, tintas: [22, 82, 158, 255] },
    primaria: { l: 0.24, c: 0.03 },
  },
  monograma: 'entrelacado',
  padrao: 'filetes',
};

export default tema;
