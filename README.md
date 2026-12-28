# Fátima Dantas Imóveis

Site e sistema de gestão de clientes para uma corretora de imóveis autônoma que atende no DF e Entorno.

🌐 **Site no ar:** [www.fatimadantasimoveis.com.br](https://www.fatimadantasimoveis.com.br)

![Página inicial do site](img/readme/inicio.png)

## Sobre o projeto

A corretora tem 17 anos de mercado e divulgava o trabalho só pelo WhatsApp e pelo Instagram. Este projeto deu a ela um site próprio para apresentar os imóveis, receber contatos de clientes e organizar a lista de pessoas que precisa atender.

Ela mesma cadastra, edita e apaga os imóveis por um painel, sem precisar mexer em código.

## Funcionalidades

### Site público

- **Página inicial** com apresentação da corretora, imóveis em destaque, cidades atendidas e formulário de contato
- **Catálogo de imóveis** com filtros por finalidade (comprar ou alugar), tipo, cidade e faixa de preço. A lista de cidades do filtro é montada a partir dos imóveis cadastrados.
- **Página de cada imóvel** com galeria de fotos, detalhes e botão **"Tenho interesse"**, que abre o WhatsApp com uma mensagem pronta e o código do imóvel
- **Formulário de contato** enviado sem sair da página, com aviso de confirmação
- Aviso amigável quando não há imóveis cadastrados ou quando os dados não carregam
- Layout responsivo, imagem de compartilhamento (Open Graph) e favicon

### Painel de imóveis (Sanity Studio)

- Cadastro de imóveis com código automático e sequencial (a partir de 101)
- Upload de várias fotos, com a primeira usada como capa
- Cidades gerenciáveis: a corretora escolhe uma cidade da lista ou cria uma nova na hora
- Opção de marcar imóveis como destaque na página inicial
- Interface em português e com as cores da marca

### Painel de clientes (área restrita)

- Acesso protegido por senha, conferida no servidor
- A corretora cola a lista de contatos que recebe e o sistema separa nomes e telefones automaticamente
- Validação dos números: DDD válido, quantidade de dígitos e linhas com mais de um número são sinalizados em vermelho
- Botão **"Chamar no WhatsApp"** com mensagem pronta
- Acompanhamento de cada cliente por status: novo, chamei, respondeu, visitou e fechou
- Dados sincronizados entre computador e celular, com atualização automática

## Tecnologias

| Parte                 | Tecnologia                                                                  |
| --------------------- | --------------------------------------------------------------------------- |
| Interface             | HTML, Tailwind CSS v4 e JavaScript puro                                     |
| Conteúdo (imóveis)    | [Sanity](https://www.sanity.io) (CMS headless, consultas em GROQ)           |
| Hospedagem e back-end | [Vercel](https://vercel.com) (site estático e função serverless em Node.js) |
| Formulário            | [Formspree](https://formspree.io)                                           |
| Formatação de código  | Prettier com `prettier-plugin-tailwindcss`                                  |

## Como funciona

```
Visitante ──> Site (Vercel) ──> API pública do Sanity ──> imóveis (dataset público)

Corretora ──> Painel de clientes ──> /api/clientes (função na Vercel) ──> contatos (dataset privado)
                                       └─ confere a senha e usa o token guardado na Vercel
```

- Os **imóveis** ficam em um dataset público do Sanity, lido direto pelo navegador.
- Os **contatos dos clientes** ficam em um dataset **privado**. O navegador nunca acessa esse dataset diretamente: tudo passa pela função `api/clientes.js`, que confere a senha e só então lê ou grava os dados.

## Segurança

- **Nenhuma chave ou senha no código.** O token do Sanity e o hash da senha ficam apenas nas variáveis de ambiente da Vercel.
- **Senha conferida no servidor**, comparando hashes SHA-256 com `timingSafeEqual`, e com atraso nas tentativas erradas
- **Bloqueio temporário** após 3 tentativas erradas no painel de clientes
- **Proteção contra XSS:** todo texto vindo de fora é escapado antes de ir pra tela, e o servidor também limpa os campos
- **Sem perda de dados com dois aparelhos abertos:** cada gravação confere a versão do documento (`ifRevisionID`). Se houver conflito, o sistema recarrega e reaplica as alterações pendentes.
- **Cabeçalhos de segurança** configurados no `vercel.json`
- A página do painel não é indexada por buscadores (`noindex`)

## Estrutura de pastas

```
├── index.html          # Página inicial
├── imoveis.html        # Catálogo com filtros
├── imovel.html         # Página de um imóvel
├── clientes.html       # Painel de clientes (área restrita)
├── css/
│   ├── input.css       # Arquivo de entrada do Tailwind
│   └── output.css      # CSS gerado
├── js/
│   ├── dados.js        # Busca no Sanity e funções compartilhadas (cards, preço, escape)
│   ├── inicio.js       # Destaques e formulário da página inicial
│   ├── imoveis.js      # Filtros do catálogo
│   ├── imovel.js       # Galeria e botão de interesse
│   └── clientes.js     # Leitura da lista, status e sincronização do painel
├── api/
│   └── clientes.js     # Função serverless: senha e acesso aos contatos
├── studio/             # Sanity Studio (painel de imóveis)
├── img/
└── vercel.json         # Cabeçalhos de segurança
```

## Como rodar localmente

**Pré-requisitos:** Node.js e uma conta no Sanity.

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/stefanycamposofc-oss/fatima-dantas-imoveis.git
   cd fatima-dantas-imoveis
   npm install
   ```

2. Gere o CSS (com `--watch` ele atualiza sozinho enquanto você edita):

   ```bash
   npx @tailwindcss/cli -i ./css/input.css -o ./css/output.css --watch
   ```

3. Abra o `index.html` com uma extensão como o **Live Server** do VS Code.

4. Para rodar o painel de imóveis:
   ```bash
   cd studio
   npm install
   npx sanity dev
   ```
   O painel abre em `http://localhost:3333`.

> O painel de clientes depende da função serverless e das variáveis de ambiente, então ele só funciona publicado na Vercel ou com `vercel dev`.

### Variáveis de ambiente (Vercel)

| Nome           | O que é                                                                         |
| -------------- | ------------------------------------------------------------------------------- |
| `SANITY_TOKEN` | Token do Sanity com permissão de editor, usado só pela função `api/clientes.js` |
| `SENHA_HASH`   | Hash SHA-256 da senha do painel de clientes                                     |

## O que eu aprendi

- Construir pensando em quem vai usar: tudo precisava ser simples para a corretora usar sozinha, no computador e no celular
- Separar o que é público do que é privado, e manter segredos fora do código
- Tratar edições feitas ao mesmo tempo em dois aparelhos sem perder informação
- Usar um CMS headless para que uma pessoa sem conhecimento técnico gerencie o conteúdo
- Publicar um projeto real: domínio próprio, DNS, CORS e variáveis de ambiente

Desenvolvido com o apoio de IA (Claude) como mentora no processo: eu escrevi o código, e a IA ajudou com orientação, revisão e testes.

## Autora

**Stefany Campos**, estudante de Engenharia de Software no Centro Universitário UDF

[LinkedIn](https://www.linkedin.com/in/stefany--campos/) · [GitHub](https://github.com/stefanycamposofc-oss)
