# Tavs Darāmo Darbu Saraksts

Lai pabeigtu "MyDiscountWallet" iestatīšanu, tev jāizdara sekojošais:

## 1. Supabase Datu Bāzes Iestatīšana
⚠️ **Šis ir kritērijs, lai lietotne strādātu.**

1.  Dodies uz savu [Supabase Projektu](https://supabase.com/dashboard).
2.  Kreisajā izvēlnē atrodi **SQL Editor**.
3.  Izveido jaunu "blank query".
4.  Nokopē visu saturu no faila:
    👉 `kartes/supabase/migrations/initial_schema.sql`
5.  Ielīmē to SQL Editorī un spied **Run**.
    *   *Rezultātā jāparādās "Success" ziņojumam.*

## 2. Pārbaude
1.  Palaid serveri (ja nav palaists):
    ```bash
    npm run dev
    ```
    *(Esmu izlabojis kļūdu ar Turbopack, tagad vajadzētu strādāt)*.

2.  Atver pārlūkā: [http://localhost:3000](http://localhost:3000)
3.  Spied "Sign in with Magic Link".
4.  Ievadi savu e-pastu.
5.  Dodies uz savu e-pastu, atrodi vēstuli no Supabase un spied uz linka.
    *   *Tevi vajadzētu ielogot atpakaļ lietotnē.*

## 3. Demo Datu Pārbaude
*   Pēc pirmās ielogošanās, sarakstā automātiski jāparādās divām demo kartēm ("Jānis Roze" un "K Senukai").

## 4. Offline Režīma Tests (PWA)
1.  Lietojot Chrome, atver Developer Tools (F12) -> Network tab -> Atzīmē "Offline".
    *   *Vai vari joprojām atvērt karti?*
    *   *Vai vari pievienot jaunu karti?*
2.  Noņem "Offline" un pagaidi ~5 sekundes.
    *   *Vai "Sync" indikators augšā rāda, ka dati ir nosūtīti?*

## 5. (Opcija) Uzstādīšana Telefonā
*   Ja atver šo adresi telefonā (kurš ir tajā pašā Wi-Fi tīklā, piemēram `http://192.168.1.121:3000`), pārlūkam jāpiedāvā "Add to Home Screen".


npm run dev