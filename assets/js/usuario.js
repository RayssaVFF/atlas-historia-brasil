const API_URL = window.ATLAS_API_URL || "http://127.0.0.1:8000";
let carregamentoEmAndamento = false;

const nomeUsuario = document.getElementById("nome-usuario");
const emailUsuario = document.getElementById("email-usuario");

const totalTentativas = document.getElementById("total-tentativas");
const totalQuestoes = document.getElementById("total-questoes");
const totalAcertos = document.getElementById("total-acertos");
const aproveitamentoGeral = document.getElementById("aproveitamento-geral");

const listaProgresso = document.getElementById("lista-progresso");
const listaHistorico = document.getElementById("lista-historico");

const mensagemErro = document.getElementById("mensagem-erro");
const botaoSair = document.getElementById("botao-sair");

const PERIODOS = [
    "Povos Originários",
    "Brasil Colônia",
    "Brasil Império",
    "Primeira República",
    "Era Vargas",
    "Regime Militar",
    "Nova República"
];

async function requisicao(url, token) {
    const resposta = await fetch(`${API_URL}${url}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (resposta.status === 401 || resposta.status === 403) {
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.detail || "Não foi possível carregar os dados da conta."
        );
    }

    return dados;
}

function formatarData(data) {
    if (!data) {
        return "Data não disponível";
    }

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
        return "Data não disponível";
    }

    return dataConvertida.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatarPercentual(valor) {
    const numero = Number(valor) || 0;

    return `${numero.toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    })}%`;
}

function mostrarResumo(tentativas) {
    const quantidadeTentativas = tentativas.length;

    const questoesRespondidas = tentativas.reduce(
        (total, tentativa) => total + Number(tentativa.total_perguntas || 0),
        0
    );

    const quantidadeAcertos = tentativas.reduce(
        (total, tentativa) => total + Number(tentativa.acertos || 0),
        0
    );

    const aproveitamento = questoesRespondidas > 0
        ? (quantidadeAcertos / questoesRespondidas) * 100
        : 0;

    totalTentativas.textContent = quantidadeTentativas;
    totalQuestoes.textContent = questoesRespondidas;
    totalAcertos.textContent = quantidadeAcertos;
    aproveitamentoGeral.textContent = formatarPercentual(aproveitamento);
}

function mostrarProgresso(progressos) {
    listaProgresso.innerHTML = "";

    const periodosRegistrados = new Map(
        progressos.map(progresso => [progresso.periodo, progresso])
    );

    const periodosExtras = progressos
        .map(progresso => progresso.periodo)
        .filter(periodo => !PERIODOS.includes(periodo));

    const todosPeriodos = [...PERIODOS, ...periodosExtras];

    todosPeriodos.forEach(periodo => {
        const progresso = periodosRegistrados.get(periodo);

        const aproveitamento = progresso
            ? Math.max(0, Math.min(100, Number(progresso.aproveitamento) || 0))
            : 0;

        const tentativas = progresso
            ? Number(progresso.total_tentativas) || 0
            : 0;

        const questoes = progresso
            ? Number(progresso.total_questoes) || 0
            : 0;

        const acertos = progresso
            ? Number(progresso.total_acertos) || 0
            : 0;

        const item = document.createElement("article");
        item.className = "progresso-item";

        const cabecalho = document.createElement("div");
        cabecalho.className = "progresso-cabecalho";

        const nome = document.createElement("span");
        nome.className = "progresso-nome";
        nome.textContent = periodo;

        const percentual = document.createElement("span");
        percentual.className = "progresso-percentual";
        percentual.textContent = formatarPercentual(aproveitamento);

        cabecalho.append(nome, percentual);

        const trilho = document.createElement("div");
        trilho.className = "progresso-trilho";

        const preenchimento = document.createElement("div");
        preenchimento.className = "progresso-preenchimento";
        preenchimento.style.width = `${aproveitamento}%`;

        trilho.appendChild(preenchimento);

        const detalhes = document.createElement("p");
        detalhes.className = "progresso-detalhes";

        detalhes.textContent = tentativas > 0
            ? `${tentativas} quiz(es) realizado(s) · ${acertos} acerto(s) em ${questoes} questão(ões)`
            : "Nenhuma tentativa registrada neste período.";

        item.append(cabecalho, trilho, detalhes);

        listaProgresso.appendChild(item);
    });
}

function mostrarHistorico(tentativas) {
    listaHistorico.innerHTML = "";

    if (tentativas.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 4;
        celula.className = "mensagem-carregamento";
        celula.textContent = "Você ainda não realizou nenhum quiz.";

        linha.appendChild(celula);
        listaHistorico.appendChild(linha);

        return;
    }

    tentativas.forEach(tentativa => {
        const linha = document.createElement("tr");

        const aproveitamento = Number(tentativa.total_perguntas) > 0
            ? (Number(tentativa.acertos) / Number(tentativa.total_perguntas)) * 100
            : 0;

        const dados = [
            tentativa.periodo,
            formatarData(tentativa.data_realizacao),
            `${tentativa.acertos} de ${tentativa.total_perguntas}`,
            formatarPercentual(aproveitamento)
        ];

        dados.forEach((valor, indice) => {
            const celula = document.createElement("td");
            celula.textContent = valor;

            if (indice === 3) {
                celula.className = "nota-historico";
            }

            linha.appendChild(celula);
        });

        listaHistorico.appendChild(linha);
    });
}

async function carregarPainel() {
    if (carregamentoEmAndamento) {
        return;
    }

    const tokenAtual = sessionStorage.getItem("atlas_token");

    if (!tokenAtual) {
        window.location.replace("quiz.html?login=1");
        return;
    }

    carregamentoEmAndamento = true;
    mensagemErro.textContent = "";

    listaProgresso.innerHTML =
        '<p class="mensagem-carregamento">Atualizando seu progresso...</p>';
    listaHistorico.innerHTML =
        '<tr><td colspan="4" class="mensagem-carregamento">Atualizando seu histórico...</td></tr>';

    try {
        // A sessão e os três conjuntos de dados são consultados novamente
        // sempre que a página é aberta ou restaurada pelo navegador.
        const [usuario, progressos, tentativas] = await Promise.all([
            requisicao("/usuarios/me", tokenAtual),
            requisicao("/progresso/", tokenAtual),
            requisicao("/tentativas/", tokenAtual)
        ]);

        nomeUsuario.textContent = usuario.nome;
        emailUsuario.textContent = usuario.email;

        mostrarResumo(tentativas);
        mostrarProgresso(progressos);
        mostrarHistorico(tentativas);

    } catch (erro) {
        console.error("Erro ao carregar painel:", erro);

        if (erro.message.toLowerCase().includes("sessão expirada") ||
            erro.message.toLowerCase().includes("credenciais")) {
            sessionStorage.removeItem("atlas_token");
            window.location.replace("quiz.html?login=1");
            return;
        }

        mensagemErro.textContent =
            erro.message || "Não foi possível carregar seu painel. Verifique se a API está funcionando.";

    } finally {
        carregamentoEmAndamento = false;
    }
}

botaoSair.addEventListener("click", () => {
    sessionStorage.removeItem("atlas_token");
    window.location.href = "../index.html";
});

// Carrega os dados ao abrir a página. Se o navegador restaurar a página
// pelo histórico (bfcache), consulta novamente o banco antes de exibir.
carregarPainel();

window.addEventListener("pageshow", evento => {
    if (evento.persisted) {
        carregarPainel();
    }
});