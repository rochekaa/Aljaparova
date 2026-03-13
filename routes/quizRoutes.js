const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/quiz', (req, res) => {
    res.render('quiz', { title: 'Создать уникальный декор | Alzhaparova' });
});

router.post('/quiz/submit', (req, res) => {
    const { type, material, style, urgency, clientName, phone, comment } = req.body;
    
    // Формируем красивое описание для админки
    const fullInfo = `
        КАТЕГОРИЯ: ${type} 
        МАТЕРИАЛ: ${material} 
        СТИЛЬ: ${style} 
        СРОЧНОСТЬ: ${urgency} 
        ИМЯ: ${clientName} 
        ТЕЛ: ${phone} 
        КОММЕНТ: ${comment}
    `;

    // Сохраняем как спец-заказ в таблицу orders
    // Мы ставим цену 0, так как это расчет стоимости, а не готовая покупка
    db.run(`INSERT INTO orders (user_id, total_price, status) VALUES (?, ?, ?)`, 
    [req.session.userId || 0, 0, `ЗАЯВКА С КВИЗА: ${fullInfo}`], (err) => {
        if (err) {
            console.error(err);
            return res.send("Ошибка при отправке");
        }
        res.send(`
            <div style="text-align:center; padding: 50px; background: #111; color: #fff; font-family: sans-serif;">
                <h1 style="color: #d4af37;">Заявка принята!</h1>
                <p>Ваш персональный менеджер Alzhaparova свяжется с вами в течение 30 минут для обсуждения дизайна.</p>
                <br>
                <a href="/" style="color: #d4af37; text-decoration: none; border: 1px solid #d4af37; padding: 10px 20px;">На главную</a>
            </div>
        `);
    });
});

module.exports = router;