const express = require('express');
const router = express.Router();
const db = require('../database');

// Каталог товаров
router.get('/catalog', (req, res) => {
    const categoryId = req.query.category;
    db.all(`SELECT * FROM categories`, [], (err, categories) => {
        let query = `SELECT * FROM products`;
        let params = [];
        if (categoryId) {
            query += ` WHERE category_id = ?`;
            params.push(categoryId);
        }
        db.all(query, params, (err, products) => {
            res.render('catalog', { 
                title: 'Коллекции | Alzhaparova', 
                categories, 
                products,
                selectedCategory: categoryId 
            });
        });
    });
});


router.post('/cart/add', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    const { productId } = req.body;
    
    // Убрали quantity, так как в таблице его нет
    db.run(`INSERT INTO cart (user_id, product_id) VALUES (?, ?)`, 
    [req.session.userId, productId], (err) => {
        if (err) {
            console.error("Ошибка при добавлении в корзину:", err.message);
        }
        res.redirect('/catalog');
    });
});

router.get('/cart', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    
    // Важно: мы делаем JOIN, чтобы достать цену из таблицы products
    const query = `
        SELECT cart.id as cart_id, products.name, products.price, products.image_url 
        FROM cart 
        JOIN products ON cart.product_id = products.id 
        WHERE cart.user_id = ?`;

    db.all(query, [req.session.userId], (err, items) => {
        if (err) return res.send("Ошибка загрузки корзины");
        res.render('cart', { title: 'Корзина', items: items });
    });
});


// Удаление из корзины
router.get('/cart/delete/:id', (req, res) => {
    db.run(`DELETE FROM cart WHERE id = ?`, [req.params.id], () => {
        res.redirect('/cart');
    });
});

module.exports = router;