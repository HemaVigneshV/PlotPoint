# PlotPoint: SAHE Archival Registry

**PlotPoint** is a digital literary registry and interactive campus map developed for the Siddhartha Academy of Higher Education (SAHE) Literary Club. It acts as a living archive, preserving the hidden stories, memories, and lore of the college campus by anchoring them to specific physical coordinates—buildings, labs, and gathering spots.

## ✨ Features

- **Serverless Architecture**: Utilizes Google Sheets as a live database. Stories submitted via Google Forms are automatically fetched as a CSV and rendered in real-time, completely eliminating the need for a traditional backend or database server.
- **Cinematic & Interactive UI**: Built with a sleek, dark-mode aesthetic featuring dynamic masonry layouts, interactive location cards, and smooth CSS animations.
- **Location-Based Lore**: Campus locations are categorized into blocks (e.g., Central Library, Mechanical Block, Canteen) and subdivided into specific rooms or areas.
- **Lightweight**: Clean, vanilla JavaScript handles the data parsing and DOM manipulation, ensuring high performance and a tiny footprint.

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript
- **Styling**: Custom CSS3 combined with Tailwind CSS (via CDN) for rapid utility classes, glassmorphism, and responsive design.
- **Database**: Google Sheets (CSV Export API)

## 🚀 Setup & Deployment

Because PlotPoint is a static, serverless application, setup is incredibly straightforward:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/HemaVigneshV/plotpoint.git
   cd plotpoint
   ```

2. **Configure the Database:**
   - Open `app.js`.
   - Locate the `SHEET_CSV_URL` constant at the top of the file.
   - Replace it with your published Google Sheet CSV export URL. 
   *(Note: Ensure your Google Sheet is set to "Anyone with the link can view" and you use the `/export?format=csv` endpoint).*

3. **Run Locally:**
   You can run it simply by opening `index.html` in any modern web browser. For the best experience, you can use a local server like VS Code's Live Server.

4. **Deployment:**
   Since it consists entirely of static HTML, CSS, and JS files, you can deploy PlotPoint instantly for free using **GitHub Pages**, **Vercel**, or **Netlify**.

## 📝 Submitting Lore

Users submit their stories through an integrated Google Form. The form collects timestamps, verified identities, locations, and the story content, which is then dynamically synced to the web interface.

## 📜 License

Copyright © 2026 Siddhartha Academy of Higher Education // Literary Club. All rights reserved.
