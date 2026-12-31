"""Dois pacientes pedem o mesmo horário no mesmo instante. Três implementações."""
import os
import sqlite3
import tempfile
import threading

def roda(rotulo, reservar, indice_unico=False):
    with tempfile.TemporaryDirectory() as pasta:
        arq = os.path.join(pasta, "agenda.db")
        db = sqlite3.connect(arq)
        db.execute("CREATE TABLE reserva (id INTEGER PRIMARY KEY, sala INT, horario TEXT, paciente TEXT)")
        if indice_unico:
            db.execute("CREATE UNIQUE INDEX ux_sala_horario ON reserva (sala, horario)")
        db.commit()
        barreira, respostas = threading.Barrier(2), {}

        def cliente(nome):
            con = sqlite3.connect(arq, isolation_level=None, timeout=5)
            respostas[nome] = reservar(con, nome, barreira)
            con.close()

        linhas = [threading.Thread(target=cliente, args=(n,)) for n in ("Ana", "Beto")]
        [t.start() for t in linhas]
        [t.join() for t in linhas]
        total = db.execute("SELECT count(*) FROM reserva").fetchone()[0]
        db.close()
    print(f"{rotulo:<28} respostas={sorted(respostas.values())} reservas no banco={total}")

OCUPADA = "SELECT 1 FROM reserva WHERE sala = 1 AND horario = '10:00'"
GRAVA = "INSERT INTO reserva (sala, horario, paciente) VALUES (1, '10:00', ?)"

def ingenua(con, nome, barreira):
    ocupada = con.execute(OCUPADA).fetchone()
    barreira.wait()                      # os dois já olharam, ninguém gravou ainda
    if ocupada:
        return "ocupado"
    con.execute(GRAVA, (nome,))
    return "confirmado"

def com_trava(con, nome, barreira):
    barreira.wait()
    con.execute("BEGIN IMMEDIATE")       # quem chega depois espera aqui
    if con.execute(OCUPADA).fetchone():
        con.execute("ROLLBACK")
        return "ocupado"
    con.execute(GRAVA, (nome,))
    con.execute("COMMIT")
    return "confirmado"

def com_indice(con, nome, barreira):
    barreira.wait()
    try:
        con.execute(GRAVA, (nome,))
        return "confirmado"
    except sqlite3.IntegrityError:       # o banco recusou: a regra mora nele
        return "ocupado"

roda("olhar e depois gravar", ingenua)
roda("trava antes de olhar", com_trava)
roda("índice único", com_indice, indice_unico=True)
