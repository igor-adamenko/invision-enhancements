// ==UserScript==
// @name         InVision Enhancements
// @namespace    http://tampermonkey.net/
// @version      0.6.1
// @description  It adds custom styles, scroll to current item, search for “Browse” section and sidebar with screens list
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
  var controls;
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

        addHrefs();

        controls = initControls(browse);
      }
    }, 300);
  }

  function destroy() {
    clearInterval(interval);

    if (controls) {
      controls.remove();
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

function initControls(browse) {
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

  if (!document.getElementById('sidebar')) initSidebar();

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

  function initSidebar() {
    var body = document.body || document.getElementsByTagName('body')[0];
    var sidebar = document.createElement('div');

    var isLocalStorageAvailable = (function() {
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
      } catch (e) {
        return false;
      }
    })();

    var content = generateContent();
    var preContent = '<div class="sidebar-toggler"></div>' +
      '<div class="buttons">' +
        '<button class="expand-button" type="button">Expand all</button>' +
        '<button class="collapse-button" type="button">Collapse all</button>' +
      '</div>';

    sidebar.id = 'sidebar';
    sidebar.innerHTML = preContent + '<div class="sidebar-content">' + content + '</div>';
    body.appendChild(sidebar);

    if (isLocalStorageAvailable) {
      var sidebarState = localStorage.getItem('sidebarState');

      if (sidebarState !== 'false') {
        sidebar.classList.add('opened');
      }
    }

    initListeners();

    function generateContent() {
      var content = '';
      var startTag = '<details open>';

      if (isLocalStorageAvailable) {
        if (localStorage.getItem('sidebarItemsOpened') === 'false') {
          startTag = '<details>';
        }
      }

      for (var key in list) {
        content += startTag;
        content += '<summary>' + list[key].node.querySelector('.title').innerText + '</summary>';
        content += '<ul>';

        [].forEach.call(list[key].els, function(item) {
          var href = item.node.querySelector('.item').href;
          var title = item.nameNode.innerText;

          content += '<li><a href="' + href + '" title="' + title + '">' + title + '</a></li>';
        });

        content += '</ul></details>';
      }

      return content;
    }

    function initListeners() {
      var sidebarToggler = document.querySelector('#sidebar .sidebar-toggler');
      var expandButton = document.querySelector('#sidebar .expand-button');
      var collapseButton = document.querySelector('#sidebar .collapse-button');
      var details = document.querySelectorAll('#sidebar details');

      sidebarToggler.addEventListener('click', function() {
        sidebar.classList.toggle('opened');

        if (isLocalStorageAvailable) {
          localStorage.setItem('sidebarState', sidebar.classList.contains('opened'));
        }
      });

      expandButton.addEventListener('click', function() {
        [].forEach.call(details, function(item) { item.open = true; });

        if (isLocalStorageAvailable) {
          localStorage.setItem('sidebarItemsOpened', true);
        }
      });

      collapseButton.addEventListener('click', function() {
        [].forEach.call(details, function(item) { item.open = false; });

        if (isLocalStorageAvailable) {
          localStorage.setItem('sidebarItemsOpened', true);
        }
      });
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

    #sidebar {
      position: fixed;
      z-index: 1000;
      top: 0;
      bottom: 0;
      left: 0;
      transform: translateX(-320px);
      width: 300px;
      padding: 10px;
      font-size: 14px;
      line-height: 1.6;
      background: rgba(22, 24, 29, .9);
      transition: transform 250ms ease-out;
    }

    #sidebar.opened {
      transform: translateX(0);
    }

    #sidebar .sidebar-toggler {
      position: absolute;
      right: -40px;
      width: 40px;
      height: 35px;
      background: rgba(22, 24, 29, .9);
      cursor: pointer;
    }

    #sidebar .sidebar-toggler::before {
      content: '';
      position: absolute;
      top: 8px;
      left: 5px;
      width: 30px;
      height: 3px;
      background: white;
      box-shadow: 0 8px 0 0 #fff, 0 16px 0 0 #fff;
    }

    #sidebar .sidebar-content {
      box-sizing: border-box;
      height: 100%;
      padding-bottom: 40px;
      overflow: auto;
    }

    #sidebar .buttons {
      margin-bottom: 10px;
    }

    #sidebar button {
      display: inline-block;
      outline: none;
      margin-right: 5px;
      font-size: 14px;
      border: 1px solid #555;
      background: none;
      color: #f4f4f4;
    }

    #sidebar button:hover {
      background: #333;
      color: #fff;
    }

    #sidebar details + details {
      margin-top: 12px;
    }

    #sidebar details ul {
      list-style: none;
      margin: 0;
      padding-left: 20px;
    }

    #sidebar details li {
      position: relative;
    }

    #sidebar details li + li {
      margin-top: 3px;
    }

    #sidebar details li::before {
      content: '−';
      position: absolute;
      left: -1em;
    }

    #sidebar summary {
      outline: none;
      line-height: 1.2;
      cursor: pointer;
      transition: color 250ms ease-out;
    }

    #sidebar summary:hover {
      color: #fff;
      transition: color 0s;
    }

    #sidebar summary::-webkit-details-marker {
      display: none;
    }

    #sidebar summary::before {
      content: '+ ';
    }

    #sidebar details[open] summary::before {
      content: '− ';
    }

    #sidebar details a {
      text-decoration: none;
      transition: color 250ms ease-out;
    }

    #sidebar details a:hover {
      color: #bbfb93;
      transition: color 0s;
    }
  */}));
}
