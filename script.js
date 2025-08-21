// js-скрипт выполняется только после полной загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
  const message = document.querySelector('textarea');
  const list = document.querySelector('ul');
  const messages = document.querySelector('.messages');
  const loginForm = document.getElementById('login-form');
  const login_btn = document.getElementById('login-btn')
  const username = document.getElementById('username')
  const userControls = document.getElementById('user-controls');
  const currentUserName = document.getElementById('current-user-name');
  const logoutBtn = document.getElementById('logout-btn');

  // Переменная для текущего пользователя
  let currentUser = null;

  // Прослушиваем событие входа в чат
  if (login_btn) {
    login_btn.addEventListener('click', function() {
      loginUser();
    });
  }

  // Добавляем обработчик Enter для поля ввода имени
  if (username) {
    username.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        loginUser();
      }
    });
  }

  // Прослушиваем событие выхода из чата
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      logoutUser();
    });
  }

  // Функция входа в чат
  function loginUser() {
    const usernameValue = username.value.trim();
    
    if (usernameValue) {
      currentUser = usernameValue;
      
      // Скрываем форму входа
      loginForm.style.display = 'none';
      
      // Показываем чат
      messages.style.display = 'block';
      message.style.display = 'block';
      
      // Показываем информацию о пользователе и кнопку выхода
      userControls.style.display = 'block';
      currentUserName.textContent = usernameValue;
      
      // Загружаем сообщения после входа
      loadMessages();
      
      // Запускаем опрос только после входа
      startPolling();
    }
  }

  // Функция выхода из чата
  function logoutUser() {
    // Останавливаем опрос
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
    
    // Сбрасываем текущего пользователя
    currentUser = null;
    
    // Скрываем чат
    messages.style.display = 'none';
    message.style.display = 'none';
    userControls.style.display = 'none';
    
    // Очищаем поле ввода
    message.value = '';
    
    // Показываем форму входа с кнопкой
    loginForm.style.display = 'block';
    
    // Очищаем поле имени пользователя
    username.value = '';
    
    // Очищаем список сообщений
    list.innerHTML = '';
    
    // Сбрасываем флаг прокрутки
    didInitialScroll = false;
  }

  // Прослушиваем событие нажатия на клавишу enter для отправки сообщения
  message.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessageFromInput();
    }
  });

  // Прокрутка списка сообщений вниз
  const messagesBox = document.querySelector('.messages');
  let didInitialScroll = false;
  
  function scrollToBottomOnce() {
    if (didInitialScroll) return;
    messagesBox.scrollTop = messagesBox.scrollHeight;
    didInitialScroll = true;
  }

  // Отправляем запрос
  async function sendRequest(data) {
    try {
      const formData = new FormData();
      
      // Добавляем данные в FormData
      Object.keys(data).forEach(key => {
        formData.append(key, data[key]);
      });

      const response = await fetch('chat.php', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error('Ошибка запроса:', error);
      throw error;
    }
  }

  // Функция загрузки сообщений
  async function loadMessages() {
    try {
      const result = await sendRequest({ 
        get: true,
        currentUser: currentUser 
      });
      list.innerHTML = result;
      scrollToBottomOnce();
    } catch (error) {
      console.error('Ошибка загрузки сообщений:', error);
    }
  }

  // Функция отправки сообщения
  async function sendMessage(text) {
    try {
      // Сначала отправляем сообщение с username
      await sendRequest({ 
        text: text,
        username: currentUser 
      });
      
      // Затем загружаем обновлённый список
      await loadMessages();
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
    }
  }

  // Функция отправки сообщения из поля ввода
  async function sendMessageFromInput() {
    const text = message.value.trim();
    
    if (text && currentUser) {
      await sendMessage(text);
      message.value = '';
    }
  }

  // Функция опроса (polling)
  let isPolling = false;
  let pollInterval = null;
  
  async function poll() {
    if (isPolling || !currentUser) return;
    isPolling = true;

    try {
      const result = await sendRequest({ 
        get: true,
        currentUser: currentUser 
      });
      list.innerHTML = result;
    } catch (error) {
      console.error('Ошибка опроса:', error);
    } finally {
      isPolling = false;
    }
  }

  // Запуск опроса
  function startPolling() {
    poll(); // первый запуск сразу
    pollInterval = setInterval(poll, 1000); // затем каждые 1000 мс
  }
});
