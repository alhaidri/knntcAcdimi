#!/bin/bash
# ==============================================
# Kunntc Portfolio - Remote Server Setup
# This script runs ON the VPS after file extraction
# ==============================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  Remote Server Setup${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# Step 1: Install Bun if not present
echo -e "${YELLOW}[1/5] Checking Bun installation...${NC}"
if ! command -v bun &> /dev/null; then
    echo "  Installing Bun..."
    curl -fsSL https://bun.sh/install | bash
    # Source bun for current session
    export BUN_INSTALL="$HOME/.bun"
    export PATH="$BUN_INSTALL/bin:$PATH"
    echo -e "${GREEN}  Bun installed!${NC}"
else
    echo -e "${GREEN}  Bun already installed: $(bun --version)${NC}"
fi

# Step 2: Install dependencies
echo -e "${YELLOW}[2/5] Installing dependencies...${NC}"
bun install --production 2>&1 | tail -5
echo -e "${GREEN}  Dependencies installed!${NC}"

# Step 3: Setup environment
echo -e "${YELLOW}[3/5] Setting up environment...${NC}"
SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -f .env ]; then
    cp .env.example .env
    # Set production database path
    sed -i "s|file:./db/custom.db|file:${SCRIPT_DIR}/db/custom.db|" .env
    echo -e "${GREEN}  .env created from .env.example${NC}"
else
    echo -e "${GREEN}  .env already exists, keeping it${NC}"
fi

# Create db directory
mkdir -p db

echo -e "${GREEN}  Environment ready!${NC}"

# Step 4: Setup database
echo -e "${YELLOW}[4/5] Setting up database...${NC}"

if [ ! -f db/custom.db ]; then
    echo "  Creating database schema..."
    bunx prisma db push --accept-data-loss 2>&1 | tail -5
    
    echo "  Seeding initial data..."
    bunx prisma db seed 2>&1 | tail -10
    echo -e "${GREEN}  Database created and seeded!${NC}"
else
    echo -e "${GREEN}  Database already exists, skipping seed${NC}"
    echo -e "  ${YELLOW}To reset: rm db/custom.db && re-run setup${NC}"
fi

# Step 5: Verify
echo -e "${YELLOW}[5/5] Verifying installation...${NC}"

if [ -f .next/standalone/server.js ]; then
    echo -e "${GREEN}  Server build: OK${NC}"
else
    echo -e "${RED}  Server build: MISSING${NC}"
    exit 1
fi

if [ -f db/custom.db ]; then
    DB_SIZE=$(du -h db/custom.db | cut -f1)
    echo -e "${GREEN}  Database: OK (${DB_SIZE})${NC}"
else
    echo -e "${RED}  Database: MISSING${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "To start the server manually:"
echo -e "  ${CYAN}cd ${SCRIPT_DIR}${NC}"
echo -e "  ${CYAN}NODE_ENV=production bun .next/standalone/server.js${NC}"
echo ""
echo -e "Or use the systemd service (if installed):"
echo -e "  ${CYAN}sudo systemctl start kunntc-portfolio${NC}"
