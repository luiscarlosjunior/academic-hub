"""Conta de guardanapo: a demanda antes do desenho."""

clinicas, usuarios_por_clinica = 80, 150
acessos_por_usuario, chamadas_por_acesso = 2, 15
segundos_uteis = 12 * 3600
fator_pico = 6

req_dia = clinicas * usuarios_por_clinica * acessos_por_usuario * chamadas_por_acesso
media = req_dia / segundos_uteis
pico = media * fator_pico
print(f"requisições por dia: {req_dia:,}")
print(f"média: {media:.1f} req/s | pico: {pico:.0f} req/s")

# Lei de Little: ocupação = chegada x tempo de permanência
for nome, tempo_s in (("API a 80 ms", 0.080), ("API a 2 s (dependência lenta)", 2.0)):
    print(f"{nome:<32} requisições simultâneas no pico: {pico * tempo_s:.0f}")

linha_bytes = 600
eventos_ano = req_dia * 365
print(f"trilha de acesso em um ano: {eventos_ano * linha_bytes / 1e9:.0f} GB")
print(f"consultas marcadas em um ano: {clinicas * 40 * 300 * 1_000 / 1e9:.2f} GB")
