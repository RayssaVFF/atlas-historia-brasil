import hashlib
import secrets


def gerar_hash_senha(senha: str) -> str:
    salt = secrets.token_bytes(16)

    hash_senha = hashlib.scrypt(
        senha.encode("utf-8"),
        salt=salt,
        n=2**14,
        r=8,
        p=1
    )

    return (
        f"scrypt${salt.hex()}${hash_senha.hex()}"
    )


def verificar_senha(senha: str, senha_hash: str) -> bool:
    try:
        algoritmo, salt_hex, hash_original = senha_hash.split("$")

        if algoritmo != "scrypt":
            return False

        salt = bytes.fromhex(salt_hex)

        novo_hash = hashlib.scrypt(
            senha.encode("utf-8"),
            salt=salt,
            n=2**14,
            r=8,
            p=1
        )

        return secrets.compare_digest(
            novo_hash.hex(),
            hash_original
        )

    except (ValueError, TypeError):
        return False