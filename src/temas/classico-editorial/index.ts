import './tokens.css';
import { FONTES_BASE } from '../../lib/fontes';
import type { DefinicaoTema } from '../tipos';

const tema: DefinicaoTema = {
  id: 'classico-editorial',
  fontes: FONTES_BASE,
  paleta: {
    fundo: '#fbfaf8',
    texto: '#1c1f24',
    destaque: { l: 0.45, c: 0.08 },
    primaria: { l: 0.28, c: 0.04 },
  },
  monograma: 'entrelacado',
  padrao: 'filetes',
};

export default tema;
