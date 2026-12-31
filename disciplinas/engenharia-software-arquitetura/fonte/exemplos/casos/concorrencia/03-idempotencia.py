"""A resposta se perdeu na rede e o aplicativo reenviou. A cobrança sai uma vez só."""
import json
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("""
CREATE TABLE cobranca (id INTEGER PRIMARY KEY, paciente TEXT, centavos INT);
CREATE TABLE idempotencia (chave TEXT PRIMARY KEY, pedido TEXT NOT NULL, resposta TEXT NOT NULL);
""")

def cobrar(chave, pedido):
    corpo = json.dumps(pedido, sort_keys=True)
    db.execute("BEGIN IMMEDIATE")
    try:
        antiga = db.execute("SELECT pedido, resposta FROM idempotencia WHERE chave = ?", (chave,)).fetchone()
        if antiga:
            # mesma chave com outro conteúdo é erro de quem chamou
            resposta = (200, json.loads(antiga[1])) if antiga[0] == corpo else (422, "chave usada em outro pedido")
        else:
            cur = db.execute("INSERT INTO cobranca (paciente, centavos) VALUES (:paciente, :centavos)", pedido)
            resposta = (201, {"cobranca": cur.lastrowid})
            db.execute("INSERT INTO idempotencia VALUES (?, ?, ?)", (chave, corpo, json.dumps(resposta[1])))
        db.execute("COMMIT")      # efeito e registro da chave: ou os dois, ou nenhum
        return resposta
    except Exception:
        db.execute("ROLLBACK")
        raise

print("1º envio:          ", cobrar("k-81", {"paciente": "Ana", "centavos": 12000}))
print("reenvio:           ", cobrar("k-81", {"paciente": "Ana", "centavos": 12000}))
print("chave reaproveitada:", cobrar("k-81", {"paciente": "Ana", "centavos": 99900}))
print("cobranças no banco:", db.execute("SELECT count(*) FROM cobranca").fetchone()[0])
