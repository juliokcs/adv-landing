/**
 * Formulário de contato com JS: validação acessível e envio por `fetch` ao
 * Web3Forms, sem sair da página. A regra de cada campo mora no HTML
 * (`required`, `pattern`, `maxlength`), então sem JS o navegador valida e o
 * POST direto continua funcionando; aqui só se troca o balão nativo por
 * mensagens no próprio campo (`aria-invalid` + `aria-describedby`).
 */

/** E-mail ou telefone com DDD. Vale para o atributo `pattern` (flag `v`) e para os testes. */
export const PADRAO_CONTATO = String.raw`[^\s@]+@[^\s@]+\.[^\s@]+|\+?[\d\s\(\)\-]{10,20}`;

type Validade = Pick<ValidityState, 'valid' | 'valueMissing' | 'patternMismatch' | 'tooLong'>;

const MENSAGENS: Record<string, { faltando: string; formato?: string }> = {
  nome: { faltando: 'Informe seu nome.' },
  contato: {
    faltando: 'Informe um e-mail ou telefone para o retorno.',
    formato: 'Use um e-mail (nome@dominio.com.br) ou um telefone com DDD.',
  },
  assunto: { faltando: 'Escolha o assunto.' },
  mensagem: { faltando: 'Escreva sua mensagem.' },
  consentimento: { faltando: 'Para enviar, é preciso concordar com o uso dos dados para o retorno.' },
};

/** Mensagem de erro do campo, ou `undefined` se ele está válido. */
export function mensagemErro(campo: string, validade: Validade): string | undefined {
  if (validade.valid) return undefined;
  const mensagens = MENSAGENS[campo];
  if (validade.valueMissing) return mensagens?.faltando ?? 'Preencha este campo.';
  if (validade.patternMismatch) return mensagens?.formato ?? 'Formato inválido.';
  if (validade.tooLong) return 'Texto longo demais; resuma um pouco.';
  return 'Confira este campo.';
}

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Mostra ou limpa o erro do campo; devolve se ele está válido. */
function validar(campo: Campo): boolean {
  const erro = document.getElementById(`${campo.id}-erro`);
  const mensagem = mensagemErro(campo.name, campo.validity);
  if (erro) {
    erro.textContent = mensagem ?? '';
    erro.hidden = !mensagem;
  }
  if (mensagem) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
  return !mensagem;
}

export function iniciarFormulario(formulario: HTMLFormElement): void {
  const campos = [...formulario.querySelectorAll<Campo>('[data-campo]')];
  const estado = formulario.querySelector<HTMLElement>('[data-estado]')!;
  const falha = formulario.querySelector<HTMLElement>('[data-falha]')!;
  const sucesso = document.getElementById(formulario.dataset.sucesso!)!;
  const botao = formulario.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  let enviando = false;

  formulario.noValidate = true;

  // Depois do primeiro erro, o campo se corrige enquanto a pessoa digita.
  for (const campo of campos) {
    const revalidar = () => campo.hasAttribute('aria-invalid') && validar(campo);
    campo.addEventListener('input', revalidar);
    campo.addEventListener('change', revalidar);
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const invalidos = campos.filter((campo) => !validar(campo));
    if (invalidos.length > 0) {
      invalidos[0]!.focus();
      return;
    }

    enviando = true;
    falha.hidden = true;
    botao.setAttribute('aria-disabled', 'true');
    estado.textContent = 'Enviando…';

    try {
      const dados = new FormData(formulario);
      // O redirecionamento é só para o envio sem JS.
      dados.delete('redirect');
      const resposta = await fetch(formulario.action, {
        method: 'POST',
        body: dados,
        headers: { Accept: 'application/json' },
      });
      const corpo = (await resposta.json().catch(() => ({}))) as { success?: boolean };
      if (!resposta.ok || !corpo.success) throw new Error('envio recusado');

      formulario.hidden = true;
      sucesso.hidden = false;
      sucesso.focus();
    } catch {
      estado.textContent = '';
      falha.hidden = false;
      falha.focus();
    } finally {
      enviando = false;
      botao.removeAttribute('aria-disabled');
    }
  });
}
