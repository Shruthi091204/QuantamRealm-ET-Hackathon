# ET Concierge AI

**Your Personalised Guide to the Economic Times Ecosystem**

ET Concierge AI is a dynamic, chat-first front door to the entire Economic Times ecosystem. Most users only discover ~10% of what ET has to offer. This AI concierge conducts a fast, engaging 3-minute profiling session to map each user's financial life (goals, income, investment experience) to the perfect combination of ET products: from ET Prime for news, to ET Money for mutual funds, to ET Edge for networking.

## 🚀 Key Features

* **Real-time AI Profiling:** A conversational interface that dynamically builds the user's profile on the screen as they answer questions.
* **Smart Ecosystem Mapping:** A proprietary scoring engine (`products.js`) that ranks and recommends specific products across News, Financial Services, Learning, and Networking based on user data.
* **Multilingual Text-to-Speech (TTS):** Automatic translation and voice playback in 9 different languages (English, Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam).
* **"Breaking News" Interrupt (Demo Feature):** Pressing `Ctrl + B` simulates an emergency market event (e.g., an RBI rate cut), immediately interrupting the chat and dynamically updating the user's recommended product roadmap to prioritize "ET Markets Live".
* **Persistent Sessions:** User data is saved to a persistent JSON backend. Returning users receive a completely different, actionable conversation flow (e.g., "Welcome back, based on your portfolio, would you like to explore Loans Against Mutual Funds?").

## 🛠 Tech Stack

* **Frontend:** Vanilla HTML, CSS (Custom Design System with animations), and plain JavaScript. No heavy frameworks, ensuring lightning-fast load times.
* **Backend:** Node.js + Express.js
* **Database:** Native JSON file system parsing for lightweight session and user persistence.
* **APIs:** Browser Web Speech API (TTS), MyMemory Translation API.

## ⚙️ Running Locally

1. Ensure [Node.js](https://nodejs.org/) is installed.
2. Clone this repository and navigate to the root directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your browser to `http://localhost:3000`.

## 🎨 Design System

The application utilizes a premium dark mode color palette reflecting the authoritative brand of The Economic Times:
* **Deep Black / Carbon:** conveying premium authority.
* **ET Red (#D0021B):** used for accents, branding, and active states.
* **Glassmorphism:** subtle transparency and blur effects on navigation and profile cards.
* **Micro-interactions:** smooth CSS animations for typing indicators, chat bubbles, and progress rings.

---
*Built for the Economic Times Hackathon.*
