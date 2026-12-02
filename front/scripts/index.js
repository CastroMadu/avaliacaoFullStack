async function criar(){
    const id = document.getElementById('id').value
    const produto = document.getElementById('produto').value
    const qtd = document.getElementById('qtd').value
    const tipoMovimentacao = document.getElementById('tipoMovimentacao').value
    const responsavel = document.getElementById('responsavel').value


    const response = await fetch(
        'http://localhost:3000/api/v1/pessoa',
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id, produto, qtd, tipoMovimentacao, responsavel})
        }
    )
    
    const data = await response.json()
    const resultado = document.getElementById('resultado');
    resultado.innerText = data.message
    if (response.ok) await buscarTodos()
}

async function buscarTodos(){
    const response = await fetch('http://localhost:3000/api/v1/pessoas')
    const data = await response.json()

    console.log(data)
    const lista = document.getElementById('listaProdutos')
    lista.innerHTML = ""

    data.pessoas.forEach(pessoa => {
        const li = document.createElement("li")
        li.innerText = "ID: "+ pessoa.id + " Nome do produto: "+ pessoa.produto + " Quantidade da movimentação: " + pessoa.qtd + " Estoque atual: " + pessoa.estoqueAtual + " Nome do responsável: "+ pessoa.responsavel + " Tipo de movimentação: " + pessoa.tipoMovimentacao
        lista.appendChild(li)
    })
}

async function alterar(){
    const id = document.getElementById('id').value
    const produto = document.getElementById('produto').value
    const qtd = document.getElementById('qtd').value
    const responsavel = document.getElementById('responsavel').value
    const tipoMovimentacao = document.getElementById('tipoMovimentacao').value

    const response = await fetch(
        `http://localhost:3000/api/v1/pessoa/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(Object.fromEntries(
                Object.entries({ produto, qtd, responsavel, tipoMovimentacao })
                    .filter(([, valor]) => valor !== '')
            ))
        }
    )
    
    const data = await response.json()
    const resultado = document.getElementById('resultado');
    resultado.innerText = data.message
    if (response.ok) await buscarTodos()
}

async function deletar(){
    const id = document.getElementById('id').value

    const response = await fetch(
        `http://localhost:3000/api/v1/pessoa/${id}`,
        {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
        }
    )
    
    const data = await response.json()
    const resultado = document.getElementById('resultado');
    resultado.innerText = data.message
    if (response.ok) await buscarTodos()
}