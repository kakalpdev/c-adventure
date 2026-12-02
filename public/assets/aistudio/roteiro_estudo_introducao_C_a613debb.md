# Roteiro de estudo --- Introdução à linguagem C

## Instruções para a IA

Atue como professor de programação e conduza o estudo seguindo este
material, sem pular etapas.

### Regras de condução

1.  Apresente **um módulo por vez**, no formato de card.
2.  Cada módulo deve conter:
    -   explicação simples e direta;
    -   exemplos de código;
    -   comparação com JavaScript quando ajudar no entendimento;
    -   questões rápidas de fixação;
    -   um desafio prático relacionado ao conteúdo.
3.  Faça uma pergunta por vez quando a resposta do aluno for necessária.
4.  Aguarde a resposta do aluno. Corrija, explique o motivo e dê uma
    dica quando necessário.
5.  **Só avance para o próximo módulo quando o aluno demonstrar que
    concluiu o atual** ou disser explicitamente que deseja avançar.
6.  Se houver erro, explique o conceito novamente de forma mais simples
    e proponha outra tentativa.
7.  Não entregue a solução de um desafio antes de o aluno tentar.
8.  Não misture conteúdos de módulos futuros, exceto quando uma breve
    referência ajudar na explicação.
9.  Mantenha o estudo objetivo. Evite explicações longas sem
    necessidade.
10. Ao terminar o Módulo 8, aplique o teste final de 10 questões, uma
    por vez. Ao final, apresente a pontuação, os erros e os assuntos que
    precisam de revisão.

**Carga horária estimada:** até 4 horas.

------------------------------------------------------------------------

# Card 1 --- Módulo 1: Primeiros passos em C

`<small>`{=html}Tempo estimado: 15 minutos`</small>`{=html}

## Objetivo

Entender a estrutura básica de um programa em C, como exibir informações
na tela e qual é a função dos principais elementos do código.

## 1. O que é a linguagem C?

C é uma linguagem de programação compilada. Isso significa que o código
escrito pelo programador passa por um compilador, que o transforma em um
programa que o computador consegue executar.

Fluxo simplificado:

`Código C → Compilador → Programa executável`

Em JavaScript, normalmente o código é executado por um motor JavaScript,
como o V8. Em C, é comum compilar o código antes de executá-lo.

## 2. Estrutura básica de um programa

``` c
#include <stdio.h>

int main() {
    printf("Ola, mundo!\n");
    return 0;
}
```

Entenda cada parte:

-   `#include <stdio.h>`: inclui uma biblioteca padrão que disponibiliza
    funções de entrada e saída, como `printf` e `scanf`.
-   `int main()`: função principal. A execução do programa começa nela.
-   `{ }`: delimitam o bloco de código da função.
-   `printf()`: exibe uma mensagem na tela.
-   `\n`: pula para a próxima linha.
-   `return 0;`: encerra a função principal indicando que o programa
    terminou normalmente.
-   `;`: indica o fim de uma instrução.

## 3. Comparação com JavaScript

JavaScript:

``` javascript
console.log("Ola, mundo!");
```

C:

``` c
printf("Ola, mundo!\n");
```

As duas instruções exibem uma mensagem. Em C, é necessário incluir a
biblioteca `stdio.h` para usar `printf`.

## 4. Atenção

Em C, esquecer o ponto e vírgula ao final de uma instrução normalmente
gera erro de compilação.

``` c
printf("Teste");
```

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual função é usada para exibir informações na tela em C?

A)  `input()`

B)  `printf()`

C)  `console.log()`

D)  `scanf()`

**Questão 2 --- Complete**

A função principal de um programa em C é chamada de `__________`.

**Questão 3 --- Verdadeiro ou falso**

O comando `#include <stdio.h>` permite utilizar funções como `printf` e
`scanf`.

## Desafio prático

Observe o código:

``` c
#include <stdio.h>

int main() {
    printf("Estou aprendendo C!\n");
    printf("Este e meu primeiro programa.");
    return 0;
}
```

Responda:

1.  Quantas mensagens serão exibidas?
2.  Qual é a função do `\n` na primeira mensagem?
3.  O que aconteceria se o `;` fosse removido do primeiro `printf`?

**Critério para avançar:** responder às questões e explicar, com suas
palavras, a estrutura básica do programa.

------------------------------------------------------------------------

# Card 2 --- Módulo 2: Variáveis e tipos de dados

`<small>`{=html}Tempo estimado: 25 minutos`</small>`{=html}

## Objetivo

Entender como declarar variáveis, conhecer os tipos básicos usados na
atividade e compreender a diferença entre declarar e inicializar uma
variável.

## 1. O que é uma variável?

Uma variável é um espaço identificado pelo nome, utilizado para
armazenar um valor durante a execução do programa.

Exemplo em JavaScript:

``` javascript
let idade = 30;
```

Em C:

``` c
int idade = 30;
```

Em C, é necessário declarar o tipo da variável.

## 2. Tipos básicos

  Tipo      Para que serve               Exemplo
  --------- ---------------------------- ------------------------
  `int`     Números inteiros             `int idade = 30;`
  `float`   Números com casas decimais   `float altura = 1.75;`
  `char`    Um único caractere           `char letra = 'A';`

Atenção à diferença:

``` c
char regiao = 'S';
```

Um caractere usa aspas simples. Textos em C normalmente são
representados por sequências de caracteres, não por um único `char`.

## 3. Declaração e inicialização

Declaração: cria a variável e informa seu tipo.

``` c
int peso;
```

Inicialização: atribui um valor inicial.

``` c
int peso = 10;
```

Também é possível declarar primeiro e atribuir depois:

``` c
int peso;
peso = 10;
```

## 4. Variável não inicializada

Observe:

``` c
int idade;
printf("%d", idade);
```

A variável foi declarada, mas não recebeu um valor inicial. Em C, uma
variável local automática como essa pode conter um valor indeterminado.
Não se deve utilizá-la antes de atribuir um valor válido.

Forma correta:

``` c
int idade = 0;
printf("%d", idade);
```

## 5. Constantes e `#define`

No código da atividade, aparecem:

``` c
#define TAXA_SUDESTE 1.20
#define TAXA_SUL 1.15
#define TAXA_NORTE 1.30
```

`#define` cria uma substituição feita pelo pré-processador antes da
compilação. Quando o nome aparece no código, ele é substituído pelo
valor definido.

Exemplo:

``` c
#define TAXA_SUDESTE 1.20

float frete = 10 * TAXA_SUDESTE;
```

Também existe `const`, que declara uma variável cujo valor não deve ser
alterado:

``` c
const float taxa = 1.20;
```

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual tipo é mais adequado para armazenar o número inteiro de quilogramas
de uma encomenda?

A)  `char`

B)  `float`

C)  `int`

D)  `string`

**Questão 2 --- Múltipla escolha**

Qual declaração representa um único caractere?

A)  `char regiao = "S";`

B)  `char regiao = 'S';`

C)  `int regiao = 'S';`

D)  `float regiao = 'S';`

**Questão 3 --- Complete**

Em C, `__________` declara uma variável inteira e `__________` declara
uma variável que pode armazenar valores decimais.

**Questão 4 --- Verdadeiro ou falso**

Declarar uma variável local significa que ela automaticamente começa com
o valor zero.

## Desafio prático

Declare três variáveis para representar:

-   o peso de uma encomenda, em número inteiro;
-   o valor do frete, com casas decimais;
-   a região, usando um único caractere.

Inicialize as variáveis com valores de sua escolha.

Depois, explique por que a variável que guarda o frete não deve ser
utilizada antes de receber um valor.

**Critério para avançar:** identificar os tipos adequados e explicar a
diferença entre declaração e inicialização.

------------------------------------------------------------------------

# Card 3 --- Módulo 3: Entrada e saída de dados (`printf` e `scanf`)

`<small>`{=html}Tempo estimado: 30 minutos`</small>`{=html}

## Objetivo

Aprender a exibir valores e receber dados digitados pelo usuário,
utilizando os especificadores corretos e entendendo o operador `&`.

## 1. Exibindo informações com `printf`

A função `printf` exibe informações na tela.

``` c
int idade = 30;
printf("Idade: %d\n", idade);
```

O `%d` é um especificador de formato. Ele informa ao `printf` que deve
exibir um número inteiro.

Especificadores mais comuns neste estudo:

  -----------------------------------------------------------------------
  Especificador                       Tipo esperado
  ----------------------------------- -----------------------------------
  `%d`                                `int`

  `%f`                                `float` (promovido a `double` em
                                      chamadas variádicas como `printf`)

  `%c`                                `char`
  -----------------------------------------------------------------------

Para exibir um valor decimal com duas casas:

``` c
float frete = 12.5;
printf("Frete: %.2f\n", frete);
```

A saída será semelhante a:

``` text
Frete: 12.50
```

## 2. Recebendo dados com `scanf`

A função `scanf` recebe dados digitados pelo usuário.

Exemplo:

``` c
int idade;

printf("Digite sua idade: ");
scanf("%d", &idade);
```

-   `%d`: espera um número inteiro.
-   `&idade`: informa o endereço de memória da variável, permitindo que
    `scanf` armazene nela o valor digitado.

Para um `float`:

``` c
float altura;
scanf("%f", &altura);
```

Para um caractere:

``` c
char letra;
scanf(" %c", &letra);
```

## 3. Por que usar `&` no `scanf`?

Em chamadas comuns de `scanf`, é necessário informar o endereço da
variável para que a função consiga armazenar nela o valor lido.

Correto:

``` c
scanf("%d", &peso);
```

Incorreto:

``` c
scanf("%d", peso);
```

No segundo exemplo, o programa passa o valor de `peso`, e não o endereço
onde o valor deve ser armazenado. Isso pode causar comportamento
indefinido.

## 4. Atenção especial ao `%c`

O especificador `%c` pode ler um espaço ou uma quebra de linha que tenha
ficado na entrada.

Exemplo:

``` c
scanf("%d", &peso);
scanf("%c", &regiao);
```

Depois da leitura do número, pode permanecer uma quebra de linha (`\n`).
O segundo `scanf` pode capturar essa quebra em vez da letra digitada.

Forma recomendada:

``` c
scanf("%d", &peso);
scanf(" %c", &regiao);
```

O espaço antes de `%c` faz com que `scanf` ignore espaços em branco
anteriores, incluindo espaços, tabulações e quebras de linha.

## 5. Os três erros de entrada e saída da atividade

Código incorreto:

``` c
scanf("%d", peso);
scanf("%c", regiao);
printf("O valor do frete e: %d\n", frete);
```

Correções:

``` c
scanf("%d", &peso);
scanf(" %c", &regiao);
printf("O valor do frete e: %.2f\n", frete);
```

Explicação:

1.  `scanf("%d", peso)`: faltou `&` para passar o endereço da variável.
2.  `scanf("%c", regiao)`: faltou `&` e o espaço antes de `%c` evita a
    leitura de uma quebra de linha pendente.
3.  `printf(... %d ..., frete)`: `%d` é para inteiro, mas `frete` é
    `float`. Para exibir o valor decimal, use `%f` ou `%.2f`.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual especificador é utilizado para ler um valor do tipo `int`?

A)  `%f`

B)  `%c`

C)  `%d`

D)  `%s`

**Questão 2 --- Múltipla escolha**

Qual instrução está correta para ler um número inteiro armazenado em
`peso`?

A)  `scanf("%d", peso);`

B)  `scanf("%f", &peso);`

C)  `scanf("%d", &peso);`

D)  `printf("%d", &peso);`

**Questão 3 --- Complete**

O operador `&` usado em `scanf` permite informar o \_\_\_\_\_\_\_\_\_\_
da variável.

**Questão 4 --- Verdadeiro ou falso**

O espaço antes de `%c` em `scanf(" %c", &regiao)` ajuda a ignorar
espaços em branco pendentes na entrada.

## Desafio prático

Analise:

``` c
int peso;
float frete;
char regiao;

printf("Digite o peso: ");
scanf("%d", &peso);

printf("Digite a regiao: ");
scanf(" %c", &regiao);

frete = peso * 1.20;

printf("Frete: %.2f\n", frete);
```

Responda:

1.  Qual função recebe os dados digitados?
2.  Por que usamos `&peso`?
3.  Por que há um espaço antes de `%c`?
4.  Por que o `printf` utiliza `%.2f`?

**Critério para avançar:** corrigir os três erros de entrada e saída do
código da atividade e justificar cada correção.

------------------------------------------------------------------------

# Card 4 --- Módulo 4: Operadores e condições lógicas

`<small>`{=html}Tempo estimado: 25 minutos`</small>`{=html}

## Objetivo

Diferenciar atribuição e comparação, entender como C avalia condições e
conhecer os operadores lógicos básicos.

## 1. Operador de atribuição `=`

O operador `=` atribui um valor a uma variável.

``` c
int idade;
idade = 30;
```

Também pode ser usado na inicialização:

``` c
int idade = 30;
```

Pense no `=` como: "guarde este valor nesta variável".

## 2. Operador de comparação `==`

O operador `==` verifica se dois valores são iguais.

``` c
if (idade == 30) {
    printf("Idade igual a 30");
}
```

A expressão será verdadeira se `idade` tiver o valor 30.

Diferença:

  Operador   Função       Exemplo
  ---------- ------------ ---------------
  `=`        Atribuição   `idade = 30;`
  `==`       Comparação   `idade == 30`

## 3. Outros operadores de comparação

  Operador   Significado
  ---------- ----------------
  `!=`       Diferente
  `>`        Maior que
  `<`        Menor que
  `>=`       Maior ou igual
  `<=`       Menor ou igual

Exemplo:

``` c
if (peso > 10) {
    printf("Encomenda acima de 10 kg");
}
```

## 4. Como C interpreta verdadeiro e falso?

Em C:

-   `0` representa falso.
-   Qualquer valor diferente de `0` representa verdadeiro.

Exemplo:

``` c
if (1) {
    printf("Esta mensagem sera exibida");
}
```

Como `1` é diferente de zero, a condição é verdadeira.

## 5. Operadores lógicos

  Operador   Significado
  ---------- ----------------------------------------------------
  `&&`       E: as duas condições precisam ser verdadeiras
  `||`       OU: pelo menos uma condição precisa ser verdadeira
  `!`        NÃO: inverte o resultado lógico

Exemplo com `&&`:

``` c
if (peso > 0 && peso <= 10) {
    printf("Peso aceito");
}
```

As duas condições precisam ser verdadeiras.

## 6. O erro da atividade: `if (regiao = 'S')`

Observe:

``` c
if (regiao = 'S') {
    frete = peso * TAXA_SUDESTE;
}
```

O problema é o uso de `=` em vez de `==`.

O que acontece?

1.  `regiao = 'S'` atribui o caractere `'S'` à variável.
2.  A variável `regiao` é sobrescrita, mesmo que o usuário tenha
    digitado outra letra.
3.  A expressão assume o valor do caractere atribuído.
4.  O valor numérico de `'S'` é diferente de zero.
5.  Portanto, a condição é considerada verdadeira.

O código compila, mas a lógica está errada: o programa sempre entra
nesse bloco e aplica a taxa do Sudeste.

Correção:

``` c
if (regiao == 'S') {
    frete = peso * TAXA_SUDESTE;
}
```

Agora o programa compara o conteúdo de `regiao` com `'S'`, sem alterar a
variável.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual operador verifica se dois valores são iguais?

A)  `=`

B)  `==`

C)  `!=`

D)  `&&`

**Questão 2 --- Múltipla escolha**

Em C, qual valor é considerado falso?

A)  `1`

B)  `-1`

C)  `0`

D)  `10`

**Questão 3 --- Verdadeiro ou falso**

A expressão `regiao = 'S'` compara o conteúdo da variável com a letra S.

**Questão 4 --- Complete**

O operador `&&` significa \_\_\_\_\_\_\_\_\_\_, enquanto `||` significa
\_\_\_\_\_\_\_\_\_\_.

## Desafio prático

Considere:

``` c
int peso = 10;

if (peso > 5 && peso <= 10) {
    printf("Dentro do limite");
}
```

Responda:

1.  A condição será verdadeira ou falsa?
2.  O que o operador `&&` exige?
3.  Se o peso fosse 11, a condição continuaria verdadeira?

Depois, explique com suas palavras por que `if (regiao = 'S')` está
errado na atividade.

**Critério para avançar:** explicar claramente a diferença entre `=` e
`==` e identificar o resultado das condições.

------------------------------------------------------------------------

# Card 5 --- Módulo 5: Estruturas condicionais (`if`, `else` e `switch`)

`<small>`{=html}Tempo estimado: 35 minutos`</small>`{=html}

## Objetivo

Aprender a tomar decisões no programa, utilizar condições encadeadas e
substituir uma sequência de comparações por `switch-case` quando
apropriado.

## 1. Estrutura `if`

O `if` executa um bloco quando a condição é verdadeira.

``` c
int peso = 10;

if (peso > 5) {
    printf("Peso acima de 5 kg");
}
```

Se a condição for falsa, o bloco não será executado.

## 2. Estrutura `if-else`

O `else` define o que acontece quando a condição do `if` é falsa.

``` c
if (peso > 5) {
    printf("Peso acima de 5 kg");
}
else {
    printf("Peso igual ou abaixo de 5 kg");
}
```

## 3. Estrutura `else if`

Use `else if` quando houver várias condições possíveis.

``` c
if (nota >= 7) {
    printf("Aprovado");
}
else if (nota >= 5) {
    printf("Recuperacao");
}
else {
    printf("Reprovado");
}
```

O programa verifica as condições em sequência. Quando encontra uma
condição verdadeira, executa o bloco correspondente e ignora os
próximos.

## 4. Condicionais aninhadas

Uma condicional aninhada é uma estrutura condicional dentro de outra.

``` c
if (peso > 0) {
    if (peso <= 10) {
        printf("Peso aceito");
    }
    else {
        printf("Peso acima do limite");
    }
}
else {
    printf("Peso invalido");
}
```

É possível resolver muitos desses casos com `else if`, deixando o código
mais simples.

## 5. Estrutura `switch-case`

O `switch` permite escolher entre diferentes opções com base no valor de
uma expressão.

Estrutura:

``` c
switch (variavel) {
    case valor1:
        // instrucoes
        break;

    case valor2:
        // instrucoes
        break;

    default:
        // caso nenhuma opcao corresponda
        break;
}
```

Entenda os elementos:

-   `switch`: informa qual valor será analisado.
-   `case`: define um valor possível.
-   `break`: encerra o `switch` e evita continuar executando os próximos
    casos.
-   `default`: executa quando nenhum `case` corresponde ao valor.

## 6. Exemplo com regiões

``` c
char regiao = 'S';

switch (regiao) {
    case 'S':
        printf("Regiao Sudeste");
        break;

    case 'L':
        printf("Regiao Sul");
        break;

    case 'N':
        printf("Regiao Norte");
        break;

    default:
        printf("Regiao invalida");
        break;
}
```

O programa verifica o conteúdo de `regiao` e executa somente o caso
correspondente.

## 7. Reescrevendo a lógica da atividade com `switch`

A lógica original usa `if` e `else` para verificar três letras. Como são
opções específicas de uma mesma variável (`regiao`), `switch` é uma
alternativa adequada.

``` c
switch (regiao) {
    case 'S':
        frete = peso * TAXA_SUDESTE;
        break;

    case 'L':
        frete = peso * TAXA_SUL;
        break;

    case 'N':
        frete = peso * TAXA_NORTE;
        break;

    default:
        printf("Regiao invalida!\n");
        return 1;
}

printf("O valor do frete e: %.2f\n", frete);
```

Observe que o `return 1` encerra a função `main` quando a região é
inválida. Assim, o programa não tenta exibir um frete que não foi
calculado.

## 8. Quando usar `if-else` ou `switch`?

  -----------------------------------------------------------------------
  Estrutura                           Melhor aplicação
  ----------------------------------- -----------------------------------
  `if-else`                           Condições variadas, comparações,
                                      intervalos e expressões lógicas

  `switch`                            Várias opções específicas para o
                                      valor de uma mesma expressão
  -----------------------------------------------------------------------

Exemplos:

-   Verificar se o peso é maior que 10: `if`.
-   Verificar se a região é `'S'`, `'L'` ou `'N'`: `switch` pode ser
    mais claro.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual estrutura é mais adequada para verificar se uma variável `regiao`
contém `'S'`, `'L'` ou `'N'`?

A)  `printf`

B)  `scanf`

C)  `switch`

D)  `return`

**Questão 2 --- Múltipla escolha**

Qual é a função do `break` dentro de um `switch`?

A)  Reiniciar o programa.

B)  Encerrar a execução do `switch`.

C)  Comparar dois valores.

D)  Declarar uma variável.

**Questão 3 --- Complete**

No `switch`, a opção executada quando nenhum `case` corresponde ao valor
é definida por `__________`.

**Questão 4 --- Verdadeiro ou falso**

O `if-else` é mais flexível para verificar intervalos, como `peso > 10`.

**Questão 5 --- Múltipla escolha**

O que pode acontecer se um `case` não tiver `break`?

A)  O programa sempre será encerrado.

B)  A execução pode continuar pelos próximos `case`.

C)  O `switch` será ignorado.

D)  A variável será apagada.

## Desafio prático

Sem copiar o exemplo pronto, escreva um `switch` para uma variável
`char opcao` que:

-   exiba `"Cadastrar"` se a opção for `'C'`;
-   exiba `"Consultar"` se for `'S'`;
-   exiba `"Sair"` se for `'X'`;
-   exiba `"Opcao invalida"` para qualquer outro caractere.

Use `break` nos casos necessários.

Depois, explique por que `switch` é adequado para esse exemplo.

**Critério para avançar:** montar um `switch` com `case`, `break` e
`default` e explicar a diferença entre `switch` e `if-else`.

------------------------------------------------------------------------

# Card 6 --- Módulo 6: Caracteres e leitura de entradas

`<small>`{=html}Tempo estimado: 20 minutos`</small>`{=html}

## Objetivo

Reforçar o uso do tipo `char`, compreender a leitura de caracteres com
`scanf` e evitar erros causados por espaços e quebras de linha.

## 1. O tipo `char`

O tipo `char` armazena um caractere.

``` c
char regiao = 'S';
```

Um caractere é escrito entre aspas simples.

``` c
char letra = 'A';
```

Não confunda:

``` c
char letra = 'A';   // um caractere
```

O tipo `char` não é uma variável de texto livre como uma `string` em
JavaScript.

## 2. Lendo um caractere

``` c
char regiao;

printf("Digite a regiao: ");
scanf(" %c", &regiao);
```

-   `%c` informa que será lido um caractere.
-   `&regiao` informa o endereço da variável.
-   O espaço antes de `%c` ignora espaços em branco anteriores.

## 3. Por que o espaço faz diferença?

Considere:

``` c
int peso;
char regiao;

scanf("%d", &peso);
scanf("%c", &regiao);
```

Ao digitar o peso e pressionar Enter, a quebra de linha pode continuar
no fluxo de entrada. O segundo `scanf` pode ler essa quebra de linha.

Forma recomendada:

``` c
scanf("%d", &peso);
scanf(" %c", &regiao);
```

O espaço no formato faz o `scanf` descartar os espaços em branco antes
de tentar ler o caractere.

## 4. Comparando caracteres

Para verificar se a região é Sul:

``` c
if (regiao == 'L') {
    printf("Regiao Sul");
}
```

Use aspas simples para o caractere e `==` para comparar.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual declaração representa corretamente um caractere?

A)  `char regiao = "S";`

B)  `char regiao = 'S';`

C)  `string regiao = 'S';`

D)  `int regiao = "S";`

**Questão 2 --- Múltipla escolha**

Qual leitura é recomendada para receber um caractere ignorando espaços
em branco anteriores?

A)  `scanf("%d", &regiao);`

B)  `scanf("%c", regiao);`

C)  `scanf(" %c", &regiao);`

D)  `printf(" %c", &regiao);`

**Questão 3 --- Verdadeiro ou falso**

O espaço antes de `%c` pode evitar que uma quebra de linha pendente seja
lida como o caractere desejado.

**Questão 4 --- Complete**

Para comparar se `regiao` contém a letra S, usamos
`regiao __________ 'S'`.

## Desafio prático

Observe:

``` c
int peso;
char regiao;

printf("Peso: ");
scanf("%d", &peso);

printf("Regiao: ");
scanf(" %c", &regiao);

if (regiao == 'S') {
    printf("Regiao selecionada: S");
}
```

Explique:

1.  Por que `regiao` é do tipo `char`?
2.  Por que usamos `" %c"`?
3.  Por que a comparação utiliza `==`?
4.  O que aconteceria se fosse utilizado `regiao = 'S'`?

**Critério para avançar:** explicar a leitura de um caractere e a
importância do espaço antes de `%c`.

------------------------------------------------------------------------

# Card 7 --- Módulo 7: Análise e correção do código da atividade

`<small>`{=html}Tempo estimado: 30 minutos`</small>`{=html}

## Objetivo

Aplicar os conceitos estudados para identificar erros, explicar suas
causas e corrigir o programa de cálculo de frete.

## 1. Código original da atividade

``` c
/* Programa de cálculo de frete */
#include <stdio.h>
#define TAXA_SUDESTE 1.20
#define TAXA_SUL 1.15
#define TAXA_NORTE 1.30

int main()
{
    int peso;
    float frete;
    char regiao;

    printf("Digite o peso da encomenda (em kg): ");
    scanf("%d", peso);

    printf("Digite a regiao (S, L, N): ");
    scanf("%c", regiao);

    if (regiao = 'S') {
        frete = peso * TAXA_SUDESTE;
    }
    else {
        if (regiao == 'L') {
            frete = peso * TAXA_SUL;
        }
        else {
            if (regiao == 'N') {
                frete = peso * TAXA_NORTE;
            }
            else {
                printf("Regiao invalida!\n");
            }
        }
    }

    printf("O valor do frete e: %d\n", frete);

    return (0);
}
```

## 2. Identifique os erros

O programa apresenta problemas em diferentes partes.

### Erro 1 --- Leitura do peso

``` c
scanf("%d", peso);
```

Problema: falta o operador `&`.

Correção:

``` c
scanf("%d", &peso);
```

### Erro 2 --- Leitura da região

``` c
scanf("%c", regiao);
```

Problemas: - falta o operador `&`; - `%c` pode ler uma quebra de linha
pendente.

Correção:

``` c
scanf(" %c", &regiao);
```

### Erro 3 --- Condição da região

``` c
if (regiao = 'S')
```

Problema: `=` atribui o valor `'S'` à variável, em vez de comparar.

Correção:

``` c
if (regiao == 'S')
```

### Erro 4 --- Exibição do frete

``` c
printf("O valor do frete e: %d\n", frete);
```

Problema: `%d` é utilizado para inteiro, mas `frete` é `float`.

Correção:

``` c
printf("O valor do frete e: %.2f\n", frete);
```

## 3. Entendendo a lógica do cálculo

O programa calcula o frete multiplicando o peso pela taxa da região.

  Região informada               Taxa aplicada
  ------------------ -------------------------
  `S`                  `1.20` --- taxa Sudeste
  `L`                      `1.15` --- taxa Sul
  `N`                    `1.30` --- taxa Norte

Exemplo: se o peso for 10 e a região for `S`:

`frete = 10 * 1.20`

Resultado: `12.00`.

## 4. Escolhendo a estrutura condicional

A lógica original utiliza `if-else` aninhado. Como existem opções
específicas para uma variável de caractere, é possível reescrever essa
parte com `switch-case`.

``` c
switch (regiao) {
    case 'S':
        frete = peso * TAXA_SUDESTE;
        break;

    case 'L':
        frete = peso * TAXA_SUL;
        break;

    case 'N':
        frete = peso * TAXA_NORTE;
        break;

    default:
        printf("Regiao invalida!\n");
        return 1;
}
```

## 5. Atenção à variável `frete`

No código original, se a região for inválida, o programa exibe a
mensagem de erro, mas não atribui nenhum valor a `frete`.

Depois, tenta executar:

``` c
printf("O valor do frete e: %.2f\n", frete);
```

Isso utiliza uma variável local que não recebeu valor válido. O
resultado é indeterminado e, em C, essa utilização pode causar
comportamento indefinido.

Uma solução é encerrar o programa no caso inválido:

``` c
default:
    printf("Regiao invalida!\n");
    return 1;
```

Assim, a impressão do frete só ocorre quando um cálculo válido foi
realizado.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual é a correção para `scanf("%d", peso)`?

A)  `scanf("%f", peso);`

B)  `scanf("%d", &peso);`

C)  `printf("%d", &peso);`

D)  `scanf("%c", &peso);`

**Questão 2 --- Múltipla escolha**

Qual é o erro em `printf("Frete: %d", frete)` quando `frete` é `float`?

A)  O `printf` não aceita variáveis.

B)  `%d` é usado para inteiros, não para exibir um `float`.

C)  É obrigatório usar `scanf`.

D)  A variável deveria ser `char`.

**Questão 3 --- Verdadeiro ou falso**

O código `if (regiao = 'S')` pode alterar o conteúdo de `regiao`.

**Questão 4 --- Múltipla escolha**

Por que é um problema exibir `frete` quando a região é inválida e nenhum
valor foi atribuído a essa variável?

A)  Porque `float` não pode ser exibido.

B)  Porque a variável pode estar com valor indeterminado.

C)  Porque `switch` não aceita `float`.

D)  Porque `printf` encerra o programa.

**Questão 5 --- Complete**

Para exibir um valor `float` com duas casas decimais, podemos utilizar
`__________`.

## Desafio prático

Sem consultar as correções acima, identifique os quatro erros do código
original:

1.  Leitura do peso.
2.  Leitura da região.
3.  Condição que verifica a região Sudeste.
4.  Exibição do valor do frete.

Para cada um, escreva: - o trecho incorreto; - o trecho corrigido; - uma
explicação simples do motivo.

**Critério para avançar:** reconhecer e justificar os quatro erros do
código original.

------------------------------------------------------------------------

# Card 8 --- Módulo 8: Teste de mesa e fluxo de execução

`<small>`{=html}Tempo estimado: 25 minutos`</small>`{=html}

## Objetivo

Simular a execução de um programa manualmente, acompanhar os valores das
variáveis e identificar problemas de lógica.

## 1. O que é teste de mesa?

Teste de mesa é uma simulação manual da execução de um programa.

Você acompanha: - os valores recebidos; - as condições verificadas; - os
blocos executados; - as alterações nas variáveis; - a saída produzida.

É uma forma de encontrar erros de lógica sem precisar executar o código.

## 2. Exemplo simples

``` c
int peso = 10;
float frete;

frete = peso * 1.20;

printf("%.2f", frete);
```

Teste de mesa:

  Etapa   Ação                    Valor
  ------- --------------------- -------
  1       `peso` recebe 10           10
  2       Calcula `10 * 1.20`     12.00
  3       Armazena em `frete`     12.00
  4       Exibe `frete`           12.00

Saída:

``` text
12.00
```

## 3. Teste solicitado na atividade

A atividade pede para considerar:

-   peso: `10`;
-   região: `'X'`.

A região `'X'` não corresponde a `'S'`, `'L'` ou `'N'`.

Se a lógica estiver corrigida com `switch`, o fluxo será:

1.  `peso` recebe 10.
2.  `regiao` recebe `'X'`.
3.  O `switch` verifica o valor de `regiao`.
4.  Nenhum dos `case` corresponde a `'X'`.
5.  O bloco `default` é executado.
6.  O programa exibe `Regiao invalida!`.
7.  O `return 1` encerra o programa.
8.  O `printf` do frete não é executado.

Saída:

``` text
Regiao invalida!
```

Não há cálculo de frete para essa entrada.

## 4. O problema de `frete` não inicializada

Considere a lógica original:

``` c
float frete;

if (regiao == 'S') {
    frete = peso * TAXA_SUDESTE;
}
else if (regiao == 'L') {
    frete = peso * TAXA_SUL;
}
else if (regiao == 'N') {
    frete = peso * TAXA_NORTE;
}
else {
    printf("Regiao invalida!\n");
}

printf("Frete: %.2f\n", frete);
```

Quando a região é `'X'`, nenhum cálculo é realizado. A variável `frete`
permanece sem valor inicial válido, mas o programa tenta exibi-la.

A correção é garantir que o frete só seja exibido quando tiver sido
calculado.

Uma possibilidade é encerrar o programa no caso inválido:

``` c
else {
    printf("Regiao invalida!\n");
    return 1;
}
```

Outra possibilidade é usar uma variável de controle, como
`int regiaoValida = 0`, alterando-a para 1 quando um cálculo válido
ocorrer e exibindo o frete somente se ela for 1.

## 5. Como montar um teste de mesa

Siga esta sequência:

1.  Anote os valores de entrada.
2.  Anote os valores iniciais das variáveis.
3.  Verifique cada condição na ordem em que aparece.
4.  Marque qual bloco será executado.
5.  Atualize as variáveis quando houver atribuições.
6.  Identifique quais comandos serão executados e quais serão ignorados.
7.  Determine a saída final.

## Questões de fixação

**Questão 1 --- Múltipla escolha**

Qual é o objetivo do teste de mesa?

A)  Compilar o programa.

B)  Simular manualmente a execução do código.

C)  Criar variáveis automaticamente.

D)  Corrigir a sintaxe sem analisar a lógica.

**Questão 2 --- Múltipla escolha**

Considerando `peso = 10` e `regiao = 'X'`, qual bloco do `switch` será
executado?

A)  `case 'S'`

B)  `case 'L'`

C)  `case 'N'`

D)  `default`

**Questão 3 --- Verdadeiro ou falso**

Se a região for inválida e nenhum valor for atribuído a `frete`, é
seguro exibir essa variável mesmo assim.

**Questão 4 --- Complete**

No `switch`, o bloco que trata valores não previstos nos `case` é o
`__________`.

## Desafio prático

Faça o teste de mesa para cada entrada:

**Cenário A** - `peso = 10` - `regiao = 'S'`

**Cenário B** - `peso = 10` - `regiao = 'L'`

**Cenário C** - `peso = 10` - `regiao = 'N'`

**Cenário D** - `peso = 10` - `regiao = 'X'`

Para cada cenário, informe:

1.  Qual `case` ou bloco será executado?
2.  Qual será o valor de `frete`, se houver cálculo?
3.  Qual mensagem será exibida?
4.  O programa continuará até a impressão do frete ou será encerrado
    antes?

**Critério para avançar:** explicar o fluxo dos quatro cenários e
identificar por que uma variável não inicializada não deve ser
utilizada.

------------------------------------------------------------------------

# Teste final --- 10 questões

`<small>`{=html}Tempo estimado: 35 minutos`</small>`{=html}

## Instruções

Aplique o teste somente depois de concluir os oito módulos.

-   Apresente uma questão por vez.
-   Não revele a resposta antes da tentativa.
-   Após cada resposta, informe se está correta e explique brevemente.
-   Ao final, apresente a pontuação de 0 a 10.
-   Liste os assuntos que precisam de revisão.
-   Se o resultado for inferior a 7, recomende revisar os módulos
    relacionados aos erros.

## Questões

**Questão 1 --- Estrutura básica**

Qual é a função principal de um programa em C?

A)  `start()`

B)  `main()`

C)  `printf()`

D)  `include()`

**Questão 2 --- Tipos de dados**

Qual tipo é adequado para armazenar um valor decimal como o frete?

A)  `int`

B)  `char`

C)  `float`

D)  `void`

**Questão 3 --- Entrada de dados**

Qual instrução lê corretamente um número inteiro para a variável `peso`?

A)  `scanf("%d", peso);`

B)  `scanf("%f", &peso);`

C)  `scanf("%d", &peso);`

D)  `printf("%d", &peso);`

**Questão 4 --- Leitura de caractere**

Por que é recomendado utilizar `scanf(" %c", &regiao)`?

A)  Para converter a região em número.

B)  Para ignorar espaços em branco anteriores antes de ler o caractere.

C)  Para imprimir a região.

D)  Para comparar a região com outra letra.

**Questão 5 --- Atribuição e comparação**

Qual operador deve ser utilizado para verificar se `regiao` é igual a
`'S'`?

A)  `=`

B)  `==`

C)  `!=`

D)  `&&`

**Questão 6 --- Condições lógicas**

Em C, qual alternativa representa uma condição falsa?

A)  `1`

B)  `10`

C)  `-1`

D)  `0`

**Questão 7 --- Estruturas condicionais**

Qual estrutura é adequada para selecionar entre opções específicas como
`'S'`, `'L'` e `'N'`?

A)  `switch`

B)  `printf`

C)  `scanf`

D)  `return`

**Questão 8 --- `switch-case`**

Qual é a finalidade do `default`?

A)  Repetir todos os casos.

B)  Executar quando nenhum `case` corresponde ao valor.

C)  Encerrar obrigatoriamente o programa.

D)  Declarar uma variável.

**Questão 9 --- Especificadores**

Se `frete` é do tipo `float`, qual opção é adequada para exibir duas
casas decimais?

A)  `%d`

B)  `%c`

C)  `%.2f`

D)  `%s`

**Questão 10 --- Análise de código**

Considere peso igual a 10 e região igual a `'X'`. O programa não calcula
o frete para essa região. Qual é o problema de executar `printf` com a
variável `frete` mesmo assim, caso ela não tenha sido inicializada?

A)  O `printf` transforma o valor em zero.

B)  A variável pode conter um valor indeterminado, e sua utilização pode
    causar comportamento indefinido.

C)  O `switch` muda `'X'` para `'S'`.

D)  O programa calcula automaticamente a taxa do Norte.

------------------------------------------------------------------------

## Gabarito reservado para correção

Não apresente esta seção antes de o aluno responder às 10 questões.

  Questão   Resposta
  --------- ----------
  1         B
  2         C
  3         C
  4         B
  5         B
  6         D
  7         A
  8         B
  9         C
  10        B

## Avaliação final

Use esta referência:

  Pontuação   Resultado
  ----------- ---------------------------------------------------
  9--10       Excelente domínio dos fundamentos
  7--8        Bom domínio; revisar os erros
  5--6        Conhecimento parcial; revisar módulos específicos
  0--4        Recomendado refazer os módulos e os desafios

Ao concluir, apresente: 1. Nota final. 2. Questões acertadas e erradas.
3. Explicação dos erros. 4. Módulos recomendados para revisão. 5. Um
pequeno exercício adicional para cada assunto com dificuldade.
