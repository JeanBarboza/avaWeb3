import express from 'express'
import cors from 'cors'
import bancoDeDados from './repository/index.js'

const app = express()
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500']
}))
app.use(express.json())

function lerMovimentacao(body) {
    const { produto, tipo, quantidade, responsavel } = body

    if (typeof produto !== 'string' || !produto.trim() ||
        typeof responsavel !== 'string' || !responsavel.trim() ||
        (tipo !== 'E' && tipo !== 'S') ||
        !Number.isInteger(quantidade) || quantidade <= 0) {
        return null
    }

    return {
        produto: produto.trim(),
        tipo,
        quantidade,
        responsavel: responsavel.trim()
    }
}

function buscarMovimentacao(id) {
    return bancoDeDados.find(movimentacao => movimentacao.id === id)
}

app.get('/api/movimentacoes', (req, res) => {
    res.send({ movimentacoes: bancoDeDados })
})

app.get('/api/movimentacoes/:id', (req, res) => {
    const movimentacao = buscarMovimentacao(req.params.id)

    if (!movimentacao) {
        res.status(404).send({ message: 'Movimentação não encontrada' })
        return
    }

    res.send({ movimentacao })
})

app.post('/api/movimentacoes', (req, res) => {
    const dados = lerMovimentacao(req.body)
    const id = typeof req.body.id === 'string' ? req.body.id.trim() : ''

    if (!dados || !id) {
        res.status(400).send({ message: 'Confira os campos. A quantidade precisa ser um número inteiro maior que zero.' })
        return
    }

    if (id === '.' || id === '..') {
        res.status(400).send({ message: 'Digite outro ID. Os valores "." e ".." são reservados na URL.' })
        return
    }

    if (buscarMovimentacao(id)) {
        res.status(400).send({ message: 'ID já cadastrado' })
        return
    }

    dados.id = id
    bancoDeDados.push(dados)
    res.status(201).send({ message: 'Movimentação cadastrada' })
})

app.put('/api/movimentacoes/:id', (req, res) => {
    const movimentacao = buscarMovimentacao(req.params.id)

    if (!movimentacao) {
        res.status(404).send({ message: 'Movimentação não encontrada' })
        return
    }

    const dados = lerMovimentacao(req.body)

    if (!dados) {
        res.status(400).send({ message: 'Confira os campos. A quantidade precisa ser um número inteiro maior que zero.' })
        return
    }

    movimentacao.produto = dados.produto
    movimentacao.tipo = dados.tipo
    movimentacao.quantidade = dados.quantidade
    movimentacao.responsavel = dados.responsavel

    res.send({ message: 'Movimentação alterada' })
})

app.delete('/api/movimentacoes/:id', (req, res) => {
    const id = req.params.id
    const indice = bancoDeDados.findIndex(movimentacao => movimentacao.id === id)

    if (indice === -1) {
        res.status(404).send({ message: 'Movimentação não encontrada' })
        return
    }

    bancoDeDados.splice(indice, 1)
    res.send({ message: 'Movimentação excluída' })
})

app.listen(3000, '127.0.0.1', () => {
    console.log('Servidor rodando em http://localhost:3000')
})
