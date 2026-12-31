"""O plano de execução mostra o que cada forma de escrever a consulta custa."""
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE aviso (id INTEGER PRIMARY KEY, usuario_id INT, lido INT, criado_em TEXT, texto TEXT)")
db.executemany("INSERT INTO aviso (usuario_id, lido, criado_em, texto) VALUES (?, ?, ?, 'x')",
               [(i % 50, int(i % 20 != 0), f"2030-01-{i % 28 + 1:02d}") for i in range(20_000)])
db.execute("CREATE INDEX ix_nao_lidos ON aviso (usuario_id) WHERE lido = 0")
db.execute("CREATE INDEX ix_criado ON aviso (criado_em)")

def plano(rotulo, sql):
    passos = [l[3] for l in db.execute("EXPLAIN QUERY PLAN " + sql)]
    print(f"{rotulo}\n   {passos[0]}")

# Contador do sininho: a tela pede isto a cada 30 segundos
em_memoria = db.execute("SELECT * FROM aviso WHERE usuario_id = 10").fetchall()
print("contando na aplicação: linhas trafegadas =", len(em_memoria),
      "| não lidos =", sum(1 for l in em_memoria if l[2] == 0))
no_banco = db.execute("SELECT count(*) FROM aviso WHERE usuario_id = 10 AND lido = 0").fetchall()
print("contando no banco:     linhas trafegadas =", len(no_banco), "  | não lidos =", no_banco[0][0])
print()
plano("contador com índice parcial", "SELECT count(*) FROM aviso WHERE usuario_id = 10 AND lido = 0")
plano("função sobre a coluna", "SELECT id FROM aviso WHERE substr(criado_em, 1, 10) = '2030-01-05'")
plano("faixa sobre a coluna", "SELECT id FROM aviso WHERE criado_em >= '2030-01-05' AND criado_em < '2030-01-06'")
