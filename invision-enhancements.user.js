// ==UserScript==
// @name         InVision Enhancements
// @namespace    http://tampermonkey.net/
// @version      0.3
// @description  Add custom styles & scroll to current item for “Browse” section
// @author       Igor Adamenko <mail@igoradamenko.com>
// @match        https://projects.invisionapp.com/share/*
// @grant        none
// ==/UserScript==

(function() {
  'use strict';

  initCSS();
  executeUntilTrue(initScrollHandler);
})();

function initScrollHandler() {
  var toggleButton = document.querySelector('.browse-toggle-tool a');
  var offsetTop = 30;

  if (toggleButton) {
    var interval;

    toggleButton.addEventListener('click', function() {
      if (toggleButton.classList.contains('on')) {
        interval = executeUntilTrue(function() {
          var selectedItem = document.querySelector('div.m-browse div.thumbnail-list div.screenObj a.item.selected');

          if (selectedItem) {
            var browse = document.getElementsByClassName('m-browse')[0];

            browse.scrollTop = selectedItem.getBoundingClientRect().top - offsetTop;
            browse.style.visibility = 'visible';

            return true;
          } else {
            return false;
          }
        });
      } else {
        clearInterval(interval);
      }
    });

    return true;
  }

  return false;
}

function executeUntilTrue(fn) {
  var interval = setInterval(function() {
    if (fn()) {
      clearInterval(interval);
    }
  }, 300);

  return interval;
}

function addStyle(css) {
  var style, head = document.head || document.getElementsByTagName('head')[0];

  if (!head) return;

  style = document.createElement('style');
  style.type = 'text/css';
  style.innerHTML = css;
  head.appendChild(style);
}

function getMultilineString(f) {
  // i'm not an asshole, that's only because your js sucks
  return f.toString().
      replace(/^[^\/]+\/\*!?/, '').
      replace(/\*\/[^\/]+$/, '');
}

function initCSS() {
  addStyle(getMultilineString(function() {/*!
    div.m-browse {
      visibility: hidden;
    }

    div.m-browse div.thumbnail-list div.screenObj {
      width: 271px;
      height: 305px;
      margin: 0 30px 35px 0;
    }

    div.m-browse div.thumbnail-list div.screenObj a.item {
      overflow: hidden;
      width: 271px;
      height: 305px;
      border-bottom: 1px solid rgba(255, 255, 255, .1);
    }

    div.m-browse div.thumbnail-list div.screenObj a.item span.thumbnail-viewport {
      margin-bottom: 10px;
    }

    div.m-browse div.thumbnail-list div.screenObj a.item.selected span.thumbnail-viewport {
      box-sizing: border-box;
      border: 3px solid #0072cd;
      box-shadow: none;
    }

    div.m-browse div.thumbnail-list div.screenObj a.item span.name {
      display: inline;
      white-space: normal;
    }
  */}));
}
