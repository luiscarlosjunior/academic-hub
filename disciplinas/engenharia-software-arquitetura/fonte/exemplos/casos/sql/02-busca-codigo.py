"""Busca por código: zeros à esquerda e o resultado certo escondido na página 2."""
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE paciente (id INTEGER PRIMARY KEY, prontuario TEXT, nome TEXT)")
nomes = [f"Paciente {i:03d}" for i in range(1, 400)]
db.executemany("INSERT INTO paciente (prontuario, nome) VALUES (?, ?)",
               [(f"{i:06d}", n) for i, n in enumerate(nomes, start=1)])
# O paciente 7 tem um nome que fica no fim da ordem alfabética
db.execute("UPDATE paciente SET nome = 'Zilda' WHERE prontuario = '000007'")

def tenta(rotulo, sql, *args):
    achados = db.execute(sql, args).fetchall()
    posicao = next((i for i, (p, _) in enumerate(achados, 1) if p == "000007"), None)
    print(f"{rotulo:<32} {len(achados):>2} linha(s) | Zilda na posição: {posicao}")

digitado = "7"
tenta("igualdade exata", "SELECT prontuario, nome FROM paciente WHERE prontuario = ?", digitado)
tenta("contém, ordenado por nome",
      "SELECT prontuario, nome FROM paciente WHERE prontuario LIKE '%' || ? || '%' ORDER BY nome LIMIT 10", digitado)
tenta("contém, exato primeiro",
      """SELECT prontuario, nome FROM paciente WHERE prontuario LIKE '%' || ?1 || '%'
         ORDER BY ltrim(prontuario, '0') <> ltrim(?1, '0'), nome, id LIMIT 10""", digitado)
