const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();

// Настройки
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));

// Сессии
app.use(session({
    secret: 'alzhaparova_secret_key',
    resave: false,
    saveUninitialized: true
}));

// Глобальные переменные для шаблонов (чтобы везде были доступны userId и role)
app.use((req, res, next) => {
    res.locals.userId = req.session.userId || null;
    res.locals.role = req.session.role || null;
    next();
});

// Главная страница
app.get('/', (req, res) => res.render('index', { title: 'Главная' }));

// Подключение роутов
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const quizRoutes = require('./routes/quizRoutes');
const cartRoutes = require('./routes/cartRoutes');

app.use('/', userRoutes);
app.use('/', productRoutes);
app.use('/', adminRoutes);
app.use('/', quizRoutes);
app.use('/', cartRoutes);

// Запуск
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log(`Админка: логин 'admin', пароль 'admin123'`);
});