const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/cart', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    db.all(`SELECT cart.id, products.name, products.price, products.image_url 
            FROM cart JOIN products ON cart.product_id = products.id 
            WHERE cart.user_id = ?`, [req.session.userId], (err, items) => {
        res.render('cart', { title: 'Корзина', items });
    });
});

router.post('/cart/add', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    const { productId } = req.body;
    db.run(`INSERT INTO cart (user_id, product_id) VALUES (?, ?)`, 
    [req.session.userId, productId], () => res.redirect('/catalog'));
});

router.post('/cart/delete', (req, res) => {
    const { cartId } = req.body;
    db.run(`DELETE FROM cart WHERE id = ?`, [cartId], () => res.redirect('/cart'));
});

module.exports = router;