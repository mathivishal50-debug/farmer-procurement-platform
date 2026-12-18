# Farmer Procurement Schedule and Status Platform

A simple web app to schedule crop pickups from farmers and track each lot through its status:
**Scheduled → Confirmed → Collected → Delivered → Paid** (or Cancelled).

## Features
- Add, edit and delete procurement records (farmer, village, crop, quantity, rate, pickup date)
- One-click status advance on every row
- Dashboard: total lots, pickups in the next 7 days, undelivered lots, payment due, total value
- Filter by status and search by farmer, crop or village
- Export all records to CSV
- Data is saved in your browser (localStorage), so no backend is needed

## Run in VS Code
1. Open this folder in VS Code (File > Open Folder).
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.
   (You can also double-click `index.html` to open it in a browser.)

## Upload to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Farmer Procurement Schedule and Status Platform"
git branch -M main
git remote add origin https://github.com/<your-username>/farmer-procurement-platform.git
git push -u origin main
```
Create the empty repository on github.com first, then run the commands above in the VS Code terminal.

## Publish it free (optional)
In the repo go to Settings > Pages, set the source to the `main` branch and root folder. Your site will be live at `https://<your-username>.github.io/farmer-procurement-platform/`.

## Project structure
- `index.html` page layout
- `style.css` styling
- `script.js` all app logic
