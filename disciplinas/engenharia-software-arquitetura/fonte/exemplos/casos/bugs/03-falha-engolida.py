"""Uma chave no SQL, um formatador no caminho e um except que esconde tudo."""
import sqlite3

DDL = "CREATE TABLE preferencia (id INTEGER PRIMARY KEY, dados TEXT DEFAULT '{}')"

def executa(db, sql, *args):
    db.execute(sql.format(*args))          # a biblioteca trata {} como marcador de parâmetro

def prepara(db, falha_alto):
    try:
        executa(db, DDL)
    except Exception as e:
        if falha_alto:
            raise RuntimeError("esquema não aplicado, a aplicação não vai subir") from e
        print("   aviso no log:", type(e).__name__, "-", e)

for falha_alto in (False, True):
    db = sqlite3.connect(":memory:")
    print("falha alto na subida" if falha_alto else "except que só avisa")
    try:
        prepara(db, falha_alto)
        print("   aplicação no ar")
        db.execute("SELECT * FROM preferencia")
    except sqlite3.OperationalError as e:
        print("   horas depois, na tela do usuário:", e)
    except RuntimeError as e:
        print("   na publicação:", e)
        print("   causa:", repr(e.__cause__))
