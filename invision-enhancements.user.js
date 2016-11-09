// ==UserScript==
// @name         InVision Enhancements
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  Add custom styles for “Browse” section
// @author       Igor Adamenko <mail@igoradamenko.com>
// @match        https://projects.invisionapp.com/share/*
// @grant        none
// ==/UserScript==

(function() {
  'use strict';
    
  initCSS();
})();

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
