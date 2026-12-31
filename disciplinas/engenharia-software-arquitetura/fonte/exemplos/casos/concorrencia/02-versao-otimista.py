"""Aprovar e cancelar ao mesmo tempo: a última gravação não pode vencer em silêncio."""
import sqlite3

def cenario(rotulo, sql):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE reserva (id INTEGER PRIMARY KEY, situacao TEXT, versao INT)")
    db.execute("INSERT INTO reserva VALUES (1, 'PENDENTE', 1)")
    # As duas telas leram a mesma versão antes de qualquer gravação
    versao_lida = db.execute("SELECT versao FROM reserva WHERE id = 1").fetchone()[0]
    print(rotulo)
    for quem, nova in (("paciente cancela", "CANCELADA"), ("gestor aprova", "APROVADA")):
        n = db.execute(sql, {"nova": nova, "v": versao_lida}).rowcount
        print(f"   {quem:<17} linhas alteradas={n} -> {'ok' if n else 'HTTP 409: recarregue a tela'}")
    print("   situação final:", db.execute("SELECT situacao FROM reserva").fetchone()[0])

cenario("sem versão", "UPDATE reserva SET situacao = :nova WHERE id = 1")
cenario("com versão", "UPDATE reserva SET situacao = :nova, versao = versao + 1 WHERE id = 1 AND versao = :v")
