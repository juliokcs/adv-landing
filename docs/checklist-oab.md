# Checklist OAB: publicidade na advocacia

Regras verificáveis para todo texto que entra num site gerado por este projeto: `cliente.json`, artigos em Markdown, textos fixos dos componentes e copy de exemplo. Cada item é uma pergunta de sim ou não. Um "não" bloqueia a publicação.

Este documento resume as normas para uso do projeto. Ele não substitui o texto oficial nem a orientação da seccional da OAB do cliente. Na dúvida, a opção mais sóbria.

## Fontes

- **Provimento nº 205/2021** do Conselho Federal da OAB, que dispõe sobre a publicidade e a informação da advocacia. Texto oficial: <https://www.oab.org.br/leisnormas/legislacao/provimentos/205-2021>
- **Código de Ética e Disciplina da OAB** (Resolução CFOAB nº 02/2015), arts. 39 a 47 (publicidade profissional). Texto oficial: <https://www.oab.org.br/arquivos/resolucao-n-022015-ced-2030601765.pdf>
- **Estatuto da Advocacia** (Lei nº 8.906/1994), art. 3º-A (notória especialização) e art. 34, IV (captar causas é infração disciplinar). Texto oficial: <https://www.planalto.gov.br/ccivil_03/leis/l8906.htm>

Os números de artigo abaixo se referem a essas fontes. Confira no texto oficial antes de citar a norma para o cliente.

## Princípio geral

A publicidade da advocacia tem caráter **meramente informativo** e deve primar pela **discrição e sobriedade**. Ela não pode configurar **captação de clientela** nem **mercantilização da profissão** (Provimento 205, art. 3º; CED, art. 39). As informações precisam ser objetivas e verdadeiras, e a responsabilidade é do advogado identificado ou dos sócios administradores da sociedade (Provimento 205, art. 1º, parágrafo único).

Na prática, o site responde a três perguntas do visitante: quem é o profissional, em que ele atua e como falar com ele. Tudo o que tenta convencer o visitante a contratar, em vez de informá-lo, está fora.

## Obrigações (todo site)

- [ ] **Nome e OAB visíveis.** Nome do advogado ou da sociedade e o número de inscrição na OAB com a UF (ex.: "OAB/SP 123.456") aparecem no site (CED, art. 44). No projeto: rodapé em todas as páginas e assinatura dos artigos.
- [ ] **Sociedade identificada.** Escritório constituído mostra a razão social e o registro da sociedade, além da OAB de cada advogado citado (CED, art. 44).
- [ ] **Títulos verdadeiros e comprováveis.** Qualificação, títulos acadêmicos e instituições citadas existem e podem ser comprovados se a OAB pedir (Provimento 205, art. 4º, § 1º).
- [ ] **Especialidade só com título.** "Especialista em" aparece apenas com título certificado ou notória especialização (Provimento 205, art. 3º, III; Estatuto, art. 3º-A). Sem título, usar "atuação em" ou "áreas de atuação".
- [ ] **Tom informativo.** Cada frase informa um fato (formação, área, endereço, forma de atendimento) e não pede a contratação.

## Vedações

### Captação e mercantilização

- [ ] **Sem preço como chamariz.** Nenhuma referência, direta ou indireta, a honorários, forma de pagamento, gratuidade, desconto ou redução de preço para atrair cliente (Provimento 205, art. 3º, I). Isso inclui "consulta gratuita", "primeira consulta grátis", "parcelamos", "preço justo" e "sem custo inicial".
- [ ] **Sem persuasão nem autoengrandecimento.** Nada de orações ou expressões persuasivas, de autoengrandecimento ou de comparação com outros advogados (Provimento 205, art. 3º, IV). Isso inclui superlativos ("o melhor", "o maior", "referência", "líder"), comparações ("mais experiente que", "diferente dos outros escritórios") e apelos de urgência ("não perca", "ligue agora", "vagas limitadas").
- [ ] **Sem incentivo ao litígio.** O texto não induz o leitor a entrar na Justiça (CED, art. 41). Artigo explica o direito; não termina com "procure seus direitos agora" ou "você pode ter dinheiro a receber".
- [ ] **Sem erro induzido.** Nenhuma informação que possa induzir a erro ou causar dano ao cliente, a outros advogados ou à sociedade (Provimento 205, art. 3º, II): prazos, chances ou valores apresentados como certos.
- [ ] **Sem atividade misturada.** O site não divulga a advocacia junto com outra atividade nem indica vínculo entre elas, salvo o magistério (CED, art. 40, IV; Provimento 205, art. 8º). Ex.: advogado que também é corretor ou contador não anuncia os dois serviços no mesmo site.

### Resultados e casos

- [ ] **Sem promessa de resultado.** Nenhuma promessa ou insinuação de resultado (Provimento 205, art. 6º). Isso inclui "garantimos", "ganhe sua causa", "êxito", "sucesso garantido", "resolvemos seu problema" e "alta taxa de vitórias".
- [ ] **Sem casos concretos.** Nenhum caso concreto usado para oferecer atuação, nenhuma menção a decisão judicial ou resultado obtido em processo que o advogado patrocina (Provimento 205, art. 4º, § 2º, e art. 6º).
- [ ] **Sem clientes.** Nenhuma lista de clientes, logotipo de cliente ou demanda divulgada (CED, art. 42, IV). Isso vale também para "atendemos empresas como…".
- [ ] **Números só de estrutura.** Número no site descreve o profissional (anos de trajetória, áreas, integrantes da equipe), nunca resultado ou clientela ("+500 clientes", "R$ 10 milhões recuperados", "98% de êxito").
- [ ] **Depoimento com cautela.** Depoimento de cliente não é vedado de forma expressa, mas não pode falar de resultado, valor ou caso, e expõe o cliente. No projeto, a seção é desligada por padrão e, quando ligada, exige autorização registrada de cada autor e reprova termos de resultado (`src/lib/depoimentos.ts`). Na dúvida, não publicar.

### Ostentação, prêmios e estrutura

- [ ] **Sem ostentação.** Nenhuma exibição de bens, como carros, viagens, hospedagens ou bens de consumo (Provimento 205, art. 6º, parágrafo único). Fotos mostram o profissional e o escritório, sem luxo como argumento.
- [ ] **Sem rankings pagos.** Nenhum prêmio, ranking ou honraria obtido mediante pagamento, patrocínio ou despesa (Provimento 205, art. 5º, § 1º). Na dúvida sobre a origem, não citar.
- [ ] **Sem símbolos da OAB.** Nenhum logotipo, brasão ou símbolo oficial da OAB (Provimento 205, art. 5º, § 2º). O número de inscrição em texto é obrigatório; a marca da Ordem é vedada.
- [ ] **Sem cargo público como argumento.** Cargo, emprego ou função atual ou anterior em órgão público não é usado para atrair cliente (CED, art. 44, § 2º, que trata dos cartões; o projeto aplica o mesmo critério ao site). Exceção: professor universitário. Na trajetória, o cargo pode constar como fato biográfico, sem destaque nem "ex-juiz" no título.

### Contato e terceiros

- [ ] **Contato informativo.** Endereço, telefone, e-mail, WhatsApp e redes aparecem como dados de contato, com sobriedade (Provimento 205, art. 4º, § 3º). O botão diz "Conversar pelo WhatsApp", não "Fale agora e resolva seu caso".
- [ ] **Mensagem padrão sóbria.** A mensagem pré-preenchida do WhatsApp apenas identifica a origem do contato (ex.: "Olá, vim pelo site e gostaria de mais informações").
- [ ] **Sem consulta habitual.** O site não promete responder consultas jurídicas pelo formulário ou chat (CED, art. 42, I). O formulário marca uma conversa; não dá parecer.

## Termos e padrões proibidos

Lista de referência para o lint automático (#28). Os padrões valem para texto normalizado: minúsculo e sem acento. A coluna "Categoria" é o grupo que a mensagem de erro do lint mostra.

| Categoria | Padrões (texto normalizado) | Fundamento |
|---|---|---|
| Superlativo | `o melhor`, `a melhor`, `os melhores`, `o maior`, `o mais (renomado\|conceituado\|experiente\|premiado\|respeitado)`, `melhor escritorio`, `numero 1`, `n[ºo°] 1`, `lider`, `referencia (em\|no\|na)`, `top`, `imbativel`, `incomparavel`, `insuperavel`, `excelencia comprovada`, `unico (escritorio\|advogado)` | Provimento 205, art. 3º, IV |
| Comparação | `diferente (dos\|de outros) (escritorios\|advogados)`, `ao contrario de outros`, `mais (barato\|rapido\|eficiente) que` | Provimento 205, art. 3º, IV |
| Promessa de resultado | `garant(ia\|imos\|ido\|ida\|e)`, `ganh(e\|ar\|amos) (sua\|a) (causa\|acao)`, `sucesso garantido`, `causa ganha`, `100%`, `taxa de (exito\|sucesso\|vitoria)`, `resolvemos (seu\|o seu) problema`, `voce (vai\|ira) (ganhar\|receber)`, `vitoria`, `exito` | Provimento 205, art. 6º |
| Resultado obtido | `ganh(ei\|amos\|ou)`, `venc(emos\|eu)`, `absolvi(do\|da\|cao)`, `recuper(amos\|ou)`, `sentenca favoravel`, `(milhoes\|mil) recuperados`, `R$ <número>` junto de resultado, `<número>% de` | Provimento 205, art. 4º, § 2º, e art. 6º |
| Preço e gratuidade | `gratis`, `gratuit(a\|o)`, `sem custo`, `de graca`, `desconto`, `promocao`, `parcel(amos\|e\|ado)`, `preco (justo\|baixo\|acessivel)`, `honorarios (a partir\|acessiveis\|baixos)`, `so paga (se\|quando) ganhar`, `R$ <número>` | Provimento 205, art. 3º, I |
| Mercantilismo e urgência | `contrate (ja\|agora)`, `ligue (ja\|agora)`, `nao perca`, `aproveite`, `ultimas vagas`, `vagas limitadas`, `oferta`, `imperdivel`, `por tempo limitado` | Provimento 205, art. 3º, caput e IV |
| Incentivo ao litígio | `processe`, `entre na justica (agora\|ja)`, `voce (pode ter\|tem) (dinheiro\|valores) a receber`, `nao deixe (seu dinheiro\|seus direitos) para tras` | CED, art. 41 |
| Clientes e casos | `nossos clientes (incluem\|como)`, `atendemos (empresas\|clientes) como`, `\+ ?\d+ clientes`, `mais de \d+ (clientes\|casos\|processos)`, `caso real`, `cliente nosso` | CED, art. 42, IV; Provimento 205, art. 6º |
| Ostentação e prêmios | `premiado`, `eleito (o\|um dos)`, `ranking`, `estrutura de luxo` | Provimento 205, art. 5º, § 1º, e art. 6º |

Notas para o lint (`src/lib/lint-oab.ts`, rodado por `npm run lint-oab` e dentro de `npm run check`):

- Cada regra tem um nível. **Erro** é expressão de propaganda sem uso legítimo no site ("consulta gratuita", "garantimos", "não perca") e falha o check. **Aviso** é termo que também aparece em texto técnico ("garantia fundamental", "justiça gratuita", "ação de indenização", "recurso provido com êxito parcial"): o lint mostra o trecho e a revisão humana decide, em vez de o lint tentar adivinhar o contexto.
- Aviso sobre o mesmo trecho de um erro não se repete.
- "Especialista" sozinho não é vedado, mas exige título (art. 3º, III). O lint emite aviso, e a checagem do título é humana.
- Depoimento é mais estrito: o schema reprova o build se o texto tiver qualquer termo da categoria "resultado", seja erro ou aviso.

## Pode e não pode

| Não pode | Pode |
|---|---|
| "O melhor escritório de direito trabalhista de Campinas." | "Escritório de advocacia trabalhista em Campinas." |
| "Especialista em Direito de Família" (sem título) | "Atuação em Direito de Família" |
| "Primeira consulta gratuita!" | "Atendimento presencial e on-line, com hora marcada." |
| "Garantimos a revisão da sua aposentadoria." | "Orientação sobre revisão de aposentadoria e pedidos ao INSS." |
| "Mais de 2.000 causas ganhas." | "Advogada desde 2009, inscrita na OAB/MG 123.456." |
| "Recuperamos R$ 5 milhões para nossos clientes." | "Atuamos em recuperação de crédito e execução de títulos." |
| "Atendemos empresas como Banco X e Rede Y." | "Atendemos empresas de pequeno e médio porte e pessoas físicas." |
| "Não perca seus direitos: fale agora com um advogado!" | "Para agendar uma conversa, escreva pelo formulário ou pelo WhatsApp." |
| "Ex-juiz federal, conhece o sistema por dentro." | Trajetória: "2004–2016 · Juiz federal (TRF da 3ª Região)", como fato, sem destaque. |
| "Eleito um dos advogados mais admirados do país." | Título acadêmico: "Mestre em Direito Civil pela USP." |
| Foto ao lado de carro esportivo ou em viagem de luxo. | Retrato profissional e fotos do escritório. |
| Brasão da OAB no rodapé. | "Ana Souza · OAB/RJ 98.765" em texto no rodapé. |
| Artigo que termina com "Você pode ter dinheiro a receber. Ligue já!" | Artigo que termina explicando prazos e documentos necessários. |
| Depoimento: "Graças à Dra. Ana, ganhei a causa em seis meses." | Sem depoimento, ou relato autorizado sobre o atendimento: "Fui ouvida com atenção e entendi cada etapa." |

## Como usar no projeto

1. Ao escrever copy de exemplo ou revisar o `cliente.json` de um cliente, percorra as caixas de "Obrigações" e "Vedações".
2. Rode `npm run check`. O lint aponta arquivo, campo e trecho de cada termo da tabela; erros (✗) reprovam, avisos (!) pedem revisão.
3. O que o lint não decide (título de especialista, origem de prêmio, autorização de depoimento) é conferido à mão antes da publicação.
