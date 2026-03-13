const express = require('express');
const router = express.Router();
const db = require('../database');

// Страницы входа и регистрации
router.get('/login', (req, res) => res.render('login', { title: 'Вход' }));
router.get('/register', (req, res) => res.render('register', { title: 'Регистрация' }));

// Регистрация
router.post('/register', (req, res) => {
    const { fio, login, password, email } = req.body;
    db.run(`INSERT INTO users (fio, login, password, email, role) VALUES (?, ?, ?, ?, 'user')`, 
    [fio, login, password, email], (err) => {
        if (err) return res.send("Ошибка: Логин или email заняты.");
        res.redirect('/login');
    });
});

// Вход
router.post('/login', (req, res) => {
    const { login, password } = req.body;
    db.get(`SELECT * FROM users WHERE login = ? AND password = ?`, [login, password], (err, user) => {
        if (!user) return res.send("Неверный логин или пароль.");
        req.session.userId = user.id;
        req.session.role = user.role;
        res.redirect('/profile');
    });
});

// Отображение профиля
router.get('/profile', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');

    db.get(`SELECT * FROM users WHERE id = ?`, [req.session.userId], (err, user) => {
        db.all(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`, [req.session.userId], (err, orders) => {
            res.render('profile', { 
                title: 'Личный кабинет', 
                user: user, 
                orders: orders 
            });
        });
    });
});

// ОБНОВЛЕНИЕ ДАННЫХ ПРОФИЛЯ
router.post('/profile/update', (req, res) => {
    if (!req.session.userId) return res.status(403).send("Доступ запрещен");

    const { fio, login, password, email } = req.body;
    const userId = req.session.userId;

    const query = `UPDATE users SET fio = ?, login = ?, password = ?, email = ? WHERE id = ?`;
    
    db.run(query, [fio, login, password, email, userId], (err) => {
        if (err) {
            console.error("Ошибка при обновлении профиля:", err.message);
            return res.send("Ошибка: Возможно, такой логин или email уже заняты.");
        }
        res.redirect('/profile'); // Перенаправляем обратно в профиль, чтобы увидеть изменения
    });
});

// Выход
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

module.exports = router;