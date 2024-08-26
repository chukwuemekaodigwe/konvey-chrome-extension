let cameraStream
let camaeraElement
let videoElement
const runCode = async () => {
  camaeraElement = document.querySelector('#konvey_camera_inner')

  // first request permission to use camera and microphone
  const permissions = await navigator.permissions.query({
    name: 'camera',
  })

  // prompt user to enable camera and microphone
  if (permissions.state === 'prompt') {
  //  console.log('trigger the permissions dialog')
    await navigator.mediaDevices.getUserMedia({ audio: false, video: true })
    return
  }

  if (permissions.state === 'denied') {
    alert('Camera permissions denied')
    return
  }

  const konvey_shape = await chrome.storage.local.get('konvey_shape')
  const startCamera = async () => {
    videoElement = document.createElement('video')
    videoElement.setAttribute(
      'style',
      `
      width: 250px;
      height:240px;
      border-radius: ${
        konvey_shape.konvey_shape != 'rounded'
          ? konvey_shape.konvey_shape == 'square'
            ? '0%'
            : '10%'
          : '50%'
      };
      transform: scaleX(-1);
      object-fit: cover;
      border: none;
      `
    )

    // ${konvey_shape.konvey_shape == 'rounded' ? '50%' : (konvey_shape.konvey_shape == 'square' ? '0%' : '10%')},
    videoElement.setAttribute('autoplay', true)
    videoElement.setAttribute('muted', true)

    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        height: { min: 360, ideal: 720, max: 1080 },
        width: { min: 640, ideal: 1280, max: 1920 },
        frameRate: { min: 30, ideal: 60, max: 120 },
      },
    })

    videoElement.srcObject = cameraStream
    camaeraElement.appendChild(videoElement)

    //
  }

  startCamera()
}

function enterPip() {
  videoElement.onloadedmetadata = () => {
    if (
      document.pictureInPictureEnabled &&
      !videoElement.disablePictureInPicture
    ) {
      try {
        if (document.pictureInPictureElement) {
          document.exitPictureInPicture()
        }

        videoElement.requestPictureInPicture()
      } catch (err) {
       // console.error(err)
      }
    }
  }
}

function exitPip() {
  if (
    document.pictureInPictureEnabled &&
    !videoElement.disablePictureInPicture
  ) {
    try {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture()
      }
    } catch (err) {
     // console.error(err)
    }
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop())
    camaeraElement.removeChild(videoElement)
    cameraStream = null
  }
}

chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.type == 'notice' && msg.target == 'start_camera') {
    runCode()
  } else if (msg.type == 'notice' && msg.target == 'stop_camera') {
    stopCamera()
  } else if (msg.type == 'notice' && msg.target == 'exit') {
  }
})


// window.addEventListener('blur', function () {
//   console.log('blur')
//   enterPip()
// })

// window.addEventListener('focus', function () {
//   console.log('focus')
//   exitPip()
// })
