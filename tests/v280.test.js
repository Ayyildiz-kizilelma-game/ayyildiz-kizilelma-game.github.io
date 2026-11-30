let ok=0,bad=0; function T_(n,c,i){ if(c){ok++;} else {bad++; console.log('FAIL',n,i===undefined?'':i);} }
/* V2.80: interface fixes — camera chip hidden on menus, controls help with touch column, daily reward only on the main menu */
selectedId='kaan'; setAircraft('kaan'); startGame('air'); state='play';
let e=null; try{ camxDom(); }catch(x){ e=x.stack; } T_('chip built',!e&&!!CAMX.btn,e);
/* the harness classList is a stub: track the chip's hidden flag with a small spy */
const spy={h:true,toggle:function(c,f){ if(c==='hidden') this.h=f; },add:function(c){ if(c==='hidden') this.h=true; },remove:function(c){ if(c==='hidden') this.h=false; },contains:function(c){ return c==='hidden'&&this.h; }};
CAMX.btn.classList=spy; state='play'; camxDom(); T_('chip shown in flight',spy.h===false);
e=null; try{ enterTitle(); }catch(x){ e=x.stack; } T_('back to menu',!e&&state==='menu',e);
T_('chip hidden on the menu',spy.h===true);
e=null; try{ lastIn='touch'; renderCtlHelp(); }catch(x){ e=x.stack; } T_('controls help renders',!e,e);
T_('touch column first on touch',/Dokunmatik/.test($('ctlHelp').innerHTML));
e=null; try{ lastIn='kb'; renderCtlHelp(); openControls(); }catch(x){ e=x.stack; } T_('controls open',!e,e);
console.log('pass',ok,'fail',bad);
