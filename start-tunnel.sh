#!/bin/bash
echo "Starting Cloudflare Tunnel for Next.js App..."
echo ""
echo "Make sure your Next.js dev server is running on port 3000!"
echo "If not, run 'npm run dev' in another terminal first."
echo ""
echo "Starting tunnel..."
cloudflared tunnel --url http://localhost:3000

