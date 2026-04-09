# Mushroom Organic Farm Website

This project is a complete starter website for an organic mushroom farm. It includes a home page, shop page, cart page, add to cart, remove from cart, order placement, contact form, about us page, Node.js backend, and MySQL database.

## Project structure

```text
mushroom website/
├── database/schema.sql
├── public/
│   ├── css/styles.css
│   ├── js/main.js
│   ├── js/shop.js
│   ├── js/cart.js
│   ├── js/contact.js
│   ├── index.html
│   ├── shop.html
│   ├── cart.html
│   ├── about.html
│   ├── contact.html
│   ├── robots.txt
│   └── sitemap.xml
├── src/config/db.js
├── .env.example
├── package.json
└── server.js
```

## Step-by-step setup

1. Install Node.js and MySQL on your computer.
2. Open this project folder in your terminal.
3. Run `npm install`.
4. Create a `.env` file in the root and copy values from `.env.example`.
5. Update your MySQL username and password in `.env`.
6. Open MySQL Workbench or MySQL command line.
7. Run the SQL inside `database/schema.sql`.
8. Start the server with `npm run dev` or `npm start`.
9. Open `http://localhost:3000` in your browser.

## Backend procedure

1. `server.js` starts the Express server.
2. `src/config/db.js` creates the MySQL connection pool.
3. `GET /api/products` loads products from MySQL.
4. `POST /api/contact` saves contact messages.
5. `POST /api/orders` saves orders and order items and updates stock.
6. `GET /api/health` checks if database connection works.

## Frontend procedure

1. `index.html` shows the homepage.
2. `shop.html` loads products from the API.
3. `main.js` handles shared cart logic with localStorage.
4. `shop.js` renders all products.
5. `cart.js` supports add quantity, remove cart item, and place order.
6. `contact.js` submits contact form data to the backend.
7. `styles.css` gives the full responsive design.

## Order placement flow

1. User visits the shop page.
2. Products are loaded from MySQL.
3. User clicks `Add to Cart`.
4. Cart data is stored in browser localStorage.
5. User visits the cart page.
6. User can increase quantity, decrease quantity, or remove items.
7. User fills the order form.
8. Frontend sends the order to `/api/orders`.
9. Backend checks stock and inserts order records into MySQL.
10. Backend reduces stock and returns an order ID.

## Make it accessible in Google

1. Test locally first.
2. Buy a domain and hosting that supports Node.js and MySQL.
3. Deploy this project to your hosting server.
4. Replace `http://localhost:3000` in `public/robots.txt` and `public/sitemap.xml` with your real domain.
5. Enable HTTPS on the live website.
6. Create or log in to Google Search Console.
7. Verify your domain.
8. Submit your sitemap URL such as `https://yourdomain.com/sitemap.xml`.

## Notes

- Add real farm details, contact info, and product images before going live.
- Add payment gateway integration if you want online payments.
- Add admin dashboard later if you want to manage products and orders visually.
