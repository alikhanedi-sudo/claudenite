// Works from anywhere: looks upwards from this file for the folder that holds index.html and js/.
const fs=require('fs'),path=require('path');let R=__dirname;while(!(fs.existsSync(path.join(R,'index.html'))&&fs.existsSync(path.join(R,'js')))){const up=path.dirname(R);if(up===R){console.error('Cannot find index.html and js/ above '+__dirname);process.exit(2)}R=up}module.exports=R;
