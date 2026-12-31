"""Quantas publicações cabem em um disco que ninguém limpa? (valores ilustrativos, em GB)"""

DISCO, SISTEMA, IMAGEM, COMPACTADA = 8.0, 3.2, 0.9, 0.35

def publica(limpa_antes):
    guardadas = 1                         # a imagem em uso
    for n in range(1, 31):
        if limpa_antes:
            guardadas = 1                 # sobra só a que está rodando
        # durante o pull convivem: imagens guardadas + camadas compactadas + nova extraída
        pico = SISTEMA + guardadas * IMAGEM + COMPACTADA + IMAGEM
        if pico > DISCO:
            return f"falha na publicação {n}: pico de {pico:.2f} GB em um disco de {DISCO:.0f} GB"
        guardadas += 1
    return f"30 publicações sem falha, pico de {pico:.2f} GB"

print("sem limpeza:       ", publica(False))
print("limpeza antes do pull:", publica(True))
