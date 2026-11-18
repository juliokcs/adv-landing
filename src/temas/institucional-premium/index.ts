import './tokens.css';
import plexLatin from '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2?url';
import type { DefinicaoTema } from '../tipos';

const tema: DefinicaoTema = {
  id: 'institucional-premium',
  fontes: [{ familia: 'IBM Plex Sans Variable', url: plexLatin, peso: '100 700', preload: true }],
  paleta: {
    // Papel frio e tinta azulada. O destaque fica na faixa dos azuis (o nome
    // escolhe o tom), e a primária herda esse matiz: é o azul-noite do hero.
    fundo: '#f4f5f7',
    texto: '#141a26',
    destaque: { l: 0.48, c: 0.11, matiz: [235, 265] },
    primaria: { l: 0.22, c: 0.045 },
  },
  monograma: 'emoldurado',
  padrao: 'losangos',
};

export default tema;
