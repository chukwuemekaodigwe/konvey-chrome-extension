// create a stop button to trigger recording stop

const videoElement = document.createElement('button')
videoElement.setAttribute(
  'style',
  `
  background-color: red;
  color: white;
  border: none;
  cursor: pointer;
  font-size: medium;
  position: fixed;
  bottom: 20px;
  right: 45%;
  padding: 15px;
`
)

videoElement.addEventListener('click', () => {
  await chrome.runtime.sendMessage({ type: 'stop-recording', target: 'offscreen' })
})

videoElement.innerText = 'Stop Recording'
let icon = document.createElement('span')
icon.classList.add('mdi mdi-stop')
videoElement.appendChild(icon)
document.body.appendChild(videoElement)
