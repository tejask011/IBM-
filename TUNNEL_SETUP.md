# Setting up Cloudflare Tunnel for Public Access

This guide will help you create a public URL (like `https://your-app-name.trycloudflare.com`) for your Next.js application.

## Prerequisites

1. **Cloudflare Tunnel (cloudflared)** must be installed
2. **Next.js dev server** must be running on port 3000

## Installation Steps

### Step 1: Install Cloudflare Tunnel

#### Windows (PowerShell):
```powershell
# Download and install cloudflared
# Option 1: Using winget (Windows 11/10)
winget install --id Cloudflare.cloudflared

# Option 2: Manual download
# Visit: https://github.com/cloudflare/cloudflared/releases
# Download the Windows .exe and add to PATH
```

#### macOS:
```bash
brew install cloudflare/cloudflare/cloudflared
```

#### Linux:
```bash
# Download the latest release
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x cloudflared-linux-amd64
sudo mv cloudflared-linux-amd64 /usr/local/bin/cloudflared
```

### Step 2: Start Your Next.js App

In one terminal, start your development server:
```bash
npm run dev
```

Wait for it to start (usually runs on `http://localhost:3000`)

### Step 3: Start the Tunnel

#### Windows:
```bash
# Double-click start-tunnel.bat or run in PowerShell:
.\start-tunnel.bat

# OR run directly:
cloudflared tunnel --url http://localhost:3000
```

#### macOS/Linux:
```bash
chmod +x start-tunnel.sh
./start-tunnel.sh

# OR run directly:
cloudflared tunnel --url http://localhost:3000
```

### Step 4: Get Your Public URL

After running cloudflared, you'll see output like:
```
+--------------------------------------------------------------------------------------------+
|  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):  |
|  https://random-words-here.trycloudflare.com                                               |
+--------------------------------------------------------------------------------------------+
```

**Copy that URL** - that's your public URL! You can share it with anyone.

## Alternative: Using ngrok (if Cloudflare doesn't work)

If you prefer ngrok instead:

1. **Install ngrok:**
   - Visit: https://ngrok.com/download
   - Extract and add to PATH

2. **Start ngrok:**
   ```bash
   ngrok http 3000
   ```

3. **Get your URL** from the ngrok dashboard (usually `https://random-id.ngrok.io`)

## Troubleshooting

- **Port already in use**: Make sure nothing else is using port 3000
- **Tunnel not working**: Ensure your Next.js app is running first
- **Connection refused**: Check that `npm run dev` started successfully
- **Firewall issues**: You may need to allow cloudflared through Windows Firewall

## Notes

- The tunnel URL changes each time you restart cloudflared (unless you use a named tunnel)
- The tunnel will close when you stop the cloudflared process
- For a permanent URL, consider setting up a named tunnel (requires Cloudflare account)

