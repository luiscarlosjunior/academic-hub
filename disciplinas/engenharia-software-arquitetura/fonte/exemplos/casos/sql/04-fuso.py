"""O mesmo dado em UTC gera dois relatórios diários diferentes."""
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE atendimento (id INTEGER PRIMARY KEY, inicio_utc TEXT)")
db.executemany("INSERT INTO atendimento (inicio_utc) VALUES (?)", [
    ("2030-05-10 11:00:00",),   # 08h em São Paulo, dia 10
    ("2030-05-10 23:30:00",),   # 20h30 em São Paulo, dia 10
    ("2030-05-11 00:30:00",),   # 21h30 em São Paulo, ainda dia 10
    ("2030-05-11 01:45:00",),   # 22h45 em São Paulo, ainda dia 10
    ("2030-05-11 12:00:00",),   # 09h em São Paulo, dia 11
])
print("por dia em UTC:  ", db.execute(
    "SELECT date(inicio_utc), count(*) FROM atendimento GROUP BY 1").fetchall())
print("por dia local:   ", db.execute(
    "SELECT date(inicio_utc, '-3 hours'), count(*) FROM atendimento GROUP BY 1").fetchall())
