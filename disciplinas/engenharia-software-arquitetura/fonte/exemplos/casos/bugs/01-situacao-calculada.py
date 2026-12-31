"""ATRASADO não existe no banco: é um rótulo calculado na resposta."""

def resposta_da_api(pedido):
    atrasado = pedido["situacao"] == "PENDENTE" and pedido["dias"] > 7
    return {**pedido, "situacao": "ATRASADO" if atrasado else pedido["situacao"]}

def botao_com_defeito(p):
    return p["situacao"] == "PENDENTE"

def botao_corrigido(p):
    return p["situacao"] in {"PENDENTE", "ATRASADO"}      # estados em que ainda há o que fazer

pedidos = [{"id": 1, "situacao": "PENDENTE", "dias": 2},
           {"id": 2, "situacao": "PENDENTE", "dias": 9},
           {"id": 3, "situacao": "RETIRADO", "dias": 9}]
for p in map(resposta_da_api, pedidos):
    print(f"exame {p['id']} {p['situacao']:<9} botão Entregar: antes={botao_com_defeito(p)!s:<5} depois={botao_corrigido(p)}")
