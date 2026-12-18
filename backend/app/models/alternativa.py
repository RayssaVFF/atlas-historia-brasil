
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from backend.app.database import Base


class Alternativa(Base):
    __tablename__ = "alternativas"

    id = Column(Integer, primary_key=True, index=True)

    pergunta_id = Column(
        Integer,
        ForeignKey("perguntas.id"),
        nullable=False
    )

    texto = Column(String(500), nullable=False)

    correta = Column(Boolean, nullable=False, default=False)

    pergunta = relationship(
        "Pergunta",
        back_populates="alternativas"
    )

    respostas = relationship(
        "RespostaTentativa",
        back_populates="alternativa"
    )
