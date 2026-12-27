@echo off
chcp 65001 >nul
echo ====================================================
echo 正在更新数学教材知识库并启动现代化交互阅读器...
echo ====================================================

python build_reader.py

if exist "index.html" (
    echo 正在为您打开阅读器...
    start "" "%~dp0index.html"
) else (
    echo 错误：未找到 index.html
)
pause
