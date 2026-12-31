"""Fabrique sommet/index.html à partir de la page du jeu : même interface, cinq murs jusqu'au sommet du Cervin."""
import re,os
b=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); s=open(b+'index.html').read()
def rp(a,c,n=1):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,c)
rp("<title>Verglas 4000</title>","<title>Verglas 4000 : jusqu'au sommet du Cervin (essai)</title>")
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Essai : grimper en VR du refuge Solvay au sommet du Cervin, sur cinq murs tirés du relief mesuré par swisstopo.">',s)
s=re.sub(r"<h1>.*?</h1>\s*<p>.*?</p>","<h1>Cervin <span>4478</span></h1>\n    <p>Du refuge Solvay au sommet, en cinq longueurs de vrai relief. Entre deux murs, le terrain est facile : on le saute, et tu regardes l'arête défiler.</p>",s,flags=re.S)
L=[('La dalle Moseley','4006 m, au lever du jour. Puis tout le reste, jusqu\'en haut.'),('La Tour Rouge','4099 m. Un donjon roux planté sur l\'arête.'),('Les cordes fixes','4234 m. Côté nord, à l\'ombre, presque vertical.'),('Au-dessus des cordes','4257 m. Mille mètres de face nord sous les pieds.'),('Le sommet','4453 m. Les vingt-quatre derniers mètres, côté sud.')]
s=re.sub(r"<fieldset><legend>Ton parcours</legend>.*?</fieldset>",'<fieldset><legend>Tu pars de</legend><div class="choix">\n'+''.join(f'      <label{" class=\"grand\"" if i==0 else ""}><input type="radio" name="long" value="{i+1}">{n}<small>{d}</small></label>\n' for i,(n,d) in enumerate(L))+'    </div></fieldset>',s,count=1,flags=re.S)
rp('<p id="novr" hidden>','<p id="credit">Relief et photos : ©swisstopo. Lointains : © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. La forme des murs est mesurée ; les vires sont aplanies, et les voies, leurs noms et le tracé des cordes sont inventés. <a href="/cervin/">Le mur sous le refuge</a> · <a href="/survol/">Survoler l\'arête en drone</a> · <a href="/">Retour au jeu</a></p>\n    <p id="novr" hidden>')
rp("#charge{font-weight:700;color:var(--eau)}","#charge{font-weight:700;color:var(--eau)}#credit{margin-top:14px;font-size:15px;line-height:1.3;max-width:none;opacity:.8}#credit a{color:var(--eau);font-weight:700}#alt{white-space:nowrap}@media(max-width:480px){#alt{font-size:36px}}")
rp('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/sommet/">')
s=re.sub(r'<p id="vrai">.*?</p>\n\s*','',s)
s=s.replace('src="js/','src="../js/')
def apres(f,*L): rp(f'<script src="../js/{f}.js"></script>',f'<script src="../js/{f}.js"></script>'+''.join(f'\n<script src="{x}.js"></script>' for x in L))
apres('outils','debut'); apres('vide','../survol/arete','../cervin/vue','plans','montagne','mur','vue'); apres('sauve','cordes','horizon','ascension')
# les commandes sont chargées par ascension.js, quand le premier mur est prêt
rp('<script src="../js/commandes.js"></script>\n<script>document.querySelector(\'#charge\').remove()</script>\n','')
open(b+'sommet/index.html','w').write(s); print(len(s))
