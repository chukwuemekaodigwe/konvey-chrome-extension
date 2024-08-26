let creating: any // A global promise to avoid concurrency issues

async function setupOffscreenDocument(
  path: string,
  reason: string,
  desc: string
) {
  
  const offscreenUrl = chrome.runtime.getURL(path)
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl],
  })

  if (existingContexts.length > 0) {
    return existingContexts
  }

  // create offscreen document
  if (creating) {
    await creating
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: [reason],
      justification: desc,
    })
    await creating
    creating = null
  }
}

export default setupOffscreenDocument
