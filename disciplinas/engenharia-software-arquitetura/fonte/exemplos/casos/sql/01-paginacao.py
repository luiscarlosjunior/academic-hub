"""Paginação instável: três formas de percorrer 9 linhas, de 3 em 3."""
import sqlite3

def cria():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE consulta (id INTEGER PRIMARY KEY, criado_em TEXT, paciente TEXT)")
    # Uma importação em lote gravou seis linhas no mesmo segundo
    for i, nome in enumerate("Rui Eva Ana Gil Bia Leo".split(), start=1):
        db.execute("INSERT INTO consulta VALUES (?, '2030-03-01 08:00:00', ?)", (i, nome))
    for i, nome in enumerate("Ivo Noa Zeca".split(), start=7):
        db.execute("INSERT INTO consulta VALUES (?, ?, ?)", (i, f"2030-03-02 09:00:0{i}", nome))
    return db

def confere(rotulo, ids):
    faltam = sorted(set(range(1, 10)) - set(ids))
    repetidos = sorted({i for i in ids if ids.count(i) > 1})
    print(f"{rotulo:<34} lidos={ids} faltam={faltam} repetidos={repetidos}")

def por_offset(ordem, muda_plano=False):
    db, ids = cria(), []
    for pagina in range(3):
        if muda_plano and pagina == 2:   # alguém cria um índice entre uma página e outra
            db.execute("CREATE INDEX ix ON consulta (criado_em, paciente)")
        sql = f"SELECT id, criado_em, paciente FROM consulta ORDER BY {ordem} LIMIT 3 OFFSET ?"
        ids += [linha[0] for linha in db.execute(sql, (pagina * 3,))]
    return ids

def por_cursor(com_desempate):
    db, ids, ultimo = cria(), [], ("9999", 10**9)
    while True:
        if com_desempate:
            linhas = db.execute("""SELECT id, criado_em FROM consulta WHERE (criado_em, id) < (?, ?)
                                   ORDER BY criado_em DESC, id DESC LIMIT 3""", ultimo).fetchall()
        else:
            linhas = db.execute("""SELECT id, criado_em FROM consulta WHERE criado_em < ?
                                   ORDER BY criado_em DESC LIMIT 3""", ultimo[:1]).fetchall()
        if not linhas:
            return ids
        ids += [i for i, _ in linhas]
        ultimo = (linhas[-1][1], linhas[-1][0])

confere("OFFSET, ordem com empate", por_offset("criado_em DESC", muda_plano=True))
confere("OFFSET, desempate pelo id", por_offset("criado_em DESC, id DESC", muda_plano=True))
confere("Cursor sem desempate", por_cursor(False))
confere("Cursor com desempate", por_cursor(True))
