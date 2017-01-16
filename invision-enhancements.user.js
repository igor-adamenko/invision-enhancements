// ==UserScript==
// @name         InVision Enhancements
// @namespace    http://tampermonkey.net/
// @version      0.5.0
// @description  Add custom styles, scroll to current item & search for “Browse” section
// @author       Igor Adamenko <mail@igoradamenko.com> (http://igoradamenko.com)
// @match        https://projects.invisionapp.com/share/*
// @include      https://projects.invisionapp.com/share/*
// @grant        none
// ==/UserScript==

(function() {
  'use strict';

  initCSS();
  initBrowse();
})();

function initBrowse() {
  var body = document.body || document.getElementsByTagName('body')[0];
  var offsetTop = 30;
  var input;
  var interval;
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (!window.browseOpened && [].find.call(mutation.addedNodes, isBrowseParentNode)) {
        window.browseOpened = true;
        init();
      } else if (window.browseOpened && [].find.call(mutation.removedNodes, isBrowseParentNode)) {
        window.browseOpened = false;
        destroy();
      }
    });
  });

  window.browseOpened = false;

  observer.observe(body, {childList: true});

  body.addEventListener('keyup', browseButton);

  function init() {
    interval = setInterval(function() {
      var selectedItem = document.querySelector('div.m-browse div.thumbnail-list div.screenObj a.item.selected');
      var browse;

      if (selectedItem) {
        clearInterval(interval);

        browse = document.getElementsByClassName('m-browse')[0];
        browse.scrollTop = selectedItem.getBoundingClientRect().top - offsetTop;
        browse.classList.add('m-browse-loaded');

        input = initInput(browse);

        addHrefs();
      }
    }, 300);
  }

  function destroy() {
    clearInterval(interval);

    if (input) {
      input.remove();
    }
  }

  function isBrowseParentNode(node) {
    return node.children && node.children.length && node.children[0].classList.contains('m-browse');
  }

  function browseButton(e) {
    if ((e.keyCode == 190 || e.keyCode == 191) && (e.altKey || e.ctrlKey)) {
      body.querySelector('.browse-toggle-tool a').click();
    }
  }

  function addHrefs() {
    var items = body.querySelectorAll('div.m-browse div.thumbnail-list div.screenObj a.item');
    var originUrl = location.origin + location.pathname;
    var clickHandler = function(e) {
      if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) {
        e.stopPropagation();
      }
    };

    [].forEach.call(items, function(item) {
      item.href = originUrl + '#/screens/' + angular.element(item).scope().$parent.displayItem.id;
      item.addEventListener('click', clickHandler, true);
    });
  }
}

function initInput(browse) {
  var items = document.querySelectorAll('.m-browse .thumbnail-list > .screenObj, .m-browse .thumbnail-list > .divider');

  if (!items.length) return false;

  var list = {};
  var shiftCounter = 0;
  var body = document.body || document.getElementsByTagName('body')[0];
  var input = document.createElement('input');
  var tools = document.querySelector('div.m-toolbar div.toolbar.highlight-tour .tools');
  var showByName = function(str) {
    if (!str.length) {
      for (var key in list) {
        list[key].node.style.display = 'block';
        [].forEach.call(list[key].els, function(item) {
          item.node.style.display = 'block';
        });
      }

      browse.classList.remove('m-browse-filtered');
    } else {
      var found = [];
      for (var key in list) {
        found = found.concat(list[key].els.filter(function(item) {
          return item.name.indexOf(str) > -1;
        }));
      }

      browse.classList.add('m-browse-filtered');

      for (var key in list) {
        var visibleCount = 0;
        [].forEach.call(list[key].els, function(item) {
          if (found.find(function(el) { return el.node == item.node; })) {
            item.node.style.display = 'block';
            visibleCount++;
          } else {
            item.node.style.display = 'none';
          }
        });

        if (!visibleCount) {
          list[key].node.style.display = 'none';
        } else {
          list[key].node.style.display = 'block';
        }
      }
    }
  };

  var dividerName;
  [].forEach.call(items, function(item) {
    if (item.className === 'divider') {
      var titleNode = item.querySelector('.title');

      if (!titleNode) return; // for fake & empty dividers

      dividerName = titleNode.textContent;
      list[dividerName] = { node: item, els: [] };
    } else if (item.className === 'screenObj') {
      var nameNode = item.querySelector('.name');

      list[dividerName].els.push({
        node: item,
        nameNode: nameNode,
        name: getSimpleString(nameNode.textContent)
      });
    }
  });

  input.id = 'screen-search-input';
  input.classList.add('browse-toggle-tool');
  input.placeholder = 'Search';
  input.addEventListener('keyup', function(e) {
    showByName(getSimpleString(input.value));
  });
  input.addEventListener('keydown', function(e) {
    if (e.keyCode == 27) {
      e.stopPropagation();
      input.blur();
    }
  });
  body.addEventListener('keyup', focusOnInput);

  tools.insertBefore(input, tools.children[0]);

  return {
    remove: function() {
      input.remove();
      input = null;
      body.removeEventListener('keyup', focusOnInput);
    }
  };

  function focusOnInput(e) {
    if (e.keyCode == 16) {
      shiftCounter++;

      setTimeout(function() {
        shiftCounter--;
      }, 200);
    }

    if (input && ((e.keyCode == 190 || e.keyCode == 191) || (shiftCounter == 2))) {
      input.focus();
    }
  }
}

function getSimpleString(str) {
  return str.toLowerCase().replace(/[^A-Za-zА-ЯЁа-яё0-9]/g,'').replace('й', 'и').replace('ё', 'е');
}

function addStyle(css) {
  var head = document.head || document.getElementsByTagName('head')[0];
  if (!head) return;

  var style = document.createElement('style');
  style.type = 'text/css';
  style.innerHTML = css;
  head.appendChild(style);
}

function getMultilineString(fn) {
  // i'm not an asshole, that's only because js sucks
  return fn.toString()
    .replace(/^[^\/]+\/\*!?/, '')
    .replace(/\*\/[^\/]+$/, '');
}

function initCSS() {
  addStyle(getMultilineString(function() {/*!
    div.m-browse {
      visibility: hidden;
    }

    div.m-browse-loaded {
      visibility: visible;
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

    #screen-search-input {
      outline: none;
      float: left;
      box-sizing: border-box;
      height: 45px;
      padding: 0 15px;
      font-family: inherit;
      border: 1px solid transparent;
      border-top-left-radius: 5px;
      background: #2a313f;
      color: #fff;
    }

    #screen-search-input:focus {
      opacity: 1;
      border-color: #555;
    }
  */}));
}
