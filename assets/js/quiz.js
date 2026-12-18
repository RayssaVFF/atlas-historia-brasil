const API_URL = window.ATLAS_API_URL || "http://127.0.0.1:8000";

const inicioQuiz = document.getElementById("inicio-quiz");
const areaQuestoes = document.getElementById("area-questoes");
const resultadoQuiz = document.getElementById("resultado-quiz");

const periodoSelect = document.getElementById("periodo");
const botaoIniciar = document.getElementById("iniciar-quiz");

const nomePeriodo = document.getElementById("nome-periodo");
const contadorQuestoes = document.getElementById("contador-questoes");
const progressoQuestoes = document.getElementById("progresso-questoes");

const dificuldadeQuestao = document.getElementById("dificuldade-questao");
const enunciadoQuestao = document.getElementById("enunciado-questao");
const alternativasQuestao = document.getElementById("alternativas-questao");

const botaoAnterior = document.getElementById("questao-anterior");
const botaoProxima = document.getElementById("proxima-questao");

const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");

// ELEMENTOS DA TELA INICIAL

const formLoginInicio = document.getElementById("form-login-inicio");
const formCadastroInicio = document.getElementById("form-cadastro-inicio");

const botaoMostrarLoginInicio = document.getElementById("mostrar-login-inicio");
const botaoMostrarCadastroInicio = document.getElementById("mostrar-cadastro-inicio");

let periodoAtual = "";
let perguntas = [];
let respostas = [];
let indiceAtual = 0;
let resultadoAtual = null;
let salvamentoConcluido = false;


// FUNÇÕES AUXILIARES

async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(`${API_URL}${url}`, opcoes);

    let dados = {};

    try {
        dados = await resposta.json();
    } catch {
        dados = {};
    }

    if (!resposta.ok) {
        throw new Error(
            dados.detail || dados.mensagem || "Não foi possível concluir a operação."
        );
    }

    return dados;
}


function mostrarTela(tela) {
    inicioQuiz.hidden = tela !== "inicio";
    areaQuestoes.hidden = tela !== "questoes";
    resultadoQuiz.hidden = tela !== "resultado";
}


function mostrarErro(elementoId, mensagem) {
    document.getElementById(elementoId).textContent = mensagem;
}


function limparErros() {
    document.querySelectorAll(".mensagem-erro").forEach(elemento => {
        elemento.textContent = "";
    });
}


function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto !== undefined && texto !== null) {
        elemento.textContent = texto;
    }

    return elemento;
}


// INICIAR QUIZ

botaoIniciar.addEventListener("click", iniciarQuiz);


async function iniciarQuiz() {
    limparErros();

    periodoAtual = periodoSelect.value;

    if (!periodoAtual) {
        mostrarErro("erro-inicio", "Selecione um período histórico para continuar.");
        return;
    }

    botaoIniciar.disabled = true;
    botaoIniciar.textContent = "CARREGANDO...";

    try {
        const dados = await requisicao(
            `/perguntas/?periodo=${encodeURIComponent(periodoAtual)}`
        );

        if (!dados.length) {
            throw new Error("Não encontramos questões para este período.");
        }

        perguntas = dados;

        respostas = perguntas.map(pergunta => ({
            pergunta_id: pergunta.id,
            alternativa_id: null
        }));

        indiceAtual = 0;
        resultadoAtual = null;
        salvamentoConcluido = false;

        nomePeriodo.textContent = periodoAtual;

        mostrarTela("questoes");
        renderizarQuestao();

    } catch (erro) {
        mostrarErro("erro-inicio", erro.message);

    } finally {
        botaoIniciar.disabled = false;
        botaoIniciar.textContent = "INICIAR QUIZ";
    }
}


// MOSTRAR QUESTÃO

function renderizarQuestao() {
    const pergunta = perguntas[indiceAtual];
    const respostaAtual = respostas[indiceAtual];

    contadorQuestoes.textContent =
        `Questão ${indiceAtual + 1} de ${perguntas.length}`;

    progressoQuestoes.style.width =
        `${((indiceAtual + 1) / perguntas.length) * 100}%`;

    dificuldadeQuestao.textContent = pergunta.dificuldade;
    enunciadoQuestao.textContent = pergunta.enunciado;

    alternativasQuestao.replaceChildren();

    const letras = ["A", "B", "C", "D"];

    pergunta.alternativas.forEach((alternativa, indice) => {
        const botao = criarElemento("button", "alternativa");
        botao.type = "button";

        const letra = criarElemento(
            "span",
            "letra-alternativa",
            letras[indice] || String(indice + 1)
        );

        const texto = criarElemento(
            "span",
            "texto-alternativa",
            alternativa.texto
        );

        botao.append(letra, texto);

        if (respostaAtual.alternativa_id === alternativa.id) {
            botao.classList.add("selecionada");
            botao.setAttribute("aria-pressed", "true");
        } else {
            botao.setAttribute("aria-pressed", "false");
        }

        botao.addEventListener("click", () => {
            selecionarAlternativa(alternativa.id);
        });

        alternativasQuestao.appendChild(botao);
    });

    // O botão VOLTAR permanece habilitado também na primeira questão.
    botaoAnterior.disabled = false;

    botaoProxima.disabled = respostaAtual.alternativa_id === null;

    botaoProxima.textContent =
        indiceAtual === perguntas.length - 1
            ? "FINALIZAR QUIZ"
            : "PRÓXIMA QUESTÃO";
}


// SELECIONAR ALTERNATIVA

function selecionarAlternativa(alternativaId) {
    respostas[indiceAtual].alternativa_id = alternativaId;

    alternativasQuestao.querySelectorAll(".alternativa").forEach(botao => {
        botao.classList.remove("selecionada");
        botao.setAttribute("aria-pressed", "false");
    });

    const pergunta = perguntas[indiceAtual];

    const botoes = alternativasQuestao.querySelectorAll(".alternativa");

    const indiceAlternativa = pergunta.alternativas.findIndex(
        alternativa => alternativa.id === alternativaId
    );

    if (indiceAlternativa >= 0) {
        botoes[indiceAlternativa].classList.add("selecionada");
        botoes[indiceAlternativa].setAttribute("aria-pressed", "true");
    }

    botaoProxima.disabled = false;
}


// NAVEGAÇÃO

botaoAnterior.addEventListener("click", () => {

    // Na primeira questão, retorna à tela inicial do Quiz.
    if (indiceAtual === 0) {
        limparErros();
        mostrarTela("inicio");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        return;
    }

    // A partir da segunda questão, volta normalmente uma questão.
    indiceAtual--;
    renderizarQuestao();
});


botaoProxima.addEventListener("click", async () => {
    if (respostas[indiceAtual].alternativa_id === null) {
        return;
    }

    if (indiceAtual < perguntas.length - 1) {
        indiceAtual++;
        renderizarQuestao();

    } else {
        await finalizarQuiz();
    }
});


// FINALIZAR E CORRIGIR

async function finalizarQuiz() {
    botaoProxima.disabled = true;
    botaoProxima.textContent = "CORRIGINDO...";

    try {
        resultadoAtual = await requisicao("/perguntas/corrigir", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                periodo: periodoAtual,
                respostas: respostas
            })
        });

        // O resultado é exibido imediatamente e permanece na tela.
        // O salvamento é uma etapa opcional e nunca altera a navegação.
        mostrarResultado(resultadoAtual);
        mostrarTela("resultado");

        if (sessionStorage.getItem("atlas_token")) {
            await salvarTentativa();
        }

    } catch (erro) {
        mostrarErro("erro-resposta", erro.message);
        botaoProxima.disabled = false;
        botaoProxima.textContent = "TENTAR NOVAMENTE";
    }
}


// EXIBIR RESULTADO

function mostrarResultado(resultado) {
    document.getElementById("pontuacao-resultado").textContent =
        `${resultado.pontuacao}%`;

    document.getElementById("acertos-resultado").textContent =
        `${resultado.acertos}/${resultado.total_perguntas}`;

    const mensagem = resultado.pontuacao === 100
        ? "Excelente! Você acertou todas as questões."
        : resultado.pontuacao >= 70
            ? "Muito bem! Você demonstrou um bom domínio do período."
            : resultado.pontuacao >= 50
                ? "Bom esforço! Continue estudando para aprofundar seus conhecimentos."
                : "Continue explorando a história. Cada nova tentativa é uma oportunidade de aprender.";

    document.getElementById("mensagem-resultado").textContent = mensagem;

    const revisao = document.getElementById("revisao-questoes");
    revisao.replaceChildren();

    resultado.resultados.forEach((item, indice) => {
        const cartao = criarElemento("article", "revisao-questao");

        const titulo = criarElemento(
            "h3",
            "",
            `${indice + 1}. ${item.enunciado}`
        );

        const status = criarElemento(
            "p",
            item.correta ? "status-correta" : "status-incorreta",
            item.correta ? "Resposta correta" : "Resposta incorreta"
        );

        const selecionada = criarElemento(
            "p",
            "",
            `Sua resposta: ${item.alternativa_selecionada || "Não respondida"}`
        );

        const correta = criarElemento(
            "p",
            "",
            `Resposta correta: ${item.alternativa_correta}`
        );

        const explicacao = criarElemento(
            "p",
            "",
            `Entenda: ${item.explicacao}`
        );

        cartao.append(
            titulo,
            status,
            selecionada,
            correta,
            explicacao
        );

        if (item.referencia) {
            cartao.appendChild(
                criarElemento("p", "", `Referência: ${item.referencia}`)
            );
        }

        revisao.appendChild(cartao);
    });

    prepararAreaConta();
}


// LOGIN NA TELA INICIAL DO QUIZ

botaoMostrarLoginInicio.addEventListener("click", async () => {
    const status = document.getElementById("status-login-inicio");
    const token = sessionStorage.getItem("atlas_token");

    status.textContent = "";

    if (token) {
        status.textContent = "Verificando sua sessão...";

        try {
            await requisicao("/usuarios/me", {
                headers: { "Authorization": `Bearer ${token}` }
            });

            status.textContent =
                "Você está conectado à sua conta. Os próximos resultados serão salvos automaticamente.";
            return;

        } catch (erro) {
            if (/credenciais|token|sessão/i.test(erro.message)) {
                sessionStorage.removeItem("atlas_token");
                status.textContent = "Sua sessão expirou. Entre novamente para salvar seus resultados.";
            } else {
                status.textContent =
                    "Não foi possível confirmar sua sessão. Verifique se a API está funcionando e tente novamente.";
                return;
            }
        }
    }

    formCadastroInicio.hidden = true;
    formLoginInicio.hidden = false;

    document.getElementById("status-cadastro-inicio").textContent = "";

    formLoginInicio.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});


document.getElementById("voltar-login-inicio").addEventListener("click", () => {
    formLoginInicio.hidden = true;

    document.getElementById("erro-login-inicio").textContent = "";
    document.getElementById("status-login-inicio").textContent = "";
});


formLoginInicio.addEventListener("submit", async evento => {
    evento.preventDefault();

    const erro = document.getElementById("erro-login-inicio");
    const status = document.getElementById("status-login-inicio");

    erro.textContent = "";
    status.textContent = "";

    const botao = formLoginInicio.querySelector('button[type="submit"]');

    botao.disabled = true;
    botao.textContent = "ENTRANDO...";

    try {
        const dados = await requisicao("/usuarios/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: document.getElementById("email-login-inicio").value,
                senha: document.getElementById("senha-login-inicio").value
            })
        });

        // Salva o token para autenticar o usuário no painel.
        sessionStorage.setItem("atlas_token", dados.access_token);

        status.textContent = "Login realizado com sucesso! Redirecionando...";

        // Abre a página de progresso do usuário.
        window.location.href = "usuario.html";

    } catch (erroLogin) {
        erro.textContent = erroLogin.message;

    } finally {
        botao.disabled = false;
        botao.textContent = "ENTRAR";
    }
});


// CADASTRO NA TELA INICIAL DO QUIZ

botaoMostrarCadastroInicio.addEventListener("click", async () => {
    const status = document.getElementById("status-cadastro-inicio");
    const token = sessionStorage.getItem("atlas_token");

    status.textContent = "";

    if (token) {
        status.textContent = "Verificando sua sessão...";

        try {
            await requisicao("/usuarios/me", {
                headers: { "Authorization": `Bearer ${token}` }
            });

            status.textContent =
                "Você está conectado à sua conta. Os próximos resultados serão salvos automaticamente.";
            return;

        } catch (erro) {
            if (/credenciais|token|sessão/i.test(erro.message)) {
                sessionStorage.removeItem("atlas_token");
                status.textContent = "Sua sessão expirou. Entre novamente ou crie uma nova conta.";
            } else {
                status.textContent =
                    "Não foi possível confirmar sua sessão. Verifique se a API está funcionando e tente novamente.";
                return;
            }
        }
    }

    formLoginInicio.hidden = true;
    formCadastroInicio.hidden = false;

    document.getElementById("status-login-inicio").textContent = "";

    formCadastroInicio.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});


document.getElementById("voltar-cadastro-inicio").addEventListener("click", () => {
    formCadastroInicio.hidden = true;

    document.getElementById("erro-cadastro-inicio").textContent = "";
    document.getElementById("status-cadastro-inicio").textContent = "";
});


formCadastroInicio.addEventListener("submit", async evento => {
    evento.preventDefault();

    const erro = document.getElementById("erro-cadastro-inicio");
    const status = document.getElementById("status-cadastro-inicio");

    erro.textContent = "";
    status.textContent = "";

    const botao = formCadastroInicio.querySelector('button[type="submit"]');

    botao.disabled = true;
    botao.textContent = "CRIANDO CONTA...";

    const nome = document.getElementById("nome-cadastro-inicio").value;
    const email = document.getElementById("email-cadastro-inicio").value;
    const senha = document.getElementById("senha-cadastro-inicio").value;

    try {
        await requisicao("/usuarios/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome,
                email,
                senha
            })
        });

        const dadosLogin = await requisicao("/usuarios/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                senha
            })
        });

        sessionStorage.setItem("atlas_token", dadosLogin.access_token);

        status.textContent = "Conta criada com sucesso! Redirecionando...";

        // Abre o painel após criar a conta e realizar o login.
        window.location.href = "usuario.html";

    } catch (erroCadastro) {
        erro.textContent = erroCadastro.message;

    } finally {
        botao.disabled = false;
        botao.textContent = "CRIAR CONTA";
    }
});


// LOGIN E CADASTRO OPCIONAIS NA TELA DE RESULTADO

document.getElementById("mostrar-login").addEventListener("click", () => {
    document.getElementById("convite-conta").hidden = true;
    formCadastro.hidden = true;
    formLogin.hidden = false;
});


document.getElementById("mostrar-cadastro").addEventListener("click", () => {
    document.getElementById("convite-conta").hidden = true;
    formLogin.hidden = true;
    formCadastro.hidden = false;
});


document.getElementById("voltar-login").addEventListener("click", voltarConvite);
document.getElementById("voltar-cadastro").addEventListener("click", voltarConvite);


function voltarConvite() {
    formLogin.hidden = true;
    formCadastro.hidden = true;
    document.getElementById("convite-conta").hidden = false;
    limparErros();
}


function prepararAreaConta() {
    const convite = document.getElementById("convite-conta");
    const linkMeuProgresso = document.getElementById("link-meu-progresso");
    const token = sessionStorage.getItem("atlas_token");

    formLogin.hidden = true;
    formCadastro.hidden = true;
    linkMeuProgresso.hidden = true;

    // Com uma sessão ativa, o salvamento é iniciado automaticamente ao concluir.
    // Se a API recusar o token ou o salvamento falhar, o convite reaparece.
    convite.hidden = Boolean(token);

    document.getElementById("status-salvamento").textContent = "";
}


// REALIZAR LOGIN NA TELA DE RESULTADO

formLogin.addEventListener("submit", async evento => {
    evento.preventDefault();

    limparErros();

    const botao = formLogin.querySelector('button[type="submit"]');

    botao.disabled = true;
    botao.textContent = "ENTRANDO...";

    try {
        const dados = await requisicao("/usuarios/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: document.getElementById("email-login").value,
                senha: document.getElementById("senha-login").value
            })
        });

        sessionStorage.setItem("atlas_token", dados.access_token);

        await salvarTentativa();

    } catch (erro) {
        mostrarErro("erro-login", erro.message);

    } finally {
        botao.disabled = false;
        botao.textContent = "ENTRAR E SALVAR RESULTADO";
    }
});


// CADASTRAR E ENTRAR NA TELA DE RESULTADO

formCadastro.addEventListener("submit", async evento => {
    evento.preventDefault();

    limparErros();

    const botao = formCadastro.querySelector('button[type="submit"]');

    botao.disabled = true;
    botao.textContent = "CRIANDO CONTA...";

    const nome = document.getElementById("nome-cadastro").value;
    const email = document.getElementById("email-cadastro").value;
    const senha = document.getElementById("senha-cadastro").value;

    try {
        await requisicao("/usuarios/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome,
                email,
                senha
            })
        });

        const dadosLogin = await requisicao("/usuarios/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                senha
            })
        });

        sessionStorage.setItem("atlas_token", dadosLogin.access_token);

        await salvarTentativa();

    } catch (erro) {
        mostrarErro("erro-cadastro", erro.message);

    } finally {
        botao.disabled = false;
        botao.textContent = "CADASTRAR E SALVAR RESULTADO";
    }
});


// SALVAR RESULTADO NA CONTA

async function salvarTentativa() {
    if (!resultadoAtual || salvamentoConcluido) {
        return;
    }

    const token = sessionStorage.getItem("atlas_token");

    if (!token) {
        return;
    }

    const status = document.getElementById("status-salvamento");

    status.textContent = "Salvando seu resultado...";

    try {
        await requisicao("/tentativas/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                periodo: periodoAtual,
                respostas: respostas
            })
        });

        salvamentoConcluido = true;

        formLogin.hidden = true;
        formCadastro.hidden = true;

        document.getElementById("convite-conta").hidden = true;
        document.getElementById("link-meu-progresso").hidden = false;

        status.textContent =
            "Seu resultado foi salvo! Seu progresso foi atualizado.";

    } catch (erro) {
        if (
            erro.message.toLowerCase().includes("token") ||
            erro.message.toLowerCase().includes("credencial")
        ) {
            sessionStorage.removeItem("atlas_token");
        }

        status.textContent =
            `Não foi possível salvar o resultado: ${erro.message}`;

        document.getElementById("link-meu-progresso").hidden = true;
        document.getElementById("convite-conta").hidden = false;
    }
}


// NOVO QUIZ

document.getElementById("novo-quiz").addEventListener("click", () => {
    periodoSelect.value = "";

    perguntas = [];
    respostas = [];
    resultadoAtual = null;
    indiceAtual = 0;
    salvamentoConcluido = false;

    limparErros();

    document.getElementById("status-salvamento").textContent = "";

    mostrarTela("inicio");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// ACESSO AO LOGIN A PARTIR DO MENU MEU PROGRESSO
const parametrosPagina = new URLSearchParams(window.location.search);

if (parametrosPagina.get("login") === "1") {
    const avisoLogin = document.getElementById("status-login-inicio");
    formCadastroInicio.hidden = true;
    formLoginInicio.hidden = false;
    avisoLogin.textContent = "Para acessar seu progresso, crie uma conta ou faça login.";
    avisoLogin.classList.add("aviso-login-progresso");

    formLoginInicio.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}
