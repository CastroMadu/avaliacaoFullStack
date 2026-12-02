import express from 'express';
import db from './repository/index.js';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors());

function normalizarMovimentacao(tipo) { // pra conseguir considerar a palavra escrita de várias formas 
    if (typeof tipo !== 'string') return tipo;
    const tipoNormalizado = tipo.trim().toLowerCase();
    if (tipoNormalizado === 'entrada') return 'Entrada';
    if (tipoNormalizado === 'saida' || tipoNormalizado === 'saída') return 'Saida';
    return tipo;
}

// FUNÇÃO PARA CALCULAR O ESTOQUE
function estoqueNovo(movimentacoes) {
    const estoque = {};

    for (const movimentacao of movimentacoes) {
        const produto = movimentacao.produto;
        const qtd = Number(movimentacao.qtd);

        if (!estoque[produto]) {
            estoque[produto] = 0;
        }
        if (movimentacao.tipoMovimentacao === 'Entrada') {
            estoque[produto] += qtd;
        } else if (movimentacao.tipoMovimentacao === 'Saida') {
            estoque[produto] -= qtd;
        } else {
           return false;
        }
        if (estoque[produto] < 0) {
            return false;
        }
    }
    return true;
}

// C
app.post('/api/v1/pessoa', (req, res) => {
    const { id, produto, qtd, responsavel } = req.body;
    const tipoMovimentacao = normalizarMovimentacao(req.body.tipoMovimentacao);
    const quantidadeNm = Number(qtd);
    if (id === undefined || id === null || id === '' || !produto || !qtd || !responsavel ||
        (tipoMovimentacao !== 'Entrada' && tipoMovimentacao !== 'Saida') || !isFinite(quantidadeNm) || quantidadeNm <= 0
    ) {
        return res.status(400).send({ message: "Cadastro não efetuado." });
    }
    if (db.find(p => p.id == id)) {
        return res.status(400).send({
            message: "Já existe um produto com esse ID. Tente novamente."
        });
    }
    const novaMV = {
        id,
        produto,
        qtd: quantidadeNm,
        responsavel,
        tipoMovimentacao
    };
    const movimentando = db.slice();
    movimentando.push(novaMV);
    if (!estoqueNovo(movimentando)) {
        return res.status(400).send({
            message: "Estoque insuficiente. Tente novamente."
        });
    }
    db.push(novaMV);
    res.send({ message: "Produto cadastrado com sucesso!" });
});

// R
app.get('/api/v1/pessoas', (req, res) => {
    const estoques = {};

    for (const movimentacao of db) {
        const produto = movimentacao.produto;
        const quantidade = Number(movimentacao.qtd);

        if (estoques[produto] === undefined) {
            estoques[produto] = 0;
        }

        if (movimentacao.tipoMovimentacao === 'Entrada') {
            estoques[produto] += quantidade;
        } else if (movimentacao.tipoMovimentacao === 'Saida') {
            estoques[produto] -= quantidade;
        }
    }

    const pessoas = db.map(movimentacao => ({
        ...movimentacao,
        estoqueAtual: estoques[movimentacao.produto]
    }));

    res.send({ pessoas });
});

// R
app.get('/api/v1/pessoa/:id', (req, res) => {
    const { id } = req.params;
    const pessoa = db.find(p => p.id == id);
    if (!pessoa) {
        return res.status(404).send({
            message: 'Produto não encontrado.'
        });
    }
    res.send(pessoa);
});

// U
app.put('/api/v1/pessoa/:id', (req, res) => {
    const { id } = req.params;
    const index = db.findIndex(p => p.id == id);
    const pessoa = db[index];
    const { produto, qtd, responsavel } = req.body;
    const tipoMovimentacao = req.body.tipoMovimentacao !== undefined ? normalizarMovimentacao(req.body.tipoMovimentacao): undefined;
    if (index === -1) {
        return res.status(404).send({
            message: 'Produto não encontrado.'
        });
    }
    if (produto === undefined && qtd === undefined && tipoMovimentacao === undefined && responsavel === undefined
    ) {
        return res.status(400).send({
            message: 'Insira algum dado para modificar!'
        });
    }
    if (produto !== undefined && !produto.trim()) {
        return res.status(400).send({
            message: 'O nome do produto não pode ficar vazio.'
        });
    }
    if (tipoMovimentacao !== undefined && tipoMovimentacao !== 'Entrada' && tipoMovimentacao !== 'Saida'
    ) {
        return res.status(400).send({
            message: 'O tipo de movimentação deve ser Entrada ou Saida.'
        });
    }
    const quantidadeNm = Number(qtd);
    if (qtd !== undefined &&(qtd === '' || !isFinite(quantidadeNm) || quantidadeNm <= 0)
    ) { 
        return res.status(400).send({
            message: 'A quantidade deve ser maior que 0.'
        });
    }
    if (responsavel !== undefined && !responsavel.trim()) {
        return res.status(400).send({
            message: 'O responsável não pode ficar vazio.'
        });
    }
    const atualizaMov = {
        id: pessoa.id,
        produto: produto !== undefined ? produto : pessoa.produto,
        qtd: qtd !== undefined ? quantidadeNm : Number(pessoa.qtd),
        tipoMovimentacao: tipoMovimentacao || pessoa.tipoMovimentacao,
        responsavel: responsavel !== undefined ? responsavel : pessoa.responsavel
    };
    const movimentando = db.slice();
    movimentando[index] = atualizaMov;

    if (!estoqueNovo(movimentando)) {
        return res.status(400).send({
            message: 'Não tem estoque suficiente para essa alteração.'
        });
    }
    pessoa.produto = atualizaMov.produto;
    pessoa.tipoMovimentacao = atualizaMov.tipoMovimentacao;
    pessoa.qtd = atualizaMov.qtd;
    pessoa.responsavel = atualizaMov.responsavel;

    res.send({ message: "Produto alterado com sucesso!" });
});

// D - DELETE
app.delete('/api/v1/pessoa/:id', (req, res) => {
    const { id } = req.params;

    const index = db.findIndex(p => p.id == id);
    if (index === -1) {
        return res.status(404).send({message: 'Produto não encontrado.'});
    }

    db.splice(index, 1);
    res.send({ message: 'Produto deletado com sucesso!' });
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
