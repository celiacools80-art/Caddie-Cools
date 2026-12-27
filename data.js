// nom: [unité, rayon, kcal, prot, gluc, lip, prix€]  — valeurs pour 100 g/ml, ou par pièce. Prix indicatifs.
const F={
"Pain":["g","Boulangerie",250,9,48,2,.35],"Pistolet":["pc","Boulangerie",150,5,29,1.5,.45],"Wrap":["pc","Boulangerie",190,5,31,5,.35],
"Banane":["pc","Fruits & légumes",105,1,27,0,.3],"Pomme":["pc","Fruits & légumes",80,0,21,0,.4],"Tomate":["g","Fruits & légumes",18,1,4,0,.35],
"Carotte":["g","Fruits & légumes",40,1,9,0,.15],"Poireau":["g","Fruits & légumes",30,2,6,0,.3],"Chicon":["g","Fruits & légumes",18,1,4,0,.4],
"Brocoli":["g","Fruits & légumes",35,3,7,0,.35],"Courgette":["g","Fruits & légumes",17,1,3,0,.3],"Salade":["g","Fruits & légumes",15,1,3,0,.7],
"Oignon":["g","Fruits & légumes",40,1,9,0,.18],"Pomme de terre":["g","Fruits & légumes",77,2,17,0,.16],"Champignon":["g","Fruits & légumes",22,3,3,0,.6],
"Poulet":["g","Boucherie",120,23,0,3,1.1],"Bœuf haché":["g","Boucherie",220,19,0,16,1.1],"Saucisse de porc":["g","Boucherie",290,14,1,25,.9],
"Jambon":["g","Charcuterie",110,19,1,3,1.4],"Lardons":["g","Charcuterie",270,16,1,23,1.1],
"Saumon":["g","Poissonnerie",200,20,0,13,2.4],"Cabillaud":["g","Poissonnerie",80,18,0,1,2.2],
"Œuf":["pc","Crèmerie",75,6,0,5,.3],"Lait":["ml","Crèmerie",47,3,5,2,.12],"Yaourt nature":["g","Crèmerie",60,4,5,3,.25],
"Fromage râpé":["g","Crèmerie",390,27,1,31,1.2],"Beurre":["g","Crèmerie",740,1,1,82,1],"Crème":["ml","Crèmerie",200,2,4,20,.45],"Feta":["g","Crèmerie",265,14,4,21,1.3],
"Pâtes":["g","Épicerie",355,12,71,2,.2],"Riz":["g","Épicerie",350,7,78,1,.25],"Flocons d'avoine":["g","Épicerie",370,13,60,7,.2],
"Lentilles":["g","Épicerie",340,25,50,1,.4],"Pois chiches (bocal)":["g","Conserves",120,7,16,3,.3],"Thon":["g","Conserves",110,25,0,1,1.3],
"Tomates concassées":["g","Conserves",25,1,4,0,.22],"Huile d'olive":["ml","Épicerie",820,0,0,92,1],"Miel":["g","Épicerie",320,0,80,0,.9],
"Chocolat":["g","Épicerie",540,6,55,32,1.1],"Farine":["g","Épicerie",350,10,72,1,.12],"Sucre":["g","Épicerie",400,0,100,0,.15],
"Frites surgelées":["g","Surgelés",150,2,24,5,.28],"Épinards surgelés":["g","Surgelés",25,3,2,0,.3],"Glace vanille":["g","Surgelés",200,3,23,11,.6]};
// Formats vendus (indicatifs, identiques pour toutes les enseignes) — "taille:prix€", * = familial
const P={"Pain":"400:1.6,800:2.6*","Pistolet":"4:1.8,10:3.9*","Wrap":"6:1.9,12:3.3*","Banane":"1:0.3,6:1.6*","Pomme":"1:0.45,8:2.8*",
"Tomate":"500:1.9,1000:3.2*","Carotte":"500:0.9,2000:2.4*","Poireau":"500:1.6,1000:2.7*","Chicon":"500:2.2,1000:3.8*","Brocoli":"500:1.8,1000:3.1*",
"Courgette":"300:1,1000:2.8*","Salade":"200:1.4,400:2.4*","Oignon":"500:1,2000:2.8*","Pomme de terre":"1000:1.8,5000:6.5*","Champignon":"250:1.5,500:2.6*",
"Poulet":"300:3.6,1000:9.5*","Bœuf haché":"250:2.9,1000:9.5*","Saucisse de porc":"300:2.8,900:7*","Jambon":"150:2.2,400:4.9*","Lardons":"150:1.7,400:3.8*",
"Saumon":"250:6,750:15*","Cabillaud":"300:6.5,800:15*","Œuf":"6:1.9,12:3.3*","Lait":"1000:1.2","Yaourt nature":"500:1.2,1000:2.1*",
"Fromage râpé":"200:2.3,500:4.1*","Beurre":"250:2.6,500:4.8*","Crème":"200:1.1,500:2.3*","Feta":"200:2.4,400:4.3*","Pâtes":"500:1,1000:1.7*","Riz":"500:1.3,2000:4.2*",
"Flocons d'avoine":"500:1,1000:1.8*","Lentilles":"500:1.9,1000:3.3*","Pois chiches (bocal)":"240:0.9,480:1.5*","Thon":"112:1.6,336:4.2*",
"Tomates concassées":"400:0.9,1200:2.3*","Huile d'olive":"500:5.5,1000:9.9*","Miel":"250:2.8,500:4.9*","Chocolat":"100:1.5,300:3.8*",
"Farine":"1000:1.1","Sucre":"1000:1.5","Frites surgelées":"1000:2.6,2500:5.5*","Épinards surgelés":"450:1.3,1000:2.5*","Glace vanille":"500:2.5,1000:4.2*"};
const AISLES=["Fruits & légumes","Boulangerie","Boucherie","Charcuterie","Poissonnerie","Crèmerie","Épicerie","Conserves","Surgelés"];
const order=s=>s.split("").map(i=>AISLES[+i]);
// ordre = profil de départ indicatif (chaque magasin diffère), modifiable dans l'app
const STORES={
Colruyt:{url:"https://www.colruyt.be/fr",cc:"https://www.collectandgo.be/fr",ccl:"Collect&Go",o:order("076123584")},
"Carrefour Belgique":{url:"https://www.carrefour.be/fr",cc:"https://www.carrefour.be/fr",ccl:"Carrefour Drive",o:order("015234678")},
Delhaize:{url:"https://www.delhaize.be",cc:"https://www.delhaize.be",ccl:"Delhaize Collect",o:order("012345678")},
"Intermarché Belgique":{url:"https://www.intermarche.be",cc:"https://www.intermarche.be",ccl:"Drive Belgique",o:order("023451678")},
"Intermarché Super Jeumont (France)":{url:"https://www.intermarche.com",cc:"https://www.intermarche.com",ccl:"Drive France",fr:true,o:order("013245768"),
info:"818 rue du Maréchal Leclerc, 59460 Jeumont. Sur le site français, choisis ce magasin avant de remplir ton panier."},
Lidl:{url:"https://www.lidl.be",o:order("167023548")},
Aldi:{url:"https://www.aldi.be",o:order("671023458")}};
// noms affichés pour le magasin français
const FR={"Pistolet":"Petit pain","Chicon":"Endive","Pain perdu":"Pain perdu"};
// [nom, repas (p=déjeuner d=dîner s=souper g=goûter), type, quantités par personne, préparation]
const R=[
["Porridge banane-miel","p","sain","Flocons d'avoine:60,Lait:200,Banane:1,Miel:10","Cuire l'avoine dans le lait 4 min, ajouter banane et miel."],
["Yaourt, pomme et avoine","pg","sain","Yaourt nature:150,Pomme:1,Flocons d'avoine:30","Couper la pomme et mélanger."],
["Tartines et œuf à la coque","p","sain","Pain:100,Beurre:10,Œuf:1","Cuire l'œuf 6 min, beurrer le pain."],
["Pistolet jambon-fromage","pd","plaisir","Pistolet:2,Jambon:40,Fromage râpé:20,Beurre:10","Garnir les pistolets."],
["Pain perdu","pg","plaisir","Pain:80,Œuf:1,Lait:80,Sucre:15,Beurre:10","Tremper le pain dans le mélange et dorer au beurre."],
["Salade lentilles-feta","ds","sain","Lentilles:70,Feta:40,Tomate:150,Oignon:30,Huile d'olive:10","Cuire les lentilles 25 min, refroidir et mélanger."],
["Wrap thon-crudités","d","sain","Wrap:2,Thon:80,Salade:40,Carotte:60,Yaourt nature:40","Mélanger thon et yaourt, garnir et rouler."],
["Buddha bowl pois chiches","ds","sain","Riz:70,Pois chiches (bocal):120,Carotte:100,Courgette:100,Huile d'olive:10","Cuire le riz, rôtir légumes et pois chiches 20 min."],
["Croque-monsieur","ds","plaisir","Pain:120,Jambon:60,Fromage râpé:40,Beurre:10,Salade:40","Monter les croques, dorer 4 min par face."],
["Pâtes poulet-brocoli","ds","sain","Pâtes:90,Poulet:120,Brocoli:200,Huile d'olive:10","Cuire pâtes et brocoli, poêler le poulet, mélanger."],
["Chicons au gratin","s","plaisir","Chicon:300,Jambon:80,Lait:150,Farine:15,Beurre:15,Fromage râpé:30,Pomme de terre:250","Braiser les chicons, rouler dans le jambon, napper de béchamel, gratiner 25 min à 200 °C."],
["Stoemp poireaux et saucisse","s","plaisir","Pomme de terre:300,Poireau:150,Saucisse de porc:120,Lait:50,Beurre:10","Cuire et écraser les légumes, poêler la saucisse."],
["Cabillaud, épinards, patates","s","sain","Cabillaud:150,Épinards surgelés:200,Pomme de terre:250,Huile d'olive:10","Cuire les patates, poêler le poisson, réchauffer les épinards."],
["Saumon, riz et courgette","ds","sain","Saumon:120,Riz:70,Courgette:200,Huile d'olive:5","Cuire le riz, poêler saumon et courgette."],
["Burger-frites maison","s","plaisir","Pistolet:1,Bœuf haché:125,Fromage râpé:25,Tomate:60,Salade:30,Frites surgelées:200","Cuire les frites au four, poêler le steak, assembler."],
["Bolognaise","ds","plaisir","Pâtes:90,Bœuf haché:100,Tomates concassées:150,Carotte:60,Oignon:50,Fromage râpé:20","Faire revenir viande et légumes, mijoter 25 min."],
["Curry de pois chiches","ds","sain","Riz:70,Pois chiches (bocal):150,Tomates concassées:150,Épinards surgelés:100,Oignon:50,Huile d'olive:10","Mijoter 20 min avec du curry, servir sur le riz."],
["Omelette champignons","ds","sain","Œuf:3,Champignon:150,Pain:80,Salade:50,Beurre:5","Poêler les champignons, verser les œufs battus."],
["Carbonara","ds","plaisir","Pâtes:100,Lardons:60,Œuf:1,Fromage râpé:30","Mélanger hors du feu pâtes, lardons, œuf et fromage."],
["Pomme au miel","g","sain","Pomme:1,Miel:10","Trancher et napper."],
["Banane-chocolat chaude","g","plaisir","Banane:1,Chocolat:20","Cuire la banane garnie 10 min au four."],
["Crêpes","g","plaisir","Farine:50,Lait:120,Œuf:1,Sucre:10,Beurre:5","Mélanger et cuire à la poêle."],
["Glace vanille-chocolat","g","plaisir","Glace vanille:100,Chocolat:10","Servir avec des copeaux."]
].map(([name,meals,type,q,steps],id)=>({id,name,meals,type,steps,ing:q.split(",").map(x=>{const i=x.lastIndexOf(":");return[x.slice(0,i),+x.slice(i+1)]})}));
