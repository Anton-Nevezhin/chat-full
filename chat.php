<?php

    include 'connect.php';

    // Проверяем, есть ли новое сообщение
    if($_POST['text']) {

        // Переменная получает значение из поля ввода с помощью js-скрипта
        $message_new = $_POST['text'];
        $username = $_POST['username'] ?? 'Гость';

        // Содержимое переменной отправляется в БД
        $sql = "INSERT INTO list (message, username) VALUES ('" . $message_new . "', '" . $username . "')";
        $conn->query($sql);
    }

    if($_POST['get']) {
        // Получаем из БД все содержимое таблицы list с сообщениями
        $sql = "SELECT * FROM list ORDER BY id ASC";
        $result = $conn->query($sql);
        
        // Получаем имя текущего пользователя из POST
        $currentUser = $_POST['currentUser'] ?? '';
        
        while($row = $result->fetch_assoc()) {
            // Определяем класс сообщения
            $messageClass = ($row['username'] === $currentUser) ? 'message' : 'outside-message';
            
            echo "<li class='" . $messageClass . "'><strong>" . htmlspecialchars($row['username']) . ":</strong> " . htmlspecialchars($row['message']) . "</li>";
        }
    }
?>