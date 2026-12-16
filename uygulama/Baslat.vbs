' Gecit Kanali: sunucuyu gizli calistirir, uygulama penceresini acar (zaten aciksa yalnizca pencere acilir)
Set sh = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
sh.CurrentDirectory = fs.GetParentFolderName(fs.GetParentFolderName(WScript.ScriptFullName))
If Not fs.FolderExists("cikti") Then fs.CreateFolder("cikti")
sh.Run "cmd /c node uygulama\sunucu.mjs > cikti\sunucu.log 2>&1", 0, False
