
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Подключаем middleware
app.use(cors());
app.use(express.json());

// Путь к файлу с сообщениями
const dataFile = path.join(__dirname, 'data', 'messages.json');

// Создаём файл, если его ещё нет
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '[]');
}

// Читаем сообщения
function getMessages() {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

// Сохраняем сообщения
function saveMessages(messages) {
    fs.writeFileSync(dataFile, JSON.stringify(messages, null, 2));
}

// Раздаём frontend
app.use(express.static(path.join(__dirname, 'public')));

// Проверка работы сервера
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Получить все сообщения
app.get('/api/messages', (req, res) => {
    const messages = getMessages();
    res.json(messages);
});

// Получить сообщение по ID
app.get('/api/messages/:id', (req, res) => {
    const messages = getMessages();

    const message = messages.find(
        item => item.id === Number(req.params.id)
    );

    if (!message) {
        return res.status(404).json({
            error: 'Message not found'
        });
    }

    res.json(message);
});

// Создать новое сообщение
app.post('/api/messages', (req, res) => {
    const messages = getMessages();

    const newMessage = {
        id: Date.now(),
        name: req.body.name,
        email: req.body.email,
        message: req.body.message
    };

    messages.push(newMessage);
    saveMessages(messages);

    res.status(201).json(newMessage);
});



// Полностью обновить или создать сообщение (Upsert)
app.put('/api/messages/:id', (req, res) => {
    const messages = getMessages();
    const id = Number(req.params.id);

    const index = messages.findIndex(
        item => item.id === id
    );

    const updatedMessage = {
        id: id,
        name: req.body.name,
        email: req.body.email,
        message: req.body.message
    };

    if (index === -1) {
        messages.push(updatedMessage);
        saveMessages(messages);

        return res.status(201).json(updatedMessage);
    }

    messages[index] = updatedMessage;
    saveMessages(messages);

    res.status(200).json(updatedMessage);
});



// Частично обновить сообщение
app.patch('/api/messages/:id', (req, res) => {
    const messages = getMessages();
    const id = Number(req.params.id);

    const message = messages.find(
        item => item.id === id
    );

    if (!message) {
        return res.status(404).json({
            error: 'Message not found'
        });
    }

    Object.assign(message, req.body);

    saveMessages(messages);

    res.json(message);
});


// Удалить сообщение
app.delete('/api/messages/:id', (req, res) => {
    const messages = getMessages();
    const id = Number(req.params.id);

    const index = messages.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            error: 'Message not found'
        });
    }

    const deletedMessage = messages.splice(index, 1)[0];

    saveMessages(messages);

    res.json({
        message: 'Message deleted successfully',
        deletedMessage
    });
});




// Запускаем сервер
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
