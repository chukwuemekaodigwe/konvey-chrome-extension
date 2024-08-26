let currentTabId: number;
let prev: { konvey_prevId: number };

const OFFSCREEN_DOCUMENT_PATH = 'src/offscreen/index.html';
let creating: Promise<void> | null = null;

// Helper functions
async function hasOffscreenDocument(): Promise<boolean> {
  const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH);
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl],
  });
  return existingContexts.length > 0;
}

async function setupOffscreenDocument(): Promise<boolean> {
  if (!(await hasOffscreenDocument())) {
    if (creating) {
      await creating;
    } else {
      creating = chrome.offscreen.createDocument({
        url: chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH),
        reasons: ['USER_MEDIA', 'BLOBS', 'DISPLAY_MEDIA', 'WEB_RTC'],
        justification: 'Recording user media',
      });
      await creating;
      creating = null;
    }
  }
  return true;
}

async function closeOffscreenDocument() {
  if (await hasOffscreenDocument()) {
    await chrome.offscreen.closeDocument();
  }
}

async function injectCamera() {
  const tab = await chrome.tabs.query({ active: true, currentWindow: true });
  const tabId = tab[0].id;
  if (!tabId) return;

  try {
    await chrome.tabs.sendMessage(tabId, { type: 'ping' });
    await chrome.tabs.sendMessage(tabId, {
      target: 'start_camera',
      type: 'notice',
      data: {},
    });
  } catch (err) {
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content.js'],
    });
    await new Promise(resolve => setTimeout(resolve, 100));
    await chrome.tabs.sendMessage(tabId, {
      target: 'start_camera',
      type: 'notice',
      data: {},
    });
  }
}

async function removeCamera(tabId: number = 0) {
  if (!tabId) {
    const tab = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tab[0].id as number;
  }
  if (tabId) {
    chrome.tabs.sendMessage(tabId, {
      target: 'stop_camera',
      type: 'notice',
      data: {},
    });
  }
}

async function startRecording(message: any) {
  await setupOffscreenDocument();
  let user = await chrome.storage.local.get('konvey_user');
  chrome.runtime.sendMessage({
    target: 'offscreen',
    type: 'get-user-recording',
    data: { ...message, user: user },
  });
}

// Event listeners
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  currentTabId = activeInfo.tabId;
  prev = await chrome.storage.local.get('konvey_prevId');
  if (prev.konvey_prevId != currentTabId) {
    removeCamera(prev.konvey_prevId);
  }
  let s = await chrome.storage.local.get('small_camera_started');
  if (s.small_camera_started) {
    injectCamera();
  }
  chrome.storage.local.set({ konvey_prevId: currentTabId });
});

chrome.tabs.onUpdated.addListener(async (tabId) => {
  prev = await chrome.storage.local.get('konvey_prevId');
  if (prev.konvey_prevId != tabId) {
    removeCamera(prev.konvey_prevId);
  }
  let s = await chrome.storage.local.get('small_camera_started');
  if (s.small_camera_started) {
    injectCamera();
  }
  chrome.storage.local.set({ konvey_prevId: tabId });
});
// @ts-ignore
chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type == 'start_recording') {
    const tab = await chrome.tabs.query({ active: true, currentWindow: true });
    const tabId = tab[0].id;
    if (!tabId) return;

    chrome.tabs.sendMessage(tabId, {
      target: 'preload',
      type: 'notice',
      data: {},
    });

    startRecording(message);
  }

  if (message.type == 'videoUrl') {
    chrome.storage.local.set({ small_camera_started: false });
    await chrome.storage.local.set({ konvey_videoUrl: message.url });
    chrome.tabs.create({ url: chrome.runtime.getURL('src/addon/index.html') });
  }

  if (message.type == 'start_small') {
    injectCamera();
    chrome.storage.local.set({ small_camera_started: true });
  }
});

chrome.runtime.onInstalled.addListener(async (opt) => {
  if (opt.reason === 'install') {
    await chrome.storage.local.clear();
    chrome.tabs.create({
      active: true,
      url: chrome.runtime.getURL('./src/setup/index.html?type=install'),
    });
  }

  if (opt.reason === 'update') {
    chrome.tabs.create({
      active: true,
      url: chrome.runtime.getURL('./src/setup/index.html?type=update'),
    });
  }
});

chrome.storage.local.get('konvey_token', function (data) {
  if (data.konvey_token)
    chrome.action.setPopup({ popup: 'src/dashboard/index.html' });
});

chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.local.set({ small_camera_started: false });
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id) {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          target: 'stop_camera',
          type: 'notice',
          data: {},
        });
      } catch (error) {
        // Ignore errors, as some tabs might not have the content script
      }
    }
  }
});

self.onerror = function (message, source, lineno, colno, error) {
  console.info(
    `Error: ${message}\nSource: ${source}\nLine: ${lineno}\nColumn: ${colno}\nError object: ${error}`
  );
};

export { };
