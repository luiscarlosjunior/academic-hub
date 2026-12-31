"""Leitura de guias por câmera: o preço por página é igual, o número de páginas não."""

GUIAS_DIA = 200
CAMERA_LIGADA_H = 6
PRECO_POR_MIL = 1.50          # US$ por mil páginas; confira a tabela da sua região
LIDAS_POR_CODIGO = 0.80       # fração com código de barras lido no próprio aparelho

def custo_mes(paginas_dia):
    return paginas_dia * 30 / 1000 * PRECO_POR_MIL

cenarios = {
    "um quadro a cada 2 s, sempre": CAMERA_LIGADA_H * 3600 / 2,
    "um quadro a cada 10 s, sempre": CAMERA_LIGADA_H * 3600 / 10,
    "uma foto nítida por guia": GUIAS_DIA,
    "código de barras primeiro": GUIAS_DIA * (1 - LIDAS_POR_CODIGO),
}
for nome, paginas in cenarios.items():
    print(f"{nome:<30} {paginas:>6,.0f} páginas/dia  {paginas / GUIAS_DIA:>5.1f} por guia  US$ {custo_mes(paginas):>7.2f}/mês")
