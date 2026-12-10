# Copia el formulario de inicio versión 3 (~/formulario-plan-tipos/nuevo/index.html) a plan/index.html de la app:
# le pone la dirección de bl-intake y hace que mande aparte moneda, productos y redes (además de las respuestas).
# Uso: python3 alta-sola/armar-formulario.py
import os
src = open(os.path.expanduser('~/formulario-plan-tipos/nuevo/index.html'), encoding='utf-8').read()
cambios = [
    ('var ENDPOINT="";', 'var ENDPOINT="https://uejlnwahphvzdghroyzm.supabase.co/functions/v1/bl-intake";'),
    ('paises:pn,cid:CID,modo:AGENCIA?"agencia":"marca",',
     'paises:pn,moneda:S.moneda,productos:S.productos.filter(function(p){return p.nombre}),redes:{ig:S.ig,fb:S.fb,li:S.li,tt:S.tt,yt:S.yt,otra:S.otraRed},cid:CID,modo:AGENCIA?"agencia":"marca",'),
]
for a, b in cambios:
    assert src.count(a) == 1, a
    src = src.replace(a, b)
open('plan/index.html', 'w', encoding='utf-8').write(src)
print('plan/index.html', len(src))
