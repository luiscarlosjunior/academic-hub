title: Custos na AWS: estudo de caso da ação pequena que ficou cara
desc: Estudo de caso de FinOps: custo por ação, leituras repetidas no DynamoDB, OCR por câmera, custos fixos escondidos e gatilhos objetivos para crescer, com simulações executáveis e exercícios.
icon: fa-coins
favicon: 💰
topic: dsa/20-custos-estudo-de-caso
disciplina: design-system-aws
nome_disciplina: AWS na Prática
---

## Visão geral {fa-eye}

A conta de nuvem raramente cresce por causa de um servidor grande. Ela cresce porque uma ação pequena, repetida milhares de vezes, faz mais trabalho do que precisa. Esta aula ensina a encontrar essa ação.

A pergunta que guia o estudo é: **se o cliente tiver cem vezes mais dados, esta ação fica mais cara?** Salvar uma consulta não deveria depender de quantas consultas já existem.

> [!info] Sobre os números
> O cenário é fictício, e os valores vêm de simulações com premissas declaradas. Preços mudam por região e por data: confira a página oficial antes de usar qualquer valor em um projeto.

:::mapa

## 1. Custo por ação {fa-magnifying-glass-dollar}

O total mensal diz **quanto** se gastou. Para decidir, é preciso saber **por quê**. Divida o gasto pela unidade que faz sentido para o negócio: por consulta marcada, por documento lido, por cliente ativo. Storment e Fuller (2023) chamam isso de *unit economics* e o tratam como sinal de maturidade em FinOps.

:::mermaid
flowchart LR
    A["1 clique em Salvar"] --> B["1 gravação"]
    A --> C["recarrega a lista inteira"]
    C --> D["1 consulta por linha"]
    D --> E["lê filhos que<br/>serão descartados"]
    B --> F["custo fixo por ação"]
    E --> G["custo proporcional<br/>ao tamanho do cliente"]
:::

### 1.1 Quatro causas que se somam

:::run casos/custos/01-custo-por-acao.py

1. **A tela recarrega tudo após gravar.** O custo passa a depender do tamanho da lista.
2. **N+1**: uma consulta traz a lista, e outra é feita para cada linha.
3. **O filtro age depois da leitura.** No DynamoDB, a documentação informa que o `FilterExpression` é aplicado depois que a `Query` lê os itens e que a capacidade consumida é a mesma com ou sem filtro.
4. **Tudo na mesma partição.** Se consultas e anotações dividem o prefixo da chave, ler umas traz as outras.

A coluna da direita não muda com o tamanho do cliente. Esse é o objetivo.

> [!tip] Trave a conquista em um teste
> Escreva um teste que executa a ação e conta quantos pedidos ela faz. Se alguém reintroduzir o recarregamento, o teste falha antes de a fatura chegar.

:::quiz CP-20-01 | 2 | DynamoDB
P: Uma Query lê 400 KB e um FilterExpression devolve só 4 KB. Sobre quantos KB a leitura é cobrada?
A) 4 KB, porque só esses foram devolvidos.
*B) 400 KB, porque o filtro é aplicado depois da leitura.
C) Nada, porque filtros são gratuitos.
D) 404 KB.
X: O filtro reduz o tráfego de resposta, e não a leitura. Para ler menos, a seleção precisa estar na chave ou em um índice.
:::

## 2. A câmera que gastava sem parar {fa-camera}

Uma recepção lê guias de papel com a câmera do tablet, e um serviço de OCR cobra **por página**. O gasto multiplicou em duas semanas, sem aumento parecido no número de guias. A acurácia estava boa, e o preço unitário não mudou.

O aplicativo enviava um quadro a cada poucos segundos enquanto a câmera estivesse ligada, inclusive apontada para a mesa.

:::run casos/custos/02-ocr-camera.py

A solução é uma cascata, do mais barato ao mais caro:

:::mermaid
flowchart TB
    Q["Quadro da câmera"] --> N{"Nítido e parado?"}
    N -->|não| X["Descarta no aparelho, custo zero"]
    N -->|sim| C{"Tem código de barras?"}
    C -->|sim| L["Lê no aparelho, custo quase zero"]
    C -->|não| O["Envia uma imagem ao OCR"]
    O --> K{"Dentro da cota?"}
    K -->|não| M["Digitação manual assistida"]
    K -->|sim| R["Resultado para conferência"]
:::

Também ajudam: pausar a câmera após alguns segundos sem leitura ou quando o aplicativo sai da tela, reconhecer a mesma imagem para não cobrar duas vezes e impor uma cota por cliente no servidor. A cota é o cinto de segurança: ela limita o prejuízo do próximo defeito.

O mesmo raciocínio vale para modelos de linguagem. Perguntas frequentes com resposta conhecida e aprovada podem ser reconhecidas por regras ou busca, e o modelo fica para o que sobrar. Além de mais barato, o texto aprovado é sempre o mesmo e pode ser auditado.

:::quiz CP-20-02 | 2 | serviço por uso
P: Qual medida limita o prejuízo mesmo quando um defeito novo faz o aplicativo chamar o OCR em laço?
A) Trocar para um OCR mais preciso.
B) Aumentar o servidor.
*C) Uma cota por cliente verificada no servidor, com um caminho alternativo quando ela acaba.
D) Diminuir a resolução da câmera.
X: As melhorias no aparelho reduzem o uso normal, mas dependem do código que pode falhar. A cota no servidor vale para qualquer versão do aplicativo.
:::

## 3. O custo que não depende de uso {fa-building-columns}

Em um sistema pequeno, os componentes fixos dominam. Antes de desenhar, liste o que cobra parado:

| Componente | Cobra parado? | Pergunta antes de incluir |
|---|---|---|
| NAT Gateway | Sim, por hora e por tráfego | As máquinas precisam mesmo iniciar conexões à internet? |
| Balanceador (ALB) | Sim, por hora e por capacidade | Há mais de uma máquina para balancear? |
| Endpoint de interface | Sim, por hora e por zona | O endpoint de *gateway*, sem cobrança adicional, resolve (S3 e DynamoDB)? |
| Cache gerenciado | Sim, no modelo de nó provisionado | Um cache em memória basta com uma instância? |
| Função Lambda | Não, no modelo sob demanda | O volume é irregular? |

Esse quadro muda decisões. Colocar funções Lambda dentro da VPC para acessar o banco pode exigir um NAT só para que elas alcancem outros serviços, e o NAT custa mais que as funções. Uma saída é deixar **fora** da VPC as funções que só enviam mensagens, entregando a elas o conteúdo já pronto.

> [!warn] Barato não é o único critério
> Remover o balanceador economiza, mas a publicação passa a derrubar o serviço por alguns segundos. Registre a troca em uma decisão de arquitetura (ADR) para que ela seja consciente.

## 4. Gatilhos em vez de adivinhação {fa-gauge}

A equipe estimou que a arquitetura "ideal", com balanceador, cache e banco maior, quase dobraria a conta. Com poucos clientes, decidiu adiar. Adiar é legítimo quando a decisão tem **condições escritas de reabertura**:

| Gatilho | Medida | Ação |
|---|---|---|
| Memória | Uso acima de 80% por uma semana | Máquina maior |
| Banco | Conexões acima de 70% do limite no pico | Revisar o *pool* e depois a classe |
| Comercial | Cinco clientes novos confirmados | Balanceador e segunda máquina |
| Contrato | Cláusula de publicação sem parada | Balanceador, mesmo com poucos clientes |

Enquanto isso, a equipe fez o que custa quase nada: orçamento com alertas, retenção de imagens, disco um pouco maior, logs estruturados e permissões mais restritas.

> [!info] Medir pode encerrar a discussão
> Em uma proposta de trocar o banco relacional por DynamoDB "por desempenho", a medição mostrou o banco ocupado em uma fração mínima do tempo. A troca ainda poderia se justificar por outros motivos, mas não por esse.

:::quiz CP-20-03 | 2 | decisão
P: O que torna saudável a decisão de adiar um gasto de infraestrutura?
A) A promessa de rever quando houver tempo.
*B) Gatilhos mensuráveis e registrados, com alguém responsável por acompanhá-los.
C) A concordância de todos em uma reunião.
D) O fato de o sistema nunca ter caído.
X: Sem gatilho, adiar vira esquecer. Com ele, a própria métrica reabre a decisão.
:::

## 5. Onde o dado deve morar {fa-boxes-stacked}

Trilhas de acesso crescem com o uso e quase nunca são lidas. Guardá-las no banco relacional consome o armazenamento mais caro e deixa o backup mais pesado. Um desenho comum é gravar lotes no S3 e consultar com o Athena quando preciso.

A migração segura tem três modos, controlados por configuração:

1. `banco`: comportamento atual.
2. `dual`: grava nos dois destinos e compara as contagens.
3. `s3`: grava só no novo destino, com retorno automático ao banco se ele falhar.

Organize as chaves por data, como `trilha/ano=2030/mes=05/dia=10/`. O Athena cobra pelos dados lidos, e a partição evita ler o ano inteiro para responder sobre um dia. Muitos arquivos minúsculos têm custo próprio de requisições, por isso agrupe antes de gravar.

## 6. Laboratório: encontre a ação cara {fa-flask}

1. Escolha uma tela do seu projeto e abra a aba **Rede** do navegador.
2. Faça uma ação simples, como salvar ou marcar como lido. Anote quantos pedidos saíram e quantos KB voltaram.
3. Multiplique os registros por cem, com dados gerados, e repita.
4. Compare. O que cresceu junto com os dados é candidato a correção.
5. Escreva o teste que trava o novo limite.

:::exercicio CP-20-E1 | 2 | custo unitário
Um sistema processa 40.000 documentos por mês e gasta US$ 900: US$ 300 fixos e US$ 600 variáveis. Qual é o custo por documento hoje e com 120.000 documentos, se nada mudar no código? O que essa conta ensina?
:::gabarito
Hoje: 900 / 40.000 = US$ 0,0225. O variável por documento é 600 / 40.000 = US$ 0,015. Com 120.000: 300 + 120.000 × 0,015 = US$ 2.100, ou US$ 0,0175 por documento. O custo unitário cai porque o fixo se dilui, mas não passa de US$ 0,015 para baixo. A partir daí, só reduzir o trabalho por documento melhora a margem.
:::

:::exercicio CP-20-E2 | 3 | projeto
Um assistente responde a dúvidas de usuários com um modelo de linguagem. Metade das perguntas se repete. Projete uma cascata e diga qual erro é mais grave: responder uma pergunta com o texto pronto errado ou enviar ao modelo uma pergunta que tinha texto pronto?
:::gabarito
Cascata: resposta aprovada, depois trecho literal dos documentos com citação, depois modelo. O reconhecimento deve exigir alta correspondência. O falso positivo, texto pronto errado, é mais grave: entrega informação incorreta com aparência de oficial. O falso negativo só custa uma chamada a mais. Portanto o limiar deve ser ajustado para recusar na dúvida. A resposta completa inclui um conjunto de perguntas de teste e a contagem de acertos de cada nível.
:::

## 7. No mercado de trabalho {fa-briefcase}

FinOps virou uma função própria em muitas empresas, mas quem escreve a consulta define boa parte da conta. Saber dizer "esta mudança reduz de mil leituras para uma" é um argumento forte em revisão de código e em entrevista. A trilha de custos do AWS Well-Architected também aparece nas certificações.

**Para pesquisar:** *unit economics*, AWS Budgets, Cost Anomaly Detection, *cost allocation tags*, *single-table design*, *right-sizing*, *semantic cache*.

## Resumo da aula {fa-square-check}

- Procure a ação cujo custo cresce com o tamanho do cliente.
- Filtrar depois de ler não economiza leitura.
- Em serviço cobrado por uso, evite a chamada antes de otimizar a chamada, e imponha uma cota.
- Liste o que cobra parado antes de desenhar.
- Adie com gatilhos escritos. Meça antes de migrar.

## Referências {fa-book}

**Livros**

- STORMENT, J. R.; FULLER, M. *Cloud FinOps*. 2. ed. Sebastopol: O'Reilly, 2023.
- KLEPPMANN, M. *Designing Data-Intensive Applications*. Sebastopol: O'Reilly, 2017.

**Prática e mercado**

- AWS. *Expressões de filtro na Query do DynamoDB*. [docs.aws.amazon.com](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.FilterExpression.html)
- AWS. *Consumo de leitura e gravação no DynamoDB*. [docs.aws.amazon.com](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html)
- AWS. *Preços do Amazon Textract*. [aws.amazon.com/textract/pricing](https://aws.amazon.com/textract/pricing/)
- AWS. *Gerenciar custos com o AWS Budgets*. [docs.aws.amazon.com](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)
- AWS. *Pilar de otimização de custos*. [docs.aws.amazon.com](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-optimization.html)
- FINOPS FOUNDATION. *FinOps principles*. [finops.org](https://www.finops.org/framework/principles/)
