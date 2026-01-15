@echo off
cd /d "c:\Users\azert\OneDrive\Desktop\PFE\pfe"
echo Starting Laravel Scheduler...
:loop
php artisan schedule:work
timeout /t 5 >nul
goto loop
