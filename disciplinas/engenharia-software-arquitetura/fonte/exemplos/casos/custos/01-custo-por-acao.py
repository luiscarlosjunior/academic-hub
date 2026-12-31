"""Quanto custa salvar UMA consulta, conforme a clínica cresce?

Modelo simplificado de leitura do DynamoDB: 0,5 unidade a cada 4 KB, arredondando
para cima por operação, com consistência eventual. O filtro age depois da leitura.
"""
from math import ceil

ITEM_KB = 1.0          # tamanho de uma consulta
ANOTACOES = 3          # itens filhos por consulta, na mesma partição

def leitura(kb):
    return 0.5 * max(1, ceil(kb / 4))

def recarrega_tudo(n):
    """Salva e recarrega a lista: 1 Query da lista + 1 Query de detalhe por linha (N+1)."""
    return 1 + n, leitura(n * ITEM_KB) + n * leitura((1 + ANOTACOES) * ITEM_KB)

def filtra_depois(n):
    """Uma Query só, mas lê consultas E anotações para depois jogar as anotações fora."""
    return 1, leitura(n * (1 + ANOTACOES) * ITEM_KB)

def so_o_que_mudou(n):
    return 1, leitura(ITEM_KB)

print(f"{'consultas':>9} | {'recarrega tudo':>20} | {'filtro após leitura':>20} | {'só o que mudou':>16}")
for n in (10, 100, 1000):
    celulas = [f"{p} ped. {u:,.1f} un." for p, u in (f(n) for f in (recarrega_tudo, filtra_depois, so_o_que_mudou))]
    print(f"{n:>9} | {celulas[0]:>20} | {celulas[1]:>20} | {celulas[2]:>16}")
