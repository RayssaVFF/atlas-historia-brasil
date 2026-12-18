from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    ForeignKey,
    DateTime,
    UniqueConstraint
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from backend.app.database import Base


class Progresso(Base):
    __tablename__ = "progressos"

    __table_args__ = (
        UniqueConstraint(
            "usuario_id",
            "periodo",
            name="uq_usuario_periodo"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    periodo = Column(String(100), nullable=False)

    total_tentativas = Column(Integer, default=0)

    total_questoes = Column(Integer, default=0)

    total_acertos = Column(Integer, default=0)

    aproveitamento = Column(Float, default=0.0)

    ultima_atualizacao = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    usuario = relationship(
        "Usuario",
        back_populates="progressos"
    )