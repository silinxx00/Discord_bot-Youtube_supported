@echo off
ECHO Starting Discord and your Discord Bot...
ECHO =======================================

REM 1. Go to your bot's directory
cd "c:\Users\lynxs\OneDrive\Documents\Discord Bots\Discord-bot"

REM 2. Start the bot in a new command window so you can see its output
ECHO Starting bot... (a new window will open for the bot)
start "Discord Bot" cmd /k "node index.js"

REM 3. Start the Discord Application
ECHO Starting Discord client...
REM This uses a standard Windows variable to find the Discord executable.
start "Discord" "%LOCALAPPDATA%\Discord\Update.exe" --processStart Discord.exe

ECHO =======================================
ECHO Both applications have been launched.
timeout /t 3 /nobreak > nul
exit
