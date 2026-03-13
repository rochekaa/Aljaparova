const express = require('express');
const router = express.Router();
const db = require('../database');

// Проверка прав администратора
const isAdmin = (req, res, next) => {
    if (req.session.role === 'admin') next();
    else res.redirect('/');
};

router.get('/admin', isAdmin, (req, res) => {
    // 1. Получаем всех пользователей
    db.all(`SELECT * FROM users`, (err, users) => {
        // 2. Получаем все товары (ЭТОГО НЕ ХВАТАЛО)
        db.all(`SELECT * FROM products`, (err, products) => {
            // 3. Получаем все заказы
            db.all(`SELECT * FROM orders`, (err, orders) => {
                if (err) {
                    console.error("Ошибка БД:", err.message);
                    return res.send("Ошибка загрузки данных админки");
                }
                // Передаем ВСЕ ТРИ массива в один render
                res.render('admin', { 
                    users, 
                    products, 
                    orders, 
                    title: 'Панель управления ателье' 
                });
            });
        });
    });
});

// Добавь эти роуты ниже, чтобы кнопки добавления и удаления работали:
router.post('/admin/add-product', isAdmin, (req, res) => {
    const { name, price, image_url, category_id } = req.body;
    db.run(`INSERT INTO products (name, price, image_url, category_id) VALUES (?, ?, ?, ?)`,
    [name, price, image_url, category_id], () => res.redirect('/admin'));
});

router.get('/admin/delete-product/:id', isAdmin, (req, res) => {
    db.run(`DELETE FROM products WHERE id = ?`, [req.params.id], () => res.redirect('/admin'));
});


// Блокировка/Разблокировка пользователя
router.post('/admin/user/toggle', isAdmin, (req, res) => {
    const { id, status } = req.body;
    const newStatus = status === 'active' ? 'blocked' : 'active';
    db.run(`UPDATE users SET status=? WHERE id=?`, [newStatus, id], () => {
        res.redirect('/admin');
    });
});
// Просмотр заказов конкретного клиента
router.get('/admin/user/orders/:id', isAdmin, (req, res) => {
    db.all(`SELECT * FROM orders WHERE user_id = ?`, [req.params.id], (err, orders) => {
        res.render('admin', { users: [], orders, title: 'Заказы пользователя' });
    });
});

module.exports = router;