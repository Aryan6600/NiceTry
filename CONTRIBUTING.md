# Contributing Guidelines

Thank you for considering contributing to NiceTry! We welcome help from everyone, whether you're fixing a typo, reporting a bug, improving the dark-pattern ML model, or building a new extension feature. Please read through these guidelines before getting started.

---

## Code of Conduct

We are committed to maintaining a welcoming, supportive environment for all contributors. Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

- Be **respectful, courteous, and constructive** in all interactions.
- **Work together, not against each other** — we are all here to improve the project.
- Anyone who violates this code of conduct **may be banned without prior notice**.

For security vulnerabilities, do **not** open a public issue. Follow the reporting instructions in [SECURITY.md](SECURITY.md).

---

## Getting Started

### Prerequisites

Make sure the following tools are available on your machine:

- A **Chromium-based browser** (such as Chrome, Helium, Brave, or Edge) with Manifest V3 and [CSS Custom Highlights API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlights_API) support.
- **Git**

*(Optional — only required if working on the ML pipeline in `ML/`)*:
- **Python 3** with `pandas`, `numpy`, `scikit-learn`, `skl2onnx`, `onnx`, `onnxruntime`, and `kagglehub` (see `ML/model.ipynb`).

### Local Development Setup

1. **Fork** the repository on GitHub: `https://github.com/Aryan6600/NiceTry`.
2. **Clone** your fork locally:

   ```bash
   git clone https://github.com/<your-username>/NiceTry.git
   cd NiceTry
   ```

3. **Add the upstream remote** so you can keep your fork in sync:

   ```bash
   git remote add upstream https://github.com/Aryan6600/NiceTry.git
   ```

### Repository Structure

| Path | Description |
| --- | --- |
| `browser/` | Manifest V3 extension source (`manifest.json`, `background.js`, `content.js`, `content.css`, `popup.html`, `popup.css`, `popup.js`, `categories.js`), bundled ONNX Runtime WebAssembly files (`browser/lib/`), and the deployed ONNX model (`browser/models/dark_pattern_model.onnx`). |
| `ML/` | Model training notebook (`model.ipynb`), synthetic data (`Synthetic_Data.csv`), label map (`category_mapping.json`), and exported model (`dark_pattern_model.onnx`). |
| `docs/` | Static project site deployed to GitHub Pages and the hackathon submission presentation. |
| `.github/workflows/static.yml` | GitHub Actions workflow that deploys `docs/` to GitHub Pages on pushes to `main`. |

### Loading and Running the Extension

No build step or package installation is required to run the browser extension.

1. Open your Chromium-based browser and navigate to `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `browser/` directory inside your cloned repository.
4. Browse to any website and open the NiceTry popup to inspect detected dark patterns or toggle **Scan** / **Stop**.

After editing files in `browser/`:

- Click the **Reload** icon on the NiceTry card in `chrome://extensions`.
- Refresh any open tab you are testing so the updated content script and styles load.

### Working on the ML Model *(Optional)*

If you are contributing to model training, data, or ONNX export:

1. Create and activate a virtual environment (`.venv/` is listed in `.gitignore`):

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

2. Install the packages used by `ML/model.ipynb`:

   ```bash
   pip install pandas numpy scikit-learn skl2onnx onnx onnxruntime kagglehub
   ```

3. Run `ML/model.ipynb` (note that it downloads the `krishuppal/dark-patterns` dataset via `kagglehub` and combines it with `ML/Synthetic_Data.csv`).
4. Verify the ONNX output matches the scikit-learn pipeline using the verification cell in `ML/model.ipynb`.
5. If you update the exported model or category mapping:
   - Keep `browser/models/dark_pattern_model.onnx` in sync with `ML/dark_pattern_model.onnx`.
   - Keep `browser/categories.js` in sync with `ML/category_mapping.json` (and update `::highlight(...)` rules in `browser/content.css` if category names change).

### Updating the Project Site (`docs/`)

`docs/index.html` is a standalone static page. You can preview edits by opening it directly in a browser. Pushes to `main` automatically deploy `docs/` to [GitHub Pages](https://aryan6600.github.io/NiceTry/) via `.github/workflows/static.yml`.

### First-Time Contributors

If this is your first time contributing to the project (or to open source), we recommend starting with issues labeled [good first issue](https://github.com/Aryan6600/NiceTry/issues?q=is%3Aissue+state%3Aopen+label%3A%22good+first+issue%22). These are well-scoped tasks designed to help you get familiar with the codebase and our workflow.

---

## How Contribution Works

1. **Check existing issues first** to see if there is something you'd like to work on.
2. If you found a bug or have a new feature idea, **create a new issue** using the appropriate template in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/):
   - [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md)
   - [Feature Request](.github/ISSUE_TEMPLATE/feature_request.md)
3. Comment to describe your plan and ask to be assigned to the issue. You may use the [Assignment Template](templates/ASSIGNMENT.md).
4. Wait for it to be assigned; if asked any questions, respond to them.
5. Complete the work on a new branch and test it locally.
6. Open a PR using the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md).
7. Respond to review comments.

---

## Before You Start

### Respect Other Contributors' Work and Time

- **Only work on an issue that no one else is currently working on.**
- Before asking for an issue, check if someone is already assigned to it:
  - **If no one is assigned:** You may ask to be assigned right away.
  - **If someone is assigned:** Give them time to complete their work. You may only ask to be reassigned if they **haven't opened a PR within 48 hours** of being assigned.

---

## Fork and Branch Workflow

1. Sync your local `main` branch with `upstream/main`:

   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. Create a new branch for your issue (do not commit directly to `main`):

   ```bash
   git checkout -b <type>/<short-description>
   ```

3. Make your changes and commit them with clear, descriptive messages:

   ```bash
   git status
   git add <files>
   git commit -m "<type>: concise description of the change"
   ```

4. Push the branch to your fork:

   ```bash
   git push -u origin <type>/<short-description>
   ```

5. Open a pull request against `Aryan6600/NiceTry`'s `main` branch and fill out `.github/PULL_REQUEST_TEMPLATE.md`.

### Branch Naming Conventions

Use a short, lowercase prefix followed by a hyphenated description:

| Prefix | Use For | Example |
| --- | --- | --- |
| `feat/` | New features or enhancements | `feat/popup-category-filter` |
| `fix/` | Bug fixes | `fix/tooltip-positioning` |
| `docs/` | Documentation or project site updates | `docs/update-setup-guide` |
| `chore/` | Maintenance, config, or repo tooling | `chore/contributing-docs` |
| `refactor/` | Code restructuring without behavior changes | `refactor/text-chunking` |

---

## Creating a Pull Request

- Use the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md) and fill in the details so reviewers have full context.
- The pull request should not change files outside the scope of the issue it is trying to solve; if it does, it may be rejected.
- Create a PR within **48 hours** of being assigned to the issue, otherwise it may be reassigned to someone else.
- Mark the PR as a **draft** if you are still working on it.

---

## Code Contribution Guidelines

- **Keep changes minimal and focused:** Match the existing vanilla JavaScript, HTML, and CSS style across `browser/` and `docs/`. Reuse existing helpers (for example, `globalThis.DARK_PATTERNS` in `browser/categories.js` and the highlight helpers in `browser/content.js`) rather than duplicating logic.
- **Respect extension execution contexts:** `browser/background.js` runs as an ES module service worker (`"type": "module"` in `browser/manifest.json`), while `browser/content.js` and `browser/popup.js` run as classic scripts that rely on `browser/categories.js` being loaded first.
- **Preserve user privacy:** NiceTry performs dark-pattern inference locally via ONNX Runtime WebAssembly. Do not send extracted page text or browsing history to external services.
- **Keep ML artifacts aligned:** Whenever updating `ML/dark_pattern_model.onnx` or `ML/category_mapping.json`, update the corresponding files in `browser/`.
- **Commit style:** Match the existing history using concise prefixes such as `feat:`, `fix:`, `docs:`, `chore:`, or `refactor:`.
- **Keep generated/local files out of Git:** Never commit `.env`, API keys, `.venv/`, `*.old`, or packaged `*.zip` files (these are ignored in `.gitignore`).
- **Update docs when needed:** If you change extension setup steps, permissions, categories, or ML dependencies, update `README.md` or `CONTRIBUTING.md` accordingly.

---

## Testing Requirements

There is currently **no automated test suite, build step, or linter** configured in this repository. Before submitting a pull request:

1. Reload the unpacked extension from `browser/` in `chrome://extensions`.
2. Manually test affected flows on real web pages — including dark-pattern highlighting, hover tooltips, dynamic XHR/SPA re-extraction, popup counts, and the **Scan** / **Stop** toggle.
3. Open DevTools on both the test page and the extension service worker (`chrome://extensions` → **Inspect views: service worker**) and verify there are no new errors.
4. *(If modifying `ML/`)* Re-run the ONNX verification cell in `ML/model.ipynb` and confirm the ONNX model matches the scikit-learn pipeline.
5. *(If modifying `docs/`)* Preview `docs/index.html` in a browser.
6. In your PR description, list the exact steps you tested and honestly call out anything that was not tested.

---

## Choosing Work

### Good First Issues

- If you are new to open source, issues tagged as `good first issue` are the best place to get started.
- Only work on issues that are not assigned to anyone.
- If there is already an open PR, pick a different issue.

For other issues, browse [unassigned issues sorted by recently updated](https://github.com/Aryan6600/NiceTry/issues?q=is%3Aissue+state%3Aopen+sort%3Aupdated-desc) to get started.

---

## Need Help?

Communication is key! If you have created an issue or opened a Pull Request and get stuck or need guidance, don't hesitate to communicate with other members and ask for help in the comments.
