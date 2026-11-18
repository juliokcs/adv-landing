import './tokens.css';
import schibstedLatin from '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2?url';
import type { DefinicaoTema } from '../tipos';

const tema: DefinicaoTema = {
  id: 'contemporaneo-minimal',
  fontes: [{ familia: 'Schibsted Grotesk Variable', url: schibstedLatin, peso: '400 900', preload: true }],
  paleta: {
    // Monocromático; o único tom de cor é o destaque, com matiz derivado do nome.
    fundo: '#f5f5f3',
    texto: '#161616',
    destaque: { l: 0.55, c: 0.16 },
    primaria: { l: 0.2, c: 0.005 },
  },
  monograma: 'empilhado',
  padrao: 'grade',
};

export default tema;
