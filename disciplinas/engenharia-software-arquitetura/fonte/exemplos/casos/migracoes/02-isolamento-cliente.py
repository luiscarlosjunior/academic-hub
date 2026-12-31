"""Um banco, várias clínicas. A chave estrangeira simples deixa cruzar os dados."""
import sqlite3

def tenta(db, rotulo, sql, args=()):
    try:
        cur = db.execute(sql, args)
        if sql.startswith("SELECT"):
            print(f"   {rotulo}: {cur.fetchall() or 'nada encontrado -> HTTP 404'}")
        else:
            print(f"   {rotulo}: aceito")
    except sqlite3.IntegrityError as e:
        print(f"   {rotulo}: recusado pelo banco ({e})")

def cenario(titulo, ddl):
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript(ddl)
    db.execute("INSERT INTO paciente (id, clinica_id, nome) VALUES (1, 100, 'Ana'), (2, 200, 'Beto')")
    print(titulo)
    # A clínica 100 tenta marcar consulta para um paciente da clínica 200
    tenta(db, "consulta cruzada", "INSERT INTO consulta (clinica_id, paciente_id) VALUES (100, 2)")
    tenta(db, "consulta correta", "INSERT INTO consulta (clinica_id, paciente_id) VALUES (100, 1)")
    return db

cenario("FK simples", """
CREATE TABLE paciente (id INTEGER PRIMARY KEY, clinica_id INT NOT NULL, nome TEXT);
CREATE TABLE consulta (id INTEGER PRIMARY KEY, clinica_id INT NOT NULL, paciente_id INT REFERENCES paciente (id));
""")
db = cenario("FK composta com a clínica", """
CREATE TABLE paciente (id INTEGER PRIMARY KEY, clinica_id INT NOT NULL, nome TEXT, UNIQUE (clinica_id, id));
CREATE TABLE consulta (id INTEGER PRIMARY KEY, clinica_id INT NOT NULL, paciente_id INT,
                       FOREIGN KEY (clinica_id, paciente_id) REFERENCES paciente (clinica_id, id));
""")

print("Leitura pela URL /pacientes/2, usuário da clínica 100")
tenta(db, "só pelo id", "SELECT nome FROM paciente WHERE id = 2")
tenta(db, "id + clínica do token", "SELECT nome FROM paciente WHERE id = 2 AND clinica_id = 100")
