const express = require('express')
const cors = require('cors')
const conexao = require('./backend_db.js')


const app = express()
app.use(cors())
app.use(express.json())

const PORT = 3000

app.listen(PORT, ()=> console.log(`Servidor rodando em http://localhost:${PORT}`))

// Rota: cadastro (opção A — nova tabela usuarios)
app.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha } = req.body
    if (!nome || nome.trim().length < 3) return res.status(400).json({ erro: 'Nome inválido.' })
    if (!email || email.trim().length < 5) return res.status(400).json({ erro: 'Email inválido.' })
    if (!senha || senha.length < 6) return res.status(400).json({ erro: 'Senha deve ter ao menos 6 caracteres.' })

    // verifica se email já existe na tabela usuarios
    const [rows] = await conexao.execute('SELECT id FROM usuarios WHERE email = ?', [email])
    if (rows.length > 0) return res.status(409).json({ erro: 'E-mail já cadastrado.' })

    const [result] = await conexao.execute('INSERT INTO usuarios (nome,email,senha) VALUES (?, ?, ?)', [nome, email, senha])
    return res.json({ sucesso: true, id: result.insertId })
  } catch (err) {
    console.error('Erro /cadastro:', err.message)
    return res.status(500).json({ erro: 'Erro interno no servidor.' })
  }
})

// Rota: login (registra acesso na tabela acesso)
app.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body
    if (!email || !senha) return res.status(400).json({ erro: 'Email e senha são obrigatórios' })

    const [result] = await conexao.execute('INSERT INTO acesso (email, senha) VALUES (?, ?)', [email, senha])
    return res.json({ sucesso: true, id: result.insertId })
  } catch (err) {
    console.error('Erro /login:', err.message)
    return res.status(500).json({ erro: 'Erro ao salvar no banco' })
  }
})

// Rota: fale conosco
app.post('/contatenos', async (req, res) => {
  try {
    const { nome, email, mensagem } = req.body
    if (!nome || nome.trim().length < 3) return res.status(400).json({ resposta: 'Preencha um nome válido.' })
    if (!email || email.trim().length < 5) return res.status(400).json({ resposta: 'Preencha um e-mail válido.' })
    if (!mensagem || mensagem.trim().length < 5) return res.status(400).json({ resposta: 'Escreva uma mensagem mais detalhada.' })

    const [resultado] = await conexao.execute('INSERT INTO contate_nos (nome, email, mensagem) VALUES (?, ?, ?)', [nome, email, mensagem])
    if (resultado.affectedRows === 1) return res.json({ resposta: 'Mensagem enviada com sucesso!' })
    return res.status(500).json({ resposta: 'Erro ao enviar mensagem.' })
  } catch (err) {
    console.error('Erro /contatenos:', err.message)
    return res.status(500).json({ resposta: 'Erro interno no servidor.' })
  }
})
