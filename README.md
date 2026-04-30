# 🏢 Real Estate Triage Agent

AI-powered customer message classification and response generation for real estate support teams.

---

## 📁 Project Structure

```
real-estate-triage/
├── backend/
│   ├── main.py           # FastAPI server
│   ├── requirements.txt  # Python dependencies
│   └── .env.example      # Environment variable template
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js
        ├── index.js
        └── index.css
```

---

## ✅ Prerequisites

Make sure you have the following installed:

| Tool | Version | Download |
|------|---------|----------|
| Python | 3.9+ | https://python.org |
| Node.js | 16+ | https://nodejs.org |
| npm | (comes with Node) | — |

---

## 🔑 Step 1 — Get Your OpenRouter API Key

1. Go to **https://openrouter.ai** and create a free account
2. Navigate to **API Keys** in your dashboard
3. Click **Create Key** and copy the key (starts with `sk-or-...`)

---

## 🐍 Step 2 — Set Up the Backend

Open a **terminal** and run:

```bash
# Navigate to backend folder
cd real-estate-triage/backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file from the template
cp .env.example .env
```

Now **open the `.env` file** and paste your OpenRouter API key:

```
OPENROUTER_API_KEY=sk-or-your-actual-key-here
```

Start the backend server:

```bash
uvicorn main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

✅ Test it: Open http://localhost:8000/health — you should see `{"status":"ok"}`

---

## ⚛️ Step 3 — Set Up the Frontend

Open a **second terminal** (keep the backend running):

```bash
# Navigate to frontend folder
cd real-estate-triage/frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The browser will automatically open at **http://localhost:3000**

---

## 🚀 Step 4 — Use the App

1. The UI loads at **http://localhost:3000**
2. Type or paste a customer message into the text area
3. (Optional) Click one of the **sample message buttons** to auto-fill a test case
4. Click **Analyze Message**
5. View the structured output:
   - **Intent** — message category
   - **Urgency** — priority level (Low / Medium / High / Critical)
   - **Entities** — extracted customer name, property ID, booking ID, dates, location
   - **Response** — AI-generated professional reply

---

## 🧪 Sample Test Messages

**Inquiry:**
> Hi, I'm Sarah Johnson. I'd like to check availability for Property ID PROP-2234 from March 10 to March 17.

**Complaint:**
> The AC in unit PROP-1010 (Booking #BK-5521) has been broken for 3 days! We checked in on June 1st and need this fixed NOW!

**Emergency:**
> EMERGENCY! Water is flooding from the ceiling in Room 204 at Oceanview property PROP-3301. Need immediate help!

**Cancellation:**
> I need to cancel booking BK-9923 for Property PROP-4450. Check-in was July 20. Please process the cancellation.

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| `OPENROUTER_API_KEY not set` | Check your `.env` file exists in the `backend/` folder |
| CORS error in browser | Make sure the backend is running on port 8000 |
| `npm install` fails | Upgrade Node.js to v16+ |
| `ModuleNotFoundError` | Re-run `pip install -r requirements.txt` with your venv active |
| Port 8000 already in use | Run `uvicorn main:app --reload --port 8001` and update App.js fetch URL |

---

## 🔄 Stopping the Servers

- Backend: Press `Ctrl + C` in the backend terminal
- Frontend: Press `Ctrl + C` in the frontend terminal
