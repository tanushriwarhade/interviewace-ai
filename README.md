<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/05838916-6efb-4253-a999-294119ba533f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Vercel

1. Make sure `vercel.json` is included in the project root.
2. Set `GEMINI_API_KEY` as an environment variable in the Vercel project settings.
3. Deploy the app from the branch containing these changes.
4. The app uses `/api/interview` as a serverless function, so the deployment must include the `api/` folder.
