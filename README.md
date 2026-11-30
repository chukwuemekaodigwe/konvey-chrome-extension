# Konvey Videography – Browser Screen Recorder

**A Chrome extension for recording screens, creating tutorials and sharing recordings through public links.**

Konvey Videography is a browser extension designed to make screen recording, tutorial creation and video sharing easier. It allows users to capture their screens, record walkthroughs and demonstrations, and share completed recordings with clients, colleagues and other collaborators through automatically generated public links.

Built with **Vue 3, TypeScript, Vite and Chrome Extension Manifest V3**, Konvey combines browser media APIs with Chrome's extension architecture to provide an integrated recording experience without requiring users to install a separate desktop recording application.

---

## Overview

Screen recordings are an effective way to explain processes, demonstrate products, provide feedback and communicate technical instructions. However, recording and sharing these demonstrations can involve switching between multiple applications and services.

Konvey brings this workflow into the browser.

Users can initiate a screen recording, capture a tutorial or demonstration, optionally include audio and use the extension's camera functionality while recording. Once a recording is completed, it can be uploaded and shared using a public link.

### Key capabilities

- **Screen recording:** Capture screen activity using the browser's screen-sharing capabilities.
- **Tutorial creation:** Record walkthroughs, demonstrations and instructional videos.
- **Camera integration:** Support for displaying a camera overlay while working in the browser.
- **Audio capture:** Capture microphone audio and combine it with the recording workflow.
- **Screenshot capture:** Capture screenshots as part of the extension's functionality.
- **Video processing:** Use browser-native media recording capabilities to collect and process recorded media.
- **Public sharing:** Upload recordings to the Konvey platform and share them through public links.
- **Browser integration:** Run recording controls and supporting functionality through Chrome extension interfaces.

---

## Screenshots and Demonstration

Visual demonstrations of the extension will be added here.

### Extension interface

![Konvey extension interface](screenshots/extension-interface.png)

### Screen recording in progress

![Konvey screen recording](screenshots/screen-recording.png)

### Camera overlay

![Konvey camera overlay](screenshots/camera-overlay.png)

### Recording and sharing

![Konvey recording sharing interface](screenshots/recording-sharing.png)

**Demo video:** [Add a link to a short demonstration video]

> Replace the example image paths with actual screenshots from the extension. Remove any sections for which screenshots are not available.

---

## Architecture

Konvey uses the Chrome Extension Manifest V3 architecture, separating browser interaction, recording operations and the user interface into different execution contexts.

Rather than performing every operation inside the extension popup, the application uses background processing, content scripts and an offscreen document to coordinate its recording functionality.

### Main components

#### 1. Background service worker

The background service worker coordinates extension activities and communication between different parts of the application.

Its responsibilities include:

- Handling extension installation and update events.
- Managing active browser tab changes.
- Communicating with content scripts.
- Managing the offscreen recording document.
- Initiating recording workflows.
- Coordinating messages between extension components.
- Managing relevant extension state through Chrome storage.

Relevant Chrome APIs include:

- `chrome.runtime`
- `chrome.tabs`
- `chrome.storage`
- `chrome.scripting`
- `chrome.offscreen`

#### 2. Offscreen document

One of the important architectural decisions in Konvey is the use of Chrome's Offscreen Documents API.

The offscreen document provides a dedicated environment for media-related operations that should not depend on the lifetime of the popup or a visible extension page.

It handles:

- Screen capture requests.
- Media stream management.
- MediaRecorder operations.
- Audio stream acquisition.
- Audio stream processing and mixing.
- Recording lifecycle management.
- Preparing recorded media for subsequent processing and upload.

The extension creates the offscreen document when recording functionality is required and communicates with it through Chrome's extension messaging APIs.

#### 3. Content scripts

Content scripts provide functionality that interacts with the active browser tab.

They are responsible for browser-page integration, including camera overlay functionality and communication with the background service worker.

The background component can inject the content script when required and send messages to control the camera interface.

#### 4. Vue application interfaces

The extension uses Vue 3 to provide its user-facing interfaces.

Its application structure includes separate extension interfaces for functionality such as:

- Popup interactions.
- Dashboard and recording management.
- Installation and update screens.
- Recording-related application pages.
- Shared components and utilities.

This separation allows the different extension interfaces to operate independently while sharing application functionality.

---

## Technologies and Browser APIs

### Core technologies

| Technology | Purpose |
|---|---|
| JavaScript / TypeScript | Application logic and browser integration |
| Vue 3 | User interface development |
| Vue Composition API | Component and application logic |
| Vite | Development and build tooling |
| Chrome Extension Manifest V3 | Browser extension architecture |
| Pinia | Application state management |
| Tailwind CSS | Interface styling |
| DaisyUI | UI components and styling utilities |
| Vue Router | Application navigation |

### Browser and media APIs

| API | Usage |
|---|---|
| `navigator.mediaDevices.getDisplayMedia()` | Screen capture |
| `navigator.mediaDevices.getUserMedia()` | Microphone and camera access |
| `MediaRecorder` | Recording media streams |
| `MediaStream` | Managing captured media tracks |
| `AudioContext` | Audio processing and stream mixing |
| `chrome.offscreen` | Creating and managing offscreen documents |
| `chrome.runtime` | Extension messaging and lifecycle events |
| `chrome.tabs` | Active tab management |
| `chrome.scripting` | Dynamic content-script injection |
| `chrome.storage` | Local extension state and user data |
| Picture-in-Picture API | Supporting video presentation functionality |

---

## How Screen Recording Works

The recording workflow combines the browser's native media capabilities with Chrome's extension architecture.

The general workflow is as follows:

1. The user initiates a recording through the extension interface.
2. The background service worker receives the recording request.
3. The extension creates or reuses its offscreen document.
4. The offscreen document requests screen-sharing permission through `getDisplayMedia()`.
5. Where audio recording is enabled, the extension requests microphone access through `getUserMedia()`.
6. The captured media streams are managed and processed using the MediaStream and MediaRecorder APIs.
7. Audio streams can be combined using the Web Audio API.
8. MediaRecorder collects the recording data in chunks.
9. When recording stops, the resulting media is prepared for the next stage of the recording workflow.
10. The recording can be uploaded to the Konvey platform for sharing.

Screen capture is initiated through the browser's permission-controlled media capture mechanism, allowing users to choose what they want to share.

---

## Recording Upload and Public Sharing

Konvey connects its browser extension to the Konvey backend platform to support recording uploads and sharing.

The extension uses authenticated API communication to submit recording information and media to the backend.

The integration includes:

- Retrieving locally stored user authentication information.
- Preparing recording data for upload.
- Sending video data using multipart form submissions.
- Authenticating API requests using bearer tokens.
- Communicating with the Konvey recording upload endpoint.
- Making completed recordings available through the platform's sharing workflow.

The recording service is responsible for making uploaded recordings accessible through their public sharing links.

**Backend API:** `https://api.konvey.app`

The extension and backend work together to provide a recording-to-sharing workflow without requiring users to manually manage video files and hosting.

---

## Project Structure

The project follows a modular browser extension structure.

```text
src/
├── background/       # Background service worker
├── content-script/  # Browser page integration
├── offscreen/       # Recording and media processing
├── popup/            # Extension popup interface
├── dashboard/        # Dashboard interface
├── addon/            # Recording-related application interface
├── options/          # Extension settings
├── setup/            # Installation and update screens
├── components/       # Shared Vue components
├── pages/            # Shared application pages
├── assets/           # Static assets
└── utils/             # Shared utilities

dist/                 # Production build output
```

*The structure above describes the main application areas; individual files and directories may vary across project versions.*

---

## Development and Build

Konvey uses Vite as its development and build tool.

### Prerequisites

- Node.js
- pnpm
- A Chromium-based browser supporting the required Manifest V3 APIs

### Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_REPOSITORY_NAME
```

Install dependencies:

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

### Production build

```bash
pnpm build
```

### Loading the extension locally

1. Open Chrome.
2. Navigate to `chrome://extensions`.
3. Enable Developer mode.
4. Select **Load unpacked**.
5. Select the generated `dist` directory.

---

## Permissions and Privacy

Konvey uses browser permissions to provide its recording and extension functionality.

Depending on the functionality enabled, these include permissions for:

- Accessing active browser tabs.
- Injecting content scripts.
- Accessing screen-sharing capabilities.
- Accessing microphone and camera media.
- Managing offscreen documents.
- Storing extension state.
- Communicating with the Konvey backend.

Screen and media capture are subject to browser permission prompts and user consent.

Recordings may contain sensitive information visible on the user's screen. Users should take care not to record or share confidential information unintentionally.

---

## Engineering Considerations

Some of the interesting engineering aspects of this project include:

- Working with Chrome Extension Manifest V3 and its service worker lifecycle.
- Separating media processing from the popup interface using offscreen documents.
- Coordinating communication between background scripts, content scripts and extension pages.
- Managing browser media streams and their lifecycle.
- Working with MediaRecorder and Web Audio APIs.
- Handling asynchronous recording operations and browser permission requests.
- Integrating browser functionality with authenticated backend services.
- Building a multi-interface extension application using Vue 3 and TypeScript.

These architectural decisions make the project a practical exploration of browser extension development and browser-native media capabilities.

---

## Project Status

Konvey Videography was developed as a browser-based recording and sharing application.

This repository contains the Chrome extension implementation. The recording upload and public sharing functionality also depends on the associated Konvey backend platform.

---

## Acknowledgements

The project uses the Vite and Vue 3 browser extension development ecosystem, including the [vite-vue3-chrome-extension-v3](https://github.com/mubaidr/vite-vue3-chrome-extension-v3) starter template.

Additional technologies and libraries are credited to their respective authors and maintainers.

---

**Konvey Videography**  
*Record. Explain. Share.*

