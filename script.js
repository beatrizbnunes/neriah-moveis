document.addEventListener("DOMContentLoaded", () => {

    const movimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ==========================================
    // 1. EFEITO DE DIGITAÇÃO
    // ==========================================

    const titulo = document.querySelector(
        "#tituloHero .td-texto"
    );

    if (titulo && !movimentoReduzido) {

        const texto = titulo.textContent.trim();

        let indice = 0;

        titulo.textContent = "";
        titulo.classList.add("digitando");

        function digitar() {

            if (indice < texto.length) {

                titulo.textContent += texto.charAt(indice);

                indice++;

                setTimeout(digitar, 55);

            } else {

                titulo.classList.remove("digitando");

            }
        }

        setTimeout(digitar, 400);
    }


    // ==========================================
    // 2. CATÁLOGO DE TECIDOS
    // ==========================================

    const tecidos = [

        {
            nome: "Aurora-04",
            imagem: "Aurora-04.jpg",
            cor: "#c8b6a2"
        },

        {
            nome: "Aurora-05",
            imagem: "Aurora-05.jpg",
            cor: "#a69a89"
        },

        {
            nome: "Bell-01",
            imagem: "Bell-01.jpg",
            cor: "#e3d8c8"
        },

        {
            nome: "Bell-05",
            imagem: "Bell-05.jpg",
            cor: "#8d8176"
        },

        {
            nome: "Bell-06",
            imagem: "Bell-06.jpg",
            cor: "#66594f"
        },

        {
            nome: "Fact-10",
            imagem: "Fact-10.jpg",
            cor: "#777e79"
        },

        {
            nome: "K-22",
            imagem: "K-22.jpg",
            cor: "#b8a48b"
        },

        {
            nome: "K-44",
            imagem: "K-44.jpg",
            cor: "#a65b43"
        },

        {
            nome: "Lino-01",
            imagem: "Lino-01.jpg",
            cor: "#e5dfd2"
        },

        {
            nome: "Lino-03",
            imagem: "Lino-03.jpg",
            cor: "#b5a994"
        },

        {
            nome: "Lino-013",
            imagem: "Lino-013.jpg",
            cor: "#8a8072"
        }

    ];


    const foto = document.getElementById("neriahFotoBase");

    const nomeCor = document.getElementById("nomeCor");

    const codigoCor = document.getElementById("codigoCor");

    const contadorCor = document.getElementById("contadorCor");

    const miniaturas = document.getElementById(
        "catalogoMiniaturas"
    );

    const anterior = document.getElementById("corAnterior");

    const proxima = document.getElementById("corProxima");

    const catalogo = document.getElementById("catalogoLivro");


    if (foto && miniaturas) {

        const base = foto.parentElement;

        let tecidoAtual = 0;

        let requisicao = 0;

        const botoes = [];


        // CRIAR MINIATURAS

        tecidos.forEach((tecido, indice) => {

            const botao = document.createElement("button");

            botao.type = "button";

            botao.className = "neriah-miniatura";

            botao.style.backgroundColor = tecido.cor;

            botao.setAttribute(
                "aria-label",
                `Selecionar tecido ${tecido.nome}`
            );


            const imagem = new Image();

            imagem.alt = "";

            imagem.onload = () => {

                botao.appendChild(imagem);

            };

            imagem.src = tecido.imagem;


            botao.addEventListener("click", () => {

                mostrarTecido(indice);

            });


            miniaturas.appendChild(botao);

            botoes.push(botao);

        });


        // ATUALIZAR TECIDO PRINCIPAL

        function mostrarTecido(indice) {

            tecidoAtual = (
                (indice % tecidos.length) + tecidos.length
            ) % tecidos.length;


            const tecido = tecidos[tecidoAtual];

            const pedidoAtual = ++requisicao;


            // EXIBE A COR PROVISÓRIA

            base.style.backgroundColor = tecido.cor;

            foto.hidden = true;


            nomeCor.textContent = tecido.nome;

            codigoCor.textContent = tecido.nome;


            const atual = String(
                tecidoAtual + 1
            ).padStart(2, "0");

            contadorCor.textContent =
                `${atual} de ${tecidos.length}`;


            // ATUALIZA A MINIATURA SELECIONADA

            botoes.forEach((botao, i) => {

                const ativo = i === tecidoAtual;

                botao.classList.toggle("ativa", ativo);

                botao.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });


            // UTILIZA A FOTO SE ESTIVER DISPONÍVEL

            const imagem = new Image();

            imagem.onload = () => {

                if (pedidoAtual !== requisicao) return;

                foto.src = imagem.src;

                foto.alt = `Tecido ${tecido.nome}`;

                foto.hidden = false;

            };

            imagem.src = tecido.imagem;

        }


        // SETAS

        anterior.addEventListener("click", () => {

            mostrarTecido(tecidoAtual - 1);

        });


        proxima.addEventListener("click", () => {

            mostrarTecido(tecidoAtual + 1);

        });


        // CONTROLE PELO TECLADO

        catalogo.addEventListener("keydown", evento => {

            if (evento.key === "ArrowLeft") {

                evento.preventDefault();

                mostrarTecido(tecidoAtual - 1);

            }

            if (evento.key === "ArrowRight") {

                evento.preventDefault();

                mostrarTecido(tecidoAtual + 1);

            }

        });


        // PRIMEIRA COR

        mostrarTecido(0);

    }


    // ==========================================
    // 3. AMPLIAÇÃO DAS FOTOS
    // ==========================================

    const visor = document.createElement("dialog");

    visor.className = "visor";

    visor.setAttribute(
        "aria-label",
        "Galeria ampliada"
    );


    visor.innerHTML = `
        <button class="visor-fechar"
                aria-label="Fechar">
            ×
        </button>

        <button class="visor-ant"
                aria-label="Foto anterior">
            ‹
        </button>

        <img alt="">

        <button class="visor-prox"
                aria-label="Próxima foto">
            ›
        </button>

        <p aria-live="polite"></p>
    `;


    document.body.appendChild(visor);


    const fotoAmpliada = visor.querySelector("img");

    const legenda = visor.querySelector("p");

    const fechar = visor.querySelector(".visor-fechar");

    const fotoAnterior = visor.querySelector(".visor-ant");

    const fotoProxima = visor.querySelector(".visor-prox");


    let fotos = [];

    let fotoAtual = 0;

    let ultimoFoco = null;


    function exibirFoto(indice) {

        if (fotos.length === 0) return;

        fotoAtual = (
            (indice % fotos.length) + fotos.length
        ) % fotos.length;


        const imagem = fotos[fotoAtual];

        fotoAmpliada.src = imagem.src;

        fotoAmpliada.alt = imagem.alt;


        legenda.textContent =
            `${imagem.alt} — ${fotoAtual + 1} / ${fotos.length}`;

    }


    // TRANSFORMA AS FOTOS EM BOTÕES

    document.querySelectorAll(
        ".galeria .card img"
    ).forEach(imagem => {

        const botao = document.createElement("button");

        botao.type = "button";

        botao.className = "foto-produto";

        botao.setAttribute(
            "aria-label",
            `Ampliar ${imagem.alt}`
        );


        imagem.before(botao);

        botao.appendChild(imagem);


        // IMAGEM AINDA NÃO DISPONÍVEL

        function imagemIndisponivel() {

            botao.disabled = true;

            const aviso = document.createElement("span");

            aviso.className = "foto-pendente";

            aviso.textContent = "Foto em breve";

            botao.replaceChildren(aviso);

        }


        imagem.addEventListener(
            "error",
            imagemIndisponivel,
            { once: true }
        );


        if (imagem.complete && !imagem.naturalWidth) {

            imagemIndisponivel();

        }


        botao.addEventListener("click", () => {

            if (!imagem.naturalWidth) return;


            fotos = Array.from(
                document.querySelectorAll(
                    ".galeria .foto-produto img"
                )
            ).filter(img => img.naturalWidth > 0);


            ultimoFoco = botao;


            exibirFoto(fotos.indexOf(imagem));

            visor.showModal();

        });

    });


    // CONTROLES DO VISOR

    fechar.addEventListener("click", () => {

        visor.close();

    });


    fotoAnterior.addEventListener("click", () => {

        exibirFoto(fotoAtual - 1);

    });


    fotoProxima.addEventListener("click", () => {

        exibirFoto(fotoAtual + 1);

    });


    visor.addEventListener("keydown", evento => {

        if (evento.key === "ArrowLeft") {

            exibirFoto(fotoAtual - 1);

        }

        if (evento.key === "ArrowRight") {

            exibirFoto(fotoAtual + 1);

        }

    });


    visor.addEventListener("click", evento => {

        if (evento.target === visor) {

            const area = visor.getBoundingClientRect();

            if (
                evento.clientX < area.left ||
                evento.clientX > area.right ||
                evento.clientY < area.top ||
                evento.clientY > area.bottom
            ) {

                visor.close();

            }

        }

    });


    visor.addEventListener("close", () => {

        if (ultimoFoco) {

            ultimoFoco.focus();

        }

    });


    // ==========================================
    // 4. ANIMAÇÃO AO ROLAR A PÁGINA
    // ==========================================

    const elementosScroll = document.querySelectorAll(`
        .titulo,
        #sobre p,
        .card,
        .galeria-rodape,
        .catalogo-descricao,
        .neriah-palco,
        .neriah-detalhes,
        .neriah-miniaturas,
        .catalogo-aviso,
        .info-card,
        .footer-container
    `);

    if ("IntersectionObserver" in window && !movimentoReduzido) {

        const observadorScroll = new IntersectionObserver(
            entradas => {

                entradas.forEach(entrada => {

                    if (entrada.isIntersecting) {

                        entrada.target.classList.add("visivel");

                        observadorScroll.unobserve(entrada.target);

                    }

                });

            },
            {
                threshold: 0.05
            }
        );

        elementosScroll.forEach(elemento => {

            elemento.classList.add("revelar");

            observadorScroll.observe(elemento);

        });

        document.querySelectorAll(".galeria").forEach(galeria => {

            galeria.querySelectorAll(".card").forEach((card, indice) => {

                card.style.setProperty(
                    "--atraso",
                    `${(indice % 4) * 120}ms`
                );

            });

        });

    }

});