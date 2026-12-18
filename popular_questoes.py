
from backend.app.database import SessionLocal

# Importação dos modelos
from backend.app.models.usuario import Usuario
from backend.app.models.pergunta import Pergunta
from backend.app.models.alternativa import Alternativa
from backend.app.models.tentativa import Tentativa
from backend.app.models.progresso import Progresso
from backend.app.models.resposta_tentativa import RespostaTentativa

# Importação das questões de cada período
from backend.questoes.povos_originarios import questoes as povos_originarios
from backend.questoes.brasil_colonia import questoes as brasil_colonia
from backend.questoes.brasil_imperio import questoes as brasil_imperio
from backend.questoes.primeira_republica import questoes as primeira_republica
from backend.questoes.era_vargas import questoes as era_vargas
from backend.questoes.regime_militar import questoes as regime_militar
from backend.questoes.nova_republica import questoes as nova_republica

# Reunião de todas as questões
questoes = (
    povos_originarios
    + brasil_colonia
    + brasil_imperio
    + primeira_republica
    + era_vargas
    + regime_militar
    + nova_republica
)

db = SessionLocal()

try:
    cadastradas = 0
    ignoradas = 0

    for item in questoes:
        existente = db.query(Pergunta).filter(
            Pergunta.enunciado == item["enunciado"]
        ).first()

        if existente:
            ignoradas += 1
            continue

        pergunta = Pergunta(
            enunciado=item["enunciado"],
            periodo=item["periodo"],
            dificuldade=item["dificuldade"],
            explicacao=item["explicacao"],
            referencia=item["referencia"]
        )

        for texto, correta in item["alternativas"]:
            pergunta.alternativas.append(
                Alternativa(
                    texto=texto,
                    correta=correta
                )
            )

        db.add(pergunta)
        cadastradas += 1

    db.commit()

    print(f"Total de questões analisadas: {len(questoes)}")
    print(f"Novas questões cadastradas: {cadastradas}")
    print(f"Questões já existentes ignoradas: {ignoradas}")
    print("Cadastro concluído!")

except Exception:
    db.rollback()
    raise

finally:
    db.close()
