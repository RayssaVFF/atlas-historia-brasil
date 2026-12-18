from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from backend.app.database import Base


class Pergunta(Base):
    __tablename__ = "perguntas"

    id = Column(Integer, primary_key=True, index=True)

    enunciado = Column(Text, nullable=False)

    periodo = Column(String(100), nullable=False)

    dificuldade = Column(String(20), nullable=False)

    explicacao = Column(Text, nullable=False)

    referencia = Column(String(255), nullable=True)

    data_criacao = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    alternativas = relationship(
        "Alternativa",
        back_populates="pergunta"
    )
    respostas = relationship(
    "RespostaTentativa",
    back_populates="pergunta"
)
