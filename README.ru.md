# InVision Enhancements

Небольшой набор улучшений для интерфейса InVision

_— [in English](README.md)_

## Возможности

- автоматическая прокрутка к текущему экрану в разделе “Browse”;
- область названия экрана в разделе “Browse” увеличена до трёх линий;
- фильтр по названию экрана:
  - не учитывает различные символы в названии: точку, запятую, кавычки и пр.;
  - регистронезависим;
  - активируется при нажатии на клавишу `/` (или при клике в него).
  
## Установка

1. Сперва нужно установить браузерное расширение для пользовательских скриптов, выберите подходящее вам:
  - [Greasemonkey][1] для Firefox;
  - [Tampermonkey][2] для Chrome, Opera и других основанных на Chromium браузеров;
  - [NinjaKit][3] или [Tampermonkey][4] для Safari (прочтите подробнее про Safari [ниже](#Частые-вопросы));
2. Нажмите на [эту ссылку][5] и согласитесь на установку скрипта (если устанавливали NinjaKit, то сперва перезагрузите эту страницу).

## Частые вопросы

#### Как использовать скрипт в Safari?

У вас есть два варианта. Если вы можете установить [Tampermonkey][4] и с его помощью установить скрипт, то он будет корректно работать и автоматически обновляться в будущем. Если же не можете, тогда попробуйте установить расширение [NinjaKit][3] и воспользоваться скриптом с его помощью. Обновляться в таком случае придётся вручную. 

Вообще, есть ещё один вариант. Вы можете скопировать [скрипт][5] и [использовать Extension Builder][6] для создания расширения для Safari. Оно тоже не будет обновляться автоматически, но зато таким образом вы можете быть уверены в том, что расширение не причинит вреда вашему компьютеру. Вариант для параноиков, в общем :)

#### Мой Chrome / Opera / Chromium-based браузер выдал предупреждение, что отключил скрипт, потому что он мог быть установлен без моего ведома. Что я делаю не так?

Вы не установили расширение для пользовательских скриптов. Обратите внимание на [первый шаг установки](#Установка).

[1]: https://addons.mozilla.org/ru/firefox/addon/greasemonkey/
[2]: https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo
[3]: https://github.com/igoradamenko/invision-enhancements/raw/master/extensions/NinjaKit.safariextz
[4]: https://tampermonkey.net/?browser=safari
[5]: https://github.com/igoradamenko/invision-enhancements/raw/master/invision-enhancements.user.js
[6]: https://developer.apple.com/library/content/documentation/Tools/Conceptual/SafariExtensionGuide/UsingExtensionBuilder/UsingExtensionBuilder.html
