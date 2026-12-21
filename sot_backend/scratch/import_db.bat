@echo off
C:\xampp\mysql\bin\mysql.exe -u root < "c:\Users\Msaif\Downloads\SOT_SPK_Bengkel_Kimura\sot_backend\kimura_spk.sql" 2>&1
echo IMPORT_STATUS=%ERRORLEVEL%
