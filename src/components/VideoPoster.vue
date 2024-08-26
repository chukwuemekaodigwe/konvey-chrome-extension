<template>
  
  <div class="play-btn">
    <a href="#">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 26 26"
      >
        <polygon
          class="play-btn__svg"
          points="9.33 6.69 9.33 19.39 19.3 13.04 9.33 6.69"
        />
        <path
          class="play-btn__svg"
          d="M26,13A13,13,0,1,1,13,0,13,13,0,0,1,26,13ZM13,2.18A10.89,10.89,0,1,0,23.84,13.06,10.89,10.89,0,0,0,13,2.18Z"
        />
      </svg>
    </a>
  </div>
</template>
<style>
.play-btn {
  width: 70px;
  height: auto;
  margin: 0 auto;
  position: absolute;
  z-index: 9292902909029;
}
@media (max-width: 768px) {
  .play-btn {
    width: 70px
  }
}
.play-btn__svg {
  transition: 1s;
  /* fill: #1d2ba4; */
  fill: #fff;
  opacity: 0.5;
}

.play-btn:hover .play-btn__svg {
  fill: #a41d33;
  opacity: 1;
}
</style>
