#!/bin/bash
# Quick Start Script for Bus Ticket Auth UI
# Usage: bash setup.sh

echo "🚀 Bus Ticket System - Auth UI Setup"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "📥 Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo "✅ NPM found: $(npm --version)"
echo ""

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    echo "📁 Please run this script from the frontend/ directory"
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation successful!"
    echo ""
    echo "🎨 Frontend Documentation:"
    echo "  - README.md          (Quick start)"
    echo "  - SETUP_GUIDE.md     (Detailed setup)"
    echo "  - DESIGN_GUIDE.md    (Design system)"
    echo "  - ADVANCED_USAGE.md  (Integration)"
    echo ""
    echo "🚀 Next steps:"
    echo ""
    echo "  Start development server:"
    echo "  $ npm run dev"
    echo ""
    echo "  Build for production:"
    echo "  $ npm run build"
    echo ""
    echo "📝 Happy coding! 🎉"
else
    echo "❌ Installation failed!"
    exit 1
fi
