let cameraId = 'konveycamera'
let camera = document.getElementById(cameraId)
let konvey_shape = chrome.storage.local.get('konvey_shape')
let loader;
// check if camera exists
if (camera) {
  //console.log('camera found', camera)
  // make sure it is visible
  document.querySelector('#konveycamera').style.display = 'block'
  document.querySelector('#konveycamera').style.visibility = 'hidden'
} else {
  // console.log('CONTENT-SCRIPT')
  const cameraElement = document.createElement('iframe')

  cameraElement.id = cameraId
  cameraElement.setAttribute(
    'style',
    `
  position: fixed;
  width:250px;
  height:240px;
  bottom:15px;
  right:15px;
  background: none;
  z-index: 999999;
  border:none;
  overflow: hidden;
  display: none !important;
  border-radius: 0px;
  `
  )

  // set permiissions on iframe - camera and microphone
  cameraElement.setAttribute('allow', 'camera; microphone')
  // console.log('teteteet')

  // Drag and drop functionality
  let isDragging = false
  let offsetX, offsetY
  cameraElement.addEventListener('mousedown', (e) => {
    isDragging = true
    offsetX = e.clientX - cameraElement.getBoundingClientRect().left
    offsetY = e.clientY - cameraElement.getBoundingClientRect().top
  })

  cameraElement.addEventListener('mousemove', (e) => {
    if (isDragging) {
      cameraElement.style.left = e.clientX - offsetX + 'px'
      cameraElement.style.top = e.clientY - offsetY + 'px'
    }
  })

  cameraElement.addEventListener('mouseup', () => {
    isDragging = false
  })

  cameraElement.src = chrome.runtime.getURL('./camera.html')
  document.body.appendChild(cameraElement)
  document.querySelector('#konveycamera').style.display = 'block'

  let style = document.createElement('style')
  style.textContent = `
  .page-loader {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.7);
    z-index: 9999;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .loading body {
    overflow: hidden;
  }

  .loader {
  border: 6px solid #f3f3f3; /* Light grey */
  border-top: 6px solid #3498db; /* Blue */
  border-left: 6px solid #3498db; /* Blue */
  border-radius: 50%;
  width: 60px;
  height: 60px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}`

  loader = document.createElement('div')
  let loading = document.createElement('div')

  loader.classList.add('page-loader')
  loading.classList.add('loader')

  // loader.appendChild(loading)
  // document.body.appendChild(style)
  // document.body.appendChild(loader)

  document.querySelector('#konveycamera').style.visibility = 'hidden'
}

chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.type == 'notice' && msg.target == 'start_camera') {

    document.querySelector('#konveycamera').style.borderRadius = `${
      konvey_shape.konvey_shape != 'rounded'
        ? konvey_shape.konvey_shape == 'square'
          ? '0%'
          : '10%'
        : '50%'
    } !important;`
    document.querySelector('#konveycamera').style.visibility = 'visible'

  } else if (msg.type == 'notice' && msg.target == 'stop_camera') {
    document.querySelector('#konveycamera').style.visibility = 'hidden'
  }
})

export {}
