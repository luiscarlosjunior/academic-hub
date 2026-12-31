"""Fila offline no aparelho: três reenvios e o que cada resposta significa."""

class Servidor:
    """1ª resposta é a página de erro da CDN, 2ª se perde depois de gravar, 3ª chega."""
    def __init__(self):
        self.efeitos, self.chaves, self.chamada = [], {}, 0

    def recebe(self, chave, acao):
        self.chamada += 1
        if self.chamada == 1:
            return 200, "text/html", "<html>app</html>"      # a API nem foi alcançada
        if chave is None or chave not in self.chaves:
            self.efeitos.append(acao)
            if chave:
                self.chaves[chave] = len(self.efeitos)
        if self.chamada == 2:
            raise TimeoutError                                # gravou, mas a resposta se perdeu
        return 200, "application/json", '{"ok": true}'

def reenvia(usa_chave, confere_tipo):
    srv = Servidor()
    for tentativa in range(1, 4):
        try:
            status, tipo, _ = srv.recebe("chk-17" if usa_chave else None, "check-in Ana")
        except TimeoutError:
            continue
        if status == 200 and (tipo == "application/json" or not confere_tipo):
            return srv.efeitos, tentativa, tipo
    return srv.efeitos, None, None

for rotulo, chave, tipo in (("ingênua", False, False), ("confere o tipo", False, True), ("confere e usa chave", True, True)):
    efeitos, tentativa, recebido = reenvia(chave, tipo)
    print(f"{rotulo:<20} encerrou na tentativa {tentativa} com {recebido:<16} efeitos gravados={len(efeitos)}")
