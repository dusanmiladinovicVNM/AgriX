# Kontakt forma sajta: Apps Script

`kontakt-forma.gs` prima upite sa formi sajta (početna `#kontakt` i
`registracija.html`). Svaki upit se upiše u Google tabelu „AgriX upiti sa
sajta" (list Upiti) i stigne kao mejl na office@agrix.rs. Na taj mejl se
odgovara običnim „Odgovori", jer je adresa posetioca upisana kao adresa za
odgovor.

Folder počinje donjom crtom, pa ga GitHub Pages ne objavljuje.

Ovo je poseban Apps Script projekat. Nije deo skripti klijenata i ne dira
njihove podatke.

## Postavljanje (jednom)

1. Otvori <https://script.google.com> nalogom sa kog treba da stižu
   obaveštenja. Mejl ide **sa** tog naloga **na** office@agrix.rs. Posetilac tu
   adresu ne vidi.
2. Novi projekat → nazovi ga „AgriX kontakt forma". Obriši sadržaj `Code.gs`,
   nalepi ceo `kontakt-forma.gs` i sačuvaj.
3. Gore izaberi funkciju `podesi` → **Run**. Google traži odobrenje za tabele i
   slanje mejla. Na ekranu „Google hasn't verified this app" izaberi Advanced →
   Go to … (skripta je tvoja). Na office@agrix.rs stiže probni mejl sa linkom
   na tabelu.
4. **Deploy → New deployment** → tip **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Kopiraj „Web app URL" (završava se na `/exec`). Upisuje se u `js/site.js`,
   u `KONTAKT_URL`. Dok je ta vrednost prazna, forma otvara pripremljen email
   kao ranije.

## Izmena koda kasnije

Nalepi novu verziju i sačuvaj, pa **Deploy → Manage deployments → olovka →
Version: New version → Deploy**. Adresa ostaje ista.

## Šta skripta proverava

- Ime i ispravan email su obavezni.
- Skriveno polje `website` popunjavaju samo botovi. Takav upit dobija odgovor
  kao da je primljen, ali se ne upisuje i ne šalje.
- Najviše 30 upita na sat ukupno i 3 na sat sa iste email adrese.
- Vrednost koja počinje sa `= + - @` upisuje se kao tekst, ne kao formula.
- Ako mejl ne prođe, upit ostaje u tabeli, a razlog je u koloni Mejl.

Provera bez Google-a, sa zamenama za njegove servise (pokreće se iz korena
repoa posle svake izmene skripte):

```bash
node _gas/kontakt-forma.test.js
```
