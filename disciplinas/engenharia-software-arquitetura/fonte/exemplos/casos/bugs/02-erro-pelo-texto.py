"""Escolher o código HTTP pelo texto da mensagem quebra com um acento ou uma tradução."""

def status_pelo_texto(msg):
    return 404 if "nao encontrado" in msg.lower() else 400

class NaoEncontrado(Exception):
    status = 404

for msg in ("Paciente nao encontrado", "Paciente não encontrado", "Patient not found"):
    print(f"{msg:<26} pelo texto={status_pelo_texto(msg)}  pelo tipo={NaoEncontrado(msg).status}")
