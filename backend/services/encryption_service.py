from cryptography.fernet import Fernet
from dotenv import load_dotenv
import os

load_dotenv()

FERNET_KEY = os.getenv("FERNET_KEY")
if not FERNET_KEY:
    raise RuntimeError("FERNET_KEY not configured. Generate one with: python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\"")

fernet = Fernet(FERNET_KEY.encode())


def encrypt_dream(content: str) -> str:
    return fernet.encrypt(content.encode()).decode()


def decrypt_dream(encrypted: str) -> str:
    return fernet.decrypt(encrypted.encode()).decode()
