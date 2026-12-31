"""Teste instável: ele passa sozinho e falha conforme a ordem e o número de processos."""
from itertools import permutations

def roda(ordem, isolado):
    estado, falhas = {"idioma": "pt"}, []
    for teste in ordem:
        if isolado:
            estado = {"idioma": "pt"}
        if teste == "troca_idioma":
            estado["idioma"] = "en"            # não desfaz o que mudou
        elif teste == "mostra_saudacao" and estado["idioma"] != "pt":
            falhas.append(teste)
    return falhas

testes = ("troca_idioma", "mostra_saudacao", "calcula_total")
ordens = list(permutations(testes))
print("sozinho:", roda(("mostra_saudacao",), False) or "passa")
for isolado in (False, True):
    ruins = [o for o in ordens if roda(o, isolado)]
    print(f"{'isolando' if isolado else 'compartilhando'} estado: {len(ruins)} de {len(ordens)} ordens falham")
print("menor sequência que reproduz:", ("troca_idioma", "mostra_saudacao"), "->", roda(testes[:2], False))
