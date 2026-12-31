"""O serviço de e-mail para por 10 minutos. O que acontece com a memória e com o usuário?"""

CHEGADA, PARADA_S, ENVIO_S = 5, 600, 20     # mensagens/s, segundos parado, mensagens/s ao voltar

def simula(nome, limite):
    fila = pico = descartadas = 0
    for s in range(1200):
        for _ in range(CHEGADA):
            if limite is not None and fila >= limite:
                descartadas += 1             # recusa registrada, e não silenciosa
            else:
                fila += 1
        if s >= PARADA_S:
            fila = max(0, fila - ENVIO_S)
        pico = max(pico, fila)
    print(f"{nome:<22} pico na fila={pico:>5}  recusadas={descartadas:>4}  fila ao final={fila}")

simula("fila sem limite", None)
simula("fila limitada a 2.000", 2000)

print("envio dentro da requisição, com tempo limite de 100 s:")
print("   requisições presas ao mesmo tempo =", CHEGADA * 100)
print("envio dentro da requisição, com tempo limite de 2 s:")
print("   requisições presas ao mesmo tempo =", CHEGADA * 2)
