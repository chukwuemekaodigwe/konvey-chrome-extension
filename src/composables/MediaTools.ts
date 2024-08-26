const mediaConstraints = {
  video: {
    width: 1280,
    height: 720,
  },
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    sampleRate: 44100,
  },
}

export function getWidthAndHeight(quality: string) {
  const res = [
    {
      name: 'sd',
      data: { width: 480, height: 360 },
    },
    {
      name: 'sd',
      data: { width: 640, height: 480 },
    },

    { name: 'hd', data: { width: 1280, height: 720 } },
    { name: 'fhd', data: { width: 1920, height: 1080 } },
    { name: '2k', data: { width: 2560, height: 1440 } },
    { name: '4k', data: { width: 3840, height: 2160 } },
  ]

  return res.find((item) => item.name === quality)?.data
}


export async function captureScreen(properties: any) {
  mediaConstraints.audio = properties.audio ? mediaConstraints.audio : false
  mediaConstraints.video = getWidthAndHeight(properties.quality)
  console.log(mediaConstraints)

  const screenStream =
    await navigator.mediaDevices.getDisplayMedia(mediaConstraints)
  return screenStream
}

export async function captureCamera(properties: any) {
  mediaConstraints.audio = properties.audio ? mediaConstraints.audio : false
  mediaConstraints.video = getWidthAndHeight(properties.quality)
  console.log(mediaConstraints)

  const cameraStream =
    await navigator.mediaDevices.getUserMedia(mediaConstraints)
  //return await recordStream(cameraStream)
  return cameraStream
}

export async function captureBoth(properties: any) {
  const screenStream = await captureScreen(properties)
  const audioStream = await captureCamera(properties)

  const stream = new MediaStream([
    ...screenStream.getTracks(),
    ...audioStream.getTracks(),
  ])

  return await recordStream(stream)
  //return stream
}

export function recordStream(stream: MediaStream) {
  // const stream = await captureScreen()

  const recorder = new MediaRecorder(stream)
  const type = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
    ? 'video/mp4;codecs=avc1'
    : 'video/webm;codec=h246'

  let chunks = []
  let url = ''
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data)
      url = getUrl(chunks, type)
    }
  }

  recorder.onstop = () => {
    const blobUrl = getUrl(chunks, type)
    chunks = []

    url = blobUrl
    // download(blobUrl, 'my-recording')
  }

  recorder.start(200)
  return url
}

function getUrl(chunks, type) {
  const blob = new Blob(chunks, {
    type: type,
  })

  const url = URL.createObjectURL(blob)
  return url
}

export function stopRecord(recorder) {
  recorder.stream.getTracks().forEach((track) => track.stop())
}

export async function getUserPermission() {
  return new Promise((resolve, reject) => {
    //console.log('Getting user permission for microphone access...')

    // Using navigator.mediaDevices.getUserMedia to request microphone access
    navigator.mediaDevices
      .getUserMedia({ audio: true, video: true })
      .then((stream) => {
        // Permission granted, handle the stream if needed
        console.log('Microphone access granted')
        resolve(stream)
      })
      .catch((error) => {
        console.error('Error requesting microphone permission', error)

        // Handling different error scenarios
        if (error.name === 'Permission denied') {
          reject('MICROPHONE_PERMISSION_DENIED')
        } else {
          reject(error)
        }
      })
  })
}
