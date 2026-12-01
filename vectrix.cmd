@echo off
python "%~dp0packages\cli\vectrix.py" %*
exit /b %ERRORLEVEL%
