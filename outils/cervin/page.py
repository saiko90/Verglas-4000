"""Fabrique cervin/index.html à partir de la page du jeu : même interface, autre mur."""
import re
import os; b=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); s=open(b+'index.html').read()
def rp(a,c,n=1):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,c)
rp("<title>Verglas 4000</title>","<title>Verglas 4000 : le vrai Cervin (essai)</title>")
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Essai : grimper en VR le vrai mur sous la cabane Solvay, au Cervin, d\'après le relief mesuré par swisstopo.">',s)
s=re.sub(r"<h1>.*?</h1>\s*<p>.*?</p>","<h1>Cervin <span>4003</span></h1>\n    <p>Vingt-quatre mètres de vrai rocher, juste sous la cabane Solvay. Le relief vient des mesures laser de swisstopo : la paroi, l'arête, le mont Rose dans ton dos et Zermatt tout en bas.</p>",s,flags=re.S)
s=re.sub(r"<fieldset><legend>Ton parcours</legend>.*?</fieldset>",'''<fieldset><legend>Ton essai</legend><div class="choix">
      <label><input type="radio" name="mur" value="roche">Le mur, au lever du jour<small>Quatre vires, plusieurs chemins, la cabane en haut.</small></label>
      <label><input type="radio" name="mur" value="bivouac">La nuit de tempête<small>Coincé sur la Grande Vire, tente dans le sac.</small></label>
    </div></fieldset>''',s,count=1,flags=re.S)
rp('<p id="novr" hidden>','<p id="credit">Relief et photos : ©swisstopo. Lointains : © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. <a href="/sommet/">La suite, du refuge au sommet</a> · <a href="/survol/">Survoler toute l\'arête en drone</a> · <a href="/">Retour au jeu</a></p>\n    <p id="novr" hidden>')
rp("#charge{font-weight:700;color:var(--eau)}","#charge{font-weight:700;color:var(--eau)}#credit{margin-top:14px;font-size:15px;line-height:1.3;max-width:none;opacity:.8}#credit a{color:var(--eau);font-weight:700}")
rp('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/cervin/">')
s=re.sub(r'<p id="vrai">.*?</p>\n\s*','',s)
s=s.replace('src="js/','src="../js/')
def apres(f,*L): rp(f'<script src="../js/{f}.js"></script>',f'<script src="../js/{f}.js"></script>'+''.join(f'\n<script src="{x}.js"></script>' for x in L))
apres('outils','debut'); apres('vide','donnees','mur','vue'); apres('sauve','essai')
open(b+'cervin/index.html','w').write(s); print(len(s))
