const db = require('../database');

const User = {
    // Создать нового юзера
    create: (data, callback) => {
        const query = `INSERT INTO users (fio, login, password, role) VALUES (?, ?, ?, ?)`;
        db.run(query, [data.fio, data.login, data.password, data.role || 'user'], callback);
    },

    // Найти юзера по логину (для входа)
    findByLogin: (login, callback) => {
        db.get(`SELECT * FROM users WHERE login = ?`, [login], callback);
    },

    // Обновить данные (для ЛК)
    update: (id, data, callback) => {
        db.run(`UPDATE users SET fio = ?, login = ?, password = ? WHERE id = ?`, 
        [data.fio, data.login, data.password, id], callback);
    }
};

module.exports = User;