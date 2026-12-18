
from sqlalchemy import Column, Integer, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from backend.app.database import Base


class RespostaTentativa(Base):
    __tablename__ = "respostas_tentativa"

    id = Column(Integer, primary_key=True, index=True)

    tentativa_id = Column(
        Integer,
        ForeignKey("tentativas.id"),
        nullable=False
    )

    pergunta_id = Column(
        Integer,
        ForeignKey("perguntas.id"),
        nullable=False
    )

    alternativa_id = Column(
        Integer,
        ForeignKey("alternativas.id"),
        nullable=True
    )

    correta = Column(Boolean, nullable=False)

    data_resposta = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    tentativa = relationship(
        "Tentativa",
        back_populates="respostas"
    )

    pergunta = relationship(
        "Pergunta",
        back_populates="respostas"
    )

    alternativa = relationship(
        "Alternativa",
        back_populates="respostas"
    )
