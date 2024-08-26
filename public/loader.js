document.addEventListener("DOMContentLoaded", function() {
  const loader = document.createElement("div");
  loader.id = "page-loader";
  loader.innerHTML = chrome.runtime.getURL("loader.html");
  document.body.appendChild(loader);

  document.body.classList.add("loading");

  window.addEventListener("load", function() {
    document.body.classList.remove("loading");
    loader.parentNode.removeChild(loader);
  });
});