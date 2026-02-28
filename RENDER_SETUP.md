# StyleHub - PostgreSQL Setup on Render

This guide will help you set up a cloud PostgreSQL database on Render for your StyleHub e-commerce application.

## Prerequisites

- A [Render](https://render.com/) account
- Your StyleHub project ready

## Step 1: Create a PostgreSQL Database on Render

1. Log in to your [Render Dashboard](https://dashboard.render.com/)

2. Click on **"New +"** in the top right corner

3. Select **"PostgreSQL"** from the dropdown menu

4. Fill in the following details:
   - **Name**: `stylehub-db` (or any name you prefer)
   - **Database Name**: `stylehub`
   - **User**: `stylehub_user` (or your preferred username)
   - **Password**: Create a strong password and save it somewhere safe
   - **Region**: Select the region closest to you
   - **PostgreSQL Version**: Use the latest version (15 or 16)

5. Click **"Create Database"** button

6. Wait a few moments for the database to be provisioned

## Step 2: Get Database Connection Details

Once your database is created:

1. Click on the database name in the dashboard

2. Scroll down to the **"Connections"** section

3. You'll find the **"Internal Database URL"** - this looks like:
   ```
   postgres://username:password@hostname:5432/database_name
   ```

4. Copy this connection string (you'll need it for your backend)

## Step 3: Configure Your Backend

### Option A: Environment Variables (Recommended)

Update your `backend/.env` file with the Render database credentials:

```env
PORT=5000
DB_USER=your_render_username
DB_PASSWORD=your_render_password
DB_HOST=your_render_hostname
DB_PORT=5432
DB_NAME=stylehub
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=production
```

Or use the full connection string:

```env
DATABASE_URL=postgres://username:password@hostname:5432/database_name
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=production
PORT=5000
```

### Option B: Update db.js for Production

If you're using the full connection string, update `backend/db.js`:

```javascript
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});
```

## Step 4: Deploy Backend to Render

1. In your Render dashboard, click **"New +"**

2. Select **"Web Service"**

3. Connect your GitHub repository containing the backend code

4. Configure the following:
   - **Name**: `stylehub-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`

5. Add the following **Environment Variables**:
   - `DATABASE_URL`: Your PostgreSQL connection string from Step 2
   - `JWT_SECRET`: A secure random string
   - `NODE_ENV`: `production`
   - `PORT`: `5000`

6. Click **"Create Web Service"**

## Step 5: Update Frontend API URL

Update your frontend to point to the production backend:

1. Create a `.env.production` file in the frontend directory:
   ```
   VITE_API_URL=https://your-backend-service.onrender.com/api
   ```

2. Or update the `frontend/src/services/api.js` to use your production URL:
   ```javascript
   const API_BASE_URL = 'https://your-backend-service.onrender.com/api';
   ```

## Step 6: Verify Deployment

1. Once deployed, visit your backend URL
2. Test the API endpoints to ensure database connection works
3. The database tables will be created automatically on first request

## Database Schema

The following tables are automatically created:
- `users` - Customer accounts
- `categories` - Product categories
- `products` - Product inventory
- `orders` - Customer orders
- `order_items` - Individual items in orders
- `promotions` - Discount codes and promotions

## Troubleshooting

### Database Connection Issues

1. Check that your Render database is running
2. Verify the connection string is correct
3. Ensure your backend service is allowed to connect to the database (Render handles this automatically)

### SSL/TLS Errors

If you see SSL errors, make sure your `db.js` includes:
```javascript
ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
```

### Empty Database

The first time you make a request to the API, the database tables will be created automatically with sample data (categories, products, and promotions).

## Useful Links

- [Render PostgreSQL Documentation](https://render.com/docs/databases)
- [Render Deploy Guide](https://render.com/docs/deploy)
