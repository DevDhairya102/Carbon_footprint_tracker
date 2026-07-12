# Deployment Guide: Vercel & Render

This guide provides step-by-step instructions to deploy the **Carbon Footprint Tracker** to production.

---

## 1. Deploy the Backend on Render (Python FastAPI)

Render is an excellent platform for hosting Python/FastAPI backends. Follow these steps:

### Step 1: Create a Render Account
Go to [Render](https://render.com) and sign up using your GitHub account.

### Step 2: Create a New Web Service
1. Click **New +** in the dashboard and select **Web Service**.
2. Connect your GitHub repository containing the carbon footprint tracker project.

### Step 3: Configure the Service
In the configuration screen, set the following values:
* **Name**: `carbon-footprint-backend` (or any name you prefer)
* **Region**: Choose the one closest to your location
* **Branch**: `main` (or whichever branch you push your code to)
* **Root Directory**: `backend`
* **Runtime**: `Python`
* **Build Command**: `pip install -r requirements.txt`
* **Start Command**: `uvicorn app:app --host 0.0.0.0 --port 10000`

### Step 4: Set Environment Variables
Scroll down to the **Environment Variables** section and add:
1. **Key**: `FRONTEND_URL`
   * **Value**: `https://your-frontend-app.vercel.app` *(You will get this URL in the next section after deploying on Vercel. You can update this value later.)*

### Step 5: Click Deploy
Render will pull your code, install Python dependencies, load the ML model file from the relative path, and spin up the server.

> [!NOTE]
> Render's free tier services spin down after 15 minutes of inactivity. When you make the first request after a long time, it can take ~50 seconds to spin back up.
>
> **SQLite DB Warning**: The backend stores history and goals in a local SQLite file (`data/carbon_tracker.db`). On Render's free tier, the file system is ephemeral. Database entries will reset when the container restarts. If database persistence is critical, consider attaching a persistent disk in Render (paid tier) or integrating a database service like Supabase / PostgreSQL.

---

## 2. Deploy the Frontend on Vercel (React)

Vercel is the premium platform for hosting frontend React applications.

### Step 1: Create a Vercel Account
Go to [Vercel](https://vercel.com) and sign up with GitHub.

### Step 2: Import Your Project
1. In the Vercel dashboard, click **Add New** -> **Project**.
2. Select your repository.

### Step 3: Configure the Project
Adjust the settings as follows:
* **Framework Preset**: `Create React App`
* **Root Directory**: Click *Edit* and select the `frontend` folder.
* **Build & Development Settings**: Vercel will automatically configure this for Create React App (`npm run build`).

### Step 4: Add Environment Variables
Expand the **Environment Variables** section and add:
1. **Key**: `REACT_APP_API_URL`
   * **Value**: `https://your-backend-app.onrender.com` *(Replace this with the actual URL Render provides for your deployed backend, without a trailing slash)*

### Step 5: Deploy
Click **Deploy**. Vercel will build the React bundle and deploy it.

---

## 3. Post-Deployment Checklist (Connecting Frontend and Backend)

Once both deployments are successful:
1. Copy the **Vercel Frontend URL** (e.g., `https://carbon-footprint-tracker.vercel.app`).
2. Go back to your **Render Backend Dashboard** -> **Environment** page.
3. Update the `FRONTEND_URL` environment variable value to match your Vercel URL.
4. Render will automatically rebuild or restart the service to apply the new CORS policy.

You're done! The React app will now talk to the FastAPI backend successfully.
