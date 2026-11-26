# ContactHub — Smart Contact Manager

A small, dependency-light contact manager that runs entirely in the browser. Add, edit, search and organise contacts, star your favorites and keep emergency numbers one tap away. Everything is stored in `localStorage`, so there is no backend to set up.

**Live demo:** https://contacthub-contact-manager-iota.vercel.app/

## Features

- Add, edit and delete contacts, with a confirmation step before deleting
- Profile photo upload (or coloured initials when there is no photo)
- Live search by name, phone number or email
- Favorites and Emergency lists with one-tap call buttons
- Live counters for total, favorite and emergency contacts
- Form validation with Egyptian phone support (`01[0125]xxxxxxxx`, also accepts `+20` / `0020` prefixes)
- Responsive layout: side panels move below the list on small screens
- Data persists between visits (`localStorage`)

## Project structure

```
contacthub/
├── index.html          # Page structure: navbar, stats, list, side panels, modal
├── Styles/
│   ├── main.css        # Project styles (tokens, layout, cards, modal)
│   ├── bootstrap.min.css
│   └── all.min.css     # Font Awesome
├── JS/
│   ├── index.js        # App logic
│   └── bootstrap.bundle.min.js
├── Images/
│   └── avatar-4.jpg    # Navbar avatar
└── README.md
```

### How `JS/index.js` is organised

| Section | What it does |
| --- | --- |
| Setup | DOM references and shared state |
| Storage | Load / save contacts; gives older saves an `id` |
| Helpers | HTML escaping, initials, phone cleaning, toasts |
| Templates | Functions that return HTML for cards and side items |
| Render | Draws the list, side panels and counters |
| Validation | One rules table for name, phone and email |
| Modal & form | Open / close, read / fill the form, save, delete |
| Events | A single delegated listener for all card buttons |

### How `Styles/main.css` is organised

Design tokens live in `:root` (colors, radius, shadow). Reusable pieces — `.icon-*`, `.chip-*`, `.tag-*`, `.act-*` — are small modifiers on a shared base, so a new color or action is a one-line addition.

## Run locally

No build step is needed.

1. Download or clone the project.
2. Open `index.html` in your browser, or serve the folder with any static server (for example the VS Code *Live Server* extension).

An internet connection is needed only for the Inter font and SweetAlert2 (loaded from a CDN).

## Data format

Contacts are saved under the `contacts` key in `localStorage`:

```json
{
  "id": "lq3k9x2a1b2c",
  "userName": "Ahmed Ali",
  "userPhone": "01012345678",
  "userEmail": "ahmed@example.com",
  "userAddress": "Giza, Egypt",
  "userGroup": "friends",
  "userNotes": "",
  "userFav": true,
  "userEmergency": false,
  "userImage": ""
}
```

## Built with

HTML5 · CSS3 · Vanilla JavaScript · [Bootstrap 5](https://getbootstrap.com/) · [Font Awesome](https://fontawesome.com/) · [SweetAlert2](https://sweetalert2.github.io/)