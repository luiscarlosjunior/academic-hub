"""Política de confiança: o que cada comparação aceita."""
from fnmatch import fnmatchcase

NOME = "repo:clinica-exemplo/agenda:environment:producao"
COM_ID = "repo:clinica-exemplo@1001/agenda@2002:environment:producao"

pedidos = {
    "formato antigo": NOME,
    "formato com ids": COM_ID,
    "outra branch, sem ambiente": "repo:clinica-exemplo/agenda:ref:refs/heads/teste",
    "organização parecida": "repo:clinica-exemplo-falsa/agenda:environment:producao",
}
politicas = {
    "StringEquals, um valor": lambda s: s == NOME,
    "StringEquals, lista": lambda s: s in (NOME, COM_ID),
    "StringLike com curinga largo": lambda s: fnmatchcase(s, "repo:clinica-exemplo*"),
}
for politica, aceita in politicas.items():
    print(politica)
    for nome, sub in pedidos.items():
        print(f"   {'ACEITA' if aceita(sub) else 'recusa'}  {nome}")
