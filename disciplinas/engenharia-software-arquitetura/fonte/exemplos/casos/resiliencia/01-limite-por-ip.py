"""Limite de tentativas atrás de uma CDN: qual endereço identifica o cliente?"""
from collections import Counter

LIMITE = 5
# (quem é, IP que conecta no servidor, cabeçalho X-Forwarded-For recebido)
# A CDN acrescenta o IP de quem se conectou a ela no FIM da lista.
trafego = [("pessoa %d" % i, "cdn-1", f"200.0.0.{i}") for i in range(1, 9)]
trafego += [("atacante", "cdn-1", f"10.0.0.{i}, 66.6.6.6") for i in range(1, 13)]   # inventa o começo

estrategias = {
    "IP da conexão": lambda peer, xff: peer,
    "primeiro do X-Forwarded-For": lambda peer, xff: xff.split(",")[0].strip(),
    "último do X-Forwarded-For": lambda peer, xff: xff.split(",")[-1].strip(),
}
for nome, chave in estrategias.items():
    contagem, bloqueios = Counter(), Counter()
    for quem, peer, xff in trafego:
        k = chave(peer, xff)
        contagem[k] += 1
        if contagem[k] > LIMITE:
            bloqueios["atacante" if quem == "atacante" else "pessoas"] += 1
    print(f"{nome:<29} pessoas barradas: {bloqueios['pessoas']}/8   tentativas do atacante barradas: {bloqueios['atacante']}/12")
