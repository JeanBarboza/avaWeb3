const url = 'http://localhost:3000/api/movimentacoes'
const formulario = document.getElementById('formulario')
const campos = document.getElementById('campos')
const lista = document.getElementById('lista')
const mensagem = document.getElementById('mensagem')
const campoId = document.getElementById('id')
const campoProduto = document.getElementById('produto')
const campoTipo = document.getElementById('tipo')
const campoQuantidade = document.getElementById('quantidade')
const campoResponsavel = document.getElementById('responsavel')
const salvar = document.getElementById('salvar')
const cancelar = document.getElementById('cancelar')
const titulo = document.getElementById('titulo-formulario')

function limparFormulario() {
    formulario.reset()
    campoId.readOnly = false
    titulo.textContent = 'Nova movimentação'
    salvar.textContent = 'Cadastrar'
    cancelar.hidden = true
}

async function buscarMovimentacoes() {
    try {
        const response = await fetch(url)

        if (!response.ok) {
            lista.textContent = 'A lista não carregou. Clique em Atualizar lista para tentar de novo.'
            return
        }

        const { movimentacoes } = await response.json()

        if (movimentacoes.length === 0) {
            lista.textContent = 'Ainda não há movimentações.'
            return
        }

        lista.textContent = ''

        for (const movimentacao of movimentacoes) {
            const item = document.createElement('div')
            item.className = 'movimentacao'

            const produto = document.createElement('h3')
            produto.textContent = movimentacao.produto
            const id = document.createElement('p')
            id.textContent = 'ID: ' + movimentacao.id
            const responsavel = document.createElement('p')
            responsavel.textContent = 'Responsável: ' + movimentacao.responsavel

            const identificacao = document.createElement('div')
            identificacao.className = 'identificacao'
            identificacao.append(produto, id, responsavel)

            const tipo = document.createElement('span')
            const entrada = movimentacao.tipo === 'E'
            tipo.textContent = entrada ? 'Entrada' : 'Saída'

            const quantidade = document.createElement('strong')
            quantidade.textContent = (entrada ? '+' : '−') + movimentacao.quantidade

            const movimento = document.createElement('div')
            movimento.className = 'quantidade'
            movimento.append(tipo, quantidade)

            const alterar = document.createElement('button')
            alterar.textContent = 'Alterar'
            alterar.addEventListener('click', () => editarMovimentacao(movimentacao.id))

            const excluir = document.createElement('button')
            excluir.textContent = 'Excluir'
            excluir.className = 'excluir'
            excluir.addEventListener('click', () => excluirMovimentacao(movimentacao.id))

            const acoes = document.createElement('div')
            acoes.className = 'acoes'
            acoes.append(alterar, excluir)

            item.append(identificacao, movimento, acoes)
            lista.appendChild(item)
        }
    } catch (erro) {
        lista.textContent = ''
    }
}

async function editarMovimentacao(id) {
    if (campos.disabled) {
        return
    }

    campos.disabled = true
    mensagem.textContent = 'Carregando movimentação...'

    try {
        const response = await fetch(url + '/' + encodeURIComponent(id))
        const data = await response.json()

        if (!response.ok) {
            mensagem.textContent = data.message
            return
        }

        const movimentacao = data.movimentacao
        campoId.value = movimentacao.id
        campoProduto.value = movimentacao.produto
        campoTipo.value = movimentacao.tipo
        campoQuantidade.value = movimentacao.quantidade
        campoResponsavel.value = movimentacao.responsavel
        campoId.readOnly = true
        titulo.textContent = 'Alterar movimentação'
        salvar.textContent = 'Salvar alteração'
        cancelar.hidden = false
        mensagem.textContent = ''
    } catch (erro) {
        mensagem.textContent = 'A movimentação não abriu. Tente de novo.'
        return
    } finally {
        campos.disabled = false
    }

    campoProduto.focus()
}

async function excluirMovimentacao(id) {
    if (campos.disabled || !confirm('Excluir a movimentação ' + id + '?')) {
        return
    }

    try {
        const response = await fetch(url + '/' + encodeURIComponent(id), {
            method: 'DELETE'
        })
        const data = await response.json()
        mensagem.textContent = data.message

        if (response.ok) {
            if (campoId.readOnly && campoId.value === id) {
                limparFormulario()
            }
            buscarMovimentacoes()
        }
    } catch (erro) {
        mensagem.textContent = 'Não deu para confirmar a exclusão. Atualize a lista e confira.'
    }
}

formulario.addEventListener('submit', async (event) => {
    event.preventDefault()

    const id = campoId.value.trim()
    const produto = campoProduto.value.trim()
    const tipo = campoTipo.value
    const quantidade = Number(campoQuantidade.value)
    const responsavel = campoResponsavel.value.trim()
    let endereco = url
    let metodo = 'POST'

    if (campoId.readOnly) {
        endereco = url + '/' + encodeURIComponent(id)
        metodo = 'PUT'
    }

    campos.disabled = true
    mensagem.textContent = 'Salvando...'

    try {
        const response = await fetch(endereco, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, produto, tipo, quantidade, responsavel })
        })

        const data = await response.json()
        mensagem.textContent = data.message

        if (response.ok) {
            limparFormulario()
            buscarMovimentacoes()
        }
    } catch (erro) {
        mensagem.textContent = 'Não deu para confirmar o envio. Atualize a lista e confira.'
    } finally {
        campos.disabled = false
    }
})

document.getElementById('buscar').addEventListener('click', buscarMovimentacoes)
cancelar.addEventListener('click', () => {
    limparFormulario()
    mensagem.textContent = ''
    campoId.focus()
})
buscarMovimentacoes()
