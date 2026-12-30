'use strict';
// Who made this. Shown openly in the console and in the menu, and woven through the game as a signature that shows up in copies:
// MARK also decides tiny things nobody would think of changing (see seal), so a copy can be told from a game that only looks alike.
const Owner={
 NAME:'InvaderDudeDev',MARK:'CLDN-7Q4Z-VX19-INVADERDUDEDEV',
 TEXT:'THIS IS A GAME MADE BY INVADERDUDEDEV ON ALL PLATFORMS! STEALING IT WILL RESULT IN A DMCA.',
 // The same numbers for the same place in every copy of this code: compare them with a suspected copy.
 seal(n){let h=2166136261;for(const c of this.MARK+n)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)/4294967296},
 show(){try{console.log('%cClaudenite','font:900 28px sans-serif;color:#ffc43d');console.log(this.TEXT)}catch(e){}window.CLAUDENITE_OWNER=this.TEXT}
};
Owner.show();
