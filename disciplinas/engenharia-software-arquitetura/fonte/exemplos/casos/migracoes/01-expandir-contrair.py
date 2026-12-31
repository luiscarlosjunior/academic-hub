"""Trocar 'telefone' por 'contato' sem parar o sistema: quem funciona em cada fase?"""
import sqlite3

VERSOES = {
    "código v1": "INSERT INTO paciente (nome, telefone) VALUES ('x', '11')",
    "código v2": "INSERT INTO paciente (nome, telefone, contato) VALUES ('x', '11', '11')",
    "código v3": "INSERT INTO paciente (nome, contato) VALUES ('x', '11')",
}

def funciona(db, sql):
    db.execute("SAVEPOINT teste")
    try:
        db.execute(sql)
        return "ok  "
    except sqlite3.Error:
        return "ERRO"
    finally:
        db.execute("ROLLBACK TO teste")

def percorre(titulo, fases):
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE paciente (id INTEGER PRIMARY KEY, nome TEXT, telefone TEXT)")
    db.execute("INSERT INTO paciente (nome, telefone) VALUES ('Ana', '1199')")
    print(titulo)
    for fase, comandos in fases:
        for c in comandos:
            db.execute(c)
        print(f"   {fase:<26}", "  ".join(f"{v}: {funciona(db, s)}" for v, s in VERSOES.items()))

percorre("Renomear de uma vez", [
    ("antes", []),
    ("RENAME COLUMN", ["ALTER TABLE paciente RENAME COLUMN telefone TO contato"]),
])
percorre("Expandir e contrair", [
    ("antes", []),
    ("1 expandir", ["ALTER TABLE paciente ADD COLUMN contato TEXT"]),
    ("2 copiar dados antigos", ["UPDATE paciente SET contato = telefone WHERE contato IS NULL"]),
    ("3 contrair (só com v3)", ["ALTER TABLE paciente DROP COLUMN telefone"]),
])
