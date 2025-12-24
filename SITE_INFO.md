# Информация о тестируемом сайте

## URL приложения
**Основной URL**: https://www.globalsqa.com/angularJs-protractor/BankingProject/

## Технологии
- **Фреймворк**: AngularJS
- **Стиль**: Bootstrap
- **Тип приложения**: SPA (Single Page Application)

## Структура приложения

### Главная страница (`/#/login`)
- Кнопка **Customer Login** - вход для клиентов
- Кнопка **Bank Manager Login** - вход для менеджеров банка

### Страница менеджера (`/#/manager`)
После входа менеджера доступны три функции:
1. **Add Customer** - добавление нового клиента
   - Поля: First Name, Last Name, Post Code
   - Использует `ng-model="fName"`, `ng-model="lName"`, `ng-model="postCd"`
   
2. **Open Account** - открытие счёта для клиента
   - Выбор клиента из списка (`select#userSelect`)
   - Выбор валюты (`select#currency`): Dollar, Pound, Rupee
   - Кнопка Process для создания счёта
   
3. **Customers** - просмотр списка клиентов
   - Таблица с клиентами
   - Поиск по клиентам (`input[ng-model="searchCustomer"]`)
   - Кнопка Delete для удаления клиента

### Страница входа клиента (`/#/customer`)
- Выбор клиента из выпадающего списка (`select#userSelect`)
- Формат имени: "First Last" или "First Last PostCode"
- Кнопка Login для входа

### Страница операций клиента (`/#/account`)
После входа клиента доступны:
- **Выбор счёта**: `select#accountSelect`
- **Баланс**: отображается в `strong.ng-binding`
- **Вкладки операций**:
  - Deposit (`button[ng-click="deposit()"]`)
  - Withdrawl (`button[ng-click="withdrawl()"]`)
  - Transactions (`button[ng-click="transactions()"]`)

### Операции

#### Депозит
- Поле ввода: `input[ng-model="amount"]`
- Кнопка: `button[type="submit"]:has-text("Deposit")`
- Alert: "Deposit Successful"

#### Снятие
- Поле ввода: `input[ng-model="amount"]`
- Кнопка: `button[type="submit"]:has-text("Withdraw")`
- Alert при успехе: "Transaction successful"
- Alert при ошибке: "Transaction Failed. You can not withdraw amount more than the balance."

#### Транзакции
- Таблица с колонками: Date-Time, Amount, Transaction Type
- Типы: Credit (депозит), Debit (снятие)
- Кнопка Reset для очистки списка

## Alert сообщения

Приложение использует browser `alert()` для уведомлений:

1. **Добавление клиента**: "Customer added successfully with customer id :{id}"
2. **Открытие счёта**: "Account created successfully with account Number :{number}"
3. **Депозит**: "Deposit Successful"
4. **Снятие (успех)**: "Transaction successful"
5. **Снятие (ошибка)**: "Transaction Failed. You can not withdraw amount more than the balance."

## Особенности реализации

### Селекторы
- Используются AngularJS директивы: `ng-model`, `ng-click`, `ng-show`
- Классы Bootstrap: `btn-primary`, `btn-lg`, `table-bordered`
- ID элементов: `userSelect`, `accountSelect`, `currency`

### Навигация
- SPA использует hash routing (`#/login`, `#/manager`, `#/customer`, `#/account`)
- Кнопка Home для возврата на главную страницу

### Данные
- Клиенты хранятся в памяти (при перезагрузке страницы сбрасываются)
- Счета привязаны к клиентам
- Транзакции привязаны к счетам

## Тестовые данные

### Предустановленные клиенты
Сайт может содержать предустановленных клиентов для тестирования. Проверьте список при первом запуске тестов.

### Рекомендуемые тестовые данные
- **Имя**: Ivan
- **Фамилия**: Ivanov  
- **Почтовый индекс**: 12345

## Примечания для тестирования

1. **Alert-ы**: Все alert-ы - это browser dialogs, обрабатываются через `page.on('dialog')`
2. **Ожидания**: После действий с формами рекомендуется добавлять небольшие задержки для обновления DOM
3. **Селекторы**: Используйте комбинацию селекторов для надёжности (основной + fallback)
4. **Баланс**: Баланс отображается в формате "Balance : {число}"

