from PIL import ImageFont
import json,string
font=ImageFont.truetype('node_modules/@expo-google-fonts/lilita-one/400Regular/LilitaOne_400Regular.ttf',36)
glyphs={}
for ch in string.ascii_uppercase + string.digits + "+":
    mask=font.getmask(ch)
    glyphs[ch]=[mask.size[0],''.join(format(x//16,'x') for x in mask)]
open('src/game/font.json','w').write(json.dumps(glyphs))
