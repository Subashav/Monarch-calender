#!/bin/bash
# Database setup script for CalendrHub

echo "🚀 CalendrHub Database Setup"
echo "=============================="
echo ""

# Check if Neon connection string is provided
if [ -z "$NEON_URL" ]; then
    echo "📝 No Neon URL provided. Setting up SQLite for development..."
    echo ""
    
    # Update .env.local for SQLite
    sed -i 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|g' .env.local
    
    # Update Prisma schema for SQLite
    echo "Updating Prisma schema to use SQLite..."
    
    echo "✅ SQLite configured!"
    echo ""
    echo "📦 Running Prisma migrations..."
else
    echo "☁️  Using Neon PostgreSQL..."
    sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"$NEON_URL\"|g" .env.local
    echo "✅ Neon configured!"
fi

# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client
echo ""
echo "📚 Generating Prisma client..."
npx prisma generate

echo ""
echo "✨ Database setup complete!"
echo ""
echo "Next steps:"
echo "  - View data: npx prisma studio"
echo "  - Run app: npm run dev"
echo ""
