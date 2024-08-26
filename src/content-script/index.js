let cameraId = 'konveycamera'
let camera = document.getElementById(cameraId)
let konvey_shape

// Function to initialize the camera
function initializeCamera() {
  if (camera) {
    document.querySelector('#konveycamera').style.display = 'block'
    document.querySelector('#konveycamera').style.visibility = 'hidden'
  } else {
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

    cameraElement.setAttribute('allow', 'camera; microphone')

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

    // Add styles for loader (your existing style code here)
    // ...

    document.querySelector('#konveycamera').style.visibility = 'hidden'
  }
}

// Initialize camera on script load
initializeCamera()

// Load konvey_shape from storage
chrome.storage.local.get('konvey_shape', (result) => {
  konvey_shape = result.konvey_shape
})

// Message listener
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'ping') {
    sendResponse({status: 'ok'})
    return true
  }

  if (msg.type == 'notice' && msg.target == 'start_camera') {
    const cameraElement = document.querySelector('#konveycamera')
    if (cameraElement) {
      cameraElement.style.borderRadius = `${
        konvey_shape != 'rounded'
          ? konvey_shape == 'square'
            ? '0%'
            : '10%'
          : '50%'
      } !important;`
      cameraElement.style.visibility = 'visible'
    } else {
      console.error('Camera element not found')
    }
  } else if (msg.type == 'notice' && msg.target == 'stop_camera') {
    const cameraElement = document.querySelector('#konveycamera')
    if (cameraElement) {
      cameraElement.style.visibility = 'hidden'
    } else {
      console.error('Camera element not found')
    }
  }
})

export { }
