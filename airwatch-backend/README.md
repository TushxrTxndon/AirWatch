# AirWatch NCR Backend

This is the backend API for the AirWatch NCR application, built with Node.js, Express, and MongoDB.

## Features

- **Authentication**: JWT-based auth (Register, Login, Profile).
- **Social Reporting**: Users can post pollution reports with images and location.
- **Voting System**: Upvote/downvote reports (affects user reputation).
- **Interactive Map**: API for heatmap data based on report density context.
- **Gamification**: Shop system to buy items with earned coins.
- **Image Upload**: Integrated with Cloudinary.

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Create a `.env` file in the root directory and add the following:
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    clOUDINARY_CLOUD_NAME=your_cloud_name
    CLOUDINARY_API_KEY=your_api_key
    CLOUDINARY_API_SECRET=your_api_secret
    ```

3.  **Run Server**
    ```bash
    # Development mode
    npm run dev

    # Production mode
    npm start
    ```

## API Endpoints

- **Auth**: `/api/auth`
- **Posts**: `/api/posts`
- **Map**: `/api/map`
- **Shop**: `/api/shop`
