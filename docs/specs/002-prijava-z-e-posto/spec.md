# 002 – Prijava z e-pošto in geslom

## Zgodba

Kot obiskovalec portfelja se želim z enim obrazcem prijaviti z e-pošto in geslom na pripravljen demo račun,
da lahko preizkusim eksperimente in portfelje brez lastnega računa. Google prijave v aplikaciji ni.

## Sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Neprijavljen obiskovalec vidi samo gumb »Prijava« (Google prijave ni nikjer v aplikaciji). Gumb odpre obrazec, predizpolnjen z demo računom in z namigom »Demo račun: test123@example.com / geslo123«. |
| K2 | Z veljavno e-pošto in geslom je prijavljen; naprej velja enako kot prej (US-01, odjava, zaščiteni endpointi). |
| K3 | Prazna ali neveljavna vnosa in napačno geslo pokažejo razumljivo sporočilo v slovenščini. |
| K4 | Registracije v aplikaciji ni: račune ustvari skrbnik v Supabase. |
| K5 | V kodi ni nobenega gesla razen javnega demo računa; besedila na straneh ne omenjajo Googla. |

## Izven obsega

Registracija, pozabljeno geslo in spremembe backenda. Izklop Google ponudnika (in registracij) v nadzorni plošči
Supabase naredi skrbnik ročno.
