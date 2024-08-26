<template>
  <div id="countdown"></div>
</template>

<style>
@import url(https://fonts.googleapis.com/css?family=Roboto+Condensed:700italic);
body {
  background-color: black;
}
#countdown {
  font-family: 'Roboto Condensed', sans-serif;
  width: 200px;
  height: 100px;
  position: absolute;
  left: 50%;
  top: 50%;
  margin-left: -100px;
  margin-top: -50px;
  color: white;
  font-size: 5em;
  text-align: center;
  font-weight: bold;
  font-style: italic;
  -webkit-opacity: 1;
  -moz-opacity: 1;
  opacity: 1;
  -webkit-transition: opacity 0.4s ease;
  -moz-transition: opacity 0.4s ease;
  -ms-transition: opacity 0.4s ease;
  -o-transition: opacity 0.4s ease;
  -webkit-perspective: 1000;
  -webkit-backface-visibility: hidden;
}
#countdown.puffer {
  -webkit-opacity: 0;
  -moz-opacity: 0;
  opacity: 0;
  -webkit-transform: scale(1.6, 1.6);
  -moz-transform: scale(1.6, 1.6);
  -ms-transform: scale(1.6, 1.6);
  -o-transform: scale(1.6, 1.6);
  -webkit-transition: all 0.4s ease-out;
  -moz-transition: all 0.4s ease-out;
  -ms-transition: all 0.4s ease-out;
  -o-transition: all 0.4s ease-out;
}
</style>
<script setup>
var startNum
var currentNum

function addClassDelayed(jqObj, c, to) {
  setTimeout(function () {
    jqObj.addClass(c)
  }, to)
}

function anim() {
  addClassDelayed($('#countdown'), 'puffer', 600)
  if (currentNum == 0) currentNum = startNum - 1
  else currentNum--
  $('#countdown').html(currentNum + 1)
  $('#countdown').removeClass('puffer')
}

$(function () {
  startNum = 3
  currentNum = startNum
  $('#countdown').html(currentNum) // init first time based on n
  self.setInterval(function () {
    anim()
  }, 1325)
})
</script>
