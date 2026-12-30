# NiceTry

## About the Project

NiceTry is an AI-powered browser extension designed to detect dark patterns on websites and flag them. It helps users recognize deceptive or manipulative interface elements and make more informed choices while browsing.

"A privacy focused browser extension, to shield you from the darkness of the web."

This project was submitted to the CodeSolstice Hackathon, organised by Society TDS of NSUT.

The submitted presentation is available in [docs/!SubmissionPPT.pdf](docs/%21SubmissionPPT.pdf).

Project website live [here](https://aryan6600.github.io/NiceTry/).

## Extension in Action

The following video will demonstrate NiceTry in action and show how it highlights dark patterns on websites.

### Demo: Detecting and highlighting dark patterns

[![Video thumbnail: NiceTry detects and highlights dark patterns on websites](https://img.youtube.com/vi/URvDXwr3TBE/hqdefault.jpg)](https://youtu.be/URvDXwr3TBE)

## How to Use NiceTry

1. Clone the repository:

   ```bash
   git clone https://github.com/Aryan6600/NiceTry.git
   cd NiceTry
   ```

2. Open Chrome or another Chromium-based browser and navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the `browser` directory from the cloned repository.
5. Open the extension popup and browse to a website to use NiceTry.

### Installation tutorial: Loading NiceTry in Helium(Chromium-based)

[![Video thumbnail: How to install NiceTry as an unpacked Chrome extension](https://img.youtube.com/vi/B4iBWPO-RL0/hqdefault.jpg)](https://www.youtube.com/watch?v=B4iBWPO-RL0)


## AI Use Disclaimer

The project idea was iterated on using Google's Gemini Helium model, and this README was written by Copilot. For the browser extension, Aryan6600 decided the logic flow, while AI was used as a throughput multiplier for repetitive implementation tasks, such as creating the popup layout.

AI tools used:
- Google Gemini : For iterating over the ideas for this hackathon and this project.
- ChatGPT: For debugging and research about training ML model.
- Github Copilot: For research and debugging about browser extension, and creating the product page. 

## Contributors

- **Anik Kumar ([anikkumarbest](https://github.com/anikkumarbest))** - Trained the ML model for classifying text as dark patterns, converted it to ONNX format.
- **Aryan Tiwari ([Aryan6600](https://github.com/Aryan6600))** - Built the extension frontend and embedded the trained model in the extension.

## Code Walkthrough

### Watch both contributors explain the NiceTry code:

[![Video thumbnail: NiceTry contributors explain the code](https://img.youtube.com/vi/7TNh3Q2tnWs/hqdefault.jpg)](https://youtu.be/7TNh3Q2tnWs)
