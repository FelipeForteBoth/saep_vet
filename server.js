require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const authRoutes = require('./routes/auth');
const tutoresRoutes = require('./routes/tutores');
const petsRoutes = require('./routes/pets');
const agendamentosRoutes = require('./routes/agendamentos');

const app = express();

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// Verifica se o usuario esta autenticado
function autenticar(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensagem: 'Acesso nao autorizado.'
        });
    }

    next();
}

// Rotas de autenticacao
app.use('/api/auth', authRoutes);
app.use('/api/tutores', autenticar, tutoresRoutes);
app.use('/api/pets', autenticar, petsRoutes);
app.use('/api/agendamentos', autenticar, agendamentosRoutes);

// Retorna o usuario conectado
app.get('/api/usuario', autenticar, (req, res) => {
    res.json(req.session.usuario);
});

// Pagina inicial
app.get('/', (req, res) => {
    if (req.session.usuario) {
        return res.redirect('/index.html');
    }

    res.redirect('/login.html');
});

// Protege as paginas do sistema
app.use((req, res, next) => {
    const paginas = [
        '/index.html',
        '/tutores.html',
        '/pets.html',
        '/agendamentos.html'
    ];

    if (paginas.includes(req.path.toLowerCase()) && !req.session.usuario) {
        return res.redirect('/login.html');
    }

    next();
});

// Arquivos do front-end
app.use(express.static(path.join(__dirname, 'public')));

// Inicia o servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});