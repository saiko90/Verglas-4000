/* Réglages rangés à part : l'ascension au-dessus du refuge ne change rien au jeu principal ni à l'essai du mur. */
memo.lire=()=>{try{return{parcours:'roche',...JSON.parse(localStorage.getItem('verglas-sommet')||'{}'),parcours:'roche'}}catch(e){return{parcours:'roche'}}};
memo.ecrire=o=>{try{localStorage.setItem('verglas-sommet',JSON.stringify({...memo.lire(),...o}))}catch(e){}};
