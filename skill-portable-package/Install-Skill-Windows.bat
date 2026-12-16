@echo off
chcp 65001 >nul
setlocal

set "SRC_DIR=%~dp0ebook-flipbook-builder"
set "DEST_DIR=%USERPROFILE%\.gemini\config\skills\ebook-flipbook-builder"

if not exist "%SRC_DIR%\SKILL.md" (
    echo [LOI] Khong tim thay thu muc ebook-flipbook-builder canh file cai dat nay.
    pause
    exit /b 1
)

if not exist "%USERPROFILE%\.gemini\config\skills" (
    mkdir "%USERPROFILE%\.gemini\config\skills"
)

xcopy "%SRC_DIR%" "%DEST_DIR%\" /E /I /Y >nul
if errorlevel 1 (
    echo [LOI] Khong the sao chep Skill vao "%DEST_DIR%".
    pause
    exit /b 1
)

echo ============================================================================
echo [THANH CONG] Da cai dat Skill "ebook-flipbook-builder" cho Antigravity!
echo Duong dan: %DEST_DIR%
echo.
echo Khoi dong lai hoac mo phien chat moi tren Antigravity de su dung ngay.
echo ============================================================================
pause
