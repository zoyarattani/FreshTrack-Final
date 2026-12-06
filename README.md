# FreshTrack — CIM 343 Final Project

Live Website: https://freshtrack-final.onrender.com

## Final Video Presentation
[Watch my FreshTrack presentation](https://drive.google.com/file/d/1XstS7Qhp5vr7tD30ic1WabmexgSdzwz0/view?usp=sharing)

GitHub Repository: https://github.com/zoyarattani/FreshTrack-Final

FreshTrack is a grocery tracking website that helps users keep track of what they have at home and when their groceries expire.

Users can add groceries, view expiration dates, mark items as used or wasted, and see charts showing their grocery data.

The website uses Express.js, PostgreSQL, and Chart.js.


FreshTrack is a grocery-tracking web application. It lets you add groceries, save expiration dates, mark items as used or wasted, and see inventory visualizations. It keeps the green and cream color scheme of the earlier FreshTrack concept website.

## What works

- Add groceries with name, category, quantity, and expiration date
- Save, retrieve, update status, and delete grocery records
- Search and filter the list; highlight items nearing/past their entered expiration dates
- Live dashboard counts, category bar chart, and usage doughnut chart
- Responsive layout for desktop and mobile
- Node/Express API with SQLite for local development and PostgreSQL when deployed to Render

**Important:** Barcode scanning, automatic email reminders, and user accounts are *not* part of this version. Dates are entered by the user. Do not claim these features in your video unless you implement them.

## Run in GitHub Codespaces (easy option)

1. Upload the project files to your final-project GitHub repository (or open the project folder in Codespaces).
2. Open the terminal in that folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open forwarded port `3000`. The site will be at `/` (you do not need a `/chart` route).
6. Add 2–3 grocery items with different expiration dates and categories. Refresh the page to confirm they persist.

Requires Node.js **22.13 or newer**. The SQLite local database is saved to `data/freshtrack.sqlite` and is excluded from Git.

## Deploy on Render with a persistent database

**Do not deploy with SQLite on a free Render Web Service.** Its filesystem is ephemeral. Use Render PostgreSQL so records persist between instances and redeploys.

1. Commit and push these files to a GitHub repository.
2. In Render, choose **New > Postgres**. Create a database (Free plan is available but expires after 30 days). Keep your database and web service in the same region.
3. Copy the database's **Internal Database URL**. Treat it as secret; never commit it to GitHub.
4. In Render, select **New > Web Service**, connect the GitHub repository, and choose Node.
5. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
6. In the web service's Environment settings, add `DATABASE_URL` using your database's Internal Database URL. Set `NODE_VERSION` to `22.16.0` or another supported 22+ release if needed.
7. Deploy and open the generated `.onrender.com` URL.
8. Test add, used, wasted, delete, and persistence after refresh/restart. Take screenshots for your final demo.

Render free PostgreSQL expires 30 days after creation. Back up any important class data before then.

## Suggested demonstration video (2–3 minutes)

1. Explain why people forget groceries and what FreshTrack solves.
2. Show adding a grocery and seeing its category/expiration date appear.
3. Add an item that expires soon; show the dashboard warning.
4. Mark something as Used, then show the charts change.
5. Refresh the page to show the database saved changes.
6. Explain that Express handles routes, PostgreSQL stores records on Render, and Chart.js displays the data.
7. Show the wireframes/user flow from your earlier project brief and link your GitHub repository.

## User flow / quick wireframes

```
OPEN FRESHTRACK
      |
      v
DASHBOARD (summary cards and warnings)
      |
      v
ADD GROCERY (name, category, quantity, date)
      |
      v
MY GROCERIES (view, search, mark Used or Wasted, delete)
      |
      v
INSIGHTS (category bar chart and status doughnut chart)
```

### Dashboard wireframe

```
+------------------------------------------------------+
| FRESHTRACK     Dashboard  My Groceries  Insights      |
+------------------------------------------------------+
| Active [ ]  Expiring Soon [ ]  Expired [ ]  Used [ ]  |
| Notice: These groceries should be checked soon        |
+------------------+-----------------------------------+
| Add a Grocery    | My Groceries                      |
| Name [        ]  | Item   Date   Status   Actions     |
| Category [    ]  |                                   |
| Quantity [    ]  |                                   |
| Date [        ]  |                                   |
| [Add to Groceries]                                   |
+------------------+-----------------------------------+
| Category Chart             | Used/Wasted Chart        |
+------------------------------------------------------+
```

## Tech stack

- HTML, CSS, vanilla JavaScript
- Express.js (REST endpoints)
- SQLite (local development via `node:sqlite`)
- PostgreSQL (`pg`) in Render
- Chart.js via CDN

This is a new final-project implementation. It does not change the user's original GitHub repository automatically.
