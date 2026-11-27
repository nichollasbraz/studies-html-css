const paragrafo = document.getElementById("paragrafo");
const botao = document.getElementById("botaoEditar");

botao.addEventListener("click", function() {

    if (paragrafo.contentEditable === "true") {

        paragrafo.contentEditable = "false";
        botao.textContent = "Editar parágrafo";

    } else {

        paragrafo.contentEditable = "true";
        botao.textContent = "Salvar mudança";

    }

});
