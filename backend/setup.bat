@echo off
echo Setting up ClaimIQ Backend...
echo.

echo Installing dependencies...
npm install

echo.
echo Generating Prisma client...
npx prisma generate

echo.
echo Creating .env file from example...
if not exist .env (
    copy .env.example .env
    echo .env file created. Please update it with your configuration.
) else (
    echo .env file already exists.
)

echo.
echo Starting Docker containers...
docker-compose up -d

echo.
echo Waiting for database to be ready...
timeout /t 10 /nobreak > nul

echo.
echo Running database migrations...
npx prisma migrate dev --name init

echo.
echo Backend setup complete!
echo.
echo To start the development server, run: npm run dev
echo.
pause