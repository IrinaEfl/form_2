// Конфигурация
const TELEGRAM_BOT_TOKEN = '8372456001:AAHuufc1A4f3szneC5TbgFDOs8krbsNHEMk';
const TELEGRAM_CHAT_ID = '1665167511';

// DOM элементы
const form = document.getElementById('feedbackForm');
const successMessage = document.getElementById('successMessage');
const submitBtn = document.getElementById('submitBtn');
const charCount = document.getElementById('charCount');
const messageTextarea = document.getElementById('message');
const newFeedbackBtn = document.getElementById('newFeedback');
const ticketNumber = document.getElementById('ticketNumber');

// Счетчик символов
messageTextarea.addEventListener('input', function() {
    const length = this.value.length;
    charCount.textContent = length;
    
    if (length > 1000) {
        charCount.style.color = '#e53e3e';
        this.value = this.value.substring(0, 1000);
        charCount.textContent = 1000;
    } else if (length > 900) {
        charCount.style.color = '#ed8936';
    } else {
        charCount.style.color = '#718096';
    }
});

// Генерация номера заявки
function generateTicketNumber() {
    return '#' + Math.floor(1000 + Math.random() * 9000);
}

// Отправка формы
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Отключаем кнопку отправки
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
    
    // Собираем данные формы
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    // Добавляем дату
    data.date = new Date().toLocaleString('ru-RU');
    data.ticketNumber = generateTicketNumber();
    
    // Формируем сообщение для Telegram
    const message = `
🆕 НОВОЕ ОБРАЩЕНИЕ ${data.ticketNumber}

👤 Имя: ${data.name}
📧 Email: ${data.email || 'Не указан'}
📞 Телефон: ${data.phone || 'Не указан'}
📁 Категория: ${data.category}
🚨 Срочность: ${data.priority}
📝 Сообщение:
${data.message}

📅 Дата: ${data.date}
    `.trim();
    
    try {
        // Отправка в Telegram
        await sendToTelegram(message);
        
        // Показываем сообщение об успехе
        ticketNumber.textContent = data.ticketNumber;
        form.classList.add('hidden');
        successMessage.classList.remove('hidden');
        
        // Сохраняем в локальное хранилище (опционально)
        saveToLocalStorage(data);
        
    } catch (error) {
        alert('Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз.');
        console.error('Ошибка отправки:', error);
    } finally {
        // Восстанавливаем кнопку
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Отправить обращение';
    }
});

// Функция отправки в Telegram
async function sendToTelegram(message) {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        })
    });
    
    if (!response.ok) {
        throw new Error(`Ошибка Telegram API: ${response.status}`);
    }
    
    return await response.json();
}

// Сохранение в локальное хранилище (для демонстрации)
function saveToLocalStorage(data) {
    const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
    feedbacks.push({
        ...data,
        id: Date.now(),
        status: 'new'
    });
    localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
}

// Кнопка "Новое обращение"
newFeedbackBtn.addEventListener('click', function() {
    form.reset();
    charCount.textContent = '0';
    charCount.style.color = '#718096';
    
    // Сбрасываем радиокнопки
    document.querySelectorAll('input[name="priority"]').forEach(radio => {
        radio.checked = false;
    });
    
    form.classList.remove('hidden');
    successMessage.classList.add('hidden');
});

// Валидация телефона
const phoneInput = document.getElementById('phone');
phoneInput.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 0) {
        value = '+7 (' + value;
        if (value.length > 7) value = value.substring(0, 7) + ') ' + value.substring(7);
        if (value.length > 12) value = value.substring(0, 12) + '-' + value.substring(12);
        if (value.length > 15) value = value.substring(0, 15) + '-' + value.substring(15);
        if (value.length > 18) value = value.substring(0, 18);
    }
    
    e.target.value = value;
});

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    // Фокус на первое поле
    document.getElementById('name').focus();
    
    // Показать количество сохраненных обращений в консоли (для отладки)
    const savedFeedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
    console.log(`Сохраненных обращений: ${savedFeedbacks.length}`);
});