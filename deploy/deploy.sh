#!/bin/bash
# ==============================================
# Kunntc Portfolio - Deploy to Hostinger VPS
# ==============================================
# Usage:
#   chmod +x deploy/deploy.sh
#   ./deploy/deploy.sh [username@host]
#
# Example:
#   ./deploy/deploy.sh root@185.220.101.xxx
#   ./deploy/deploy.sh user@yourdomain.com
# ==============================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Configuration
REMOTE="${1:-}"
REMOTE_DIR="/home/kunntc/portfolio"
LOCAL_DIST="dist-deploy.tar.gz"

if [ -z "$REMOTE" ]; then
    echo -e "${RED}Error: No remote server specified${NC}"
    echo -e "${YELLOW}Usage: $0 username@host-ip${NC}"
    echo -e "Example: $0 root@185.220.101.xxx"
    exit 1
fi

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  Kunntc Portfolio - Deploy Script${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# Step 1: Build the project locally
echo -e "${YELLOW}[1/6] Building the project...${NC}"
cd "$(dirname "$0")/.."

# Generate Prisma client
bun run db:generate

# Build Next.js
bun run build

echo -e "${GREEN}  Build complete!${NC}"

# Step 2: Package everything
echo -e "${YELLOW}[2/6] Packaging for deployment...${NC}"

tar -czf "$LOCAL_DIST" \
    .next/standalone/ \
    .next/static/ \
    public/ \
    prisma/ \
    package.json \
    bun.lock \
    .env.example \
    deploy/setup-remote.sh \
    deploy/kunntc-portfolio.service \
    deploy/nginx.conf \
    2>/dev/null

echo -e "${GREEN}  Package created: ${LOCAL_DIST} ($(du -h "$LOCAL_DIST" | cut -f1))${NC}"

# Step 3: Upload to server
echo -e "${YELLOW}[3/6] Uploading to server (${REMOTE})...${NC}"

ssh "$REMOTE" "mkdir -p $REMOTE_DIR"
scp "$LOCAL_DIST" "${REMOTE}:${REMOTE_DIR}/"

echo -e "${GREEN}  Upload complete!${NC}"

# Step 4: Extract and setup on server
echo -e "${YELLOW}[4/6] Setting up on remote server...${NC}"

ssh "$REMOTE" bash -s << REMOTE_SETUP
cd $REMOTE_DIR

# Extract
tar -xzf dist-deploy.tar.gz
rm dist-deploy.tar.gz

# Make scripts executable
chmod +x deploy/setup-remote.sh 2>/dev/null || true

echo "Files extracted successfully"
REMOTE_SETUP

echo -e "${GREEN}  Remote extraction complete!${NC}"

# Step 5: Run remote setup
echo -e "${YELLOW}[5/6] Running remote setup (install deps, DB, seed)...${NC}"

ssh "$REMOTE" "cd $REMOTE_DIR && bash deploy/setup-remote.sh"

echo -e "${GREEN}  Remote setup complete!${NC}"

# Step 6: Setup systemd service
echo -e "${YELLOW}[6/6] Setting up systemd service...${NC}"

ssh "$REMOTE" bash -s << SERVICE_SETUP
cd $REMOTE_DIR

# Copy service file and adjust paths
sed "s|/home/kunntc/portfolio|$REMOTE_DIR|g" deploy/kunntc-portfolio.service > /tmp/kunntc-portfolio.service
sudo cp /tmp/kunntc-portfolio.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable kunntc-portfolio
sudo systemctl restart kunntc-portfolio

echo "Service installed and started!"
SERVICE_SETUP

echo -e "${GREEN}  Service installed!${NC}"

# Cleanup local archive
rm -f "$LOCAL_DIST"

# Done!
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Your portfolio is now running at: ${CYAN}http://${REMOTE#*@}${NC}"
echo ""
echo -e "${YELLOW}Useful commands on the server:${NC}"
echo "  sudo systemctl status kunntc-portfolio   # Check status"
echo "  sudo systemctl restart kunntc-portfolio   # Restart"
echo "  sudo journalctl -u kunntc-portfolio -f   # View logs"
echo ""
echo -e "${YELLOW}Admin Panel:${NC}"
echo "  Double-click 'Settings' in sidebar or press Ctrl+Shift+A"
echo "  Username: admin / Password: admin123"
echo "  (Change credentials in .env before first seed!)"