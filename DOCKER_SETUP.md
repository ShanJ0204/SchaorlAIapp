# Docker Installation Guide for ScholarMatchAI

## 🐳 Installing Docker Desktop on Windows

### Step 1: Download Docker Desktop
1. Go to: https://www.docker.com/products/docker-desktop/
2. Click "Download for Windows"
3. Download the Docker Desktop Installer.exe file

### Step 2: System Requirements Check
Before installing, ensure your system meets these requirements:

**Windows Requirements:**
- Windows 10 64-bit: Pro, Enterprise, or Education (Build 19041 or higher)
- OR Windows 11 64-bit: Home or Pro version 21H2 or higher
- WSL 2 feature enabled
- Virtualization enabled in BIOS
- At least 4GB RAM (8GB recommended)

### Step 3: Enable WSL 2 (Windows Subsystem for Linux)
Open PowerShell as Administrator and run:
```powershell
# Enable WSL and Virtual Machine Platform
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

# Restart your computer
shutdown /r /t 0
```

After restart, set WSL 2 as default:
```powershell
wsl --set-default-version 2
```

### Step 4: Install Docker Desktop
1. Run the Docker Desktop Installer.exe as Administrator
2. Follow the installation wizard
3. Make sure "Use WSL 2 instead of Hyper-V" is checked
4. Complete the installation and restart if prompted

### Step 5: Verify Installation
Open Command Prompt or PowerShell and run:
```bash
docker --version
docker-compose --version
```

You should see version information for both commands.

### Step 6: Start Docker Desktop
1. Launch Docker Desktop from Start Menu
2. Wait for Docker to start (whale icon in system tray)
3. You should see "Docker Desktop is running" notification

## 🚀 Quick Test
Test Docker with a simple command:
```bash
docker run hello-world
```

If you see "Hello from Docker!" message, Docker is working correctly!

## ⚡ Alternative: Docker without Desktop
If Docker Desktop doesn't work, you can use Docker Engine with WSL 2:

1. Install Ubuntu from Microsoft Store
2. Install Docker Engine in Ubuntu:
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

## 🔧 Troubleshooting

**Common Issues:**

1. **Virtualization not enabled:**
   - Restart computer and enter BIOS
   - Enable Intel VT-x or AMD-V
   - Enable Hyper-V in Windows Features

2. **WSL 2 kernel update needed:**
   - Download from: https://aka.ms/wsl2kernel
   - Install and restart

3. **Docker Desktop won't start:**
   - Check Windows version compatibility
   - Ensure WSL 2 is properly installed
   - Try running as Administrator

4. **Permission errors:**
   - Add your user to "docker-users" group
   - Restart Docker Desktop

## 📞 Need Help?
If you encounter issues:
1. Check Docker Desktop logs (Settings → Troubleshoot → Show logs)
2. Visit Docker documentation: https://docs.docker.com/desktop/windows/
3. Docker community forum: https://forums.docker.com/

Once Docker is installed, we can proceed with running ScholarMatchAI! 🎉