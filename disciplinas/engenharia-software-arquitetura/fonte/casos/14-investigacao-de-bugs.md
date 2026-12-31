title: Investigação de bugs: do sintoma à causa raiz, com dez casos
desc: Método para investigar defeitos e dez casos comentados: situação calculada, erro decidido pelo texto, falha engolida, teste instável, câmera que pisca, janela atrás do menu e outros, com programas executáveis.
icon: fa-bug
favicon: 🐞
topic: es/14-investigacao-de-bugs
---

## Visão geral {fa-eye}

Esta é a **Aula 14**. A aula 13 catalogou erros frequentes de quem programa. Aqui o foco é outro: defeitos que passaram por revisão e testes, chegaram ao usuário e foram difíceis de explicar. O código parecia certo, e muitas vezes cada parte estava certa. O erro morava na **fronteira** entre as partes.

Zeller (2009) descreve a depuração como método científico: observar, formular uma hipótese, prever e testar. Quem muda o código até o erro sumir pode ter apenas mudado o erro de lugar.

> [!info] Sobre os casos
> Os casos se passam em um sistema fictício de clínicas. Os defeitos são reproduzidos em programas pequenos, e as saídas são reais.

:::mapa

## 1. O método em seis passos {fa-list-ol}

:::passos
1. Reproduzir     com o caso concreto do usuário
2. Reduzir        até a menor sequência que falha
3. Localizar      em qual fronteira o dado fica errado?
4. Explicar       por que acontece E por que não acontecia antes
5. Corrigir       na causa, com um teste que falhava
6. Varrer         onde mais existe o mesmo padrão?
===
0 | Reproduzir | Peça um exemplo: quem, quando, qual registro, qual aparelho. "Não consigo entregar o exame 2" vale mais que "o botão some".
1 | Reduzir | Remova partes enquanto o defeito persistir. O que sobra costuma apontar a causa.
2 | Localizar | Siga o dado: banco, API, resposta HTTP, estado da tela, pixel. Compare o valor em cada fronteira.
3 | Explicar | Se você não sabe dizer por que funcionava ontem, ainda não encontrou a causa.
4 | Corrigir | Escreva primeiro o teste que falha. Ele prova que você reproduziu o defeito certo.
5 | Varrer | Um defeito é uma amostra. Procure o mesmo padrão no resto do código e crie uma proteção.
:::

> [!tip] Hipótese do usuário é dado, não diagnóstico
> "Parou depois que mudou a cor do menu" informa **quando** começou. Anote a data e procure o que mais mudou nela.

:::quiz CP-14-01 | 1 | método
P: O defeito sumiu depois que você trocou a ordem de duas linhas, mas você não sabe por quê. Qual é a próxima atitude?
A) Publicar, porque funciona.
*B) Voltar a troca, confirmar que o defeito reaparece e explicar o mecanismo antes de publicar.
C) Trocar mais linhas para garantir.
D) Apagar o teste.
X: Sem explicação, a troca pode ter escondido o defeito, por exemplo mudando o tempo de execução. A causa continua lá.
:::

## 2. Casos de fronteira entre banco, API e tela {fa-layer-group}

### Caso 1: o botão que sumia no pior momento

Exames parados há mais de sete dias perdiam o botão "Entregar". Justamente os mais atrasados não podiam ser entregues.

:::run casos/bugs/01-situacao-calculada.py

O banco só conhece `PENDENTE`. A API **calcula** `ATRASADO` na resposta, e a tela comparava com o valor guardado. As duas equipes estavam certas sobre a sua parte. A correção nomeia a ideia, "estados em que ainda há o que fazer", e usa essa função em todas as telas.

**Proteção:** ao criar um valor novo em uma enumeração, procure todas as comparações com os valores antigos.

### Caso 2: 404 que virava 400 por causa de um til

A API lançava uma exceção genérica com um texto e, na borda, escolhia o código HTTP procurando palavras na mensagem.

:::run casos/bugs/02-erro-pelo-texto.py

Mensagem é para pessoas; tipo e código são para programas. Um acento, uma correção de português ou uma tradução não podem mudar o comportamento do sistema.

### Caso 3: "senha inválida" com o servidor fora do ar

A tela de login tratava qualquer falha como erro de senha. Durante uma queda, as pessoas trocaram senhas que estavam certas. Trate separadamente: sem resposta, `401`, `429` (com o tempo de espera) e `5xx`. Nunca exiba o corpo bruto da resposta: na falha de um intermediário, ele pode ser uma página HTML inteira.

### Caso 4: o texto com `\u00e3` na tela

Um commit trocou "não" por `n\u00e3o` em várias partes de uma tela React. Dentro de uma *string* JavaScript, a sequência vira "ã". No **texto do JSX**, ela aparece como foi escrita. O mesmo trecho muda de significado conforme o contexto, e só quem abre a tela percebe.

:::quiz CP-14-02 | 2 | contrato entre camadas
P: A API passou a devolver a situação "SUSPENSO", que não existia. Qual cliente se comporta melhor?
A) O que trata qualquer valor desconhecido como "ATIVO".
*B) O que tem um caso explícito para valor desconhecido, mostra uma situação neutra, bloqueia ações arriscadas e registra o ocorrido.
C) O que encerra o aplicativo.
D) O que esconde o registro.
X: Contratos evoluem. O caso padrão deve ser seguro e visível, e não um palpite otimista nem um sumiço silencioso.
:::

## 3. Casos de falha silenciosa {fa-volume-xmark}

### Caso 5: a tabela que nunca foi criada

:::run casos/bugs/03-falha-engolida.py

Três fatos inocentes se somam: a biblioteca interpreta chaves como marcador, o SQL tem um `{}` legítimo, e um `except` transforma a exceção em aviso. O erro aparece horas depois, longe da causa. Na subida da aplicação, **falhe alto**: a publicação para, e a mensagem está no lugar certo.

### Caso 6: a configuração que faltava, e só o log sabia

Sem a chave de notificações, o serviço registrava um aviso e seguia. As telas confirmavam "mensagem enviada", e ninguém recebia nada. Pior seria uma chave de criptografia gerada na memória quando a configurada não existe: cada reinício torna ilegível o que foi gravado antes.

| Situação | Tratamento adequado |
|---|---|
| Configuração essencial ausente | Não subir |
| Recurso opcional ausente | Subir, mostrar "desativado" na tela e na verificação de saúde |
| Falha ao enviar para uma pessoa | Registrar, tentar de novo e informar quantas receberam |

:::quiz CP-14-03 | 2 | falha silenciosa
P: Qual mensagem ajuda mais o gestor que acabou de publicar um aviso?
A) "Publicado com sucesso."
*B) "Publicado. 42 pessoas serão notificadas por e-mail. Notificações no celular estão desativadas."
C) "Operação concluída (código 200)."
D) Nenhuma mensagem, para não atrapalhar.
X: A mensagem revela o alcance e o canal inativo. Se o número fosse zero, a pessoa perceberia o público errado na hora.
:::

## 4. Casos de interface {fa-window-restore}

### Caso 7: a câmera que piscava

Uma tela lia um código QR e, ao mesmo tempo, atualizava um cronômetro a cada segundo. Em alguns celulares, a câmera reiniciava sem parar. O efeito que ligava a câmera dependia de uma função recriada a cada atualização:

```
// antes: onLer muda a cada segundo, e o efeito desliga e liga a câmera
useEffect(() => { ligaCamera(onLer); return desligaCamera; }, [aberto, onLer]);

// depois: a câmera depende só de "aberto"; a função mais recente fica em uma referência
const onLerRef = useRef(onLer);
useEffect(() => { onLerRef.current = onLer; });
useEffect(() => {
  if (!aberto) return;
  ligaCamera(valor => onLerRef.current(valor));
  return desligaCamera;
}, [aberto]);
```

O ciclo de vida de um recurso caro, como câmera, conexão ou gravação, não pode depender da identidade de uma função. A documentação do React trata do tema em *Separating Events from Effects*.

### Caso 8: a janela atrás do menu

No celular, uma janela de edição abria **atrás** da barra inferior, mesmo com `z-index: 9999`. O `z-index` só compete dentro do mesmo **contexto de empilhamento**, e propriedades como `transform`, `opacity` e `view-transition-name` criam contextos novos. A janela estava presa no contexto do cabeçalho.

A solução é desenhar a janela fora dali, direto no `body`, com um *portal*. Aumentar o número do `z-index` não resolve. E como o estilo só valia em telas estreitas, o defeito não aparecia no computador.

:::quiz CP-14-04 | 2 | empilhamento
P: Um elemento com z-index 9999 aparece atrás de outro com z-index 10. Qual é a explicação?
A) O navegador limita o z-index a 100.
*B) O elemento está dentro de um contexto de empilhamento que, como um todo, fica atrás do outro.
C) O CSS foi carregado duas vezes.
D) Falta usar !important.
X: O valor é comparado só entre irmãos do mesmo contexto. O contexto pai é comparado primeiro.
:::

## 5. Casos de teste {fa-vial}

### Caso 9: o teste que falha às terças

:::run casos/bugs/04-ordem-dos-testes.py

O teste acusado, `mostra_saudacao`, está certo. O culpado é outro, que muda o idioma e não desfaz. Luo et al. (2014) analisaram correções de testes instáveis em projetos de código aberto e apontaram **espera assíncrona, concorrência e dependência de ordem** entre as causas mais comuns.

Uma armadilha vem junto: no computador, com muitos processos, os arquivos se espalham e os dois testes raramente se encontram. No servidor de build, com um processo só, eles sempre se encontram. Reproduza com a configuração do servidor, por exemplo limitando a um processo.

### Caso 10: o build que ficou seis horas parado

Um ajuste para acelerar os testes passou a reaproveitar processos entre arquivos. Um deles deixou uma tarefa girando, e o build só terminou no limite padrão de seis horas do GitHub Actions. Duas proteções: todo trabalho de integração contínua define `timeout-minutes`, e toda mudança na **infraestrutura de testes** é validada no ambiente em que ela roda.

> [!warn] Repetir até passar não é corrigir
> Repetição automática de testes instáveis esconde defeitos de concorrência que também existem no produto. Se for preciso repetir, registre a ocorrência e abra a investigação.

:::quiz CP-14-05 | 2 | testes instáveis
P: Um teste passa sozinho e falha na suíte completa. Qual é o primeiro experimento?
A) Aumentar o tempo limite.
B) Marcar o teste como ignorado.
*C) Rodar a suíte com um só processo e ordem fixa, e reduzir a lista até restar o par que falha.
D) Reescrever o teste do zero.
X: "Passa sozinho" aponta para estado compartilhado. Reduzir a sequência revela quem contamina.
:::

## 6. Catálogo rápido {fa-table}

| Sintoma | Suspeite de | Primeiro teste |
|---|---|---|
| Some depois de certo prazo | Situação calculada | Compare o valor no banco e na resposta |
| Só falha em produção | Configuração, volume ou fuso | Liste as diferenças entre ambientes |
| Só falha no celular | Estilo condicional, toque, câmera | Reproduza na largura real |
| Falha uma vez em dez | Concorrência ou ordem | Force o encontro com uma barreira |
| Voltou depois de corrigido | Correção no dado, e não na entrada | Procure quem ainda grava errado |
| A mensagem não faz sentido | Tratamento genérico de erro | Leia a exceção original |
| Nada acontece e não há erro | Exceção engolida | Procure `catch` que só registra |

> [!tip] Quando o defeito tem data de início
> `git bisect` faz busca binária no histórico. Em mil commits, bastam cerca de dez testes para achar o que introduziu o defeito.

## 7. Exercícios {fa-pen-ruler}

:::exercicio CP-14-E1 | 2 | causa raiz
Uma busca exige dois caracteres para começar. Pacientes com prontuário de 1 a 9 nunca são encontrados. Havia um teste chamado "não busca com menos de dois caracteres", e ele passava. O que esse caso ensina sobre testes, e como corrigir?
:::gabarito
O teste fixou uma decisão ruim: ele provava que o código fazia o que o autor pensou, e não que o usuário conseguia trabalhar. A correção define o mínimo de um caractere para código numérico, em um único lugar, e troca o teste por um que descreve a necessidade: "encontra o prontuário 7 digitando 7". Se a preocupação era o volume de buscas, a saída é esperar uma pausa na digitação (*debounce*). Por fim, varra o sistema: o mesmo limite costuma ter sido copiado em outras telas.
:::

:::exercicio CP-14-E2 | 3 | relatório
Escolha um defeito que você já corrigiu e escreva seis linhas: sintoma, reprodução mínima, causa, por que os testes não pegaram, correção e proteção contra a volta. Troque com um colega, que deve tentar reproduzir só com o seu texto.
:::gabarito
Não há resposta única. Avalie se a reprodução funciona sem ajuda, se a causa explica por que o defeito não ocorria antes e se a proteção é automática (teste, restrição, verificação de estilo) em vez de um lembrete. A linha "por que os testes não pegaram" costuma ser a mais valiosa, porque aponta uma lacuna que esconde outros defeitos.
:::

## 8. Mercado de trabalho {fa-briefcase}

Boa parte do tempo de uma pessoa desenvolvedora é gasta entendendo código que já existe. Em entrevistas, "conte um bug difícil que você resolveu" avalia método e honestidade. Prepare uma história com a hipótese errada incluída: ela mostra como você muda de ideia diante de evidência.

**Para pesquisar:** *delta debugging*, `git bisect`, *flaky tests*, *fail fast*, *stacking context*, *stale closure*, depuração do patinho de borracha.

## Resumo da aula {fa-square-check}

- Muitos defeitos difíceis moram na fronteira entre partes corretas.
- Explique por que falha e por que não falhava antes.
- Programas decidem por tipo e código, nunca pelo texto da mensagem.
- Falhe alto na subida; em uso, torne a falha visível.
- Um defeito corrigido pede uma varredura e uma proteção automática.

## Referências {fa-book}

**Acadêmicas e fundacionais**

- AGANS, D. J. *Debugging: The 9 Indispensable Rules*. Nova York: AMACOM, 2002.
- LUO, Q. et al. An empirical analysis of flaky tests. In: *ACM SIGSOFT FSE*, 2014, p. 643–653.
- ZELLER, A. *Why Programs Fail: A Guide to Systematic Debugging*. 2. ed. Burlington: Morgan Kaufmann, 2009.

**Prática e mercado**

- GIT. *git-bisect*. [git-scm.com/docs/git-bisect](https://git-scm.com/docs/git-bisect)
- GOOGLE. *Flaky tests at Google and how we mitigate them*. [testing.googleblog.com](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html)
- MDN. *Contexto de empilhamento*. [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context)
- REACT. *createPortal*. [react.dev/reference/react-dom/createPortal](https://react.dev/reference/react-dom/createPortal)
- REACT. *Separating events from effects*. [react.dev](https://react.dev/learn/separating-events-from-effects)
