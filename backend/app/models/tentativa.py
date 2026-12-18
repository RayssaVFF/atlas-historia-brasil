from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from backend.app.database import Base


class Tentativa(Base):
    __tablename__ = "tentativas"

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    periodo = Column(String(100), nullable=False)

    pontuacao = Column(Float, nullable=False)

    total_perguntas = Column(Integer, nullable=False)

    acertos = Column(Integer, nullable=False)

    data_realizacao = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    usuario = relationship(
        "Usuario",
        back_populates="tentativas"

    )

    respostas = relationship(
    "RespostaTentativa",
    back_populates="tentativa"
)