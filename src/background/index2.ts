let currentTabId: number
let prev;

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  currentTabId = activeInfo.tabId
  prev = await chrome.storage.local.get('konvey_prevId')
  if (prev.konvey_prevId != currentTabId) {
    removeCamera(prev.konvey_prevId)
  }
  let s = await chrome.storage.local.get('small_camera_started')
  if (s.small_camera_started) {
    injectCamera()
  }
  chrome.storage.local.set({ konvey_prevId: currentTabId })
})

chrome.tabs.onUpdated.addListener(async (currentTabId) => {

  prev = await chrome.storage.local.get('konvey_prevId')
  if (prev.konvey_prevId != currentTabId) {
    removeCamera(prev.konvey_prevId)
  }

  let s = await chrome.storage.local.get('small_camera_started')
  if (s.small_camera_started) {
    injectCamera()
  }

  chrome.storage.local.set({ konvey_prevId: currentTabId })
})

chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type == 'start_recording') {
    const tab = await chrome.tabs.query({ active: true, currentWindow: true })
    let tabId = tab[0].id
    if (!tabId) return

    chrome.tabs.sendMessage(tabId, {
      target: 'preload',
      type: 'notice',
      data: {},
    })

    startRecording(message)
  }

  let url = chrome.runtime.getURL('src/addon/index.html')

  if (message.type == 'videoUrl') {
    chrome.storage.local.set({ small_camera_started: false })
    await chrome.storage.local.set({ konvey_videoUrl: message.url })
    chrome.tabs.create({ url: url })
  }

  if (message.type == 'start_small') {
    injectCamera()
    chrome.storage.local.set({ small_camera_started: true })
  }
})

/// For Camera and Screen recording
// This is the picture in picture view

async function injectCamera() {
  const tab = await chrome.tabs.query({ active: true, currentWindow: true })
  const tabId = tab[0].id
  if (!tabId) return
 
  try {
    await chrome.tabs.sendMessage(tabId, {
      target: 'start_camera',
      type: 'notice',
      data: {},
    })
  } catch (err) {
   // console.log(err)
  //  await chrome.scripting.executeScript({
  //     target: { tabId: tabId },
  //     files: ['content.js'],
  //   })
  //   await chrome.tabs.sendMessage(tabId, {
  //     target: 'start_camera',
  //     type: 'notice',
  //     data: {},
  //   })
  }

  // })

  // inject the content script into the current page
}

const removeCamera = async (tabId: number = 0) => {
  // eject the content script into the current page
  if (!tabId) {
    const tab = await chrome.tabs.query({ active: true, currentWindow: true })
    tabId = tab[0].id
  }

  chrome.tabs.sendMessage(tabId, {
    target: 'stop_camera',
    type: 'notice',
    data: {},
  })

  //console.log('eject into tab', tabId)
  // await chrome.scripting.executeScript({
  //   func: () => {
  //     const camera = document.querySelector('iframe#konveycamera')
  //     if (!camera) return
  //     document.querySelector('iframe#konveycamera')?.remove() // .style.display = "none";
  //   },
  //   target: { tabId },
  // })
}

const OFFSCREEN_DOCUMENT_PATH = 'src/offscreen/index.html'
let creating:any = null

async function hasDocument() {
  const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl],
  })

  // console.log(existingContexts)
  if (existingContexts.length > 0) {
    return true
  }
  return false
}

async function setupOffscreenDocument(path) {
  if (!(await hasDocument())) {
    if (creating) {
      await creating
    } else {
      creating = chrome.offscreen.createDocument({
        url: chrome.runtime.getURL(path),
        reasons: ['USER_MEDIA', 'BLOBS', 'DISPLAY_MEDIA', 'WEB_RTC'],
        justification: 'Recording user media ',
      })
      await creating
      // write code to claim offscreen as a client

      creating = null
    }
  }

  const offscreenUrl = chrome.runtime.getURL(path)
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl],
  })

  return true
}

async function closeOffscreenDocument() {
  if (!(await hasDocument())) {
    return
  }

  await chrome.offscreen.closeDocument()
}

async function startRecording(message) {
  await setupOffscreenDocument(OFFSCREEN_DOCUMENT_PATH)
  let user = await chrome.storage.local.get('konvey_user')
  chrome.runtime.sendMessage({
    target: 'offscreen',
    type: 'get-user-recording',
    data: { ...message, user: user },
  })
}

chrome.runtime.onInstalled.addListener(async (opt) => {
  if (opt.reason === 'install') {
    await chrome.storage.local.clear()
    chrome.tabs.create({
      active: true,
      url: chrome.runtime.getURL('./src/setup/index.html?type=install'),
    })
  }

  if (opt.reason === 'update') {
    // await chrome.storage.local.clear()
    //  chrome.action.setPopup({ popup: 'src/popup/index.html' })
    chrome.tabs.create({
      active: true,
      url: chrome.runtime.getURL('./src/setup/index.html?type=update'),
    })
  }
})

chrome.storage.local.get('konvey_token', function (data) {
  if (!data.konvey_token)
    chrome.action.setPopup({ popup: 'src/dashboard/index.html' })
})

self.onerror = function (message, source, lineno, colno, error) {
  console.info(
    `Error: ${message}\nSource: ${source}\nLine: ${lineno}\nColumn: ${colno}\nError object: ${error}`
  )
}

export {}
