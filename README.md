# Atlas — História do Brasil 🇧🇷

O **Atlas — História do Brasil** é um projeto web educacional desenvolvido com o objetivo de organizar e apresentar conteúdos sobre a História do Brasil de maneira visual, interativa e acessível.

A plataforma reúne diferentes períodos históricos, personalidades brasileiras e recursos de aprendizagem, proporcionando uma experiência que combina conteúdo histórico e tecnologia.

O projeto foi desenvolvido como parte da minha trajetória acadêmica em Engenharia de Software e também como experiência prática de desenvolvimento Full Stack.

##  Objetivo do projeto

Desenvolver uma plataforma digital que facilite o acesso ao conhecimento histórico por meio de uma navegação organizada, recursos interativos e acompanhamento do desempenho dos usuários.

##  Funcionalidades

- **Linha do Tempo:** navegação pelos principais períodos da História do Brasil.
- **Personalidades Brasileiras:** apresentação de figuras importantes da história nacional.
- **Quiz histórico:** questões organizadas por períodos históricos.
- **Cadastro e login:** criação de contas e autenticação de usuários.
- **Correção automática:** cálculo de pontuação e apresentação dos resultados.
- **Meu Progresso:** painel individual com desempenho e histórico de tentativas.
- **Persistência de dados:** armazenamento de usuários, questões, respostas e resultados.
- **Interface responsiva:** adaptações de layout para diferentes tamanhos de tela.

##  Tecnologias utilizadas

### Front-end
- HTML5
- CSS3
- JavaScript

### Back-end
- Python
- FastAPI
- SQLAlchemy
- SQLite
- JWT — autenticação por token

## Estrutura do projeto

```text
atlas-historia-brasil/
│
├── assets/
│   ├── css/
│   ├── js/
│   └── images/
│
├── backend/
│   └── app/
│       └── main.py
│
├── pages/
│   ├── quiz.html
│   ├── usuario.html
│   └── demais páginas do projeto
│
├── README.md
└── requirements.txt
```

## Como executar o projeto

O projeto pode ser executado localmente utilizando o Python e um servidor para o front-end.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta:

```bash
cd atlas-historia-brasil
```

### 2. Criar o ambiente virtual

```bash
python -m venv .venv
```

Ative o ambiente virtual no Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Instalar as dependências

```bash
pip install -r requirements.txt
```

### 4. Iniciar o back-end

Na raiz do projeto, execute:

```bash
uvicorn backend.app.main:app --reload
```

A API ficará disponível em:

```text
http://127.0.0.1:8000
```

A documentação interativa das rotas pode ser acessada em:

```text
http://127.0.0.1:8000/docs
```

### 5. Executar o front-end

Abra a pasta do projeto no Visual Studio Code e utilize a extensão **Live Server** para executar as páginas HTML.

Com o back-end e o front-end em execução, será possível utilizar as funcionalidades da plataforma.

## Conteúdo histórico

O Atlas reúne conteúdos relacionados a diferentes momentos da formação histórica brasileira, incluindo:

- Povos Originários
- Brasil Colônia
- Brasil Império
- Primeira República
- Era Vargas
- Regime Militar
- Nova República

## Aprendizados e desenvolvimento

O desenvolvimento deste projeto proporcionou experiência prática em:

- Estruturação de páginas web com HTML e CSS.
- Manipulação do DOM e implementação de funcionalidades com JavaScript.
- Desenvolvimento de APIs com Python e FastAPI.
- Integração entre front-end e back-end.
- Modelagem e persistência de dados com SQLite.
- Implementação de autenticação e controle de acesso.
- Organização de rotas e funcionalidades de uma aplicação web.
- Construção de uma interface responsiva.

## Autoria

Desenvolvido por **Rayssa Viana Fernandes**.

Estudante de Engenharia de Software, com interesse em desenvolvimento FullStack.

---

**Atlas — História do Brasil**

*A história de um país começa muito antes de seu nome.*
