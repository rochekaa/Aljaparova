module.exports = (req, res, next) => {
    if (req.session.userId && req.session.role === 'admin') {
        next();
    } else {
        res.status(403).send('Доступ запрещен. Нужны права администратора.');
    }
};