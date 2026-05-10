@echo off
setlocal enabledelayedexpansion

set "PROJECT_PATH=D:\Kishore Anna Project\Diary Assistant Combined General VSCode"

cd /d "!PROJECT_PATH!"
npx tsx server.ts
