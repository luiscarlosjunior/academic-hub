"""Triagem por recurso: o mesmo sintoma (lentidão) com três causas diferentes."""

REGRAS = [  # (hipótese, condição, próximo passo) - a primeira que casar vence
    ("reinício em laço", lambda m: m["reinicios"] >= 3, "ler o log da PRIMEIRA subida que falhou"),
    ("disco cheio", lambda m: m["disco_pct"] >= 95, "du -xh / | sort -h | tail; docker system df"),
    ("falta de memória (swap)", lambda m: m["cpu_pct"] < 20 and m["leituras_s"] > 200 and m["mem_livre_mb"] < 100,
     "medir o pico de memória do processo; CPU maior não ajuda"),
    ("laço ou trava no código", lambda m: m["cpu_pct"] > 90 and m["leituras_s"] < 20,
     "capturar a pilha do processo; repetir com 1 worker"),
    ("CPU insuficiente", lambda m: m["cpu_pct"] > 90, "perfil de CPU e carga por requisição"),
]

casos = {
    "máquina de build lenta": dict(cpu_pct=6, leituras_s=350, mem_livre_mb=40, disco_pct=60, reinicios=0),
    "testes parados há 5 h": dict(cpu_pct=100, leituras_s=2, mem_livre_mb=900, disco_pct=60, reinicios=0),
    "pico às 18h30": dict(cpu_pct=100, leituras_s=60, mem_livre_mb=300, disco_pct=70, reinicios=9),
    "publicação falha no pull": dict(cpu_pct=30, leituras_s=90, mem_livre_mb=300, disco_pct=99, reinicios=0),
}
for nome, m in casos.items():
    hipotese, _, passo = next(r for r in REGRAS if r[1](m))
    print(f"{nome:<25} CPU={m['cpu_pct']:>3}% leituras/s={m['leituras_s']:>3} -> {hipotese}\n{'':<25} próximo passo: {passo}")
