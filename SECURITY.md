# Security Policy

## Supported Versions

NiceTry is actively maintained on the default branch (`main`).

| Version | Supported |
| --- | --- |
| `main` (latest tag: `v1.1`) | Yes |
| Older snapshots (e.g., `v1.0`) | No |

## Known Security & Privacy Considerations

- **Local inference:** Text classification runs locally in the browser using ONNX Runtime WebAssembly (`browser/models/dark_pattern_model.onnx`). Extracted page text is not sent to external servers by the extension.
- **Extension permissions:** `browser/manifest.json` requests `<all_urls>` host permissions, `storage`, `tabs`, and `webRequest` in order to extract page text, highlight detected patterns, keep per-tab state in `chrome.storage.session`, and re-scan after dynamic XHR requests. The extension pages CSP also includes `'wasm-unsafe-eval'` to load the ONNX Runtime WASM module.
- **Debug logging:** `browser/background.js` currently logs visited tab URLs (`sender.tab?.url`) and detected snippet mappings to the extension service worker console. Contributors should avoid adding logging that persists or transmits sensitive page content.

## Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.

Instead, report suspected vulnerabilities privately using GitHub Private Vulnerability Reporting:

- https://github.com/Aryan6600/NiceTry/security/advisories/new

*(If private advisories are not yet enabled in the repository settings, contact the maintainer privately through their GitHub profile at https://github.com/Aryan6600 without posting exploit details publicly.)*

When submitting a report, please include:

- A clear summary of the issue and potential impact.
- Affected extension files, permissions, ML pipeline, or components.
- Steps to reproduce or a minimal proof of concept.
- Any suggested mitigation or fix, if you have one.

## Responsible Disclosure Guidelines

- Give the maintainer reasonable time to investigate and address the issue before disclosing details publicly.
- Do not access, alter, or delete data that does not belong to you, and avoid disruptive testing against shared or hosted environments.
- Good-faith reports are appreciated; we will coordinate disclosure details once a fix is ready.
