<!-- PR Title format: type: brief description of changes (e.g., fix: tooltip positioning on scroll) -->

### Description
Summarize what changed and why.

### Related Issue
<!-- Use "Closes #<number>" to auto-close on merge, or "Refs #<number>" if partially addressed. -->
Closes #<issue-number>

### Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Refactor / Chore (no functional change)
- [ ] Documentation update
- [ ] CI / Tooling update

### Implementation Details
- Change 1
- Change 2

### Testing Instructions
1. Load `browser/` as an unpacked extension at `chrome://extensions` (with **Developer mode** enabled), or click **Reload** if it is already loaded.
2. Refresh the test page and follow these steps to verify the change:
   - Step 1
   - Step 2
   - Expected result
3. Check the page DevTools console and the extension service worker console (`chrome://extensions` → **Inspect views: service worker**) for errors.
4. *(If changing `ML/`)* Re-run `ML/model.ipynb` and verify the ONNX output matches the scikit-learn pipeline.

> Note: No automated test, build, or lint scripts are currently configured in this repository. Describe all manual checks performed and any untested edge cases honestly.

### Screenshots
<!-- Attach screenshots or a brief recording for UI changes. Remove or write "N/A" if not applicable. -->

### Contributor Checklist
- [ ] Changes are scoped to a single issue and do not modify unrelated files
- [ ] Code follows the project's existing style and conventions
- [ ] Tested locally in a Chromium-based browser with relevant edge cases checked
- [ ] No new errors appear in the page or extension service worker console
- [ ] `browser/models/dark_pattern_model.onnx` and `browser/categories.js` remain in sync with `ML/` (if applicable)
- [ ] No secrets, `.env` values, `.venv/`, `*.zip` artifacts, or unintended debug logs are included
- [ ] Documentation (`README.md`, `CONTRIBUTING.md`) is updated if applicable
