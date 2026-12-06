
# FreshTrack — CIM 343 Final Project

**Live Website:** https://freshtrack-final.onrender.com

**Video Presentation:** [Watch my FreshTrack presentation](https://drive.google.com/file/d/1XstS7Qhp5vr7tD30ic1WabmexgSdzwz0/view?usp=sharing)

**GitHub Repository:** https://github.com/zoyarattani/FreshTrack-Final

## About FreshTrack

FreshTrack is a grocery tracking website I created to help people keep track of what they have at home and when their food expires.

I came up with this idea because it's easy to forget about groceries in the fridge or pantry. I wanted to create a simple way for users to organize their food, check expiration dates, and hopefully reduce food waste.

I originally designed FreshTrack as a concept website earlier in the semester and expanded it into a working application for my final project.

## Features

- **Grocery Tracking:** Users can add groceries by entering the name, category, quantity, and expiration date.
- **Dashboard:** Displays active groceries, items expiring soon, expired items, and groceries that have been used.
- **Expiration Tracking:** Automatically labels groceries as fresh, expiring soon, or expired based on their entered dates.
- **Search and Filters:** Users can search for groceries and filter items by status.
- **Grocery Management:** Items can be marked as used or wasted, restored, or deleted.
- **Data Visualizations:** A bar chart shows grocery quantities by category, while a doughnut chart shows active, used, and wasted grocery entries.
- **Database Storage:** Grocery information remains saved when the page is refreshed.
- **Responsive Design:** The website adjusts to different screen sizes.

## User Flow

1. The user opens FreshTrack and sees the dashboard.
2. They add a grocery with its name, category, quantity, and expiration date.
3. The grocery appears in the list with its current expiration status.
4. They can search for groceries or mark items as used or wasted.
5. The dashboard and charts update to reflect the changes.

## Wireframes

### Dashboard

```text
+------------------------------------------------------+
| FRESHTRACK                                           |
| Dashboard | My Groceries | Insights | About          |
+------------------------------------------------------+
|                                                      |
|                 Dashboard Overview                   |
|                                                      |
|  Active  |  Expiring Soon  |  Expired  |  Used        |
|                                                      |
|  Expiration Reminder                                 |
+------------------------------------------------------+
```

### Grocery Management

```text
+------------------------+-----------------------------+
| Add a Grocery          | My Groceries                |
|                        |                             |
| Grocery Name [      ]  | Search [               ]    |
|                        |                             |
| Category [          ]  | Filter [ Active         ]   |
|                        |                             |
| Quantity [          ]  | Grocery Name                |
|                        | Expiration Date             |
| Expiration Date [   ]  | Status                      |
|                        |                             |
| [Add to My Groceries]  | [Used] [Wasted] [Delete]    |
+------------------------+-----------------------------+
```

### Grocery Insights

```text
+------------------------------------------------------+
|                   Grocery Insights                   |
+--------------------------+---------------------------+
| Groceries by Category    | How You're Using Groceries|
|                          |                           |
|        Bar Chart         |       Doughnut Chart      |
|                          |                           |
| Quantities by Category   | Active / Used / Wasted    |
+--------------------------+---------------------------+
```

## Technologies Used

- **HTML and CSS:** Website layout, styling, and responsive design
- **JavaScript:** User interactions and dynamic updates
- **Node.js and Express.js:** Backend server and API routes
- **PostgreSQL:** Database for the deployed application
- **SQLite:** Local database used during development
- **Chart.js:** Data visualizations
- **Render:** Website hosting and deployment

## Design Choices

I kept the dark green and cream color scheme from my original FreshTrack website because I wanted the final application to have the same overall style.

I organized the website with the dashboard at the top, followed by the grocery list and charts. I wanted users to be able to quickly check their groceries without having to navigate through several different pages.

The color-coded expiration labels and dashboard reminders make it easier to see which groceries might need attention.

## Final Project

For this project, I turned my original FreshTrack concept into a working data-driven application. Users can now save and manage groceries, track expiration dates, and view their information through interactive charts.

The application is deployed on Render and uses PostgreSQL to store grocery records.
