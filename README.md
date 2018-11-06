# InVision Enhancements

[<img src="https://funbox.ru/badges/sponsored_by_funbox_compact.svg" width="235" align="right">](http://funbox.ru/vacancies)

Some enhancements for UI/UX of InVision

_— [по-русски](README.ru.md)_

**Note: InVision team rolled out huge update of their product, so it seems like these enhancements are useless.**

## Features

- autoscroll to the current screen in “Browse” section;
- three lines of screen title is visible in “Browse” instead of one;
- filter field for screens:
  - it ignores symbols like dot, comma, quotes, etc;
  - it's case-insensitive;
  - it has shortcut — `/` or double `shift`.
- shortcut for “Browse” section — `ctrl` + `/` or `alt` + `/`;
- anchors for screens in “Browse” (now it's possible to open screen in new tab by middle click, cmd/ctrl + click or context menu);
- sidebar with content of “Browse” section (it shows after first “Browse” loading, and hides after refresh).
  
## Installation

1. You need browser extension for userscripts, install one of these:
  - [Greasemonkey][1] for Firefox;
  - [Tampermonkey][2] for Chrome, Opera and other Chromium-based browsers;
  - [Tampermonkey][4] or [NinjaKit][3] for Safari (read more about Safari installation [below](#faq));
2. Click on [this link][5] and agree the installation (if your choice is NinjaKit, reload this page at first).

## FAQ

#### How to use the script in Safari?

You have two options. If you can install [Tampermonkey][4] and install the script using it, the script will work fine and auto update in the future. If you can't install it, you should use [NinjaKit][3] for the script installation and update the script manually. 

Honestly you have another option. You can copy & paste [script][5] and [use Extension Builder][6]. So, the script also won't auto update in future, but you also won't install third-party software. Security paranoia, you know.

#### My Chrome / Opera / Chromium-based browser auto disable the script when I restart it. What am I doing wrong?

You've install the script without extension for userscripts. Check out the first part of [Installation](#installation).

[1]: https://addons.mozilla.org/ru/firefox/addon/greasemonkey/
[2]: https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo
[3]: https://github.com/igoradamenko/invision-enhancements/raw/master/extensions/NinjaKit.safariextz
[4]: https://tampermonkey.net/?browser=safari
[5]: https://github.com/igoradamenko/invision-enhancements/raw/master/invision-enhancements.user.js
[6]: https://developer.apple.com/library/content/documentation/Tools/Conceptual/SafariExtensionGuide/UsingExtensionBuilder/UsingExtensionBuilder.html
