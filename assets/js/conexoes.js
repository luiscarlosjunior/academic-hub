/* =====================================================================
   Academic Hub — Conexões entre temas e leituras comentadas
   Fonte única das ligações entre disciplinas. O hub.js lê este arquivo e
   monta, em cada tópico, "Antes deste tema", "Onde este tema reaparece" e
   "Leituras comentadas"; o mapa.html desenha o grafo e os percursos.

   PONTES    origem > destino | por que a origem ajuda no destino
   LEITURAS  tópico obra=trecho: para que ler; obra=trecho: ...
   Os tópicos são citados por disciplina/prefixo (ia/06 = 06-machine-learning).
   O teste ferramentas/verificar.js acusa prefixo ou obra que não existe.
   ===================================================================== */
(function (global) {
  'use strict';

  const PONTES = `
log/01 > bd/07 | AND, OR e NOT do WHERE são os conectivos; o NULL acrescenta um terceiro valor-verdade
log/01 > es/10 | validar entrada é escrever proposições que precisam ser verdadeiras antes de seguir
log/02 > es/03 | cada linha da tabela-verdade de uma condição é um caso de teste candidato
log/02 > tc/17 | testar as 2ⁿ linhas é o algoritmo ingênuo para SAT, o ponto de partida de P versus NP
log/03 > bd/14 | o otimizador reescreve predicados com as mesmas leis de equivalência
log/03 > es/10 | De Morgan simplifica condições negadas que ninguém entende na revisão
log/04 > bd/11 | EXISTS é o ∃ e NOT EXISTS expressa o ∀ em SQL
log/04 > ia/02 | a base de conhecimento de um agente é escrita com predicados e quantificadores
log/05 > ia/07 | o encadeamento para frente é modus ponens aplicado em laço por um programa
log/05 > tc/13 | a prova da parada é uma demonstração por contradição
log/05 > poo/verificacao-modelos | provar que um estado ruim é inalcançável usa as mesmas regras de prova
log/06 > hpc/02 | as portas combinadas formam as unidades aritméticas que o SIMD replica
log/06 > tc/18 | Cook-Levin transforma uma computação em uma fórmula, como um circuito
log/07 > ia/16 | a lógica fuzzy troca V e F por graus e vira um controlador
log/07 > poo/verificacao-modelos | as propriedades verificadas são fórmulas de lógica temporal

ia/01 > ia/10 | o agente racional isolado ganha vizinhos e passa a negociar
ia/02 > ia/07 | as regras SE-ENTÃO são cláusulas lógicas com um motor que as dispara
ia/03 > ia/04 | a busca cega vira heurística ao ordenar a fronteira por uma estimativa
ia/04 > ia/18 | quando o espaço é grande demais para A*, busca-se só na vizinhança da solução atual
ia/05 > ia/08 | o fator de certeza é a alternativa prática às probabilidades de Bayes
ia/05 > ia/15 | Naive Bayes classifica textos com a mesma regra de Bayes
ia/06 > ia/14 | uma rede neural é treinada com a mesma descida de gradiente e os mesmos riscos de sobreajuste
ia/07 > ia/08 | o sistema especialista é um sistema de produção com explicação e incerteza
ia/09 > ia/15 | depois das regras de análise, a linguagem passa a ser contada e estimada
ia/14 > ia/20 | o Transformer é uma rede neural em que a atenção substitui a recorrência
ia/15 > ia/20 | um LLM continua prevendo a próxima palavra, com contexto muito maior que o n-grama
ia/17 > ia/11 | os algoritmos genéticos são o primeiro exemplo de busca por população
ia/17 > ia/18 | intensificar e diversificar se concretizam em recozimento, tabu e GRASP
ia/11 > ia/19 | a evolução diferencial herda a população e muda o operador de variação
ia/12 > ia/19 | o PSO é comparado com os demais métodos populacionais
ia/13 > ia/19 | as formigas entram na comparação de métodos populacionais
ia/10 > esia/08 | os agentes de IA atuais retomam percepção, ação e coordenação
ia/20 > esia/08 | o LLM com ferramentas é o motor dos agentes usados em engenharia
ia/20 > esia/09 | a janela de contexto finita explica a necessidade de memória externa
ia/16 > es/05 | pontuar critérios vagos em graus é o que se faz ao pesar atributos de qualidade
ia/19 > hpc/01 | avaliar uma população é trabalho independente: o caso ideal de paralelismo

ed/01 > tc/16 | a contagem de operações vira a definição formal de classes de tempo
ed/01 > ed/04 | comparar ordenações exige a notação O
ed/02 > hpc/02 | o vetor contíguo explica por que a ordem de acesso muda o tempo em 10 vezes
ed/03 > hpc/10 | o produto de matrizes em C é o ponto de partida da versão em GPU
ed/04 > bd/14 | o índice mantém as chaves ordenadas para evitar ordenar a cada consulta
ed/05 > sqlite/11 | a busca binária, com nós largos em disco, torna-se a busca em árvore B
ed/06 > ia/03 | a busca em largura é uma fila; trocar por pilha dá a busca em profundidade
ed/06 > arq/01 | a fila da memória vira a fila entre serviços, agora com falhas
ed/07 > tc/08 | o autômato com pilha é um autômato finito que ganhou esta estrutura
ed/08 > sd/08 | o hash consistente distribui chaves entre servidores em vez de baldes
ed/08 > arq/05 | um banco chave-valor é uma tabela hash persistente e distribuída
ed/09 > bd/14 | a árvore B é uma árvore de busca com muitos filhos, feita para disco
ed/10 > ir/05 | o OSPF roda Dijkstra sobre o grafo de roteadores
ed/10 > ia/03 | o espaço de estados é um grafo descoberto durante a busca
ed/11 > ia/17 | quando nenhum padrão exato serve, entram as heurísticas

sd/01 > arq/06 | as falhas parciais obrigam a escolher entre consistência e disponibilidade
sd/02 > es/07 | RPC e mensagens são as duas formas de integrar sistemas
sd/03 > poo/event-sourcing-cqrs | a ordem dos eventos define o estado reconstruído
sd/04 > bd/17 | a reserva dupla é exclusão mútua aplicada a uma linha do banco
sd/05 > arq/06 | o modelo de consistência é o "C" que se negocia no teorema CAP
sd/06 > sd/07 | o commit distribuído precisa de um coordenador que sobreviva a falhas
sd/07 > arq/08 | sagas substituem a transação única por eventos e compensações
sd/08 > arq/05 | a chave de partição decide quais consultas o NoSQL responde bem
sd/09 > dsa/17 | os modelos de serviço da nuvem ganham critérios de revisão
sd/10 > es/12 | o container é o artefato que o pipeline constrói e publica
sd/11 > arq/10 | timeout, retentativa e disjuntor são praticados com simulações de falha
sd/11 > dsa/12 | o modelo de função sob demanda é visto em serviços reais

dsa/01 > dsa/15 | um design system só vale se as equipes o adotam
dsa/02 > dsa/05 | os tokens viram um pacote com versão
dsa/04 > dsa/14 | a CDN é metade do desempenho percebido pelo usuário
dsa/07 > es/12 | a infraestrutura como código passa pelo mesmo pipeline da aplicação
dsa/08 > esia/05 | o controle de custos ganha automação com IA
dsa/13 > dsa/19 | sem métricas, logs e rastros, o incidente vira adivinhação
dsa/13 > esia/06 | os sinais de observabilidade alimentam a detecção automática
dsa/17 > dsa/09 | os pilares organizam boa parte das questões da prova
dsa/17 > dsa/18 | cada padrão corporativo responde a um dos pilares
dsa/20 > esia/05 | o caso de custo mostra onde medir por ação do usuário
dsa/03 > poo/05 | a API de um componente é um contrato, como uma interface
dsa/11 > arq/05 | escolher entre RDS e DynamoDB é escolher um modelo de dados
dsa/16 > es/12 | o projeto integra pipeline, infraestrutura e distribuição

bd/01 > sqlite/02 | o conceito de SGBD é experimentado em um único arquivo
bd/02 > poo/08 | entidades e associações reaparecem como classes e multiplicidades
bd/03 > poo/06 | a entidade associativa corresponde à classe de associação
bd/04 > sqlite/03 | o mapeamento termina em comandos CREATE TABLE
bd/05 > arq/03 | a normalização volta como decisão: quando vale duplicar dados
bd/06 > sqlite/04 | as restrições são testadas uma a uma, com a mensagem de erro de cada uma
bd/07 > bd/09 | o filtro das linhas acontece antes do agrupamento
bd/08 > sqlite/10 | a transação da compra é refeita em Python, com falha e ROLLBACK
bd/09 > ad/02 | AVG e GROUP BY são a estatística descritiva feita no banco
bd/10 > sqlite/07 | as junções são praticadas no banco da biblioteca
bd/12 > ad/13 | a média móvel em SQL é a mesma das séries temporais
bd/13 > tc/15 | a consulta recursiva e a função recursiva param em um ponto fixo
bd/14 > bd/16 | ler o plano de execução é o primeiro passo contra a consulta lenta
bd/15 > bd/17 | os níveis de isolamento explicam quais corridas ainda acontecem
bd/16 > es/14 | vários bugs investigados nascem em consultas de produção
bd/18 > es/08 | expandir e contrair é o Strangler Fig aplicado ao esquema

ir/01 > es/06 | separar em camadas com contratos é a mesma ideia na arquitetura de software
ir/02 > ir/06 | Go-Back-N e repetição seletiva explicam a retransmissão do TCP
ir/03 > ir/11 | as limitações do spanning tree motivam o leaf-spine
ir/04 > dsa/10 | a VPC é dividida com o mesmo cálculo de sub-redes
ir/05 > ir/11 | o SDN tira a decisão de rota de dentro do roteador
ir/06 > sd/02 | a chamada remota herda perda, atraso e reordenação do transporte
ir/07 > arq/10 | recuar quando há congestionamento é o backoff dos clientes
ir/08 > dsa/04 | DNS e cabeçalhos de cache decidem o que a CDN entrega
ir/09 > dsa/08 | TLS e firewall são configurados como serviços gerenciados
ir/09 > dsa/06 | o OIDC confia em tokens assinados, com a mesma criptografia do TLS
ir/10 > dsa/10 | o NAT gateway é a tabela de tradução oferecida como serviço
ir/12 > dsa/19 | o método de diagnóstico por camadas guia a triagem de incidentes
ir/13 > arq/07 | o balanceador permite escalar na horizontal
ir/14 > dsa/14 | aproximar o conteúdo do usuário reduz o tempo de carregamento
ir/15 > dsa/13 | percentis e SLOs valem para a rede e para a aplicação
ir/16 > hpc/13 | o all-reduce em anel aparece no treinamento com várias GPUs

es/01 > esia/01 | a IA entra em cada etapa do ciclo de vida
es/02 > poo/07 | o caso de uso é uma forma de especificar requisitos funcionais
es/02 > mc/04 | recortar requisito e recortar problema de pesquisa exigem a mesma precisão
es/03 > es/11 | a pirâmide diz o que testar; o TDD, quando escrever o teste
es/04 > poo/16 | a dívida cresce onde os princípios SOLID foram ignorados
es/05 > arq/09 | o estudo de caso registra cada decisão com seus trade-offs
es/06 > poo/13 | camadas e módulos são desenhados como componentes e pacotes
es/07 > arq/01 | a fila e a mensagem morta são detalhadas na mensageria
es/08 > poo/14 | o nível de contêineres do C4 conversa com o diagrama de implantação
es/09 > mc/15 | versionar com Git torna a pesquisa reprodutível
es/12 > esia/04 | o pipeline é onde a IA revisa, testa e resume mudanças
es/13 > es/14 | os erros comuns viram investigações completas
es/11 > sqlite/13 | o repositório em Python é testado com banco em memória

ad/01 > mc/07 | a amostra aleatória sustenta a generalização da pesquisa
ad/02 > hpc/01 | medir desempenho exige mediana e dispersão, não uma execução só
ad/03 > ad/05 | o teorema central do limite justifica o intervalo de confiança
ad/04 > mc/05 | correlação sem controle de variáveis é ameaça à validade interna
ad/05 > mc/08 | o valor-p só tem sentido com um plano de análise definido antes
ad/06 > mc/14 | o teste t compara os grupos que o delineamento separou
ad/07 > mc/08 | escalas ordinais de questionário pedem testes por postos
ad/08 > ia/06 | a regressão linear é o primeiro modelo supervisionado
ad/09 > mc/05 | incluir covariáveis é controlar estatisticamente a confusão
ad/10 > ia/14 | a regressão logística é um neurônio com ativação sigmoide
ad/11 > ia/06 | o kNN reaparece como classificador
ad/12 > ia/06 | PCA e k-means são aprendizado não supervisionado
ad/13 > esia/06 | detectar anomalias é comparar o valor com a previsão da série
ad/14 > ia/06 | a validação cruzada mede se o modelo generaliza

hpc/01 > tc/16 | o tempo medido e o assintótico respondem a perguntas diferentes
hpc/02 > hpc/08 | a localidade da CPU vira coalescência na GPU
hpc/03 > hpc/10 | o blocking da CPU vira tiling na GPU
hpc/03 > arq/04 | o banco colunar é o SoA da memória aplicado ao disco
hpc/04 > poo/concorrencia-invariantes | a condição de corrida é a mesma em C e em Java
hpc/05 > sd/02 | o MPI é troca de mensagens sem falhas; os sistemas distribuídos precisam tratá-las
hpc/06 > hpc/14 | o roofline orienta a leitura do perfil
hpc/07 > ia/14 | o treinamento de redes é álgebra linear executada em GPU
hpc/09 > hpc/11 | reduções e histogramas sofrem com divergência e ocupação
hpc/12 > ia/11 | o stencil e o autômato celular têm a mesma estrutura de vizinhança
hpc/14 > mc/15 | uma medição só é ciência se outra pessoa consegue repeti-la

mc/01 > ad/05 | o teste de hipótese é a refutação de Popper em forma estatística
mc/02 > mc/13 | a abordagem escolhida define método e critérios de rigor
mc/03 > esia/01 | usar IA em trabalho acadêmico exige transparência e verificação
mc/06 > mc/09 | a busca termina em referências corretas
mc/10 > mc/16 | o TCC expande a estrutura IMRaD
mc/11 > es/02 | escrever sem ambiguidade vale para artigo e para requisito
mc/12 > mc/17 | o artigo aceito costuma ser apresentado em evento
mc/14 > esia/02 | avaliar se uma ferramenta de IA ajuda exige grupo de comparação

tc/01 > tc/05 | expressões regulares descrevem linguagens com as operações definidas aqui
tc/02 > ia/01 | a tese de Church-Turing delimita o que um agente artificial pode calcular
tc/03 > poo/12 | o diagrama de estados da UML é um autômato com ações e guardas
tc/04 > ia/03 | simular o não determinismo é explorar vários estados ao mesmo tempo
tc/05 > ia/09 | a tokenização usa expressões regulares
tc/06 > tc/09 | o lema do bombeamento tem uma versão para linguagens livres de contexto
tc/05 > tc/06 | se a linguagem tem expressão regular, as propriedades de fechamento valem para ela
tc/07 > ia/09 | as árvores sintáticas são derivações de uma gramática
tc/09 > ed/11 | o CYK é programação dinâmica sobre intervalos
tc/10 > tc/16 | tempo e espaço são medidos em passos e células da máquina
tc/11 > sd/10 | a máquina universal, que executa outras máquinas, é a ideia por trás da virtualização
tc/12 > tc/07 | a hierarquia situa as gramáticas livres de contexto entre as regulares e as sensíveis
tc/13 > es/03 | nenhuma ferramenta decide todas as propriedades de um programa: testes são amostras
tc/14 > poo/verificacao-modelos | o teorema de Rice explica por que se verifica um modelo finito, e não qualquer programa
tc/17 > ia/17 | problemas NP-difíceis justificam o uso de metaheurísticas
tc/18 > ed/11 | reconhecer um problema NP-completo evita procurar o algoritmo rápido que ninguém conhece
tc/19 > ia/04 | jogos e planejamento são PSPACE-difíceis; a poda e a heurística são a resposta prática
tc/20 > ia/19 | algoritmos aleatórios trocam garantia por tempo

tc/03 > comp/04 | o autômato finito vira o motor do analisador léxico
tc/04 > comp/04 | a construção por subconjuntos é usada de verdade, e o resultado é minimizado
tc/05 > comp/03 | cada classe de token é descrita por uma expressão regular
tc/06 > comp/05 | parênteses aninhados não são regulares: é por isso que a sintaxe exige gramáticas
tc/07 > comp/05 | a mesma gramática, agora ajustada para que um programa consiga analisá-la
tc/08 > comp/08 | o analisador LR é um autômato com pilha, determinístico e guiado por tabela
tc/13 > comp/21 | não existe otimizador perfeito: decidir se dois programas são equivalentes é impossível
comp/01 > hpc/03 | as opções de otimização acionam as fases vistas aqui
comp/01 > comp/02 | as fases do panorama aparecem em um tradutor que cabe em uma página
comp/02 > ed/07 | a saída em notação pós-fixa é executada com uma pilha
comp/03 > ia/09 | compiladores e modelos de linguagem começam separando o texto em tokens
comp/05 > comp/07 | sem recursão à esquerda e fatorada, a gramática está pronta para a análise LL
comp/06 > comp/07 | FIRST e FOLLOW preenchem a tabela LL(1)
comp/06 > comp/22 | o mesmo cálculo de ponto fixo volta na análise de fluxo de dados
comp/07 > poo/visitor-expression-problem | a árvore construída aqui é o exemplo clássico do padrão Visitor
comp/08 > ed/07 | empilhar e reduzir são operações de uma pilha
comp/09 > comp/10 | os conflitos da SLR levam ao símbolo à frente exato da LR(1)
comp/11 > es/10 | uma boa mensagem de erro diz onde, o quê e como corrigir
comp/12 > ed/10 | a ordem de cálculo dos atributos é uma ordenação topológica
comp/13 > ed/08 | a tabela de símbolos é uma tabela hash por escopo
comp/14 > log/05 | as regras de tipos são escritas e usadas como regras de dedução
comp/14 > poo/variancia-genericos | subtipos e tipos genéricos ampliam o verificador
comp/15 > ed/10 | o DAG do bloco é um grafo dirigido sem ciclos
comp/16 > log/03 | negar um desvio usa as leis de De Morgan
comp/17 > ed/07 | as chamadas de função formam uma pilha de registros
comp/18 > ed/10 | marcar os objetos vivos é percorrer um grafo a partir das raízes
comp/19 > hpc/02 | o custo das instruções depende dos registradores e da hierarquia de memória
comp/20 > tc/18 | colorir um grafo com k cores é NP-completo: daí a heurística
comp/20 > hpc/02 | derramar um registrador é trocar um acesso rápido por um à memória
comp/21 > hpc/03 | o que o compilador faz sozinho e o que depende do programador
comp/23 > hpc/03 | desenrolar laços e retirar invariantes, vistos pelo lado do desempenho
comp/24 > es/11 | o compilador é testado com programas sorteados e saídas comparadas
comp/24 > sd/10 | máquinas virtuais e containers executam o que o compilador produz

poo/00 > poo/07 | o requisito em texto vira o primeiro diagrama
poo/01 > poo/classes-objetos-java | o conceito de objeto ganha código
poo/02 > es/08 | UML e C4 respondem a níveis diferentes de detalhe
poo/03 > poo/ddd-agregados | o agregado é encapsulamento aplicado a um grupo de objetos
poo/04 > poo/visitor-expression-problem | o despacho dinâmico resolve metade do problema da expressão
poo/05 > es/06 | a porta da arquitetura hexagonal é uma interface
poo/06 > poo/associacao-java | cada relação do diagrama tem uma forma em Java
poo/09 > bd/01 | o objeto com valores corresponde à linha da tabela
poo/10 > hpc/04 | bifurcação e junção são o fork-join das threads
poo/11 > sd/02 | as mensagens do diagrama viram chamadas pela rede
poo/12 > poo/verificacao-modelos | a máquina de estados é o modelo que o verificador explora
poo/14 > sd/10 | o nó de implantação hoje costuma ser um container
poo/15 > sqlite/14 | do diagrama ao código, e do código ao banco
poo/16 > es/10 | SOLID organiza classes; o código legível organiza o resto
poo/17 > poo/11 | comunicação e sequência mostram a mesma interação por ângulos diferentes
poo/18 > hpc/11 | a linha do tempo de streams é lida como um diagrama de temporização
poo/atributos-operacoes-java > poo/03 | visibilidade é o primeiro passo do encapsulamento
poo/variancia-genericos > poo/04 | a substituição de tipos é testada quando há parâmetros de tipo
poo/heranca-linearizacao > poo/05 | métodos default recriam o problema do diamante nas interfaces
poo/ddd-agregados > bd/17 | o agregado define o que cabe em uma transação
poo/event-sourcing-cqrs > arq/08 | o padrão visto em uma classe cresce para um sistema
poo/concorrencia-invariantes > bd/17 | a trava em memória e a trava no banco protegem o mesmo invariante

esia/01 > esia/02 | do panorama do ciclo às práticas do dia a dia
esia/03 > dsa/17 | o sistema com IA passa pela mesma revisão de arquitetura
esia/04 > es/12 | a IA acelera o pipeline, mas os portões continuam necessários
esia/07 > dsa/12 | modelos gerenciados costumam ser chamados por funções serverless
esia/09 > ed/10 | o grafo de dependências é percorrido com BFS e DFS

sqlite/01 > bd/02 | depois das tabelas, aprende-se a modelar antes de criá-las
sqlite/05 > sqlite/13 | os INSERTs parametrizados entram no repositório
sqlite/06 > bd/12 | o SELECT básico cresce até as funções de janela
sqlite/08 > bd/17 | a atualização condicional é o controle otimista de concorrência
sqlite/09 > bd/18 | excluir sem perder histórico é tema de banco em evolução
sqlite/10 > poo/concorrencia-invariantes | atomicidade no banco e na memória
sqlite/12 > arq/08 | um gatilho que registra mudanças é o embrião de um registro de eventos
sqlite/15 > es/13 | a injeção de SQL está entre os erros mais caros
sqlite/jdbc-01 > poo/classes-objetos-java | o ambiente instalado aqui serve para todos os exemplos em Java
sqlite/jdbc-02 > sqlite/jdbc-06 | o fechamento de recursos reaparece no tratamento de erros
sqlite/jdbc-03 > sqlite/15 | o PreparedStatement é a defesa contra injeção
sqlite/jdbc-04 > ed/02 | o cursor percorre o resultado como um laço percorre um vetor
sqlite/jdbc-05 > sqlite/08 | as mesmas operações, vistas em SQL puro
sqlite/jdbc-06 > es/10 | traduzir erros de banco é tratamento de erro com contexto
sqlite/jdbc-07 > es/06 | o DAO é a camada de dados de uma arquitetura em camadas
sqlite/jdbc-08 > es/14 | o depurador é a ferramenta; a investigação é o método

arq/02 > sd/08 | um tópico do Kafka é um log particionado
arq/04 > ad/02 | consultas analíticas leem poucas colunas de muitas linhas
arq/07 > dsa/18 | os padrões de nuvem combinam balanceamento e escala automática
arq/09 > es/08 | o estudo de caso é documentado com os diagramas do C4
arq/10 > dsa/19 | as falhas simuladas preparam para o incidente real
`;

  /* Percursos: caminhos que atravessam disciplinas, com um objetivo final */
  const PERCURSOS = [
    { nome: 'Primeiro semestre', icone: 'fa-seedling', meta: 'Raciocinar com precisão e escrever os primeiros programas corretos.',
      passos: 'log/01 log/02 log/03 ed/01 ed/02 ed/05 poo/01 poo/classes-objetos-java sqlite/01 sqlite/06 es/09' },
    { nome: 'Desenvolvimento back-end', icone: 'fa-server', meta: 'Construir um serviço com banco de dados, testado e publicado.',
      passos: 'poo/03 poo/05 bd/02 bd/05 bd/10 bd/08 sqlite/13 es/10 es/11 es/06 bd/17 es/12 arq/07' },
    { nome: 'Inteligência artificial', icone: 'fa-brain', meta: 'Ir da estatística aos agentes baseados em LLM sabendo o que há dentro.',
      passos: 'log/04 ad/02 ad/05 ad/08 ad/10 ia/03 ia/04 ia/06 ia/14 ia/15 ia/20 esia/08 esia/09' },
    { nome: 'Nuvem e sistemas distribuídos', icone: 'fa-cloud', meta: 'Entender por que sistemas falham e projetar para isso.',
      passos: 'ir/01 ir/04 ir/06 sd/01 sd/02 sd/03 sd/05 sd/06 arq/01 arq/06 sd/10 dsa/10 dsa/12 dsa/13 arq/10' },
    { nome: 'Fundamentos da computação', icone: 'fa-infinity', meta: 'Saber o que pode ser computado e quanto custa.',
      passos: 'log/01 log/04 log/05 tc/01 tc/03 tc/05 tc/07 tc/10 tc/13 ed/01 tc/16 tc/17 tc/18 ia/17' },
    { nome: 'Construir uma linguagem', icone: 'fa-dragon', meta: 'Ir da teoria dos autômatos a um compilador que você entende por dentro.',
      passos: 'tc/03 tc/05 tc/07 ed/07 ed/08 comp/01 comp/02 comp/04 comp/07 comp/12 comp/13 comp/15 comp/17 comp/19 comp/24' },
    { nome: 'Alto desempenho', icone: 'fa-gauge-high', meta: 'Medir, encontrar o gargalo e acelerar até a GPU.',
      passos: 'ed/01 ed/03 hpc/01 hpc/02 hpc/03 hpc/06 hpc/04 hpc/05 hpc/07 hpc/08 hpc/10 hpc/12 hpc/14' },
    { nome: 'Pesquisa e TCC', icone: 'fa-flask', meta: 'Sair de um tema vago e chegar a uma defesa com evidência.',
      passos: 'mc/01 mc/04 mc/06 mc/05 mc/07 ad/01 ad/05 mc/08 mc/09 mc/10 mc/15 mc/16 mc/17' }
  ];

  /* Obras: [referência, endereço, acesso livre?] */
  const OBRAS = {
    aima: ['RUSSELL, S.; NORVIG, P. <em>Artificial Intelligence: A Modern Approach</em>. 4. ed. Pearson, 2020.', 'https://aima.cs.berkeley.edu/'],
    turing50: ['TURING, A. M. Computing Machinery and Intelligence. <em>Mind</em>, v. 59, n. 236, 1950.', 'https://doi.org/10.1093/mind/LIX.236.433'],
    islp: ['JAMES, G. et al. <em>An Introduction to Statistical Learning with Applications in Python</em>. Springer, 2023.', 'https://www.statlearning.com/', 1],
    dlbook: ['GOODFELLOW, I.; BENGIO, Y.; COURVILLE, A. <em>Deep Learning</em>. MIT Press, 2016.', 'https://www.deeplearningbook.org/', 1],
    d2l: ['ZHANG, A. et al. <em>Dive into Deep Learning</em>. Cambridge University Press, 2023.', 'https://d2l.ai/', 1],
    slp: ['JURAFSKY, D.; MARTIN, J. H. <em>Speech and Language Processing</em>. 3. ed. (versão preliminar).', 'https://web.stanford.edu/~jurafsky/slp3/', 1],
    nltk: ['BIRD, S.; KLEIN, E.; LOPER, E. <em>Natural Language Processing with Python</em>. O’Reilly, 2009.', 'https://www.nltk.org/book/', 1],
    mas: ['SHOHAM, Y.; LEYTON-BROWN, K. <em>Multiagent Systems</em>. Cambridge University Press, 2009.', 'http://www.masfoundations.org/', 1],
    luke: ['LUKE, S. <em>Essentials of Metaheuristics</em>. 2. ed. Lulu, 2013.', 'https://cs.gmu.edu/~sean/book/metaheuristics/', 1],
    attention: ['VASWANI, A. et al. Attention Is All You Need. <em>NeurIPS</em>, 2017.', 'https://arxiv.org/abs/1706.03762', 1],
    react: ['YAO, S. et al. ReAct: Synergizing Reasoning and Acting in Language Models. <em>ICLR</em>, 2023.', 'https://arxiv.org/abs/2210.03629', 1],
    skfuzzy: ['<em>scikit-fuzzy</em>: documentação e exemplos.', 'https://scikit-fuzzy.readthedocs.io/en/latest/', 1],
    zadeh: ['ZADEH, L. A. Fuzzy Sets. <em>Information and Control</em>, v. 8, n. 3, 1965.', 'https://doi.org/10.1016/S0019-9958(65)90241-X'],
    pso: ['KENNEDY, J.; EBERHART, R. Particle Swarm Optimization. <em>ICNN</em>, 1995.', 'https://doi.org/10.1109/ICNN.1995.488968'],
    aco: ['DORIGO, M.; MANIEZZO, V.; COLORNI, A. Ant System: Optimization by a Colony of Cooperating Agents. <em>IEEE Trans. SMC-B</em>, v. 26, n. 1, 1996.', 'https://doi.org/10.1109/3477.484436'],
    recoz: ['KIRKPATRICK, S.; GELATT, C. D.; VECCHI, M. P. Optimization by Simulated Annealing. <em>Science</em>, v. 220, 1983.', 'https://doi.org/10.1126/science.220.4598.671'],
    nfl: ['WOLPERT, D. H.; MACREADY, W. G. No Free Lunch Theorems for Optimization. <em>IEEE Trans. Evolutionary Computation</em>, v. 1, n. 1, 1997.', 'https://doi.org/10.1109/4235.585893'],
    de: ['STORN, R.; PRICE, K. Differential Evolution. <em>Journal of Global Optimization</em>, v. 11, 1997.', 'https://doi.org/10.1023/A:1008202821328'],
    rl: ['SUTTON, R. S.; BARTO, A. G. <em>Reinforcement Learning</em>. 2. ed. MIT Press, 2018.', 'http://incompleteideas.net/book/the-book-2nd.html', 1],

    uml: ['OBJECT MANAGEMENT GROUP. <em>Unified Modeling Language</em>, versão 2.5.1. 2017.', 'https://www.omg.org/spec/UML/2.5.1/About-UML', 1],
    umld: ['FAKHROUTDINOV, K. <em>UML Diagrams</em>: guia de referência com exemplos.', 'https://www.uml-diagrams.org/', 1],
    fowleruml: ['FOWLER, M. <em>UML Distilled</em>. 3. ed. Addison-Wesley, 2003.', 'https://martinfowler.com/books/uml.html'],
    devjava: ['ORACLE. <em>Learn Java</em>: tutoriais oficiais.', 'https://dev.java/learn/', 1],
    jls: ['GOSLING, J. et al. <em>The Java Language Specification</em>. Java SE 17.', 'https://docs.oracle.com/javase/specs/jls/se17/html/index.html', 1],
    bloch: ['BLOCH, J. <em>Effective Java</em>. 3. ed. Addison-Wesley, 2018.', 'https://www.oreilly.com/library/view/effective-java/9780134686097/'],
    guru: ['SHVETS, A. <em>Refactoring.Guru</em>: padrões de projeto, em português.', 'https://refactoring.guru/pt-br/design-patterns', 1],
    ddd: ['EVANS, E. <em>Domain-Driven Design Reference</em>. 2015.', 'https://www.domainlanguage.com/ddd/reference/', 1],
    jcip: ['GOETZ, B. et al. <em>Java Concurrency in Practice</em>. Addison-Wesley, 2006.', 'https://jcip.net/'],
    tla: ['WAYNE, H. <em>Learn TLA+</em>.', 'https://learntla.com/', 1],
    spin: ['HOLZMANN, G. J. <em>Spin</em>: verificador de modelos.', 'https://spinroot.com/spin/whatispin.html', 1],
    mro: ['SIMIONATO, M. <em>The Python 2.3 Method Resolution Order</em>.', 'https://docs.python.org/3/howto/mro.html', 1],
    wadler: ['WADLER, P. <em>The Expression Problem</em>. 1998.', 'https://homepages.inf.ed.ac.uk/wadler/papers/expression/expression.txt', 1],
    fes: ['FOWLER, M. <em>Event Sourcing</em>. 2005.', 'https://martinfowler.com/eaaDev/EventSourcing.html', 1],
    cqrs: ['FOWLER, M. <em>CQRS</em>. 2011.', 'https://martinfowler.com/bliki/CQRS.html', 1],

    clrs: ['CORMEN, T. H. et al. <em>Introduction to Algorithms</em>. 4. ed. MIT Press, 2022.', 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/'],
    algs4: ['SEDGEWICK, R.; WAYNE, K. <em>Algorithms</em>. 4. ed. Addison-Wesley, 2011. Site de apoio.', 'https://algs4.cs.princeton.edu/home/', 1],
    feofiloff: ['FEOFILOFF, P. <em>Projeto de Algoritmos em C</em>. IME-USP.', 'https://www.ime.usp.br/~pf/algoritmos/', 1],
    visualgo: ['HALIM, S. <em>VisuAlgo</em>: visualização de estruturas e algoritmos.', 'https://visualgo.net/en', 1],
    erickson: ['ERICKSON, J. <em>Algorithms</em>. 2019.', 'https://jeffe.cs.illinois.edu/teaching/algorithms/', 1],
    mit6006: ['DEMAINE, E.; KU, J.; SOLOMON, J. <em>6.006 Introduction to Algorithms</em>. MIT OpenCourseWare, 2020.', 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', 1],

    vansteen: ['VAN STEEN, M.; TANENBAUM, A. S. <em>Distributed Systems</em>. 4. ed. 2023.', 'https://www.distributed-systems.net/index.php/books/ds4/', 1],
    ddia: ['KLEPPMANN, M. <em>Designing Data-Intensive Applications</em>. 1. ed. O’Reilly, 2017.', 'https://dataintensive.net/'],
    klepcam: ['KLEPPMANN, M. <em>Distributed Systems</em>: notas de aula. Universidade de Cambridge.', 'https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf', 1],
    raft: ['ONGARO, D.; OUSTERHOUT, J. <em>The Raft Consensus Algorithm</em>: artigo e visualização.', 'https://raft.github.io/', 1],
    lamport: ['LAMPORT, L. Time, Clocks, and the Ordering of Events in a Distributed System. <em>CACM</em>, v. 21, n. 7, 1978.', 'https://lamport.azurewebsites.net/pubs/time-clocks.pdf', 1],
    dynamo: ['DECANDIA, G. et al. Dynamo: Amazon’s Highly Available Key-value Store. <em>SOSP</em>, 2007.', 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', 1],
    nistcloud: ['MELL, P.; GRANCE, T. <em>The NIST Definition of Cloud Computing</em>. NIST SP 800-145, 2011.', 'https://csrc.nist.gov/pubs/sp/800/145/final', 1],
    k8s: ['KUBERNETES. <em>Conceitos</em>: documentação em português.', 'https://kubernetes.io/pt-br/docs/concepts/', 1],
    saga: ['RICHARDSON, C. <em>Pattern: Saga</em>. Microservices.io.', 'https://microservices.io/patterns/data/saga.html', 1],
    micro: ['RICHARDSON, C. <em>Microservices.io</em>: catálogo de padrões.', 'https://microservices.io/patterns/', 1],
    sre: ['BEYER, B. et al. <em>Site Reliability Engineering</em>. O’Reilly, 2016.', 'https://sre.google/sre-book/table-of-contents/', 1],
    builders: ['AMAZON. <em>The Amazon Builders’ Library</em>.', 'https://aws.amazon.com/builders-library/', 1],
    gilbert: ['GILBERT, S.; LYNCH, N. Brewer’s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services. <em>SIGACT News</em>, 2002.', 'https://doi.org/10.1145/564585.564601'],
    pacelc: ['ABADI, D. Consistency Tradeoffs in Modern Distributed Database System Design. <em>Computer</em>, v. 45, n. 2, 2012.', 'https://doi.org/10.1109/MC.2012.33'],
    jepsen: ['JEPSEN. <em>Consistency Models</em>: mapa dos modelos de consistência.', 'https://jepsen.io/consistency', 1],

    waf: ['AWS. <em>AWS Well-Architected Framework</em>.', 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html', 1],
    cloudfront: ['AWS. <em>Amazon CloudFront Developer Guide</em>.', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html', 1],
    oidc: ['GITHUB. <em>OpenID Connect</em> no GitHub Actions.', 'https://docs.github.com/en/actions/concepts/security/openid-connect', 1],
    cdk: ['AWS. <em>AWS Cloud Development Kit Developer Guide</em>.', 'https://docs.aws.amazon.com/cdk/v2/guide/home.html', 1],
    wcag: ['W3C. <em>Web Content Accessibility Guidelines (WCAG) 2.2</em>.', 'https://www.w3.org/TR/WCAG22/', 1],
    apg: ['W3C. <em>ARIA Authoring Practices Guide</em>.', 'https://www.w3.org/WAI/ARIA/apg/', 1],
    dtcg: ['W3C DESIGN TOKENS COMMUNITY GROUP. <em>Design Tokens</em>.', 'https://www.designtokens.org/', 1],
    styled: ['<em>Style Dictionary</em>: documentação.', 'https://styledictionary.com/', 1],
    atomic: ['FROST, B. <em>Atomic Design</em>. 2016.', 'https://atomicdesign.bradfrost.com/', 1],
    vpc: ['AWS. <em>Amazon VPC User Guide</em>.', 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html', 1],
    lambda: ['AWS. <em>AWS Lambda Developer Guide</em>.', 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html', 1],
    dynamodb: ['AWS. <em>Amazon DynamoDB Developer Guide</em>.', 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html', 1],
    codeart: ['AWS. <em>AWS CodeArtifact User Guide</em>.', 'https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html', 1],
    vitals: ['GOOGLE. <em>Web Vitals</em>. web.dev.', 'https://web.dev/articles/vitals', 1],
    saa: ['AWS. <em>AWS Certified Solutions Architect – Associate</em>.', 'https://aws.amazon.com/certification/certified-solutions-architect-associate/', 1],
    finops: ['FINOPS FOUNDATION. <em>FinOps Framework</em>.', 'https://www.finops.org/framework/', 1],
    otel: ['OPENTELEMETRY. <em>Concepts</em>.', 'https://opentelemetry.io/docs/concepts/', 1],
    cloudpat: ['AWS. <em>Cloud design patterns, architectures, and implementations</em>.', 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/introduction.html', 1],

    silber: ['SILBERSCHATZ, A.; KORTH, H. F.; SUDARSHAN, S. <em>Database System Concepts</em>. 7. ed. McGraw-Hill, 2019.', 'https://www.db-book.com/'],
    cmudb: ['CMU. <em>15-445/645 Database Systems</em>: aulas abertas.', 'https://15445.courses.cs.cmu.edu/', 1],
    codd: ['CODD, E. F. A Relational Model of Data for Large Shared Data Banks. <em>CACM</em>, v. 13, n. 6, 1970.', 'https://doi.org/10.1145/362384.362685'],
    chen: ['CHEN, P. P. The Entity-Relationship Model. <em>ACM TODS</em>, v. 1, n. 1, 1976.', 'https://doi.org/10.1145/320434.320440'],
    pg: ['POSTGRESQL. <em>Documentation</em>.', 'https://www.postgresql.org/docs/current/', 1],
    pgiso: ['POSTGRESQL. <em>Transaction Isolation</em>.', 'https://www.postgresql.org/docs/current/transaction-iso.html', 1],
    pgex: ['OWENS, A. <em>PostgreSQL Exercises</em>.', 'https://pgexercises.com/', 1],
    luke2: ['WINAND, M. <em>Use The Index, Luke!</em>', 'https://use-the-index-luke.com/', 1],
    berenson: ['BERENSON, H. et al. A Critique of ANSI SQL Isolation Levels. <em>SIGMOD</em>, 1995.', 'https://arxiv.org/abs/cs/0701157', 1],

    kurose: ['KUROSE, J. F.; ROSS, K. W. <em>Computer Networking: A Top-Down Approach</em>. 8. ed. Pearson, 2021.', 'https://gaia.cs.umass.edu/kurose_ross/index.php'],
    sysapp: ['PETERSON, L.; DAVIE, B. <em>Computer Networks: A Systems Approach</em>.', 'https://book.systemsapproach.org/', 1],
    sdnbook: ['PETERSON, L. et al. <em>Software-Defined Networks: A Systems Approach</em>.', 'https://sdn.systemsapproach.org/', 1],
    hpbn: ['GRIGORIK, I. <em>High Performance Browser Networking</em>. O’Reilly, 2013.', 'https://hpbn.co/', 1],
    cflearn: ['CLOUDFLARE. <em>Centro de aprendizagem</em>.', 'https://www.cloudflare.com/pt-br/learning/', 1],
    mdnhttp: ['MDN. <em>HTTP</em>: documentação em português.', 'https://developer.mozilla.org/pt-BR/docs/Web/HTTP', 1],
    maglev: ['EISENBUD, D. E. et al. Maglev: A Fast and Reliable Software Network Load Balancer. <em>NSDI</em>, 2016.', 'https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/', 1],
    rfc826: ['IETF. <em>RFC 826</em>: Address Resolution Protocol. 1982.', 'https://www.rfc-editor.org/rfc/rfc826', 1],
    rfc4271: ['IETF. <em>RFC 4271</em>: A Border Gateway Protocol 4. 2006.', 'https://www.rfc-editor.org/rfc/rfc4271', 1],
    rfc9293: ['IETF. <em>RFC 9293</em>: Transmission Control Protocol. 2022.', 'https://www.rfc-editor.org/rfc/rfc9293', 1],
    rfc5681: ['IETF. <em>RFC 5681</em>: TCP Congestion Control. 2009.', 'https://www.rfc-editor.org/rfc/rfc5681', 1],
    rfc9110: ['IETF. <em>RFC 9110</em>: HTTP Semantics. 2022.', 'https://www.rfc-editor.org/rfc/rfc9110', 1],
    rfc8446: ['IETF. <em>RFC 8446</em>: TLS 1.3. 2018.', 'https://www.rfc-editor.org/rfc/rfc8446', 1],
    rfc2131: ['IETF. <em>RFC 2131</em>: Dynamic Host Configuration Protocol. 1997.', 'https://www.rfc-editor.org/rfc/rfc2131', 1],
    rfc8200: ['IETF. <em>RFC 8200</em>: IPv6 Specification. 2017.', 'https://www.rfc-editor.org/rfc/rfc8200', 1],

    valente: ['VALENTE, M. T. <em>Engenharia de Software Moderna</em>. 2020.', 'https://engsoftmoderna.info/', 1],
    sommer: ['SOMMERVILLE, I. <em>Software Engineering</em>. 10. ed. Pearson, 2015.', 'https://software-engineering-book.com/'],
    swebok: ['IEEE COMPUTER SOCIETY. <em>SWEBOK Guide</em>.', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering', 1],
    swegoogle: ['WINTERS, T.; MANSHRECK, T.; WRIGHT, H. <em>Software Engineering at Google</em>. O’Reilly, 2020.', 'https://abseil.io/resources/swe-book', 1],
    scrum: ['SCHWABER, K.; SUTHERLAND, J. <em>The Scrum Guide</em>. 2020.', 'https://scrumguides.org/scrum-guide.html', 1],
    agil: ['BECK, K. et al. <em>Manifesto para Desenvolvimento Ágil de Software</em>. 2001.', 'https://agilemanifesto.org/iso/ptbr/manifesto.html', 1],
    refact: ['FOWLER, M. <em>Refactoring</em>. 2. ed. Addison-Wesley, 2018. Catálogo on-line.', 'https://refactoring.com/catalog/', 1],
    piramide: ['VOCKE, H. <em>The Practical Test Pyramid</em>. 2018.', 'https://martinfowler.com/articles/practical-test-pyramid.html', 1],
    c4: ['BROWN, S. <em>The C4 model for visualising software architecture</em>.', 'https://c4model.com/', 1],
    adr: ['<em>Architectural Decision Records</em>: modelos e exemplos.', 'https://adr.github.io/', 1],
    strang: ['FOWLER, M. <em>Strangler Fig Application</em>.', 'https://martinfowler.com/bliki/StranglerFigApplication.html', 1],
    hexa: ['COCKBURN, A. <em>Hexagonal Architecture</em>. 2005.', 'https://alistair.cockburn.us/hexagonal-architecture/', 1],
    eip: ['HOHPE, G.; WOOLF, B. <em>Enterprise Integration Patterns</em>. Addison-Wesley, 2003.', 'https://www.enterpriseintegrationpatterns.com/patterns/messaging/', 1],
    progit: ['CHACON, S.; STRAUB, B. <em>Pro Git</em>. 2. ed., em português.', 'https://git-scm.com/book/pt-br/v2', 1],
    review: ['GOOGLE. <em>Engineering Practices: Code Review</em>.', 'https://google.github.io/eng-practices/review/', 1],
    dora: ['DORA. <em>Capabilities and Research</em>.', 'https://dora.dev/', 1],
    debug: ['ZELLER, A. <em>The Debugging Book</em>.', 'https://www.debuggingbook.org/', 1],
    owaspsql: ['OWASP. <em>SQL Injection Prevention Cheat Sheet</em>.', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', 1],
    float: ['<em>0.30000000000000004.com</em>: ponto flutuante em várias linguagens.', 'https://0.30000000000000004.com/', 1],
    fagile: ['FOWLER, M. <em>Software Architecture Guide</em>.', 'https://martinfowler.com/architecture/', 1],

    openintro: ['DIEZ, D.; ÇETINKAYA-RUNDEL, M.; BARR, C. <em>OpenIntro Statistics</em>. 4. ed. 2019.', 'https://www.openintro.org/book/os/', 1],
    seeing: ['KUNIN, D. et al. <em>Seeing Theory</em>: estatística visual. Brown University.', 'https://seeing-theory.brown.edu/', 1],
    thinks: ['DOWNEY, A. B. <em>Think Stats</em>. 3. ed. O’Reilly, 2025.', 'https://allendowney.github.io/ThinkStats/', 1],
    fpp3: ['HYNDMAN, R. J.; ATHANASOPOULOS, G. <em>Forecasting: Principles and Practice</em>. 3. ed. OTexts, 2021.', 'https://otexts.com/fpp3/', 1],
    asa: ['WASSERSTEIN, R. L.; LAZAR, N. A. The ASA Statement on p-Values. <em>The American Statistician</em>, v. 70, n. 2, 2016.', 'https://doi.org/10.1080/00031305.2016.1154108', 1],
    sklearn: ['SCIKIT-LEARN. <em>User Guide</em>.', 'https://scikit-learn.org/stable/user_guide.html', 1],
    scipy: ['SCIPY. <em>Statistics (scipy.stats)</em>.', 'https://docs.scipy.org/doc/scipy/tutorial/stats.html', 1],
    anscombe: ['ANSCOMBE, F. J. Graphs in Statistical Analysis. <em>The American Statistician</em>, v. 27, n. 1, 1973.', 'https://doi.org/10.1080/00031305.1973.10478966'],
    spurious: ['VIGEN, T. <em>Spurious Correlations</em>.', 'https://www.tylervigen.com/spurious-correlations', 1],
    lowess: ['CLEVELAND, W. S. Robust Locally Weighted Regression and Smoothing Scatterplots. <em>JASA</em>, v. 74, 1979.', 'https://doi.org/10.1080/01621459.1979.10481038'],

    hp: ['HENNESSY, J. L.; PATTERSON, D. A. <em>Computer Architecture: A Quantitative Approach</em>. 6. ed. Morgan Kaufmann, 2017.', 'https://shop.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1'],
    drepper: ['DREPPER, U. <em>What Every Programmer Should Know About Memory</em>. 2007.', 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf', 1],
    eijk: ['EIJKHOUT, V. <em>The Art of HPC</em>.', 'https://theartofhpc.com/', 1],
    slotin: ['SLOTIN, S. <em>Algorithms for Modern Hardware</em>.', 'https://en.algorithmica.org/hpc/', 1],
    llnl: ['BARNEY, B.; FREDERICK, D. <em>Introduction to Parallel Computing Tutorial</em>. LLNL.', 'https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial', 1],
    omp: ['OPENMP ARB. <em>OpenMP Specifications</em>.', 'https://www.openmp.org/specifications/', 1],
    mpitut: ['KENDALL, W. <em>MPI Tutorial</em>.', 'https://mpitutorial.com/tutorials/', 1],
    mpif: ['MPI FORUM. <em>MPI Documents</em>.', 'https://www.mpi-forum.org/docs/', 1],
    roof: ['WILLIAMS, S.; WATERMAN, A.; PATTERSON, D. Roofline: An Insightful Visual Performance Model. <em>CACM</em>, v. 52, n. 4, 2009.', 'https://doi.org/10.1145/1498765.1498785'],
    cuda: ['NVIDIA. <em>CUDA Programming Guide</em>.', 'https://docs.nvidia.com/cuda/cuda-programming-guide/index.html', 1],
    gems39: ['HARRIS, M.; SENGUPTA, S.; OWENS, J. D. Parallel Prefix Sum (Scan) with CUDA. <em>GPU Gems 3</em>, cap. 39, 2007.', 'https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda', 1],
    nsight: ['NVIDIA. <em>Nsight Systems Documentation</em>.', 'https://docs.nvidia.com/nsight-systems/', 1],
    stream: ['MCCALPIN, J. D. <em>STREAM: Sustainable Memory Bandwidth</em>.', 'https://www.cs.virginia.edu/stream/', 1],
    goto: ['GOTO, K.; VAN DE GEIJN, R. Anatomy of High-Performance Matrix Multiplication. <em>ACM TOMS</em>, v. 34, n. 3, 2008.', 'https://doi.org/10.1145/1356052.1356053'],
    amdahl: ['AMDAHL, G. M. Validity of the Single Processor Approach. <em>AFIPS</em>, 1967.', 'https://doi.org/10.1145/1465482.1465560'],
    gustaf: ['GUSTAFSON, J. L. Reevaluating Amdahl’s Law. <em>CACM</em>, v. 31, n. 5, 1988.', 'https://doi.org/10.1145/42411.42415'],
    hoefler: ['HOEFLER, T.; BELLI, R. Scientific Benchmarking of Parallel Computing Systems. <em>SC</em>, 2015.', 'https://doi.org/10.1145/2807591.2807644'],

    popper: ['THORNTON, S. Karl Popper. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/popper/', 1],
    sepmet: ['HEPBURN, B.; ANDERSEN, H. Scientific Method. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/scientific-method/', 1],
    cns466: ['BRASIL. Conselho Nacional de Saúde. <em>Resolução n. 466</em>, de 12 de dezembro de 2012.', 'https://bvsms.saude.gov.br/bvs/saudelegis/cns/2013/res0466_12_12_2012.html', 1],
    cns510: ['BRASIL. Conselho Nacional de Saúde. <em>Resolução n. 510</em>, de 7 de abril de 2016.', 'https://bvsms.saude.gov.br/bvs/saudelegis/cns/2016/res0510_07_04_2016.html', 1],
    lei14874: ['BRASIL. <em>Lei n. 14.874</em>, de 28 de maio de 2024. Pesquisa com seres humanos.', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14874.htm', 1],
    capes: ['CAPES. <em>Portal de Periódicos</em>.', 'https://www.periodicos.capes.gov.br/', 1],
    scielo: ['SCIELO. <em>Scientific Electronic Library Online</em>.', 'https://www.scielo.br/', 1],
    prisma: ['PAGE, M. J. et al. <em>PRISMA 2020</em>: relato de revisões sistemáticas.', 'https://www.prisma-statement.org/', 1],
    ioann: ['IOANNIDIS, J. P. A. Why Most Published Research Findings Are False. <em>PLoS Medicine</em>, v. 2, n. 8, 2005.', 'https://doi.org/10.1371/journal.pmed.0020124', 1],
    osc: ['OPEN SCIENCE COLLABORATION. Estimating the Reproducibility of Psychological Science. <em>Science</em>, v. 349, 2015.', 'https://doi.org/10.1126/science.aac4716'],
    fair: ['WILKINSON, M. D. et al. The FAIR Guiding Principles. <em>Scientific Data</em>, v. 3, 2016.', 'https://doi.org/10.1038/sdata.2016.18', 1],
    munafo: ['MUNAFÒ, M. R. et al. A Manifesto for Reproducible Science. <em>Nature Human Behaviour</em>, v. 1, 2017.', 'https://doi.org/10.1038/s41562-016-0021', 1],
    simmons: ['SIMMONS, J. P.; NELSON, L. D.; SIMONSOHN, U. False-Positive Psychology. <em>Psychological Science</em>, v. 22, n. 11, 2011.', 'https://doi.org/10.1177/0956797611417632'],
    braun: ['BRAUN, V.; CLARKE, V. Using Thematic Analysis in Psychology. <em>Qualitative Research in Psychology</em>, v. 3, n. 2, 2006.', 'https://doi.org/10.1191/1478088706qp063oa'],
    mixtape: ['CUNNINGHAM, S. <em>Causal Inference: The Mixtape</em>. Yale University Press, 2021.', 'https://mixtape.scunning.com/', 1],
    turingway: ['THE TURING WAY COMMUNITY. <em>The Turing Way</em>: ciência de dados reprodutível.', 'https://book.the-turing-way.org/', 1],
    osf: ['CENTER FOR OPEN SCIENCE. <em>Open Science Framework</em>.', 'https://osf.io/', 1],
    icmje: ['ICMJE. <em>Recommendations for the Conduct, Reporting, Editing, and Publication of Scholarly Work</em>.', 'https://www.icmje.org/recommendations/', 1],
    cope: ['COMMITTEE ON PUBLICATION ETHICS. <em>COPE</em>: diretrizes.', 'https://publicationethics.org/', 1],
    equator: ['EQUATOR NETWORK. <em>Reporting guidelines</em>.', 'https://www.equator-network.org/', 1],
    owl: ['PURDUE UNIVERSITY. <em>Purdue Online Writing Lab</em>.', 'https://owl.purdue.edu/owl/research_and_citation/index.html', 1],
    abnt: ['ABNT. <em>NBR 10520:2023</em> (citações) e <em>NBR 6023</em> (referências). Catálogo.', 'https://www.abntcatalogo.com.br/'],
    lattes: ['CNPQ. <em>Plataforma Lattes</em>.', 'https://lattes.cnpq.br/', 1],
    zotero: ['<em>Zotero</em>: gerenciador de referências livre.', 'https://www.zotero.org/support/quick_start_guide', 1],

    dragon: ['AHO, A. V. et al. <em>Compiladores: princípios, técnicas e ferramentas</em>. 2. ed. Pearson, 2008. O “Livro do Dragão”.', 'https://suif.stanford.edu/dragonbook/'],
    appel: ['APPEL, A. W. <em>Modern Compiler Implementation</em>. Cambridge University Press, 1998.', 'https://www.cs.princeton.edu/~appel/modern/'],
    torczon: ['COOPER, K. D.; TORCZON, L. <em>Engineering a Compiler</em>. 3. ed. Morgan Kaufmann, 2022.', 'https://shop.elsevier.com/books/engineering-a-compiler/cooper/978-0-12-815412-0'],
    grune: ['GRUNE, D.; JACOBS, C. J. H. <em>Parsing Techniques: A Practical Guide</em>. 2. ed. Springer, 2008.', 'https://doi.org/10.1007/978-0-387-68954-8'],
    basics: ['MOGENSEN, T. Æ. <em>Introduction to Compiler Design</em>. 3. ed. Springer, 2024.', 'https://doi.org/10.1007/978-3-031-46460-7'],
    cexpl: ['GODBOLT, M. <em>Compiler Explorer</em>: veja o código gerado enquanto digita.', 'https://godbolt.org/', 1],
    bison: ['FREE SOFTWARE FOUNDATION. <em>GNU Bison Manual</em>.', 'https://www.gnu.org/software/bison/manual/html_node/index.html', 1],
    antlr: ['PARR, T. <em>ANTLR 4</em>: documentação e exemplos.', 'https://github.com/antlr/antlr4/blob/master/doc/index.md', 1],
    knuthlr: ['KNUTH, D. E. On the Translation of Languages from Left to Right. <em>Information and Control</em>, v. 8, n. 6, 1965.', 'https://doi.org/10.1016/S0019-9958(65)90426-2'],
    wilson: ['WILSON, P. R. Uniprocessor Garbage Collection Techniques. <em>IWMM</em>, 1992.', 'https://doi.org/10.1007/BFb0017182'],
    chaitin: ['CHAITIN, G. J. Register Allocation & Spilling via Graph Coloring. <em>PLDI</em>, 1982.', 'https://doi.org/10.1145/800230.806984'],
    cytron: ['CYTRON, R. et al. Efficiently Computing Static Single Assignment Form and the Control Dependence Graph. <em>ACM TOPLAS</em>, v. 13, n. 4, 1991.', 'https://doi.org/10.1145/115372.115320'],
    spa: ['MØLLER, A.; SCHWARTZBACH, M. I. <em>Static Program Analysis</em>. Universidade de Aarhus.', 'https://cs.au.dk/~amoeller/spa/', 1],
    kaleid: ['LLVM PROJECT. <em>Kaleidoscope</em>: tutorial de uma linguagem com LLVM.', 'https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/index.html', 1],
    ubllvm: ['LATTNER, C. <em>What Every C Programmer Should Know About Undefined Behavior</em>. 2011.', 'https://blog.llvm.org/2011/05/what-every-c-programmer-should-know.html', 1],

    sipser: ['SIPSER, M. <em>Introduction to the Theory of Computation</em>. 3. ed. Cengage, 2012.', 'https://math.mit.edu/~sipser/book.html'],
    mit18404: ['SIPSER, M. <em>18.404J Theory of Computation</em>. MIT OpenCourseWare, 2020.', 'https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/', 1],
    jflap: ['RODGER, S. H. <em>JFLAP</em>: simulador de autômatos e gramáticas.', 'https://users.cs.duke.edu/~rodger/tools/tools.html', 1],
    barak: ['ARORA, S.; BARAK, B. <em>Computational Complexity: A Modern Approach</em>. Cambridge, 2009. Versão preliminar.', 'https://theory.cs.princeton.edu/complexity/', 1],
    zoo: ['<em>Complexity Zoo</em>: catálogo de classes.', 'https://complexityzoo.net/Complexity_Zoo', 1],
    clay: ['CLAY MATHEMATICS INSTITUTE. <em>P vs NP</em>.', 'https://www.claymath.org/millennium/p-vs-np/', 1],
    tur36: ['TURING, A. M. On Computable Numbers, with an Application to the Entscheidungsproblem. <em>Proc. London Mathematical Society</em>, s. 2, v. 42, 1936-1937.', 'https://doi.org/10.1112/plms/s2-42.1.230'],
    cook: ['COOK, S. A. The Complexity of Theorem-Proving Procedures. <em>STOC</em>, 1971.', 'https://doi.org/10.1145/800157.805047'],
    karp: ['KARP, R. M. Reducibility among Combinatorial Problems. 1972.', 'https://doi.org/10.1007/978-1-4684-2001-2_9'],
    rsc: ['COX, R. <em>Regular Expression Matching Can Be Simple and Fast</em>. 2007.', 'https://swtch.com/~rsc/regexp/regexp1.html', 1],
    aaron: ['AARONSON, S. P =? NP. 2016.', 'https://www.scottaaronson.com/papers/pnp.pdf', 1],
    rojas: ['ROJAS, R. <em>A Tutorial Introduction to the Lambda Calculus</em>. 2015.', 'https://arxiv.org/abs/1503.09060', 1],
    nystrom: ['NYSTROM, R. <em>Crafting Interpreters</em>. 2021.', 'https://craftinginterpreters.com/', 1],
    septm: ['DE MOL, L. Turing Machines. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/turing-machine/', 1],
    sepct: ['COPELAND, B. J. The Church-Turing Thesis. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/church-turing/', 1],

    airmf: ['NIST. <em>AI Risk Management Framework</em>.', 'https://www.nist.gov/itl/ai-risk-management-framework', 1],
    owaspai: ['OWASP. <em>GenAI Security Project</em>: riscos de aplicações com LLM.', 'https://genai.owasp.org/', 1],
    rag: ['LEWIS, P. et al. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. <em>NeurIPS</em>, 2020.', 'https://arxiv.org/abs/2005.11401', 1],
    swebench: ['JIMENEZ, C. E. et al. SWE-bench: Can Language Models Resolve Real-World GitHub Issues? <em>ICLR</em>, 2024.', 'https://arxiv.org/abs/2310.06770', 1],
    agentes: ['ANTHROPIC. <em>Building Effective Agents</em>. 2024.', 'https://www.anthropic.com/engineering/building-effective-agents', 1],
    mcp: ['<em>Model Context Protocol</em>: documentação.', 'https://modelcontextprotocol.io/', 1],
    graphrag: ['EDGE, D. et al. From Local to Global: A Graph RAG Approach. 2024.', 'https://arxiv.org/abs/2404.16130', 1],
    lostmid: ['LIU, N. F. et al. Lost in the Middle: How Language Models Use Long Contexts. 2023.', 'https://arxiv.org/abs/2307.03172', 1],
    memgpt: ['PACKER, C. et al. MemGPT: Towards LLMs as Operating Systems. 2023.', 'https://arxiv.org/abs/2310.08560', 1],
    copilot: ['PENG, S. et al. The Impact of AI on Developer Productivity. 2023.', 'https://arxiv.org/abs/2302.06590', 1],
    bedrock: ['AWS. <em>Amazon Bedrock User Guide</em>.', 'https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html', 1],

    forallx: ['MAGNUS, P. D. et al. <em>forall x: Calgary</em>. Introdução à lógica formal.', 'https://forallx.openlogicproject.org/', 1],
    huth: ['HUTH, M.; RYAN, M. <em>Logic in Computer Science</em>. 2. ed. Cambridge University Press, 2004.', 'https://www.cambridge.org/highereducation/books/logic-in-computer-science/9022E2BE5E7C9F20D259F4A83986236C'],
    openlogic: ['OPEN LOGIC PROJECT. <em>The Open Logic Text</em>.', 'https://openlogicproject.org/', 1],
    shannon: ['SHANNON, C. E. <em>A Symbolic Analysis of Relay and Switching Circuits</em>. MIT, 1940.', 'https://dspace.mit.edu/handle/1721.1/11173', 1],
    nand: ['NISAN, N.; SCHOCKEN, S. <em>From Nand to Tetris</em>.', 'https://www.nand2tetris.org/', 1],
    sepmodal: ['GARSON, J. Modal Logic. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/logic-modal/', 1],
    septemp: ['GORANKO, V.; RUMBERG, A. Temporal Logic. <em>Stanford Encyclopedia of Philosophy</em>.', 'https://plato.stanford.edu/entries/logic-temporal/', 1],
    z3: ['MICROSOFT. <em>Online Z3 Guide</em>: solver no navegador.', 'https://microsoft.github.io/z3guide/', 1],
    nng: ['BUZZARD, K. et al. <em>Natural Number Game</em>: provas em Lean, como jogo.', 'https://adam.math.hhu.de/', 1],

    sqdt: ['SQLITE. <em>Datatypes In SQLite</em>.', 'https://www.sqlite.org/datatype3.html', 1],
    sqlang: ['SQLITE. <em>SQL As Understood By SQLite</em>.', 'https://www.sqlite.org/lang.html', 1],
    sqcli: ['SQLITE. <em>Command Line Shell For SQLite</em>.', 'https://www.sqlite.org/cli.html', 1],
    sqfk: ['SQLITE. <em>SQLite Foreign Key Support</em>.', 'https://www.sqlite.org/foreignkeys.html', 1],
    squps: ['SQLITE. <em>UPSERT</em>.', 'https://www.sqlite.org/lang_upsert.html', 1],
    sqtx: ['SQLITE. <em>Transaction</em>.', 'https://www.sqlite.org/lang_transaction.html', 1],
    sqeqp: ['SQLITE. <em>EXPLAIN QUERY PLAN</em>.', 'https://www.sqlite.org/eqp.html', 1],
    sqplan: ['SQLITE. <em>Query Planning</em>.', 'https://www.sqlite.org/queryplanner.html', 1],
    sqtrig: ['SQLITE. <em>CREATE TRIGGER</em>.', 'https://www.sqlite.org/lang_createtrigger.html', 1],
    sqwal: ['SQLITE. <em>Write-Ahead Logging</em>.', 'https://www.sqlite.org/wal.html', 1],
    sqwhen: ['SQLITE. <em>Appropriate Uses For SQLite</em>.', 'https://www.sqlite.org/whentouse.html', 1],
    sqwin: ['SQLITE. <em>Window Functions</em>.', 'https://www.sqlite.org/windowfunctions.html', 1],
    sqwith: ['SQLITE. <em>The WITH Clause</em>.', 'https://www.sqlite.org/lang_with.html', 1],
    pysq: ['PYTHON. <em>sqlite3</em>: documentação em português.', 'https://docs.python.org/pt-br/3/library/sqlite3.html', 1],
    jdbc: ['ORACLE. <em>JDBC Basics</em>.', 'https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html', 1],
    xerial: ['XERIAL. <em>SQLite JDBC Driver</em>.', 'https://github.com/xerial/sqlite-jdbc', 1],
    vsdebug: ['MICROSOFT. <em>Debug Java in Visual Studio Code</em>.', 'https://code.visualstudio.com/docs/java/java-debugging', 1]
  };

  const LEITURAS = `
ia/01 aima=caps. 1 e 2: história, definições e agentes racionais; turing50=artigo inteiro: o teste no texto original, com as objeções já respondidas
ia/02 aima=caps. 7 a 9: agentes lógicos, primeira ordem e inferência; forallx=partes sobre lógica proposicional e de primeira ordem: treino de formalização
ia/03 aima=cap. 3, busca sem informação: provas de completude e custo; visualgo=módulo Graph Traversal: BFS e DFS em grafos desenhados por você; erickson=cap. 5: a busca genérica que dá origem às duas
ia/04 aima=cap. 3, busca informada: admissibilidade e consistência com demonstração; mit6006=aulas sobre caminhos mínimos: o que A* herda de Dijkstra
ia/05 aima=caps. 12 e 13: probabilidade e redes bayesianas; luke=cap. 3: métodos populacionais, a base do paradigma evolucionista
ia/06 islp=caps. 2 e 5: viés, variância e validação; sklearn=guia do usuário: cada modelo com código; rl=cap. 1: o que distingue o aprendizado por reforço
ia/07 aima=cap. 9: encadeamento para frente e para trás; huth=cap. 1: cláusulas de Horn e por que são eficientes
ia/08 aima=cap. 12, notas históricas: MYCIN e os fatores de certeza; zadeh=introdução: outra resposta para conhecimento impreciso
ia/09 slp=capítulos sobre tokens e análise sintática: o pipeline com exemplos; nltk=caps. 3, 5 e 8: cada etapa em Python
ia/10 mas=caps. 1 a 3: jogos e coordenação entre agentes; aima=cap. 18: decisão com vários agentes
ia/11 luke=cap. 3: seleção, cruzamento e mutação em pseudocódigo; aima=cap. 4: algoritmos evolutivos entre as buscas locais
ia/12 pso=artigo inteiro: o texto curto com a motivação original; luke=seção sobre Particle Swarm: pseudocódigo comentado
ia/13 aco=seções 2 e 3: a regra de transição e a atualização do feromônio; luke=seção sobre Ant Colony Optimization: variantes e implementação
ia/14 dlbook=cap. 6: redes profundas e retropropagação; d2l=capítulos sobre perceptron e MLP: código executável; islp=cap. 10: visão mais curta
ia/15 slp=capítulos sobre n-gramas, Naive Bayes e embeddings: a sequência completa; nltk=cap. 6: classificação de textos na prática
ia/16 zadeh=artigo inteiro: a definição de pertinência; skfuzzy=exemplos: um controlador completo em Python
ia/17 luke=caps. 0 a 2: o que é e quando usar; nfl=introdução e conclusões: por que não existe o melhor método
ia/18 recoz=artigo inteiro: a analogia física e o projeto de circuitos; luke=cap. 2: recozimento, tabu e busca local iterada
ia/19 de=seções 1 a 3: o operador de mutação diferencial; luke=cap. 3: comparação dos métodos
ia/20 attention=seção 3: atenção e arquitetura; react=seções 1 a 3: raciocinar e agir em laço; slp=capítulos sobre Transformers e LLMs: a explicação mais gradual

poo/variancia-genericos bloch=itens 26 a 33: genéricos e a regra PECS; jls=seções 4.5 e 4.10: tipos parametrizados e subtipos; devjava=trilha Generics: exemplos curtos
poo/visitor-expression-problem wadler=mensagem original: o enunciado do problema; guru=Visitor: o padrão ilustrado; nystrom=cap. 5: o Visitor usado em um interpretador
poo/heranca-linearizacao mro=texto inteiro: o C3 com exemplos que falham; jls=seção 9.4.1: herança de métodos default
poo/ddd-agregados ddd=seções Aggregates e Repositories: definições do autor; fagile=artigos sobre fronteiras de domínio: contexto arquitetural
poo/event-sourcing-cqrs fes=artigo inteiro: o padrão e seus riscos; cqrs=artigo inteiro: quando não usar; ddia=cap. 11: eventos como fonte da verdade
poo/concorrencia-invariantes jcip=caps. 2 a 4: atomicidade, visibilidade e objetos seguros; devjava=trilha de concorrência: API atual
poo/verificacao-modelos tla=introdução e primeiros exemplos: especificar e verificar; spin=visão geral: a ferramenta clássica; septemp=seção sobre tempo ramificado e linear: a linguagem das propriedades
poo/00 valente=caps. 3 e 4: do requisito ao modelo; fowleruml=cap. 1: UML como esboço
poo/01 devjava=trilha Classes and Objects: os conceitos em código; valente=cap. 5: por que dividir em objetos
poo/02 umld=visão geral dos diagramas: o mapa dos 14 tipos; valente=cap. 4: quais diagramas ainda se usam; uml=sumário: a norma para consulta
poo/classes-objetos-java devjava=trilha Classes and Objects: construtores e referências; bloch=itens 1 a 9: criar e destruir objetos
poo/atributos-operacoes-java devjava=seção sobre controle de acesso: a tabela de visibilidade; bloch=itens 15 a 17: minimizar acesso e mutabilidade
poo/associacao-java fowleruml=capítulos sobre diagramas de classes: agregação vista com ceticismo; umld=Class Diagrams, associações: notação
poo/03 bloch=itens 15 a 18: encapsular e preferir composição; valente=cap. 5: ocultamento de informação
poo/04 bloch=itens 10, 18 e 19: equals, composição e projeto para herança; devjava=trilha Inheritance: sobrescrita e super
poo/05 bloch=itens 20 a 22: preferir interfaces; devjava=trilha Interfaces: métodos default e static
poo/06 umld=Class Diagrams: as seis relações com exemplos; fowleruml=caps. 3 e 5: diagramas de classes
poo/07 umld=Use Case Diagrams: include, extend e generalização; valente=cap. 3: caso de uso e história de usuário
poo/08 umld=Class Diagrams: referência de notação; fowleruml=cap. 3: o essencial
poo/09 umld=Object Diagrams: instâncias e ligações; fowleruml=cap. 6: quando um instantâneo ajuda
poo/10 umld=Activity Diagrams: nós e fluxos; fowleruml=cap. 11: raias e fluxo de objetos
poo/11 umld=Sequence Diagrams: fragmentos combinados; fowleruml=cap. 4: interação bem desenhada
poo/12 umld=State Machine Diagrams: guardas e estados compostos; guru=State: a máquina em código
poo/13 umld=Component e Package Diagrams: notação; valente=cap. 7: módulos e dependências
poo/14 umld=Deployment Diagrams: nós e artefatos; c4=página Deployment diagram: a alternativa moderna
poo/17 umld=Communication e Composite Structure: numeração e portas; fowleruml=caps. 12 e 13: uso prático
poo/18 umld=Timing Diagrams: restrições de duração; uml=capítulo sobre interações: definição normativa
poo/15 devjava=trilha Classes and Objects: alvo da tradução; fowleruml=caps. 3 e 5: o que o diagrama não diz
poo/16 valente=cap. 5: princípios de projeto em português; guru=catálogo de padrões: soluções que aplicam os princípios; refact=catálogo: o caminho até o código limpo

ed/01 clrs=caps. 2 e 3: análise e notação assintótica; feofiloff=página sobre desempenho: em português e em C
ed/02 feofiloff=página Vetores: busca, inserção e remoção; algs4=seção 1.1: modelo básico de programação
ed/03 feofiloff=página sobre matrizes e ponteiros: como C guarda matrizes; slotin=capítulo Matrix Multiplication: o efeito do cache
ed/04 algs4=cap. 2: implementações e comparações; clrs=caps. 6 a 8: provas e limite inferior; visualgo=módulo Sorting: cada troca na tela
ed/05 feofiloff=página sobre busca binária: o invariante; slotin=capítulo Binary Search: versões rápidas de verdade
ed/06 feofiloff=página Filas: a fila circular em C; algs4=seção 1.3: filas e pilhas genéricas
ed/07 feofiloff=página Pilhas: parênteses e notação posfixa; algs4=seção 1.3: avaliação de expressões
ed/08 clrs=cap. 11: análise do espalhamento; algs4=seção 3.4: encadeamento e sondagem
ed/09 clrs=caps. 12 e 13: de BST a rubro-negra; visualgo=módulo Binary Search Tree: remoção passo a passo
ed/10 clrs=caps. 20 e 22: buscas e caminhos mínimos; erickson=caps. 5 a 8: explicações muito claras; algs4=cap. 4: código completo
ed/11 erickson=caps. 1 a 4: recursão, backtracking, dinâmica e guloso; mit6006=listas de exercícios: problemas com solução

sd/01 vansteen=cap. 1: objetivos e armadilhas; klepcam=aula 1: por que distribuir
sd/02 vansteen=caps. 2 e 4: arquiteturas e comunicação; ddia=cap. 4: serviços, RPC e mensagens
sd/03 lamport=artigo inteiro: a relação aconteceu-antes; klepcam=aulas 3 e 4: relógios físicos e lógicos
sd/04 vansteen=cap. 5: coordenação; klepcam=aula sobre difusão e ordem: a base da replicação
sd/05 ddia=cap. 5: replicação e seus atrasos; jepsen=mapa dos modelos: qual garantia implica qual
sd/06 raft=visualização e artigo: eleição e replicação do log; ddia=caps. 8 e 9: falhas e consenso
sd/07 saga=artigo inteiro: orquestração e coreografia; ddia=caps. 7 e 9: transações e commit em duas fases
sd/08 dynamo=seções 4.1 a 4.4: anel, réplicas e versões; gilbert=seções 1 a 3: o teorema demonstrado; ddia=cap. 6: particionamento
sd/09 nistcloud=documento inteiro: duas páginas com a definição usada no mundo todo; builders=artigos introdutórios: como a Amazon opera
sd/10 k8s=Conceitos, Pods e Workloads: em português; micro=catálogo: decomposição e comunicação
sd/11 builders=artigo sobre timeouts, retries e backoff: prática real; lambda=conceitos: ciclo de vida da função; sre=cap. 22: falhas em cascata

dsa/01 atomic=caps. 1 e 2: de átomos a páginas; apg=página inicial: padrões de componentes
dsa/02 dtcg=especificação: o formato dos tokens; styled=guia inicial: gerar CSS a partir de JSON
dsa/03 apg=padrões: teclado e papéis de cada componente; wcag=critérios A e AA: o que é exigido
dsa/04 cloudfront=introdução e origens: o caminho da requisição; mdnhttp=Cache-Control: as diretivas explicadas
dsa/05 codeart=conceitos: domínios e repositórios; swegoogle=capítulo sobre gestão de dependências: o custo de versionar
dsa/06 oidc=visão geral: por que não guardar chaves; dora=capacidades de entrega contínua: o que medir
dsa/07 cdk=conceitos: apps, stacks e constructs; waf=pilar de excelência operacional: infraestrutura como código
dsa/08 waf=pilares de segurança e de custos: perguntas de revisão; finops=princípios: custo como responsabilidade do time
dsa/09 saa=guia do exame: domínios e pesos atuais; waf=os seis pilares: o vocabulário da prova
dsa/10 vpc=sub-redes, rotas e gateways: a referência; sysapp=capítulo sobre interconexão: o IP por trás da VPC
dsa/11 dynamodb=modelagem com chave de partição: o ponto mais difícil; ddia=caps. 2 e 3: modelos e armazenamento
dsa/12 lambda=conceitos e concorrência: limites; cloudpat=padrões orientados a eventos: composição de serviços
dsa/13 otel=sinais: métricas, logs e rastros; sre=caps. 4 e 6: SLOs e monitoramento
dsa/14 vitals=LCP, INP e CLS: as métricas atuais; hpbn=capítulos sobre HTTP/2 e otimização: a rede por baixo
dsa/15 atomic=caps. 4 e 5: fluxo de trabalho e manutenção; swegoogle=capítulos sobre cultura: adoção em escala
dsa/16 cdk=exemplos: ponto de partida; waf=revisão: a lista de verificação final
dsa/17 waf=documento inteiro: os pilares na fonte; builders=artigos: os princípios aplicados
dsa/18 cloudpat=catálogo: disjuntor, saga, outbox; waf=pilar de confiabilidade: quando cada um se justifica
dsa/19 sre=caps. 14 e 15: gestão de incidentes e post-mortem; builders=artigo sobre retries: uma causa comum
dsa/20 finops=capacidades: alocar e otimizar; waf=pilar de otimização de custos: perguntas

bd/01 silber=cap. 1: por que um SGBD; cmudb=primeira aula: o modelo relacional em vídeo
bd/02 chen=seções 1 e 2: a proposta original; silber=cap. 6: notação e exemplos
bd/03 silber=cap. 6: entidades fracas e especialização; chen=seção 2: papéis e atributos de relacionamento
bd/04 codd=seção 1: relações, domínios e chaves; silber=caps. 2 e 6: do ER às tabelas
bd/05 silber=cap. 7: dependências funcionais e decomposição; codd=seção sobre forma normal: a ideia original
bd/06 pg=capítulo Data Definition: restrições; sqfk=texto inteiro: o comportamento no SQLite
bd/07 pgex=seção Basic: exercícios corrigidos; silber=cap. 3: SQL básico e NULL
bd/08 pg=capítulo Data Manipulation: INSERT, UPDATE e DELETE; sqtx=texto inteiro: BEGIN e seus modos
bd/09 pgex=seção Aggregates: do simples ao difícil; silber=cap. 3: agregação e HAVING
bd/10 pgex=seção Joins and Subqueries: prática; silber=cap. 4: junções externas
bd/11 pgex=seção Joins and Subqueries: reescrever de outra forma; sqwith=parte não recursiva: CTEs
bd/12 sqwin=texto inteiro: frames com exemplos; pg=tutorial Window Functions: o texto mais didático
bd/13 sqwith=seção recursiva: inclui um Mandelbrot em SQL; silber=cap. 5: fecho transitivo
bd/14 luke2=caps. 1 e 2: anatomia do índice e WHERE; silber=caps. 14 a 16: árvore B+ e otimização
bd/15 pgiso=texto inteiro: cada nível com exemplo; berenson=seções 1 a 4: as anomalias nomeadas
bd/16 luke2=capítulo Partial Results: paginação sem OFFSET; pg=capítulo Performance Tips: ler EXPLAIN
bd/17 ddia=cap. 7: atualização perdida e write skew; pgiso=níveis e erros de serialização: como repetir
bd/18 ddia=cap. 4: compatibilidade entre versões; pg=seção Row Security Policies: isolar clientes

ir/01 kurose=cap. 1: camadas e encapsulamento; sysapp=capítulo Foundation: a arquitetura por princípios
ir/02 sysapp=capítulo Direct Links: enquadramento e confiabilidade; kurose=caps. 3 e 6: ARQ e camada de enlace
ir/03 sysapp=capítulo sobre comutação: pontes e spanning tree; kurose=cap. 6: switches e VLANs
ir/04 kurose=cap. 4: endereçamento; rfc826=texto inteiro: um protocolo em poucas páginas
ir/05 kurose=cap. 5: estado de enlace e vetor de distância; rfc4271=seções 3 e 9: decisão de rota no BGP
ir/06 rfc9293=seção 3: a máquina de estados atual do TCP; kurose=cap. 3: a construção gradual; hpbn=Building Blocks of TCP: efeito no desempenho
ir/07 rfc5681=texto inteiro: slow start e recuperação rápida; sysapp=capítulo Congestion Control: contexto
ir/08 mdnhttp=guias: em português; rfc9110=métodos e cache: a semântica oficial; hpbn=capítulos HTTP/2: multiplexação
ir/09 rfc8446=seções 1 e 2: o handshake; hpbn=Transport Layer Security: custo em idas e voltas; kurose=cap. 8: fundamentos
ir/10 rfc2131=seções 1 a 3: a troca DORA; rfc8200=seções 3 e 4: o cabeçalho IPv6
ir/11 sdnbook=caps. 1 a 3: separar controle e dados; kurose=caps. 4 e 5: SDN no livro-texto
ir/12 vpc=rotas e grupos de segurança: a rede virtual; cflearn=artigos sobre roteamento: leitura rápida
ir/13 maglev=seções 2 e 3: hash consistente em produção; sre=caps. 19 e 20: balanceamento em grande escala
ir/14 cflearn=artigos sobre CDN: conceitos; hpbn=Primer on Latency and Bandwidth: por que a distância importa
ir/15 sre=caps. 4 e 6: SLO e quatro sinais de ouro; otel=métricas: instrumentação padronizada
ir/16 sysapp=capítulo sobre congestionamento: base do problema; eijk=volume sobre redes e topologias: visão de HPC

es/01 valente=caps. 1 e 2: processos em português; scrum=guia inteiro: 13 páginas; agil=manifesto: o texto original; swebok=áreas de conhecimento: o mapa da profissão
es/02 valente=cap. 3: histórias, casos de uso e MVP; sommer=cap. 4: engenharia de requisitos
es/03 valente=cap. 8: testes em português; piramide=artigo inteiro: exemplos em cada nível
es/04 refact=catálogo: técnica por técnica; valente=cap. 9: cheiros e refatoração
es/05 adr=modelos: comece por um curto; fagile=guia: o que é arquitetura
es/06 hexa=artigo inteiro: portas e adaptadores na fonte; valente=cap. 7: estilos comparados
es/07 eip=padrões de mensagem: o vocabulário; micro=Transactional Outbox: evitar evento perdido
es/08 c4=quatro níveis: notação mínima; strang=artigo inteiro: a metáfora e a técnica
es/09 progit=caps. 2 e 3: em português; review=guia do revisor: o que olhar
es/10 swegoogle=capítulos sobre estilo e documentação: regras com motivo; refact=Extract Function e Rename: as duas mais úteis
es/11 valente=cap. 8: testes de unidade e TDD; swegoogle=caps. 11 a 13: testes que não atrapalham
es/12 dora=métricas de entrega: o que a pesquisa encontrou; valente=cap. 10: integração e entrega contínuas
es/13 float=página inteira: o erro na sua linguagem; owaspsql=defesas: em ordem de preferência
es/14 debug=capítulos iniciais: o método científico na depuração; sre=cap. 12: investigação em produção

ad/01 openintro=cap. 1: dados e amostragem; seeing=capítulo Basic Probability: a lei dos grandes números animada
ad/02 openintro=cap. 2: resumir dados; anscombe=artigo inteiro: quatro conjuntos, a mesma média
ad/03 seeing=capítulo Probability Distributions: TCL animado; openintro=cap. 4: normal e binomial
ad/04 spurious=gráficos: exemplos absurdos; openintro=cap. 8: correlação e reta
ad/05 asa=seis princípios: o que o valor-p não diz; openintro=cap. 5: intervalo e teste; seeing=capítulo Frequentist Inference: intervalos repetidos
ad/06 openintro=cap. 7: t e ANOVA; scipy=testes t: a função certa
ad/07 openintro=cap. 6: qui-quadrado; scipy=testes não paramétricos: Mann-Whitney e Wilcoxon
ad/08 openintro=cap. 8: mínimos quadrados e resíduos; islp=cap. 3: a mesma reta vista como predição
ad/09 openintro=cap. 9: múltiplos preditores; islp=cap. 3: colinearidade
ad/10 islp=cap. 4: regressão logística; openintro=cap. 9: interpretação das chances
ad/11 islp=cap. 7: além da linearidade; lowess=seções 1 e 2: o suavizador original
ad/12 islp=cap. 12: PCA e agrupamento; sklearn=Clustering: comparação visual dos métodos
ad/13 fpp3=caps. 2, 3 e 8: decomposição e suavização; thinks=capítulo de séries temporais: em Python
ad/14 islp=cap. 5: validação cruzada e bootstrap; thinks=capítulos sobre estimação e teste: por simulação

hpc/01 amdahl=artigo inteiro: três páginas; gustaf=artigo inteiro: a resposta; hoefler=regras: como relatar medições
hpc/02 drepper=seções 2 e 3: RAM e caches; hp=cap. 2: hierarquia de memória; slotin=capítulo RAM & CPU Caches: experimentos
hpc/03 slotin=SIMD e Matrix Multiplication: código e medições; goto=seções 1 a 4: como as BLAS são feitas
hpc/04 omp=especificação e exemplos oficiais: as cláusulas; llnl=tutorial: conceitos de memória compartilhada
hpc/05 mpitut=Send/Receive e coletivas: código curto; mpif=norma: consulta
hpc/06 roof=artigo inteiro: o modelo na fonte; stream=descrição e código: medir a banda
hpc/07 cuda=modelo de programação: blocos e threads; hp=cap. 4: GPUs comparadas a vetores
hpc/08 cuda=interface de programação e desempenho: tipos de memória; hp=cap. 4: por que a GPU esconde latência
hpc/09 gems39=capítulo inteiro: scan e compactação; eijk=volume de programação paralela: reduções
hpc/10 goto=seções 3 e 4: blocos por nível de cache; cuda=memória compartilhada: a base do tiling
hpc/11 cuda=streams e execução assíncrona: as regras; nsight=linha do tempo: comprovar a sobreposição
hpc/12 eijk=volume 1, equações diferenciais: estabilidade do esquema; cuda=exemplos: texturas e superfícies
hpc/13 mpitut=comunicadores e coletivas: a base; nsight=suporte a MPI: ver os processos juntos
hpc/14 hoefler=doze regras: resultado confiável; nsight=guia do usuário: coletar e ler; turingway=guia de reprodutibilidade: ambiente e dados

mc/01 popper=seções sobre demarcação: falseabilidade e seus limites; sepmet=seções 1 a 3: por que não há um único método
mc/02 sepmet=seção sobre métodos na prática: diversidade de desenhos; equator=diretrizes por tipo de estudo: cada desenho tem a sua
mc/03 cns510=artigos 1 e 2: o que dispensa avaliação ética; cns466=termos e princípios: o consentimento; lei14874=capítulos iniciais: as regras legais desde 2024
mc/04 owl=guia de pesquisa: formular a pergunta; scielo=busca por tema: ver como artigos delimitam o problema
mc/05 simmons=artigo inteiro: como a flexibilidade cria resultados falsos; mixtape=capítulo sobre grafos causais: confundidor e mediador
mc/06 prisma=diagrama de fluxo: relatar a busca; capes=acesso pela instituição: bases pagas; zotero=guia rápido: guardar e citar
mc/07 openintro=caps. 1 e 5: amostragem e margem de erro; equator=STROBE: o que relatar em levantamentos
mc/08 asa=princípios: interpretar o valor-p; simmons=quadro de recomendações: o que declarar; braun=fases: análise de texto
mc/09 abnt=catálogo: confira a edição vigente; zotero=estilos ABNT: automatizar sem errar
mc/10 equator=diretrizes de relato: o que não pode faltar; icmje=seção sobre preparo do manuscrito: cada parte do artigo
mc/11 owl=escrita acadêmica: clareza e concisão; scielo=artigos da área: modelos reais
mc/12 icmje=papéis de autores: critérios de autoria; cope=casos: o que fazer em conflito; lattes=plataforma: registrar a produção
mc/13 braun=artigo inteiro: as seis fases; cns510=regras para ciências humanas: consentimento em entrevistas
mc/14 mixtape=capítulo de diferença em diferenças: com código; openintro=cap. 1: experimentos e blocos
mc/15 ioann=artigo inteiro: o argumento; osc=resumo e figura principal: o tamanho do problema; fair=quadro dos princípios: lista de verificação; turingway=guia: passo a passo
mc/16 zotero=guia rápido: organize desde o primeiro mês; osf=projetos: arquivos e pré-registro
mc/17 owl=apresentações: estrutura da fala; munafo=figura das ameaças: um exemplo de boa figura-resumo

tc/01 sipser=cap. 0: cadeias, linguagens e provas; mit18404=aula 1: em vídeo
tc/02 sepct=texto inteiro: o que a tese diz e o que não diz; sipser=cap. 3: a definição de algoritmo
tc/03 sipser=seção 1.1: definição e projeto; jflap=módulo Finite Automata: desenhe e teste
tc/04 sipser=seção 1.2: subconjuntos; rsc=artigo inteiro: por que NFA vence o backtracking
tc/05 sipser=seção 1.3: os dois sentidos de Kleene; rsc=primeira metade: a teoria em uso
tc/06 sipser=seção 1.4: bombeamento com exemplos; jflap=Pumping Lemma e minimização: jogo contra o computador
tc/07 sipser=seção 2.1: derivações e ambiguidade; nystrom=cap. 5: gramática de uma linguagem real
tc/08 sipser=seção 2.2: equivalência com GLC; jflap=Pushdown Automata: veja a pilha
tc/09 sipser=seções 2.1 e 2.3: Chomsky e bombeamento; erickson=cap. 3: programação dinâmica, a técnica do CYK
tc/10 septm=seções 1 e 2: definição e exemplos; sipser=seção 3.1: configurações; tur36=seções 1 a 4: a máquina no original
tc/11 sipser=seção 3.2: variantes; tur36=seções 6 e 7: a máquina universal
tc/12 sipser=caps. 1 a 3: cada nível da hierarquia; jflap=gramáticas irrestritas: experimentar o topo
tc/13 sipser=cap. 4: diagonalização; mit18404=aulas sobre indecidibilidade: a prova no quadro
tc/14 sipser=cap. 5: reduções e Post; mit18404=aulas sobre redutibilidade: mais exemplos
tc/15 rojas=texto inteiro: do zero em poucas páginas; sepct=seção histórica: por que os modelos coincidem
tc/16 sipser=seção 7.1: tempo e modelos; barak=cap. 1: a máquina como medida
tc/17 sipser=seções 7.2 e 7.3: P, NP e verificadores; clay=descrição oficial: o prêmio e o enunciado
tc/18 cook=artigo inteiro: o teorema no original; karp=lista dos 21 problemas: o alcance; sipser=seções 7.4 e 7.5: a prova
tc/19 sipser=cap. 8: Savitch e TQBF; barak=cap. 4: espaço
tc/20 aaron=seções 1 a 3: o panorama honesto; sipser=seções 10.1 e 10.2: aproximação e aleatoriedade; zoo=diagrama: as classes ao redor

comp/01 dragon=cap. 1: as fases e a ciência por trás delas; nystrom=cap. 2: o mapa do território, ilustrado; cexpl=cole uma função em C: veja o resultado final
comp/02 dragon=cap. 2: o tradutor de uma página, passo a passo; nystrom=caps. 4 a 8: o mesmo caminho, com mais código
comp/03 dragon=seções 3.1 a 3.5: tokens, lexemas e o Lex; nystrom=cap. 4: um analisador léxico escrito à mão
comp/04 dragon=seções 3.6 a 3.9: Thompson, subconjuntos e minimização; rsc=artigo inteiro: por que isso ainda importa; jflap=conversão de expressão em autômato: confira os seus exercícios
comp/05 dragon=seções 4.1 a 4.3: gramáticas e transformações; basics=capítulo de análise sintática: a ambiguidade com exemplos curtos
comp/06 dragon=seção 4.4.2: as definições; basics=seções sobre FIRST e FOLLOW: as contas como equações; jflap=Build LL(1) Parse Table: confira os conjuntos
comp/07 dragon=seção 4.4: recursiva e por tabela; nystrom=cap. 6: o descendente recursivo em Java; grune=capítulo de análise descendente determinística: para aprofundar
comp/08 dragon=seção 4.5: pivôs e conflitos; torczon=cap. 3, análise ascendente: o mesmo tema com outro exemplo
comp/09 dragon=seção 4.6: itens, CLOSURE e GOTO; jflap=Build SLR(1) Parse Table: monte o autômato
comp/10 dragon=seções 4.7 e 4.8: LR(1), LALR e ambiguidade; knuthlr=introdução: onde tudo começou; bison=capítulo sobre o algoritmo: conflitos na prática
comp/11 dragon=seções 4.1.3, 4.1.4 e 4.9: erros e Yacc; bison=exemplos: a calculadora; antlr=guia inicial: um gerador descendente moderno
comp/12 dragon=cap. 5: atributos e esquemas de tradução; appel=capítulo sobre sintaxe abstrata: ações separadas da gramática
comp/13 dragon=seções 1.6 e 2.7: escopos e tabelas encadeadas; nystrom=caps. 8 e 11: ambientes e resolução de nomes
comp/14 dragon=seções 6.3 e 6.5: tipos, conversões e inferência; appel=capítulo de análise semântica: um verificador completo
comp/15 dragon=seções 6.1, 6.2, 6.4 e 8.5: código intermediário e DAG; torczon=cap. 4, representações intermediárias: as alternativas comparadas
comp/16 dragon=seções 6.6 e 6.7: controle e backpatching; nystrom=cap. 23: o remendo de desvios em uma máquina virtual
comp/17 dragon=seções 7.1 a 7.3: pilha e acesso a dados não locais; nystrom=cap. 24: chamadas e funções; appel=capítulo sobre registros de ativação: o que guardar e onde
comp/18 dragon=seções 7.4 a 7.7: heap e coleta; wilson=seções 1 e 2: o panorama clássico; nystrom=cap. 26: um coletor em poucas páginas
comp/19 dragon=seções 8.1 a 8.3, 8.6, 8.9 e 8.10: a máquina alvo e a seleção; cexpl=compare duas arquiteturas: o mesmo código em x86 e ARM
comp/20 dragon=seção 8.8: alocação por coloração; chaitin=artigo inteiro: a ideia original em oito páginas; appel=capítulo de alocação de registradores: coalescência
comp/21 dragon=seções 8.7 e 9.1: as transformações; ubllvm=as três partes: por que o otimizador faz o que faz; cexpl=troque -O0 por -O2: compare
comp/22 dragon=seções 9.2 a 9.4: as equações e o fundamento; spa=capítulos sobre fluxo de dados: as mesmas ideias com reticulados
comp/23 dragon=seções 6.2.4 e 9.6: SSA e laços; cytron=seções 1 a 5: o algoritmo original; torczon=cap. 9, forma SSA: construção e remoção das φ
comp/24 dragon=apêndice A: um front-end completo; nystrom=livro inteiro: duas implementações da mesma linguagem; kaleid=caps. 1 a 4: gere código de máquina com o LLVM

esia/01 copilot=experimento: o que foi medido; dora=relatórios sobre IA: efeito no time; airmf=funções do modelo: governar o uso
esia/02 swebench=seções 1 a 3: o que os modelos resolvem; swegoogle=capítulos sobre revisão e testes: o que não muda
esia/03 waf=pilares: a base; bedrock=visão geral: o serviço gerenciado
esia/04 dora=capacidades: pipeline saudável antes da IA; owaspai=riscos: o que a automação pode abrir
esia/05 finops=framework: papéis e fases; bedrock=modelos e cobrança: custo por token
esia/06 sre=caps. 6 e 12: alertar e investigar; otel=sinais: os dados de entrada
esia/07 bedrock=guia do usuário: conceitos; rag=seções 1 e 2: buscar antes de gerar
esia/08 agentes=artigo inteiro: comece simples; react=seções 1 a 3: o laço; mcp=introdução: ferramentas padronizadas
esia/09 lostmid=resultados: posição no contexto importa; memgpt=seções 1 a 3: memória em níveis; graphrag=método: resumir grafos

sqlite/01 codd=seção 1: a origem do modelo; sqwhen=texto inteiro: quando usar SQLite
sqlite/02 sqcli=comandos de ponto: consulta; pysq=tutorial: em português
sqlite/03 sqdt=texto inteiro: armazenamento e afinidade; sqlang=CREATE TABLE: a sintaxe completa
sqlite/04 sqfk=texto inteiro: pragma e ações; sqlang=CREATE TABLE, restrições: CHECK e UNIQUE
sqlite/05 sqlang=INSERT: todas as formas; pysq=seção sobre placeholders: parâmetros
sqlite/06 sqlang=SELECT: o diagrama de sintaxe; pgex=seção Basic: mais exercícios
sqlite/07 sqlang=SELECT, junções: tipos aceitos; pgex=seção Joins: prática
sqlite/08 squps=texto inteiro: exemplos e limites; sqlang=UPDATE: UPDATE FROM
sqlite/09 sqfk=seção sobre ações ON DELETE: cada opção; sqlang=DELETE: sintaxe
sqlite/10 sqtx=texto inteiro: DEFERRED, IMMEDIATE e EXCLUSIVE; silber=cap. 17: teoria das transações
sqlite/11 sqplan=texto inteiro: índices ilustrados; sqeqp=saídas: como ler
sqlite/12 sqtrig=texto inteiro: BEFORE, AFTER e INSTEAD OF; sqlang=CREATE VIEW: limites
sqlite/13 pysq=guia: gerenciador de contexto e transações; valente=cap. 8: testar o repositório
sqlite/14 jdbc=trilha inteira: a API; xerial=README: configuração do driver
sqlite/15 owaspsql=defesas: injeção; sqwal=texto inteiro: vantagens e limites
sqlite/jdbc-01 xerial=README: instalação; devjava=Getting Started: compilar e executar
sqlite/jdbc-02 jdbc=Establishing a Connection: o passo oficial; xerial=uso: URL e pragmas
sqlite/jdbc-03 jdbc=Using Prepared Statements: a forma segura; owaspsql=opção 1: por que ela funciona
sqlite/jdbc-04 jdbc=Retrieving and Modifying Values: o cursor; bloch=item 9: try-with-resources
sqlite/jdbc-05 jdbc=Using Prepared Statements: executeUpdate; squps=exemplos: atualizar ou inserir
sqlite/jdbc-06 jdbc=Using Transactions: commit e rollback; bloch=itens 69 a 77: exceções bem usadas
sqlite/jdbc-07 valente=cap. 7: camadas; fagile=guia: separar responsabilidades
sqlite/jdbc-08 vsdebug=guia inteiro: pontos de parada condicionais; debug=introdução: depurar com método

arq/01 eip=canais e mensagens: o catálogo; builders=artigos sobre filas: lições de operação
arq/02 ddia=cap. 11: logs e fluxos; klepcam=aula sobre difusão: ordem total
arq/03 silber=cap. 7: formas normais; ddia=cap. 2: relacional e documento
arq/04 ddia=cap. 3: LSM, B-tree e colunas; cmudb=aulas de armazenamento: em vídeo
arq/05 dynamodb=modelagem: pensar pelas consultas; ddia=cap. 2: documento, grafo e chave-valor
arq/06 pacelc=artigo inteiro: latência também conta; gilbert=seções 1 a 3: o teorema; jepsen=mapa: nomes corretos
arq/07 sre=caps. 19 e 20: balanceamento; builders=artigo sobre balanceamento de carga: sobrecarga
arq/08 cqrs=artigo inteiro: com advertências; fes=artigo inteiro: eventos; ddia=cap. 11: visões derivadas
arq/09 c4=diagramas: a notação do caso; adr=modelos: registrar decisões; ddia=cap. 1: confiabilidade e escala
arq/10 builders=timeouts, retries e backoff com jitter: a referência; sre=cap. 22: falhas em cascata

log/01 forallx=partes I e II: argumentos e conectivos; huth=seção 1.1: frases declarativas
log/02 forallx=parte III: tabelas-verdade; z3=seção de lógica proposicional: a máquina decide
log/03 huth=seções 1.4 e 1.5: semântica e formas normais; forallx=equivalência: exercícios
log/04 forallx=parte V: quantificadores; huth=cap. 2: lógica de predicados
log/05 nng=mundo Tutorial: provar jogando; forallx=parte IV: dedução natural; openlogic=capítulos sobre dedução: o tratamento formal
log/06 nand=projetos 1 e 2: construa a ULA; shannon=caps. 1 a 3: a ideia original
log/07 sepmodal=seções 1 a 6: mundos possíveis; septemp=panorama: LTL e CTL; zadeh=artigo: fuzzy
`;

  /* ------------------------------ Leitura ---------------------------- */
  const linhas = t => t.split('\n').map(l => l.trim()).filter(Boolean);
  function acha(ref) {
    const [di, pre] = ref.split('/');
    const d = (global.AH_DATA ? global.AH_DATA.disciplinas : []).find(x => x.id === di);
    const t = d && (d.topicos.find(x => x.id === pre) || d.topicos.find(x => x.id.startsWith(pre + '-')));
    return t ? { d, t, id: d.id + '/' + t.id } : null;
  }
  const erros = [];
  const pontes = linhas(PONTES).map(l => {
    const m = l.match(/^(\S+) > (\S+) \| (.+)$/);
    const a = m && acha(m[1]), b = m && acha(m[2]);
    if (!a || !b) { erros.push(l); return null; }
    return { de: a, para: b, por: m[3] };
  }).filter(Boolean);
  const leituras = {};
  linhas(LEITURAS).forEach(l => {
    const k = l.indexOf(' '), t = acha(l.slice(0, k));
    if (!t) { erros.push(l); return; }
    leituras[t.id] = l.slice(k + 1).split('; ').map(x => {
      const m = x.match(/^(\w+)=(.+?): (.+)$/);
      if (!m || !OBRAS[m[1]]) { erros.push(l.slice(0, k) + ' ' + x); return null; }
      const o = OBRAS[m[1]];
      return { ref: o[0], url: o[1], livre: !!o[2], trecho: m[2], para: m[3] };
    }).filter(Boolean);
  });
  const percursos = PERCURSOS.map(p => ({ ...p, passos: p.passos.split(' ').map(r => acha(r) || (erros.push(p.nome + ' ' + r), null)).filter(Boolean) }));

  global.AH_CONEXOES = { pontes, leituras, percursos, obras: OBRAS, erros };
})(typeof window !== 'undefined' ? window : this);
