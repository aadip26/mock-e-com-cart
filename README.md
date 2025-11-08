# Mock E-Commerce Cart

This is a minimal full-stack mock e-commerce cart project (backend + frontend).  
It was created as part of a 48-hour coding assignment.

---

## Project Structure

mock-ecom-cart/
│
├─ backend/ # Node.js + Express + sqlite3 backend
│ ├─ db.sqlite # SQLite database (auto-created)
│ ├─ index.js # Server entry
│ └─ README.md # Backend instructions
│
├─ frontend/ # Vite + React frontend
│ ├─ src/
│ ├─ index.html
│ └─ README.md # Frontend instructions
│
└─ README.md # This file


---

## Running Locally

1. Open **two terminals**.

2. Start the backend:

```bash
cd backend
npm install
npm start

3. Start the frontend:

cd frontend
npm install
npm run dev

4. Open http://localhost:3000
 in your browser.


 Features

. Display products fetched from backend.

. Add products to cart.

. Remove items from cart.

. Checkout with name & email form.

. Display receipt after checkout.



Notes

. The project is minimal and intended for a coding assignment.

. Optional improvements you can add:

. Update quantities in cart.

. Add per-user DB persistence.

. Add more API endpoints.

. Add frontend validation or tests.



GitHub Ready

Project is structured to push directly to a repository.

You can initialize a Git repo at the root:

    git init
    git add .
    git commit -m "Initial commit - Mock E-Commerce Cart"

. Then push to GitHub:

    git branch -M main
    git remote add origin <your-github-repo-url>
    git push -u origin main


. Enjoy building and testing your mock cart! 🚀 


This is **fully copy-paste ready** for your repo.  

If you want, I can also **prepare a `.gitignore` and VS Code workspace setup** so it’s truly ready for GitHub push. Do you want me to do that too?
