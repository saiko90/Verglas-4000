/* Réglages rangés à part : essayer le vrai Cervin ne change rien au jeu principal. */
memo.lire=()=>{try{return{parcours:'roche',...JSON.parse(localStorage.getItem('verglas-cervin')||'{}')}}catch(e){return{parcours:'roche'}}};
memo.ecrire=o=>{try{localStorage.setItem('verglas-cervin',JSON.stringify({...memo.lire(),...o}))}catch(e){}};
