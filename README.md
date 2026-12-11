# 🍛 Rasoi Royale — Indian Restaurant Website

A modern, fully responsive one-page website for a fictional Indian restaurant, built with **pure HTML, CSS and JavaScript** — no frameworks, no libraries, no images.

Every dish on the site is an illustration drawn in code with SVG, so the whole site loads fast and works without a single photo.

> ⚠️ This is a **demo / portfolio project**. Rasoi Royale is a fictional restaurant; the reviews, address and phone numbers are sample content, and no real orders or bookings are sent.

---

## ✨ Features

- **Interactive menu:** 30 Indian dishes across 7 categories, with category tabs, live search, a veg-only toggle, spice levels and veg/non-veg markers
- **Quick view:** tap any dish to see its details and what it pairs well with
- **Shopping cart:** add/remove items, quantity controls, 5% GST, and a working coupon code (`ROYAL20` — 20% off orders above ₹999)
- **Checkout flow:** choose Delivery, Takeaway or Dine-in, with form validation and an order confirmation screen
- **Chef's Specials:** featured dishes and an offer banner with a live countdown timer
- **Reviews:** average rating, star breakdown bars, a swipeable review carousel, and a "Write a Review" form with a star picker; new reviews appear instantly
- **Table reservation:** validates name, Indian mobile number and email, blocks past dates, disables time slots that have already passed today, and shows a booking ID
- **Contact section:** illustrated map, a live "Open now / Closed" status, copy-address button and newsletter signup
- **Animations:** preloader, scroll-reveal effects, animated counters, floating cards, a rotating thali, a scrolling marquee and button hover effects
- **Responsive design:** works on desktop, tablet and mobile, with a slide-out menu on small screens
- **Accessibility:** keyboard navigation, focus states, ARIA labels and support for reduced-motion settings
- **Remembers your cart and reviews** in the browser using `localStorage`

---

## 🛠️ Built With

| Technology | Used for |
|---|---|
| **HTML5** | Page structure and semantic sections |
| **CSS3** | Layout (Grid & Flexbox), animations, transitions and responsive design |
| **JavaScript (ES6)** | Menu filtering, cart, forms, reviews, slider and scroll effects |
| **SVG** | Hand-coded illustrations of every dish |
| **Google Fonts** | Playfair Display, Poppins and Great Vibes |
| **Font Awesome** | Icons |

---

## 📁 Project Structure

```
rasoi-royale/
├── index.html        # Page markup: all sections
├── css/
│   └── style.css     # All styles, animations and responsive rules
└── js/
    ├── data.js       # Menu items, specials and sample reviews (edit content here)
    ├── dish-art.js   # Draws each dish as an SVG illustration
    └── main.js       # All interactions: menu, cart, checkout, reviews, booking
```

---

## 🚀 How to Run

1. Clone the repository
   ```bash
   git clone https://github.com/your-username/rasoi-royale.git
   ```
2. Open the folder and double-click `index.html`, or open it with **Live Server** in VS Code.

No installation or build step is needed.

---

## ✏️ Customising

- **Change dishes, prices or reviews:** edit `js/data.js`
- **Change colours:** edit the variables at the top of `css/style.css` (`--maroon`, `--saffron`, `--gold`, `--cream`)
- **Change restaurant details:** edit the text in `index.html`

---

## 🎨 Colour Palette

| Colour | Hex |
|---|---|
| Royal Maroon | `#7A1F1F` |
| Deep Maroon | `#2B0A0C` |
| Saffron | `#F0A036` |
| Brass Gold | `#D6A54F` |
| Warm Cream | `#FDF7EC` |

---

## 👤 Author

**Your Name**
- LinkedIn: [your-profile](https://www.linkedin.com/in/your-profile)
- GitHub: [@your-username](https://github.com/your-username)

Open to freelance website projects. Feel free to reach out!

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
